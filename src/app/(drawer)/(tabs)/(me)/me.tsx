import { Platform } from 'react-native';

import { HigSettingsScreen } from '@/components/hig/screens/HigSettingsScreen';
import { LegacySettingsScreen } from '@/components/settings/LegacySettingsScreen';
import { NativeSettingsScreen } from '@/components/settings/NativeSettingsScreen';
import { useAppTheme } from '@/theme/ThemeProvider';

/**
 * 「我的」Tab：
 * - Apple HIG 极简界面风格：渲染独立的 HigSettingsScreen（可随时一键切回原版）
 * - 原版界面风格：展示原有设置页（iOS 原生 Form / Android & Web Legacy）
 */
export default function MeScreen() {
  const { isAppleHig } = useAppTheme();
  if (isAppleHig) {
    return <HigSettingsScreen title="我的" />;
  }
  if (Platform.OS === 'ios') {
    return <NativeSettingsScreen title="我的" />;
  }
  return <LegacySettingsScreen />;
}
