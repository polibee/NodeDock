import React from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useAppTheme } from '@/theme/ThemeProvider';
import { APPLE_LIGHT, APPLE_LIGHT_METRICS } from '@/theme/tokens';

export interface BottomSheetModalProps {
  visible: boolean;
  title?: string;
  subtitle?: string;
  onClose: () => void;
  children: React.ReactNode;
  footer?: React.ReactNode;
}

/**
 * Apple HIG 轻量底部弹窗：
 * 顶部 24px 圆角 + 38×5px 拖拽条 + KeyboardAvoidingView 防软键盘遮挡 + 动态安全区底部留白。
 */
export function BottomSheetModal({
  visible,
  title,
  subtitle,
  onClose,
  children,
  footer,
}: BottomSheetModalProps) {
  const insets = useSafeAreaInsets();
  const { colors, isAppleLight } = useAppTheme();

  const sheetBg = isAppleLight ? APPLE_LIGHT.surface : colors.card;
  const grabberBg = isAppleLight ? APPLE_LIGHT.surfaceMuted : colors.divider;
  const titleColor = isAppleLight ? APPLE_LIGHT.label : colors.textPrimary;
  const subtitleColor = isAppleLight ? APPLE_LIGHT.secondaryLabel : colors.textSecondary;

  return (
    <Modal
      visible={visible}
      transparent
      statusBarTranslucent
      animationType="fade"
      onRequestClose={onClose}
    >
      <KeyboardAvoidingView
        style={styles.backdrop}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <Pressable
          style={StyleSheet.absoluteFill}
          accessibilityRole="button"
          accessibilityLabel="关闭弹窗"
          onPress={onClose}
        />
        <View
          accessibilityViewIsModal
          style={[
            styles.sheet,
            {
              backgroundColor: sheetBg,
              paddingBottom: Math.max(insets.bottom, 14) + 8,
            },
          ]}
        >
          <View style={[styles.grabber, { backgroundColor: grabberBg }]} />
          {title ? (
            <View style={styles.header}>
              <Text style={[styles.title, { color: titleColor }]}>{title}</Text>
              {subtitle ? (
                <Text style={[styles.subtitle, { color: subtitleColor }]}>{subtitle}</Text>
              ) : null}
            </View>
          ) : null}
          <ScrollView
            style={styles.scroll}
            contentContainerStyle={styles.scrollContent}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            {children}
          </ScrollView>
          {footer ? <View style={styles.footer}>{footer}</View> : null}
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.36)',
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: APPLE_LIGHT.surface,
    borderTopLeftRadius: APPLE_LIGHT_METRICS.sheetRadius,
    borderTopRightRadius: APPLE_LIGHT_METRICS.sheetRadius,
    borderCurve: 'continuous',
    paddingHorizontal: 16,
    paddingTop: 10,
    maxHeight: '85%',
  },
  grabber: {
    width: 38,
    height: 5,
    borderRadius: 999,
    backgroundColor: APPLE_LIGHT.surfaceMuted,
    alignSelf: 'center',
    marginBottom: 12,
  },
  header: {
    marginBottom: 12,
    gap: 2,
  },
  title: {
    fontSize: 17,
    fontWeight: '700',
    color: APPLE_LIGHT.label,
  },
  subtitle: {
    fontSize: 13,
    color: APPLE_LIGHT.secondaryLabel,
  },
  scroll: {
    flexGrow: 0,
  },
  scrollContent: {
    gap: 12,
    paddingBottom: 6,
  },
  footer: {
    marginTop: 12,
  },
});
