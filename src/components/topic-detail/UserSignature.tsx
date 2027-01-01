import React, { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { openRichContentLink } from '@/components/rich-content/linkHandler';
import { useAppTheme } from '@/theme/ThemeProvider';

export interface SignatureSegment {
  type: 'text' | 'link';
  text: string;
  url?: string;
}

function decodeBasicEntities(input: string): string {
  return input
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&nbsp;/gi, ' ');
}

function stripTagsToText(html: string): string {
  return decodeBasicEntities(
    html
      .replace(/<br\s*\/?>/gi, '\n')
      .replace(/<\/(p|div|li)>/gi, '\n')
      .replace(/<[^>]+>/g, ''),
  );
}

function extractImgAlt(html: string): string {
  const match = html.match(/<img\b[^>]*\balt\s*=\s*(?:"([^"]*)"|'([^']*)')/i);
  return decodeBasicEntities((match?.[1] ?? match?.[2] ?? '').trim());
}

/**
 * 将纯文本（可能包含 Markdown `[![alt](img)](url)`、`[文本](url)` 或裸露 `https://...` URL）拆分为文本与链接片段。
 */
function parsePlainTextLinks(plain: string): SignatureSegment[] {
  const result: SignatureSegment[] = [];
  const tokenRegex =
    /\[!\[([^\]]*)\]\([^)]+\)\]\(((?:https?:\/\/|\/)[^\s)]+)\)|!\[([^\]]*)\]\((?:https?:\/\/|\/)[^\s)]+\)|\[([^\]]+)\]\(((?:https?:\/\/|\/)[^\s)]+)\)|(https?:\/\/[^\s<>"'`\u4e00-\u9fa5]+)/gi;
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = tokenRegex.exec(plain)) !== null) {
    if (match.index > lastIndex) {
      result.push({ type: 'text', text: plain.slice(lastIndex, match.index) });
    }

    if (match[2]) {
      // Markdown 图片徽章链接：[![alt](img)](url)
      const label = match[1]?.trim() || match[2];
      result.push({ type: 'link', text: label, url: match[2] });
      lastIndex = match.index + match[0].length;
    } else if (match[3] !== undefined) {
      // 纯 Markdown 图片（无外层跳转链接）：![alt](imgUrl) -> 仅保留友好 alt 文本，不露出源码
      const alt = match[3].trim();
      if (alt) {
        result.push({ type: 'text', text: alt });
      }
      lastIndex = match.index + match[0].length;
    } else if (match[4] && match[5]) {
      // Markdown 链接：[label](url)
      result.push({ type: 'link', text: match[4], url: match[5] });
      lastIndex = match.index + match[0].length;
    } else if (match[6]) {
      // 裸露 URL：剥离末尾误吞的常见中英文标点
      let rawUrl = match[6];
      let trailing = '';
      while (rawUrl.length > 0 && /[),.;:!?，。；：！？】》」』]+$/.test(rawUrl)) {
        const tailMatch = rawUrl.match(/([),.;:!?，。；：！？】》」』]+)$/);
        if (!tailMatch) break;
        const tail = tailMatch[1];
        // 若 URL 自身含成对括号（如 Wikipedia 链接），保留末尾 ')'
        if (tail === ')' && (rawUrl.match(/\(/g)?.length ?? 0) >= (rawUrl.match(/\)/g)?.length ?? 0)) {
          break;
        }
        rawUrl = rawUrl.slice(0, -tail.length);
        trailing = tail + trailing;
      }
      if (rawUrl) {
        result.push({ type: 'link', text: rawUrl, url: rawUrl });
      }
      if (trailing) {
        result.push({ type: 'text', text: trailing });
      }
      lastIndex = match.index + match[0].length;
    }
  }

  if (lastIndex < plain.length) {
    result.push({ type: 'text', text: plain.slice(lastIndex) });
  }
  return result;
}

/**
 * 解析签名中的超链接：
 * 优先解析 HTML `<a href="...">...</a>`，其余文本继续识别 Markdown `[text](url)` 与裸露 URL。
 */
