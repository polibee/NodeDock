import React from 'react';
import { StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';

import { APPLE_LIGHT, APPLE_LIGHT_METRICS, tabularNums } from '@/theme/tokens';

export type PillBadgeVariant =
  | 'neutral'
  | 'blue'
  | 'green'
  | 'red'
  | 'orange'
  | 'purple'
  | 'teal'
  | 'muted';

const PILL_STYLES: Record<PillBadgeVariant, { bg: string; fg: string }> = {
  neutral: { bg: APPLE_LIGHT.bg, fg: APPLE_LIGHT.secondaryLabel },
  muted: { bg: APPLE_LIGHT.surfaceMuted, fg: APPLE_LIGHT.label },
  blue: { bg: APPLE_LIGHT.blueTint, fg: APPLE_LIGHT.blue },
  green: { bg: APPLE_LIGHT.greenTint, fg: APPLE_LIGHT.green },
  red: { bg: APPLE_LIGHT.redTint, fg: APPLE_LIGHT.red },
  orange: { bg: APPLE_LIGHT.orangeTint, fg: APPLE_LIGHT.orange },
  purple: { bg: APPLE_LIGHT.purpleTint, fg: APPLE_LIGHT.purple },
  teal: { bg: APPLE_LIGHT.tealTint, fg: APPLE_LIGHT.teal },
};

export interface PillBadgeProps {
  label: string;
  variant?: PillBadgeVariant;
  numeric?: boolean;
  style?: StyleProp<ViewStyle>;
}

/**
 * Apple HIG 语义状态胶囊：
 * 统一 8 种浅底深字配色，999px 全圆角，11px Semibold。
 */
export function PillBadge({
  label,
  variant = 'neutral',
  numeric = false,
  style,
}: PillBadgeProps) {
  const palette = PILL_STYLES[variant];
  return (
    <View style={[styles.pill, { backgroundColor: palette.bg }, style]}>
      <Text
        style={[styles.text, numeric ? tabularNums : null, { color: palette.fg }]}
        numberOfLines={1}
        maxFontSizeMultiplier={1.25}
      >
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  pill: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: APPLE_LIGHT_METRICS.pillRadius,
    alignSelf: 'flex-start',
  },
  text: {
    fontSize: 11,
    fontWeight: '600',
    lineHeight: 14,
  },
});
