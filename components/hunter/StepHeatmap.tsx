import { StyleSheet, Text, View } from 'react-native';
import { Fonts } from '@/constants/typography';
import { HunterTheme } from '@/constants/theme';

/** Grafana-style hourly step heatmap (24 buckets, local data only). */
export function StepHeatmap({ hourly, goalPerHour }: { hourly: number[]; goalPerHour?: number }) {
  const max = Math.max(1, ...hourly);
  const goal = goalPerHour ?? Math.round(10000 / 16);

  return (
    <View style={styles.wrap}>
      <View style={styles.grid}>
        {hourly.map((steps, hour) => {
          const intensity = steps / max;
          const hot = steps >= goal;
          const bg = hot
            ? `rgba(0, 230, 118, ${0.25 + intensity * 0.55})`
            : `rgba(91, 141, 239, ${0.15 + intensity * 0.7})`;
          return (
            <View key={hour} style={[styles.cell, { backgroundColor: bg }]}>
              {steps > 0 ? <Text style={styles.cellText}>{steps > 999 ? '·' : ''}</Text> : null}
            </View>
          );
        })}
      </View>
      <View style={styles.labels}>
        <Text style={styles.label}>12a</Text>
        <Text style={styles.label}>6a</Text>
        <Text style={styles.label}>12p</Text>
        <Text style={styles.label}>6p</Text>
        <Text style={styles.label}>11p</Text>
      </View>
      <Text style={styles.caption}>Hourly steps today (Fitbit → Health Connect intraday)</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { marginTop: 8 },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 3,
  },
  cell: {
    width: '7.6%',
    aspectRatio: 1,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: 'rgba(30,58,95,0.6)',
    minHeight: 14,
  },
  cellText: { fontSize: 1, color: 'transparent' },
  labels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 6,
    paddingHorizontal: 2,
  },
  label: { fontFamily: Fonts.body, fontSize: 9, color: HunterTheme.textMuted },
  caption: { fontFamily: Fonts.body, fontSize: 10, color: HunterTheme.textMuted, marginTop: 8 },
});