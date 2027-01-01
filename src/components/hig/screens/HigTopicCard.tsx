import * as Haptics from 'expo-haptics';
import React, { useMemo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { stripHtml, type TopicSummary } from '@/api';
import { HigCard, PillBadge } from '@/components/hig';
import { HighlightedTitle } from '@/components/HighlightedTitle';
import { useIsTopicRead } from '@/store/BrowsingHistoryProvider';
import { useAppTheme } from '@/theme/ThemeProvider';
import { APPLE_LIGHT, tabularNums, type AppTypography } from '@/theme/tokens';
import { isDrawerGestureBlockingTap } from '@/utils/drawerGestureGuard';
import { formatCount, formatRelativeTime } from '@/utils/format';

export interface HigTopicCardProps {
  topic: TopicSummary;
  onPress: (topic: TopicSummary) => void;
  onLongPress?: (topic: TopicSummary) => void;
  onPressNode?: (nodeName: string) => void;
  showPreview?: boolean;
  timestampLabel?: string;
  selected?: boolean;
  dimWhenRead?: boolean;
  typographyOverride?: AppTypography;
  showTopicPreviewOverride?: boolean;
}

/**
 * Apple HIG 极简浅色风帖子卡片（严格 3 层信息结构）：
 * - 第 1 层：状态圆点 + 主标题 + 右侧核心数值（回复数，tabular-nums）
 * - 第 2 层：1 行精简胶囊徽章（最多 2~3 个：版块 + 置顶/权限 + 作者）
 * - 第 3 层：极简副信息（单行摘要或时间 + 最后回复）
 */
export function HigTopicCard({
  topic,
  onPress,
  onLongPress,
  onPressNode,
  showPreview = true,
  timestampLabel,
  selected = false,
  dimWhenRead = true,
  typographyOverride,
  showTopicPreviewOverride,
}: HigTopicCardProps) {
  const theme = useAppTheme();
  const { colors, accentColor } = theme;
  const typography = typographyOverride ?? theme.typography;
  const showTopicPreview = showTopicPreviewOverride ?? theme.showTopicPreview;
  const isRead = useIsTopicRead(topic.id, dimWhenRead);
  const showAsRead = dimWhenRead && isRead && !selected;

  const statusDotColor = topic.isLocked
    ? APPLE_LIGHT.redBright
    : topic.isPinned
      ? APPLE_LIGHT.orangeBright
      : showAsRead
        ? APPLE_LIGHT.surfaceMuted
        : colors.brand;

  const timeLabel = timestampLabel ?? formatRelativeTime(topic.lastTouched || topic.created);

  const previewText = useMemo(
    () =>
      showTopicPreview && showPreview
        ? (topic.content || stripHtml(topic.contentRendered))
            .slice(0, 180)
            .replace(/\s+/g, ' ')
            .trim()
        : '',
    [showPreview, showTopicPreview, topic.content, topic.contentRendered],
  );

  const metaLine = useMemo(() => {
    const parts: string[] = [];
    if (timeLabel) parts.push(timeLabel);
    if (topic.lastReplyBy) parts.push(`最后回复 ${topic.lastReplyBy}`);
    return parts.join(' · ');
  }, [timeLabel, topic.lastReplyBy]);

  const showAuthorBadge = !topic.isPinned && !topic.isLocked && Boolean(topic.member?.username);
  const hasBadges = Boolean(topic.node || topic.isPinned || topic.isLocked || showAuthorBadge);

  return (
    <HigCard
      accessibilityLabel={topic.title}
      hapticOnLongPress={false}
      onPress={() => {
        if (isDrawerGestureBlockingTap()) return;
        onPress(topic);
      }}
      onLongPress={
        onLongPress
          ? () => {
              if (isDrawerGestureBlockingTap()) return;
              void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
              onLongPress(topic);
            }
          : undefined
      }
      style={[
        styles.card,
        selected
          ? {
              backgroundColor:
                accentColor === 'default' ? APPLE_LIGHT.blueTint : `${colors.brand}1A`,
              borderColor: `${colors.brand}45`,
            }
          : null,
      ]}
    >
      {/* 第 1 层：状态圆点 + 主标题 + 右侧核心数值 */}
      <View style={styles.layer1}>
        <View style={[styles.statusDot, { backgroundColor: statusDotColor }]} />
        <Text
          style={[
            typography.postTitle,
            styles.title,
            { color: showAsRead ? APPLE_LIGHT.tertiaryLabel : APPLE_LIGHT.label },
          ]}
          numberOfLines={2}
        >
          <HighlightedTitle title={topic.title} color={colors.brand} />
        </Text>
        {!topic.repliesUnknown ? (
          <View style={styles.replyMetric}>
            <Text
              style={[
                styles.replyCount,
                tabularNums,
                showAsRead ? styles.replyCountRead : null,
              ]}
            >
              {formatCount(topic.replies)}
            </Text>
            <Text style={styles.replyUnit}>回</Text>
          </View>
        ) : null}
      </View>

      {/* 第 2 层：1 行精简胶囊徽章（最多 2~3 个，无徽章时不占位） */}
      {hasBadges ? (
        <View style={styles.layer2}>
          {topic.node ? (
            onPressNode ? (
              <Pressable
                hitSlop={6}
                onPress={() => {
                  if (isDrawerGestureBlockingTap()) return;
                  if (topic.node?.name) {
                    void Haptics.selectionAsync();
                    onPressNode(topic.node.name);
                  }
                }}
              >
                <PillBadge label={topic.node.title || topic.node.name} variant="blue" />
              </Pressable>
            ) : (
              <PillBadge label={topic.node.title || topic.node.name} variant="blue" />
            )
          ) : null}
          {topic.isPinned ? <PillBadge label="置顶" variant="orange" /> : null}
          {topic.isLocked ? (
            <PillBadge
              label={topic.requiredReadingLevel ? `Lv.${topic.requiredReadingLevel}` : '权限'}
              variant="red"
              numeric
            />
          ) : null}
          {showAuthorBadge && topic.member?.username ? (
            <PillBadge label={topic.member.username} variant="neutral" />
          ) : null}
        </View>
      ) : null}

      {/* 第 3 层：极简副信息（单行截断，无内容时不占位） */}
      {previewText || metaLine || topic.member?.username ? (
        <Text style={[styles.layer3, tabularNums]} numberOfLines={1} ellipsizeMode="tail">
          {previewText || metaLine || topic.member?.username}
        </Text>
      ) : null}
    </HigCard>
  );
}

const styles = StyleSheet.create({
  card: {
    marginHorizontal: 16,
    marginVertical: 5,
    paddingHorizontal: 16,
    paddingVertical: 14,
    gap: 8,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  layer1: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 9,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginTop: 7,
  },
  title: {
    flex: 1,
    fontSize: 16,
    fontWeight: '600',
    lineHeight: 22,
  },
  replyMetric: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 1,
    paddingTop: 2,
  },
  replyCount: {
    fontSize: 15,
    fontWeight: '700',
    color: APPLE_LIGHT.label,
  },
  replyCountRead: {
    color: APPLE_LIGHT.secondaryLabel,
  },
  replyUnit: {
    fontSize: 11,
    fontWeight: '500',
    color: APPLE_LIGHT.tertiaryLabel,
  },
  layer2: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'nowrap',
    overflow: 'hidden',
    gap: 6,
    paddingLeft: 17,
  },
  layer3: {
    fontSize: 12.5,
    fontWeight: '400',
    color: APPLE_LIGHT.secondaryLabel,
    paddingLeft: 17,
    lineHeight: 17,
  },
});