export function parseSignatureSegments(source: string): SignatureSegment[] {
  const normalized = source.replace(/\r\n/g, '\n');
  const segments: SignatureSegment[] = [];
  const anchorRegex = /<a\b[^>]*\bhref\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))[^>]*>([\s\S]*?)<\/a>/gi;
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = anchorRegex.exec(normalized)) !== null) {
    if (match.index > lastIndex) {
      const beforeText = stripTagsToText(normalized.slice(lastIndex, match.index));
      if (beforeText) {
        segments.push(...parsePlainTextLinks(beforeText));
      }
    }

    const rawHref = decodeBasicEntities((match[1] ?? match[2] ?? match[3] ?? '').trim());
    const innerHtml = match[4] ?? '';
    const rawLabel = stripTagsToText(innerHtml).trim();
    const displayText = rawLabel || extractImgAlt(innerHtml) || rawHref;

    if (rawHref && /^(https?:\/\/|\/|\/\/)/i.test(rawHref)) {
      segments.push({ type: 'link', text: displayText, url: rawHref });
    } else if (displayText) {
      segments.push({ type: 'text', text: displayText });
    }

    lastIndex = match.index + match[0].length;
  }

  if (lastIndex < normalized.length) {
    const restText = stripTagsToText(normalized.slice(lastIndex));
    if (restText) {
      segments.push(...parsePlainTextLinks(restText));
    }
  }

  // 合并相邻多余空行并修剪首尾空白
  const cleaned: SignatureSegment[] = [];
  for (const seg of segments) {
    const text = seg.text.replace(/\n{2,}/g, '\n');
    if (!text) continue;
    cleaned.push({ ...seg, text });
  }

  while (cleaned.length > 0 && cleaned[0].type === 'text') {
    const trimmedStart = cleaned[0].text.replace(/^\s+/, '');
    if (!trimmedStart) {
      cleaned.shift();
    } else {
      cleaned[0] = { ...cleaned[0], text: trimmedStart };
      break;
    }
  }
  while (cleaned.length > 0 && cleaned[cleaned.length - 1].type === 'text') {
    const lastIdx = cleaned.length - 1;
    const trimmedEnd = cleaned[lastIdx].text.replace(/\s+$/, '');
    if (!trimmedEnd) {
      cleaned.pop();
    } else {
      cleaned[lastIdx] = { ...cleaned[lastIdx], text: trimmedEnd };
      break;
    }
  }

  return cleaned;
}

export interface UserSignatureProps {
  signature?: string;
  signatureHtml?: string;
}

/**
 * 帖子详情页用户签名展示：
 * 极淡发丝分割线 + 克制的次级灰度小字（保留自然换行，最多 3 行），支持超链接点击跳转。
 */
export const UserSignature = React.memo(function UserSignature({
  signature,
  signatureHtml,
}: UserSignatureProps) {
  const { colors } = useAppTheme();
  const rawSource = signatureHtml || signature || '';
  const segments = useMemo(
    () => (rawSource ? parseSignatureSegments(rawSource) : []),
    [rawSource],
  );

  if (segments.length === 0) return null;
  const hasLinks = segments.some((seg) => seg.type === 'link');

  return (
    <View style={[styles.wrap, { borderTopColor: colors.divider }]}>
      <Text
        style={[styles.text, { color: colors.textTertiary }]}
        numberOfLines={3}
        selectable={!hasLinks}
        maxFontSizeMultiplier={1.25}
      >
        {segments.map((seg, idx) =>
          seg.type === 'link' && seg.url ? (
            <Text
              key={`sig-link-${idx}`}
              style={[styles.link, { color: colors.link }]}
              onPress={() => openRichContentLink(seg.url!)}
            >
              {seg.text}
            </Text>
          ) : (
            <React.Fragment key={`sig-text-${idx}`}>{seg.text}</React.Fragment>
          ),
        )}
      </Text>
    </View>
  );
});

const styles = StyleSheet.create({
  wrap: {
    marginTop: 8,
    paddingTop: 6,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  text: {
    fontSize: 12,
    lineHeight: 17,
  },
  link: {
    textDecorationLine: 'underline',
  },
});
