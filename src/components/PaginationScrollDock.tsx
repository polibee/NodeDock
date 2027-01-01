import Ionicons from '@react-native-vector-icons/ionicons';
import * as Haptics from 'expo-haptics';
import React, { useState } from 'react';
import {
  Alert,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';

import { BottomSheetModal, PrimaryButton } from '@/components/hig';
import { useAppTheme } from '@/theme/ThemeProvider';
import { APPLE_LIGHT, appleLightCardShadow, tabularNums } from '@/theme/tokens';

export interface PaginationScrollDockProps {
  /** 是否显示分页胶囊（例如总页数 > 1 或列表支持翻页） */
  showPagination?: boolean;
  /** 当前页码（1-indexed） */
  currentPage: number;
  /** 总页数（未知时传 undefined，如无限流首页） */
  totalPages?: number;
  /** 是否有下一页（当 totalPages 未知时用于判断下一页按钮是否可用） */
  hasNextPage?: boolean;
  /** 是否正在加载翻页 */
  isLoadingPage?: boolean;
  /** 切换到指定页码 */
  onChangePage?: (page: number) => void;
  /** 是否显示回到顶部按钮 */
  showScrollTop?: boolean;
  /** 点击回到顶部 */
  onScrollToTop?: () => void;
  /** 距离底部的偏移量（避开底部 TabBar 或回复输入栏） */
  bottomOffset?: number;
  style?: StyleProp<ViewStyle>;
}

/**
 * 通用轻量悬浮分页 + 回到顶部停靠栏：
 * - 右下角悬浮，不占用列表正常空间、不破坏原有无限滚动
 * - 自动适配「原版（浅色/深色）」与「Apple 极简」两种界面风格
 * - 点击页码胶囊可弹出快速跳页 BottomSheet 输入任意页码直达
 */
export function PaginationScrollDock({
  showPagination = false,
  currentPage,
  totalPages,
  hasNextPage = true,
  isLoadingPage = false,
  onChangePage,
  showScrollTop = false,
  onScrollToTop,
  bottomOffset = 20,
  style,
}: PaginationScrollDockProps) {
  const { colors, isAppleLight } = useAppTheme();
  const [jumpModalVisible, setJumpModalVisible] = useState(false);
  const [pageInput, setPageInput] = useState(String(currentPage));

  if (!showPagination && !showScrollTop) {
    return null;
  }

  const safeCurrent = Math.max(1, Math.floor(currentPage));
  const safeTotal =
    typeof totalPages === 'number' && totalPages > 0 ? Math.floor(totalPages) : undefined;
  const canPrev = safeCurrent > 1 && !isLoadingPage;
  const canNext = (safeTotal ? safeCurrent < safeTotal : hasNextPage) && !isLoadingPage;

  const surfaceBg = isAppleLight
    ? APPLE_LIGHT.surface
    : colors.isDark
      ? 'rgba(39, 39, 41, 0.94)'
      : 'rgba(255, 255, 255, 0.95)';
  const borderColor = isAppleLight ? APPLE_LIGHT.separator : colors.divider;
  const primaryText = isAppleLight ? APPLE_LIGHT.label : colors.textPrimary;
  const disabledIcon = isAppleLight ? APPLE_LIGHT.surfaceMuted : colors.textTertiary;

  const handleOpenJump = () => {
    if (!onChangePage) return;
    void Haptics.selectionAsync();
    setPageInput(String(safeCurrent));
    setJumpModalVisible(true);
  };

  const handleSubmitJump = () => {
    if (!onChangePage) return;
    const parsed = parseInt(pageInput.trim(), 10);
    if (!Number.isFinite(parsed) || parsed < 1) {
      Alert.alert('页码无效', '请输入大于等于 1 的整数页码');
      return;
    }
    const clamped = safeTotal ? Math.min(parsed, safeTotal) : parsed;
    setJumpModalVisible(false);
    if (clamped !== safeCurrent) {
      void Haptics.selectionAsync();
      onChangePage(clamped);
    }
  };

  return (
    <>
      <View pointerEvents="box-none" style={[styles.dock, { bottom: bottomOffset }, style]}>
        {showPagination && onChangePage ? (
          <View
            style={[
              styles.pagePill,
              isAppleLight ? appleLightCardShadow : styles.defaultShadow,
              { backgroundColor: surfaceBg, borderColor },
            ]}
          >
            <Pressable
              hitSlop={6}
              disabled={!canPrev}
              accessibilityRole="button"
              accessibilityLabel="上一页"
              onPress={() => {
                if (!canPrev) return;
                void Haptics.selectionAsync();
                onChangePage(safeCurrent - 1);
              }}
              style={({ pressed }) => [styles.pageArrowBtn, pressed && canPrev && styles.pressed]}
            >
              <Ionicons
                name="chevron-back"
                size={16}
                color={canPrev ? primaryText : disabledIcon}
              />
            </Pressable>

            <Pressable
              hitSlop={4}
              accessibilityRole="button"
              accessibilityLabel={`当前第 ${safeCurrent} 页，点击跳转到指定页`}
              onPress={handleOpenJump}
              style={({ pressed }) => [styles.pageCenterBtn, pressed && styles.pressed]}
            >
              <Text style={[styles.pageLabel, tabularNums, { color: primaryText }]} numberOfLines={1}>
                {safeTotal ? `${safeCurrent} / ${safeTotal}` : `第 ${safeCurrent} 页`}
              </Text>
            </Pressable>

            <Pressable
              hitSlop={6}
              disabled={!canNext}
              accessibilityRole="button"
              accessibilityLabel="下一页"
              onPress={() => {
                if (!canNext) return;
                void Haptics.selectionAsync();
                onChangePage(safeCurrent + 1);
              }}
              style={({ pressed }) => [styles.pageArrowBtn, pressed && canNext && styles.pressed]}
            >
              <Ionicons
                name="chevron-forward"
                size={16}
                color={canNext ? primaryText : disabledIcon}
              />
            </Pressable>
          </View>
        ) : null}

        {showScrollTop && onScrollToTop ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="回到顶部"
            onPress={() => {
              void Haptics.selectionAsync();
              onScrollToTop();
            }}
            style={({ pressed }) => [
              styles.topBtn,
              isAppleLight ? appleLightCardShadow : styles.defaultShadow,
              { backgroundColor: surfaceBg, borderColor },
              pressed && styles.topBtnPressed,
            ]}
          >
            <Ionicons name="arrow-up" size={18} color={colors.brand} />
          </Pressable>
        ) : null}
      </View>

      <BottomSheetModal
        visible={jumpModalVisible}
        title="跳转到指定页"
        subtitle={safeTotal ? `请输入 1 ~ ${safeTotal} 之间的页码` : '请输入目标页码（从 1 开始）'}
        onClose={() => setJumpModalVisible(false)}
        footer={
          <View style={styles.sheetActions}>
            {safeCurrent > 1 ? (
              <PrimaryButton
                title="回第 1 页"
                variant="neutral"
                compact
                onPress={() => {
                  setJumpModalVisible(false);
                  onChangePage?.(1);
                }}
              />
            ) : null}
            {safeTotal && safeCurrent < safeTotal ? (
              <PrimaryButton
                title={`末页 (${safeTotal})`}
                variant="neutral"
                compact
                onPress={() => {
                  setJumpModalVisible(false);
                  onChangePage?.(safeTotal);
                }}
              />
            ) : null}
            <PrimaryButton
              title="跳转"
              variant="blue"
              compact
              style={styles.sheetConfirmBtn}
              onPress={handleSubmitJump}
            />
          </View>
        }
      >
        <TextInput
          value={pageInput}
          onChangeText={(text) => setPageInput(text.replace(/[^0-9]/g, ''))}
          keyboardType="number-pad"
          returnKeyType="go"
          autoFocus
          selectTextOnFocus
          onSubmitEditing={handleSubmitJump}
          placeholder="输入页码"
          placeholderTextColor={isAppleLight ? APPLE_LIGHT.tertiaryLabel : colors.textTertiary}
          style={[
            styles.jumpInput,
            tabularNums,
            {
              backgroundColor: isAppleLight ? APPLE_LIGHT.bg : colors.surface2,
              color: primaryText,
            },
          ]}
        />
      </BottomSheetModal>
    </>
  );
}

const styles = StyleSheet.create({
  dock: {
    position: 'absolute',
    right: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    zIndex: 20,
  },
  pagePill: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 38,
    borderRadius: 999,
    borderWidth: StyleSheet.hairlineWidth,
    paddingHorizontal: 4,
  },
  pageArrowBtn: {
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pageCenterBtn: {
    paddingHorizontal: 8,
    height: 30,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pageLabel: {
    fontSize: 12.5,
    fontWeight: '600',
  },
  topBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    borderWidth: StyleSheet.hairlineWidth,
    alignItems: 'center',
    justifyContent: 'center',
  },
  topBtnPressed: {
    transform: [{ scale: 0.94 }],
    opacity: 0.85,
  },
  pressed: {
    opacity: 0.6,
  },
  defaultShadow: {
    shadowColor: '#000000',
    shadowOpacity: 0.1,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 3,
  },
  jumpInput: {
    height: 44,
    borderRadius: 12,
    borderCurve: 'continuous',
    backgroundColor: APPLE_LIGHT.bg,
    paddingHorizontal: 14,
    fontSize: 16,
    fontWeight: '600',
    color: APPLE_LIGHT.label,
  },
  sheetActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  sheetConfirmBtn: {
    flex: 1,
  },
});
