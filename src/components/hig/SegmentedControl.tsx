import * as Haptics from 'expo-haptics';
import React from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';

import { APPLE_LIGHT, APPLE_LIGHT_METRICS } from '@/theme/tokens';

export interface HigSegmentOption<T extends string> {
  key: T;
  label: string;
}

export interface HigSegmentedControlProps<T extends string> {
  options: readonly HigSegmentOption<T>[];
  value: T;
  onChange: (next: T) => void;
  style?: StyleProp<ViewStyle>;
  accessibilityLabel?: string;
}

/**
 * Apple HIG 分段控制器：
 * 外框 rgba(118,118,128,0.12) (11px 圆角) + 纯白滑块 (8.5px 圆角)，
 * 单行 fontSize: 12 + paddingHorizontal: 4 适配 360dp 窄屏。
 */
export function HigSegmentedControl<T extends string>({
  options,
  value,
  onChange,
  style,
  accessibilityLabel,
}: HigSegmentedControlProps<T>) {
  return (
    <View
      accessibilityRole="tablist"
      accessibilityLabel={accessibilityLabel}
      style={[styles.track, style]}
    >
      {options.map((opt) => {
        const active = opt.key === value;
        return (
          <Pressable
            key={opt.key}
            accessibilityRole="tab"
            accessibilityState={{ selected: active }}
            hitSlop={{ top: 6, bottom: 6 }}
            onPress={() => {
              if (active) return;
              void Haptics.selectionAsync();
              onChange(opt.key);
            }}
            style={[styles.item, active ? styles.activeItem : null]}
          >
            <Text
              numberOfLines={1}
              maxFontSizeMultiplier={1.25}
              style={[styles.label, active ? styles.activeLabel : null]}
            >
              {opt.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    flexDirection: 'row',
    backgroundColor: APPLE_LIGHT.segmentedTrack,
    borderRadius: APPLE_LIGHT_METRICS.segmentedOuterRadius,
    borderCurve: 'continuous',
    padding: 2.5,
  },
  item: {
    flex: 1,
    minHeight: 30,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: APPLE_LIGHT_METRICS.segmentedThumbRadius,
    borderCurve: 'continuous',
    paddingHorizontal: 4,
  },
  activeItem: {
    backgroundColor: APPLE_LIGHT.surface,
    shadowColor: '#000000',
    shadowOpacity: 0.06,
    shadowRadius: 3,
    shadowOffset: { width: 0, height: 1 },
    elevation: 1,
  },
  label: {
    fontSize: 12,
    fontWeight: '500',
    color: APPLE_LIGHT.secondaryLabel,
  },
  activeLabel: {
    fontWeight: '600',
    color: APPLE_LIGHT.label,
  },
});
