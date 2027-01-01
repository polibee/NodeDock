import React from 'react';
import { StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';

import { APPLE_LIGHT, tabularNums } from '@/theme/tokens';

export type MetricTone = 'default' | 'blue' | 'green' | 'red' | 'orange';

export interface MetricItem {
  label: string;
  value: string | number;
  tone?: MetricTone;
}

export interface MetricStripProps {
  items: readonly MetricItem[];
  style?: StyleProp<ViewStyle>;
}

const TONE_COLOR: Record<MetricTone, string> = {
  default: APPLE_LIGHT.label,
  blue: APPLE_LIGHT.blue,
  green: APPLE_LIGHT.green,
  red: APPLE_LIGHT.red,
  orange: APPLE_LIGHT.orange,
};

/**
 * 2~4 列等宽 KPI 指标条：
 * 卡片内浅灰圆角条（#F2F2F7），所有数值强制 tabular-nums 等宽对齐。
 */
export function MetricStrip({ items, style }: MetricStripProps) {
  if (items.length === 0) return null;
  return (
    <View style={[styles.strip, style]}>
      {items.map((item, idx) => (
        <React.Fragment key={`${item.label}-${idx}`}>
          {idx > 0 ? <View style={styles.divider} /> : null}
          <View style={styles.cell}>
            <Text style={styles.label} numberOfLines={1} maxFontSizeMultiplier={1.25}>
              {item.label}
            </Text>
            <Text
              style={[
                styles.value,
                tabularNums,
                { color: TONE_COLOR[item.tone ?? 'default'] },
              ]}
              numberOfLines={1}
              maxFontSizeMultiplier={1.25}
            >
              {String(item.value)}
            </Text>
          </View>
        </React.Fragment>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  strip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: APPLE_LIGHT.bg,
    borderRadius: 12,
    borderCurve: 'continuous',
    paddingVertical: 10,
    paddingHorizontal: 6,
  },
  divider: {
    width: StyleSheet.hairlineWidth,
    height: 24,
    backgroundColor: APPLE_LIGHT.separator,
  },
  cell: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
    gap: 2,
  },
  label: {
    fontSize: 11,
    fontWeight: '500',
    color: APPLE_LIGHT.secondaryLabel,
  },
  value: {
    fontSize: 15,
    fontWeight: '700',
  },
});
