import { useQueryClient } from '@tanstack/react-query';
import Constants from 'expo-constants';
import * as Haptics from 'expo-haptics';
import { router, Stack, useFocusEffect } from 'expo-router';
import React, { useCallback, useState } from 'react';
import { Alert, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';

import { useCurrentMember } from '@/api';
import { AvatarImage } from '@/components/AvatarImage';
import {
  GroupedRow,
  HigCard,
  HigScreen,
  HigSegmentedControl,
  InsetGroupedSection,
  MetricStrip,
  PillBadge,
  PrimaryButton,
} from '@/components/hig';
import { getIosNativeFormScreenOptions } from '@/components/settings/SettingsRows';
import { useHasVisitedScreen } from '@/hooks/useHasVisitedScreen';
import { useAuth } from '@/store/AuthProvider';
import { useModeration } from '@/store/ModerationProvider';
import {
  useAppTheme,
  type FontSizeMode,
  type ThemeMode,
  type UiStyle,
  type ViewMode,
} from '@/theme/ThemeProvider';
import { APPLE_LIGHT } from '@/theme/tokens';
import { matchMemberForUsername } from '@/utils/memberProfilePolicy';
import { formatBytes, inspectAppStorage } from '@/utils/storageCache';
import { toastSuccess } from '@/utils/toast';

const UI_STYLE_OPTIONS: readonly { key: UiStyle; label: string }[] = [
  { key: 'default', label: '原版界面' },
  { key: 'apple-hig', label: 'Apple 极简' },
];

const THEME_MODE_OPTIONS: readonly { key: ThemeMode; label: string }[] = [
  { key: 'system', label: '跟随' },
  { key: 'light', label: '浅色' },
  { key: 'dark', label: '深色' },
  { key: 'apple-light', label: '极简浅' },
];

const VIEW_MODE_OPTIONS: readonly { key: ViewMode; label: string }[] = [
  { key: 'card', label: '卡片视图' },
  { key: 'classic', label: '经典紧凑' },
];

const FONT_SIZE_OPTIONS: readonly { key: FontSizeMode; label: string }[] = [
  { key: 'small', label: '小' },
  { key: 'standard', label: '标准' },
  { key: 'large', label: '大' },
  { key: 'xlarge', label: '特大' },
];

/**
 * Apple HIG 极简浅色风「我的 / 设置」页：
 * 随时可通过顶部「界面风格」一键切回原版界面，原版代码零修改。
 */
export function HigSettingsScreen({ title = '我的' }: { title?: string } = {}) {
  const {
    uiStyle,
    setUiStyle,
    themeMode,
    setThemeMode,
    viewMode,
    setViewMode,
    fontSizeMode,
    setFontSizeMode,
  } = useAppTheme();
  const { isAuthenticated, webSession, logout } = useAuth();
  const { hasVisited } = useHasVisitedScreen();
  const { data: rawMember } = useCurrentMember({ enabled: hasVisited });
  const member = matchMemberForUsername(rawMember, webSession?.username);
  const { blockedUsers, hiddenTopics } = useModeration();
  const queryClient = useQueryClient();
  const [cacheSizeLabel, setCacheSizeLabel] = useState('计算中...');

  const appVersion = Constants.expoConfig?.version ?? '';
  const buildNumber = Platform.select({
    ios: Constants.expoConfig?.ios?.buildNumber,
    android:
      Constants.expoConfig?.android?.versionCode != null
        ? String(Constants.expoConfig.android.versionCode)
        : undefined,
    default: undefined,
  });
  const versionDisplay = appVersion
    ? buildNumber
      ? `v${appVersion} (${buildNumber})`
      : `v${appVersion}`
    : '—';

  useFocusEffect(
    useCallback(() => {
      setCacheSizeLabel(formatBytes(inspectAppStorage(queryClient).clearableBytes));
    }, [queryClient]),
  );

  const handleLogout = () => {
    Alert.alert('退出登录', '确定要退出当前账号并清除本地登录态与缓存吗？', [
      { text: '取消', style: 'cancel' },
      {
        text: '退出登录',
        style: 'destructive',
        onPress: async () => {
          await logout();
          toastSuccess('已退出登录');
        },
      },
    ]);
  };

  const resolvedRank = member?.rank ?? webSession?.rank;
  const resolvedCoin = member?.coin ?? webSession?.coin;

  return (
    <HigScreen padded={false}>
      <Stack.Screen
        options={
          Platform.OS === 'ios'
            ? getIosNativeFormScreenOptions(title, false)
            : { title }
        }
      />
      <ScrollView
        contentInsetAdjustmentBehavior="automatic"
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* 账号实时总览卡 */}
        <HigCard
          onPress={
            isAuthenticated
              ? () => {
                  void Haptics.selectionAsync();
                  router.push('/profile');
                }
              : undefined
          }
          style={styles.profileCard}
        >
          <View style={styles.profileRow}>
            <AvatarImage uri={member?.avatar ?? webSession?.avatar} style={styles.avatar} />
            <View style={styles.profileMeta}>
              <View style={styles.profileNameRow}>
                <Text style={styles.profileName} numberOfLines={1}>
                  {isAuthenticated ? (member?.username ?? webSession?.username ?? '已登录') : '游客模式'}
                </Text>
                <PillBadge
                  label={isAuthenticated ? '在线' : '只读'}
                  variant={isAuthenticated ? 'green' : 'neutral'}
                />
              </View>
              <Text style={styles.profileSub} numberOfLines={1}>
                {isAuthenticated ? '点击查看个人主页与主题记录' : '登录后可签到、发帖与同步消息'}
              </Text>
            </View>
          </View>

          <MetricStrip
            items={[
              {
                label: '等级',
                value: resolvedRank !== undefined ? `Lv.${resolvedRank}` : '—',
                tone: 'blue',
              },
              {
                label: '鸡腿',
                value: resolvedCoin !== undefined ? resolvedCoin : '—',
                tone: 'orange',
              },
              {
                label: '屏蔽项',
                value: blockedUsers.length + hiddenTopics.length,
              },
            ]}
          />

          {!isAuthenticated ? (
            <PrimaryButton
              title="登录 NodeSeek"
              variant="blue"
              onPress={() => router.push('/web-signin')}
            />
          ) : null}
        </HigCard>

        {/* 界面风格与外观 */}
        <InsetGroupedSection
          title="界面风格"
          footer="可随时在「原版界面」与「Apple 极简」之间自由切换，不影响原版任何功能与配置。"
        >
          <View style={styles.controlRow}>
            <Text style={styles.controlLabel}>界面风格</Text>
            <HigSegmentedControl
              accessibilityLabel="界面风格"
              options={UI_STYLE_OPTIONS}
              value={uiStyle}
              onChange={setUiStyle}
            />
          </View>

          <View style={styles.controlRow}>
            <Text style={styles.controlLabel}>原版主题模式（切回原版时生效）</Text>
            <HigSegmentedControl
              accessibilityLabel="主题模式"
              options={THEME_MODE_OPTIONS}
              value={themeMode}
              onChange={setThemeMode}
            />
          </View>

          <View style={styles.controlRow}>
            <Text style={styles.controlLabel}>原版列表排版（切回原版时生效）</Text>
            <HigSegmentedControl
              accessibilityLabel="原版列表排版"
              options={VIEW_MODE_OPTIONS}
              value={viewMode}
              onChange={setViewMode}
            />
          </View>

          <View style={styles.controlRow}>
            <Text style={styles.controlLabel}>文字大小</Text>
            <HigSegmentedControl
              accessibilityLabel="文字大小"
              options={FONT_SIZE_OPTIONS}
              value={fontSizeMode}
              onChange={setFontSizeMode}
            />
          </View>
        </InsetGroupedSection>

        {/* 常用工具与数据 */}
        <InsetGroupedSection title="内容与管理">
          <GroupedRow
            title="首页标签管理"
            subtitle="自定义首页展示的版块顺序"
            onPress={() => router.push('/edit-tabs')}
          />
          <GroupedRow
            title="应用图标"
            onPress={() => router.push('/app-icon')}
          />
          <GroupedRow
            title="存储与缓存"
            value={cacheSizeLabel}
            onPress={() => router.push('/storage')}
          />
          <GroupedRow
            title="屏蔽与过滤"
            value={`${blockedUsers.length + hiddenTopics.length}`}
            onPress={() => router.push('/moderation')}
          />
          <GroupedRow
            title="关键词提醒"
            onPress={() => router.push('/keyword-alerts')}
          />
        </InsetGroupedSection>

        {/* 关于 */}
        <InsetGroupedSection title="关于">
          <GroupedRow
            title="版本信息"
            value={versionDisplay}
            onPress={() => router.push('/about')}
          />
          <GroupedRow
            title="隐私与条款"
            onPress={() => router.push('/legal')}
          />
          <GroupedRow
            title="意见反馈"
            onPress={() => router.push('/feedback')}
          />
        </InsetGroupedSection>

        {isAuthenticated ? (
          <PrimaryButton title="退出登录" variant="red" onPress={handleLogout} />
        ) : null}
      </ScrollView>
    </HigScreen>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 36,
  },
  profileCard: {
    gap: 14,
    marginBottom: 18,
  },
  profileRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
  },
  profileMeta: {
    flex: 1,
    minWidth: 0,
    gap: 3,
  },
  profileNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  profileName: {
    fontSize: 17,
    fontWeight: '700',
    color: APPLE_LIGHT.label,
    flexShrink: 1,
  },
  profileSub: {
    fontSize: 12.5,
    color: APPLE_LIGHT.secondaryLabel,
  },
  controlRow: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 8,
  },
  controlLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: APPLE_LIGHT.secondaryLabel,
  },
});
