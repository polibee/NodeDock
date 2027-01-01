import Ionicons from '@react-native-vector-icons/ionicons';
import React from 'react';
import { Pressable, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';

import {
  APPLE_LIGHT,
  APPLE_LIGHT_METRICS,
  appleLightCardShadow,
  tabularNums,
} from '@/theme/tokens';

export interface InsetGroupedSectionProps {
  title?: string;
  footer?: string;
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}

/**
 * iOS 风格内嵌分组容器：
 * 顶部 12~13px 分组头 + 纯白 18px 圆角容器 + 内部发丝分割线（左缩进 16px）。
 */
export function InsetGroupedSection({
  title,
  footer,
  children,
  style,
}: InsetGroupedSectionProps) {
  const items = React.Children.toArray(children).filter(Boolean);

  return (
    <View style={[styles.section, style]}>
      {title ? <Text style={styles.sectionHeader}>{title}</Text> : null}
      <View style={[styles.cardShadowWrap, appleLightCardShadow]}>
        <View style={styles.cardInner}>
          {items.map((child, index) => (
            <React.Fragment key={index}>
              {index > 0 ? <View style={styles.separator} /> : null}
              {child}
            </React.Fragment>
          ))}
        </View>
      </View>
      {footer ? <Text style={styles.sectionFooter}>{footer}</Text> : null}
    </View>
  );
}

export interface GroupedRowProps {
  title: string;
  subtitle?: string;
  value?: string;
  leading?: React.ReactNode;
  trailing?: React.ReactNode;
  showChevron?: boolean;
  destructive?: boolean;
  onPress?: () => void;
  disabled?: boolean;
}

/**
 * InsetGroupedSection 内部标准行：
 * 左侧标题/副标题 + 右侧等宽数字或自定义控件 + 可选 › 箭头。
 */
export function GroupedRow({
  title,
  subtitle,
  value,
  leading,
  trailing,
  showChevron,
  destructive = false,
  onPress,
  disabled = false,
}: GroupedRowProps) {
  const shouldShowChevron = showChevron ?? Boolean(onPress && !trailing);

  const content = (
    <View style={styles.rowInner}>
      {leading ? <View style={styles.leading}>{leading}</View> : null}
      <View style={styles.labelCol}>
        <Text
          style={[styles.title, destructive ? styles.destructiveTitle : null]}
          numberOfLines={1}
        >
          {title}
        </Text>
        {subtitle ? (
          <Text style={styles.subtitle} numberOfLines={2}>
            {subtitle}
          </Text>
        ) : null}
      </View>
      {value ? (
        <Text style={[styles.value, tabularNums]} numberOfLines={1}>
          {value}
        </Text>
      ) : null}
      {trailing ? <View style={styles.trailing}>{trailing}</View> : null}
      {shouldShowChevron ? (
        <Ionicons
          name="chevron-forward"
          size={16}
          color={APPLE_LIGHT.tertiaryLabel}
          style={styles.chevron}
        />
      ) : null}
    </View>
  );

  if (!onPress) {
    return <View style={styles.row}>{content}</View>;
  }

  return (
    <Pressable
      disabled={disabled}
      onPress={onPress}
      accessibilityRole="button"
      style={({ pressed }) => [styles.row, pressed && !disabled ? styles.rowPressed : null]}
    >
      {content}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  section: {
    marginBottom: 16,
  },
  sectionHeader: {
    fontSize: 13,
    fontWeight: '600',
    color: APPLE_LIGHT.secondaryLabel,
    marginBottom: 8,
    marginLeft: 12,
  },
  sectionFooter: {
    fontSize: 12,
    fontWeight: '400',
    color: APPLE_LIGHT.tertiaryLabel,
    marginTop: 6,
    marginHorizontal: 12,
    lineHeight: 17,
  },
  cardShadowWrap: {
    backgroundColor: APPLE_LIGHT.surface,
    borderRadius: APPLE_LIGHT_METRICS.cardRadius,
    borderCurve: 'continuous',
  },
  cardInner: {
    borderRadius: APPLE_LIGHT_METRICS.cardRadius,
    borderCurve: 'continuous',
    overflow: 'hidden',
  },
  separator: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: APPLE_LIGHT.separator,
    marginLeft: 16,
  },
  row: {
    paddingHorizontal: 16,
    paddingVertical: 13,
    minHeight: 48,
    justifyContent: 'center',
  },
  rowPressed: {
    backgroundColor: 'rgba(60, 60, 67, 0.05)',
  },
  rowInner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  leading: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  labelCol: {
    flex: 1,
    minWidth: 0,
    gap: 2,
  },
  title: {
    fontSize: 15,
    fontWeight: '600',
    color: APPLE_LIGHT.label,
  },
  destructiveTitle: {
    color: APPLE_LIGHT.red,
  },
  subtitle: {
    fontSize: 12.5,
    fontWeight: '400',
    color: APPLE_LIGHT.secondaryLabel,
    lineHeight: 17,
  },
  value: {
    fontSize: 14,
    fontWeight: '500',
    color: APPLE_LIGHT.secondaryLabel,
    maxWidth: 140,
  },
  trailing: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  chevron: {
    marginLeft: 2,
  },
});
