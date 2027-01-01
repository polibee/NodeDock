import { queryKeys } from '@/api/queryKeys';
import { parseSignatureSegments } from '@/components/topic-detail/UserSignature';
import { STORAGE_KEYS } from '@/store/storage';
import {
  APPLE_LIGHT,
  APPLE_LIGHT_METRICS,
  appleLightCardShadow,
  appleLightColors,
  lightColors,
  resolveAccentColors,
  tabularNums,
} from '@/theme/tokens';

describe('Apple HIG light theme tokens', () => {
  it('defines dedicated storage key for uiStyle without clobbering themeMode', () => {
    expect(STORAGE_KEYS.UI_STYLE).toBe('ns2_ui_style_v1');
    expect(STORAGE_KEYS.THEME_MODE).toBe('ns2_theme_mode');
    expect(STORAGE_KEYS.UI_STYLE).not.toBe(STORAGE_KEYS.THEME_MODE);
  });

  it('defines Apple grouped light palette and metrics', () => {
    expect(APPLE_LIGHT.bg).toBe('#F2F2F7');
    expect(APPLE_LIGHT.surface).toBe('#FFFFFF');
    expect(APPLE_LIGHT.blue).toBe('#007AFF');
    expect(APPLE_LIGHT.separator).toBe('rgba(60, 60, 67, 0.12)');

    expect(appleLightColors.isDark).toBe(false);
    expect(appleLightColors.canvas).toBe('#F2F2F7');
    expect(appleLightColors.card).toBe('#FFFFFF');
    expect(appleLightColors.surface2).toBe('#E5E5EA');
    expect(appleLightColors.textPrimary).toBe('#000000');
    expect(appleLightColors.brand).toBe('#007AFF');
    expect(appleLightColors.link).toBe('#007AFF');

    expect(APPLE_LIGHT_METRICS.cardRadius).toBe(18);
    expect(APPLE_LIGHT_METRICS.cardPressScale).toBe(0.992);
    expect(appleLightCardShadow.shadowOpacity).toBe(0.04);
    expect(tabularNums.fontVariant).toEqual(['tabular-nums']);
  });

  it('uses Apple Blue for default accent in apple-light while preserving custom accents', () => {
    const defaultApple = resolveAccentColors('default', false, {
      defaultLightBrand: APPLE_LIGHT.blue,
      defaultLightPressed: APPLE_LIGHT.bluePressed,
    });
    expect(defaultApple.brand).toBe('#007AFF');
    expect(defaultApple.brandPressed).toBe('#0062CC');

    const presetGreen = resolveAccentColors('green', false, {
      defaultLightBrand: APPLE_LIGHT.blue,
      defaultLightPressed: APPLE_LIGHT.bluePressed,
    });
    expect(presetGreen.brand).toBe('#07C160');

    const customHex = resolveAccentColors('#2E8B57', false, {
      defaultLightBrand: APPLE_LIGHT.blue,
      defaultLightPressed: APPLE_LIGHT.bluePressed,
    });
    expect(customHex.brand).toBe('#2E8B57');
  });

  it('keeps standard lightColors unchanged', () => {
    expect(lightColors.canvas).toBe('#F6F7F8');
    expect(lightColors.textPrimary).toBe('#1A1A1B');
    const defaultStandard = resolveAccentColors('default', false);
    expect(defaultStandard.brand).toBe('#333344');
  });

  it('preserves default feed and nodeTopics queryKeys when anchorPage is 1', () => {
    expect(queryKeys.feed('latest', true)).toEqual(['ns2', 'feed', 'latest', 'authed']);
    expect(queryKeys.feed('latest', true, 'replyTime', 1)).toEqual([
      'ns2',
      'feed',
      'latest',
      'authed',
    ]);
    expect(queryKeys.feed('latest', true, 'replyTime', 3)).toEqual([
      'ns2',
      'feed',
      'latest',
      'authed',
      'anchor',
      3,
    ]);

    expect(queryKeys.nodeTopics('tech', false)).toEqual(['ns2', 'node', 'tech', 'topics', 'anon']);
    expect(queryKeys.nodeTopics('tech', false, 'replyTime', 2)).toEqual([
      'ns2',
      'node',
      'tech',
      'topics',
      'anon',
      'anchor',
      2,
    ]);
  });

  it('parses HTML anchors, markdown links, and bare URLs in user signatures', () => {
    const htmlSegments = parseSignatureSegments(
      '<p>我的博客：<a href="https://example.com/?a=1&amp;b=2">点击访问</a> 欢迎交流</p>',
    );
    expect(htmlSegments).toEqual([
      { type: 'text', text: '我的博客：' },
      { type: 'link', text: '点击访问', url: 'https://example.com/?a=1&b=2' },
      { type: 'text', text: ' 欢迎交流' },
    ]);

    const mdAndBare = parseSignatureSegments(
      '推荐 [NodeSeek](/post-123-1) 或 https://nodeseek.com/categories/tech。',
    );
    expect(mdAndBare).toEqual([
      { type: 'text', text: '推荐 ' },
      { type: 'link', text: 'NodeSeek', url: '/post-123-1' },
      { type: 'text', text: ' 或 ' },
      {
        type: 'link',
        text: 'https://nodeseek.com/categories/tech',
        url: 'https://nodeseek.com/categories/tech',
      },
      { type: 'text', text: '。' },
    ]);

    const badgeLinks = parseSignatureSegments(
      '<a href="https://status.example.com"><img src="https://img.example.com/a.svg" alt="探针监控" /></a> [![VPS优惠](https://img.example.com/b.png)](https://aff.example.com)',
    );
    expect(badgeLinks).toEqual([
      { type: 'link', text: '探针监控', url: 'https://status.example.com' },
      { type: 'text', text: ' ' },
      { type: 'link', text: 'VPS优惠', url: 'https://aff.example.com' },
    ]);
  });
});
