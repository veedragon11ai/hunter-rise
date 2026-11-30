import { ReactNode } from 'react';
import { StyleSheet, View, ViewStyle } from 'react-native';
import { HunterTheme } from '@/constants/theme';

export function Panel({ children, style }: { children: ReactNode; style?: ViewStyle | ViewStyle[] }) {
  return <View style={[styles.panel, style]}>{children}</View>;
}

const styles = StyleSheet.create({
  panel: {
    backgroundColor: HunterTheme.panel,
    borderWidth: 1,
    borderColor: HunterTheme.panelBorder,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: HunterTheme.accentGlow,
    shadowOpacity: 0.12,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 2 },
  },
});