import Ionicons from '@react-native-vector-icons/ionicons';
import { noop, useQueryClient } from '@tanstack/react-query';
import * as Haptics from 'expo-haptics';
import { router, Stack } from 'expo-router';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Platform,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { useAllNodes, type NodeSummary } from '@/api';
import { nodeDetailOptions } from '@/api/readingQueries';
import { EmptyState } from '@/components/EmptyState';
import {
  HigCard,
  HigScreen,
  HigSegmentedControl,
  MetricStrip,
  PillBadge,
  PrimaryButton,
} from '@/components/hig';
import { getIosNativeFormScreenOptions } from '@/components/settings/SettingsRows';
import { useHasVisitedScreen } from '@/hooks/useHasVisitedScreen';
import { useAuth } from '@/store/AuthProvider';
import { useNodeHistory } from '@/store/NodeHistoryProvider';
import { APPLE_LIGHT, tabularNums } from '@/theme/tokens';
import { isDrawerGestureBlockingTap } from '@/utils/drawerGestureGuard';
import { formatCount } from '@/utils/format';
import { subscribeTabRetap } from '@/utils/homeTabRetapBus';

type HigNodeGroupKey = 'all' | 'discuss' | 'tech' | 'market';

const GROUP_OPTIONS = [
  { key: 'all', label: '全部' },
  { key: 'discuss', label: '交流' },
  { key: 'tech', label: '技术' },
  { key: 'market', label: '情报' },
] as const;

const GROUP_SLUGS: Record<Exclude<HigNodeGroupKey, 'all'>, Set<string>> = {
  discuss: new Set(['daily', 'life', 'photo-share', 'award', 'inside', 'sandbox', 'meaningless']),
  tech: new Set(['tech', 'dev', 'review']),
  market: new Set(['info', 'trade', 'carpool', 'promotion', 'expose']),
};

export interface HigNodesOverviewProps {
  mode?: 'screen' | 'split-primary';
  selectedNodeName?: string | null;
  onSelectNode?: (node: NodeSummary) => void;
}

/**
 * Apple HIG 极简浅色风节点总览页：
 * - 顶部 3 列实时指标条（总版块 / 最近访问 / 当前展示）
 * - 4 项紧凑 SegmentedControl（适配 360dp 窄屏）
 * - Apple Health 风格 2 列实时总览卡网格（flexBasis: '46%', flexGrow: 1, maxWidth: '49%'）
 */
