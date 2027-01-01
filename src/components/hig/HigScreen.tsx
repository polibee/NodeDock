import React from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useDuo } from '@/hooks/useDuo';
import { APPLE_LIGHT } from '@/theme/tokens';

export interface HigScreenProps {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  /** 是否自动附加左右 16px 统一边距（默认 true） */
  padded?: boolean;
  includeTop?: boolean;
  includeBottom?: boolean;
}

/**
 * Apple HIG 极简浅色风页面根容器：
 * #F2F2F7 浅灰画布 + 统一 16px 左右边距 + 动态安全区与 iPhone Duo 适配。
 */
export function HigScreen({
  children,
  style,
  padded = true,
  includeTop = false,
  includeBottom = false,
}: HigScreenProps) {
  const insets = useSafeAreaInsets();
  const { isDuo } = useDuo();
  const horizontalPad = padded ? 16 : 0;

  if (isDuo) {
    return (
      <View
        style={[
          styles.duoOuter,
          {
            paddingTop: includeTop ? insets.top : 0,
            paddingBottom: includeBottom ? Math.max(insets.bottom, 6) : 0,
          },
          style,
        ]}
      >
        <View
          style={[
            styles.container,
            {
              marginLeft: insets.left,
              marginRight: insets.right,
              paddingHorizontal: horizontalPad,
            },
          ]}
        >
          {children}
        </View>
      </View>
    );
  }

  return (
    <View
      style={[
        styles.container,
        {
          paddingLeft: horizontalPad + insets.left,
          paddingRight: horizontalPad + insets.right,
          paddingTop: includeTop ? insets.top : 0,
          paddingBottom: includeBottom ? Math.max(insets.bottom, 6) : 0,
        },
        style,
      ]}
    >
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  duoOuter: {
    flex: 1,
    backgroundColor: APPLE_LIGHT.surface,
  },
  container: {
    flex: 1,
    backgroundColor: APPLE_LIGHT.bg,
  },
});
