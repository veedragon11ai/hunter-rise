import { StyleSheet, Text, View } from 'react-native';
import { Fonts } from '@/constants/typography';
import { HunterTheme } from '@/constants/theme';

type Stat = { label: string; value: string; unit?: string; accent?: string };

export function GrafanaStatGrid({ stats }: { stats: Stat[] }) {
  return (
    <View style={styles.grid}>
      {stats.map((s) => (
        <View key={s.label} style={styles.tile}>
          <Text style={styles.label}>{s.label}</Text>
          <Text style={[styles.value, s.accent ? { color: s.accent } : null]}>
            {s.value}
            {s.unit ? <Text style={styles.unit}> {s.unit}</Text> : null}
          </Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  tile: {
    width: '48%',
    backgroundColor: '#0c1220',
    borderRadius: 10,
    padding: 12,
    borderWidth: 1,
    borderColor: HunterTheme.panelBorder,
  },
  label: {
    fontFamily: Fonts.body,
    fontSize: 10,
    color: HunterTheme.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  value: { fontFamily: Fonts.stats, fontSize: 22, color: HunterTheme.accent, marginTop: 4 },
  unit: { fontFamily: Fonts.body, fontSize: 11, color: HunterTheme.textMuted },
});