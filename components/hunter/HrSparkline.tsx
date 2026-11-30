import { StyleSheet, Text, View } from 'react-native';
import { Fonts } from '@/constants/typography';
import { HunterTheme } from '@/constants/theme';

export function HrSparkline({
  samples,
  maxHr = 200,
}: {
  samples: { bpm: number }[];
  maxHr?: number;
}) {
  if (samples.length < 2) {
    return (
      <Text style={styles.empty}>No intraday HR samples yet — sync after Fitbit shares heart rate to HC.</Text>
    );
  }

  const recent = samples.length > 48 ? samples.slice(-48) : samples;
  const peak = Math.max(maxHr, ...recent.map((s) => s.bpm), 120);
  const minBpm = Math.min(...recent.map((s) => s.bpm));

  return (
    <View style={styles.wrap}>
      <View style={styles.spark}>
        {recent.map((s, i) => {
          const h = Math.max(4, Math.round((s.bpm / peak) * 56));
          const z = s.bpm >= peak * 0.7 ? HunterTheme.warning : HunterTheme.accent;
          return <View key={i} style={[styles.bar, { height: h, backgroundColor: z, opacity: 0.85 }]} />;
        })}
      </View>
      <Text style={styles.range}>
        Intraday HR · min {minBpm} · max {Math.max(...recent.map((s) => s.bpm))} bpm · {recent.length} samples
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { marginTop: 6 },
  spark: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    height: 64,
    gap: 2,
    paddingVertical: 4,
    borderBottomWidth: 1,
    borderBottomColor: HunterTheme.panelBorder,
  },
  bar: { flex: 1, borderRadius: 2, minWidth: 2, maxWidth: 8 },
  range: { fontFamily: Fonts.body, fontSize: 10, color: HunterTheme.textMuted, marginTop: 6 },
  empty: { fontFamily: Fonts.body, fontSize: 12, color: HunterTheme.textMuted, lineHeight: 18, marginTop: 8 },
});