export function HigNodesOverview({
  mode = 'screen',
  selectedNodeName = null,
  onSelectNode,
}: HigNodesOverviewProps) {
  const isSplitPrimary = mode === 'split-primary';
  const { hasWebSession, accountKey, isHydrated } = useAuth();
  const queryClient = useQueryClient();
  const { hasVisited } = useHasVisitedScreen(`${accountKey}|${hasWebSession ? 1 : 0}`);
  const { items: nodeHistoryItems } = useNodeHistory();
  const [group, setGroup] = useState<HigNodeGroupKey>('all');
  const [query, setQuery] = useState('');
  const [refreshing, setRefreshing] = useState(false);
  const scrollRef = useRef<ScrollView | null>(null);

  useEffect(() => {
    if (isSplitPrimary) return;
    return subscribeTabRetap('nodes', () => {
      scrollRef.current?.scrollTo({ y: 0, animated: true });
    });
  }, [isSplitPrimary]);

  const { data: allNodesData, isLoading, error, refetch } = useAllNodes(hasVisited);
  const allNodes = useMemo(() => allNodesData ?? [], [allNodesData]);

  const filteredNodes = useMemo(() => {
    const q = query.trim().toLowerCase();
    return allNodes.filter((node) => {
      if (q.length > 0) {
        return (
          node.title.toLowerCase().includes(q) ||
          node.name.toLowerCase().includes(q) ||
          Boolean(node.header && node.header.toLowerCase().includes(q))
        );
      }
      if (group === 'all') return true;
      return GROUP_SLUGS[group].has(node.name.toLowerCase());
    });
  }, [allNodes, group, query]);

  const handleOpenNode = useCallback(
    (node: NodeSummary) => {
      if (isDrawerGestureBlockingTap()) return;
      void Haptics.selectionAsync();
      if (isHydrated) {
        void queryClient.query(nodeDetailOptions(queryClient, node, { hasWebSession })).catch(noop);
      }
      if (isSplitPrimary && onSelectNode) {
        onSelectNode(node);
        return;
      }
      router.push({ pathname: '/node/[name]', params: { name: node.name } });
    },
    [hasWebSession, isHydrated, isSplitPrimary, onSelectNode, queryClient],
  );

  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      await refetch();
    } finally {
      setRefreshing(false);
    }
  }, [refetch]);

  return (
    <HigScreen padded={false}>
      {!isSplitPrimary ? (
        <Stack.Screen
          options={
            Platform.OS === 'ios'
              ? getIosNativeFormScreenOptions('节点', false)
              : { title: '节点' }
          }
        />
      ) : null}
      <ScrollView
        ref={scrollRef}
        contentInsetAdjustmentBehavior="automatic"
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => void handleRefresh()}
            tintColor={APPLE_LIGHT.blue}
          />
        }
      >
        {/* 实时总览指标条 */}
        <HigCard style={styles.overviewCard}>
          <View style={styles.overviewHeader}>
            <Text style={styles.overviewTitle}>版块总览</Text>
            <PillBadge label="Apple HIG" variant="blue" />
          </View>
          <MetricStrip
            items={[
              { label: '全部版块', value: allNodes.length, tone: 'blue' },
              { label: '最近常逛', value: nodeHistoryItems.length, tone: 'green' },
              { label: '当前显示', value: filteredNodes.length },
            ]}
          />
        </HigCard>

        {/* 紧凑搜索 + 4 项分段器 */}
        <View style={styles.searchBox}>
          <Ionicons name="search" size={16} color={APPLE_LIGHT.tertiaryLabel} />
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="搜索版块名称或标识"
            placeholderTextColor={APPLE_LIGHT.tertiaryLabel}
            style={styles.searchInput}
          />
          {query.length > 0 ? (
            <Pressable
              hitSlop={8}
              accessibilityRole="button"
              accessibilityLabel="清空搜索"
              onPress={() => setQuery('')}
            >
              <Ionicons name="close-circle" size={16} color={APPLE_LIGHT.tertiaryLabel} />
            </Pressable>
          ) : null}
        </View>

        <HigSegmentedControl
          accessibilityLabel="版块分类"
          options={GROUP_OPTIONS}
          value={group}
          onChange={setGroup}
        />

        {/* 2 列实时总览卡网格 */}
        {isLoading && allNodes.length === 0 ? (
          <View style={styles.centerBox}>
            <ActivityIndicator size="small" color={APPLE_LIGHT.blue} />
          </View>
        ) : error && allNodes.length === 0 ? (
          <View style={styles.errorWrap}>
            <EmptyState
              icon="alert-circle-outline"
              title="加载版块失败"
              description="网络异常，请重试"
            />
            <PrimaryButton
              title="重新加载"
              compact
              variant="blue"
              onPress={() => void handleRefresh()}
            />
          </View>
        ) : filteredNodes.length === 0 ? (
          <EmptyState icon="grid-outline" title="没有匹配的版块" description="换个关键词试试" />
        ) : (
          <View style={styles.grid}>
            {filteredNodes.map((node) => {
              const isSelected =
                selectedNodeName?.toLowerCase() === node.name.toLowerCase();
              const hasTopicCount = typeof node.topics === 'number';
              const metricLabel = hasTopicCount
                ? formatCount(node.topics as number)
                : `/${node.name}`;
              return (
                <HigCard
                  key={node.name}
                  onPress={() => handleOpenNode(node)}
                  style={[styles.gridCard, isSelected ? styles.gridCardSelected : null]}
                >
                  <View style={styles.gridCardTop}>
                    <Text style={styles.nodeTitle} numberOfLines={1}>
                      {node.title || node.name}
                    </Text>
                    <Ionicons
                      name="chevron-forward"
                      size={15}
                      color={APPLE_LIGHT.tertiaryLabel}
                    />
                  </View>
                  <Text
                    style={[
                      hasTopicCount ? styles.nodeMetric : styles.nodeSlugMetric,
                      tabularNums,
                    ]}
                    numberOfLines={1}
                  >
                    {metricLabel}
                  </Text>
                  <Text style={styles.nodeSummary} numberOfLines={1}>
                    {node.header?.trim() || (hasTopicCount ? `/${node.name}` : '点击进入版块')}
                  </Text>
                </HigCard>
              );
            })}
          </View>
        )}
      </ScrollView>
    </HigScreen>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 32,
    gap: 12,
  },
  overviewCard: {
    gap: 12,
    padding: 14,
  },
  overviewHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  overviewTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: APPLE_LIGHT.label,
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: APPLE_LIGHT.surface,
    borderRadius: 12,
    borderCurve: 'continuous',
    paddingHorizontal: 12,
    height: 40,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: APPLE_LIGHT.label,
    paddingVertical: 0,
  },
  centerBox: {
    paddingVertical: 40,
    alignItems: 'center',
  },
  errorWrap: {
    alignItems: 'center',
    gap: 10,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  gridCard: {
    flexBasis: '46%',
    flexGrow: 1,
    maxWidth: '49%',
    padding: 14,
    gap: 6,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  gridCardSelected: {
    backgroundColor: APPLE_LIGHT.blueTint,
    borderColor: 'rgba(0, 122, 255, 0.35)',
  },
  gridCardTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 4,
  },
  nodeTitle: {
    flex: 1,
    fontSize: 15,
    fontWeight: '600',
    color: APPLE_LIGHT.label,
  },
  nodeMetric: {
    fontSize: 22,
    fontWeight: '700',
    letterSpacing: -0.4,
    color: APPLE_LIGHT.label,
  },
  nodeSlugMetric: {
    fontSize: 15,
    fontWeight: '600',
    color: APPLE_LIGHT.blue,
  },
  nodeSummary: {
    fontSize: 12,
    color: APPLE_LIGHT.secondaryLabel,
  },
});
