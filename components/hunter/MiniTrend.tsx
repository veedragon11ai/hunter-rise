import { StyleSheet, Text, View } from 'react-native';
import { Fonts } from '@/constants/typography';
import { HunterTheme } from '@/constants/theme';

export function MiniTrend({
  label,
  days,
  valueKey,
  goal,
  formatValue,
}: {
  label: string;
  days: { date: string; steps: number; sleepMin: number; activeMin: number }[];
  valueKey: 'steps' | 'sleepMin' | 'activeMin';
  goal: number;
  formatValue?: (n: number) => string;
}) {
  const max = Math.max(goal, ...days.map((d) => d[valueKey]), 1);
  const fmt = formatValue ?? ((n: number) => String(n));

  return (
    <View style={styles.wrap}>
      <Text style={styles.label}>{label}</Text>
      <View style={styles.bars}>
        {days.map((d) => {
          const v = d[valueKey];
          const h = Math.max(4, Math.round((v / max) * 52));
          const hit = v >= goal;
          return (
            <View key={d.date} style={styles.col}>
              <View style={[styles.bar, { height: h, backgroundColor: hit ? HunterTheme.success : HunterTheme.accentGlow }]} />
              <Text style={styles.day}>{d.date.slice(8)}</Text>
            </View>
          );
        })}
      </View>
      <Text style={styles.foot}>
        7-day local history · today {fmt(days[days.length - 1]?.[valueKey] ?? 0)}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { marginTop: 4 },
  label: {
    fontFamily: Fonts.bodyBold,
    fontSize: 11,
    color: HunterTheme.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.6,
    marginBottom: 8,
  },
  bars: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', height: 60 },
  col: { alignItems: 'center', flex: 1 },
  bar: { width: 14, borderRadius: 4, minHeight: 4 },
  day: { fontFamily: Fonts.body, fontSize: 9, color: HunterTheme.textMuted, marginTop: 4 },
  foot: { fontFamily: Fonts.body, fontSize: 10, color: HunterTheme.textMuted, marginTop: 8 },
});