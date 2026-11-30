import { StyleSheet, Text, View, type ViewStyle } from 'react-native';
import { Type } from '@/constants/typography';
import { HunterTheme } from '@/constants/theme';

type Props = {
  label?: string;
  children: string;
  tone?: 'info' | 'warn' | 'success';
  style?: ViewStyle;
};

export function SystemPanel({ label = 'SYSTEM', children, tone = 'info', style }: Props) {
  const border =
    tone === 'warn' ? HunterTheme.warning : tone === 'success' ? HunterTheme.success : HunterTheme.accent;

  return (
    <View style={[styles.wrap, { borderColor: border }, style]}>
      <Text style={[styles.label, { color: border }]}>{label}</Text>
      <Text style={Type.systemBody}>{children}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    borderWidth: 1,
    borderRadius: 10,
    padding: 12,
    backgroundColor: 'rgba(59, 110, 245, 0.08)',
    marginBottom: 10,
  },
  label: {
    ...Type.systemLabel,
    marginBottom: 6,
  },
});