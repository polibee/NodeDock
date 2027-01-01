import * as Haptics from 'expo-haptics';
import React from 'react';
import { Pressable, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { APPLE_LIGHT, APPLE_LIGHT_METRICS, appleLightCardShadow } from '@/theme/tokens';

export interface HigCardProps {
  children: React.ReactNode;
  onPress?: () => void;
  onLongPress?: () => void;
  /** 是否在长按时自动触发中等触觉反馈（默认 true） */
  hapticOnLongPress?: boolean;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  accessibilityLabel?: string;
}

/**
 * Apple HIG 独立信息卡片：
 * 纯白 18px 连续圆角 + 极淡阴影（opacity 0.04, radius 10）+ 轻按微缩放 scale: 0.992。
 */
export function HigCard({
  children,
  onPress,
  onLongPress,
  hapticOnLongPress = true,
  disabled = false,
  style,
  accessibilityLabel,
}: HigCardProps) {
  if (!onPress && !onLongPress) {
    return <View style={[styles.card, appleLightCardShadow, style]}>{children}</View>;
  }

  return (
    <Pressable
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      onPress={onPress}
      onLongPress={
        onLongPress
          ? () => {
              if (hapticOnLongPress) {
                void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
              }
              onLongPress();
            }
          : undefined
      }
      style={({ pressed }) => [
        styles.card,
        appleLightCardShadow,
        pressed && !disabled ? styles.pressed : null,
        style,
      ]}
    >
      {children}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: APPLE_LIGHT.surface,
    borderRadius: APPLE_LIGHT_METRICS.cardRadius,
    borderCurve: 'continuous',
    padding: 16,
  },
  pressed: {
    transform: [{ scale: APPLE_LIGHT_METRICS.cardPressScale }],
  },
});
