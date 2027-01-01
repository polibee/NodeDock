import * as Haptics from 'expo-haptics';
import React from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  type StyleProp,
  type ViewStyle,
} from 'react-native';

import { useAppTheme } from '@/theme/ThemeProvider';
import { APPLE_LIGHT, APPLE_LIGHT_METRICS } from '@/theme/tokens';

export type PrimaryButtonVariant = 'blue' | 'green' | 'red' | 'neutral';

const BUTTON_PALETTE: Record<
  PrimaryButtonVariant,
  { bg: string; pressedBg: string; fg: string }
> = {
  blue: { bg: APPLE_LIGHT.blue, pressedBg: APPLE_LIGHT.bluePressed, fg: '#FFFFFF' },
  green: { bg: APPLE_LIGHT.green, pressedBg: '#1D7031', fg: '#FFFFFF' },
  red: { bg: APPLE_LIGHT.red, pressedBg: '#B30011', fg: '#FFFFFF' },
  neutral: {
    bg: APPLE_LIGHT.segmentedTrack,
    pressedBg: 'rgba(118, 118, 128, 0.20)',
    fg: APPLE_LIGHT.label,
  },
};

export interface PrimaryButtonProps {
  title: string;
  onPress: () => void;
  variant?: PrimaryButtonVariant;
  compact?: boolean;
  disabled?: boolean;
  loading?: boolean;
  style?: StyleProp<ViewStyle>;
}

/**
 * Apple HIG 操作按钮：
 * 仅提供 blue / green / red / neutral 4 种语义 + compact 紧凑态，纯色填充或 12% 灰底，无阴影。
 */
export function PrimaryButton({
  title,
  onPress,
  variant = 'blue',
  compact = false,
  disabled = false,
  loading = false,
  style,
}: PrimaryButtonProps) {
  const { colors, isAppleLight } = useAppTheme();
  const basePalette = BUTTON_PALETTE[variant];
  const palette =
    variant === 'neutral' && !isAppleLight && colors.isDark
      ? {
          bg: colors.surface2,
          pressedBg: colors.divider,
          fg: colors.textPrimary,
        }
      : basePalette;
  const isDisabled = disabled || loading;

  return (
    <Pressable
      disabled={isDisabled}
      accessibilityRole="button"
      accessibilityLabel={title}
      accessibilityState={{ disabled: isDisabled, busy: loading }}
      onPress={() => {
        void Haptics.selectionAsync();
        onPress();
      }}
      style={({ pressed }) => [
        styles.base,
        compact ? styles.compact : styles.standard,
        {
          backgroundColor: pressed && !isDisabled ? palette.pressedBg : palette.bg,
          opacity: isDisabled ? 0.5 : 1,
        },
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator size="small" color={palette.fg} />
      ) : (
        <Text
          style={[compact ? styles.compactText : styles.standardText, { color: palette.fg }]}
          numberOfLines={1}
        >
          {title}
        </Text>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    alignItems: 'center',
    justifyContent: 'center',
    borderCurve: 'continuous',
  },
  standard: {
    height: 46,
    paddingHorizontal: 18,
    borderRadius: APPLE_LIGHT_METRICS.buttonRadius,
  },
  compact: {
    height: 34,
    paddingHorizontal: 12,
    borderRadius: APPLE_LIGHT_METRICS.buttonCompactRadius,
  },
  standardText: {
    fontSize: 15,
    fontWeight: '600',
  },
  compactText: {
    fontSize: 13,
    fontWeight: '600',
  },
});
