import { ReactNode } from 'react';
import { StyleSheet, View, ViewStyle } from 'react-native';
import { HunterTheme } from '@/constants/theme';

export function Panel({
  children,
  style,
  glow,
}: {
  children: ReactNode;
  style?: ViewStyle | ViewStyle[];
  /** Rank letter or accent key for colored rim */
  glow?: keyof typeof HunterTheme.rank | 'accent';
}) {
  const borderColor =
    glow === 'accent' || !glow
      ? HunterTheme.panelBorder
      : HunterTheme.rank[glow] ?? HunterTheme.panelBorder;
  const shadowColor = glow && glow !== 'accent' ? borderColor : HunterTheme.accentGlow;

  return (
    <View
      style={[
        styles.panel,
        {
          borderColor,
          shadowColor,
          shadowOpacity: glow ? 0.22 : 0.14,
        },
        style,
      ]}>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  panel: {
    backgroundColor: HunterTheme.panel,
    borderWidth: 1,
    borderRadius: 14,
    padding: 16,
    marginBottom: 12,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 3 },
    elevation: 4,
  },
});