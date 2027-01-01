import { Platform } from 'react-native';

import { HigSettingsScreen } from '@/components/hig/screens/HigSettingsScreen';
import { LegacySettingsScreen } from '@/components/settings/LegacySettingsScreen';
import { NativeSettingsScreen } from '@/components/settings/NativeSettingsScreen';
import { useAppTheme } from '@/theme/ThemeProvider';

/**
 * - Apple HIG 极简界面风格：渲染独立的 HigSettingsScreen（可随时一键切回原版）
 * - iOS：SwiftUI 原生 `Form` 分组列表 + Odysseus 同款多彩 SF Symbols 图标；
 * - 其他平台：保留原 React Native 卡片式设置页。
 */
export default function SettingsScreen() {
  const { isAppleHig } = useAppTheme();
  if (isAppleHig) {
    return <HigSettingsScreen title="设置" />;
  }
  if (Platform.OS === 'ios') {
    return <NativeSettingsScreen />;
  }
  return <LegacySettingsScreen />;
}
