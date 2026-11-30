import { StyleSheet, Text, View } from 'react-native';
import { Fonts } from '@/constants/typography';
import { HunterTheme } from '@/constants/theme';
import { STAT_LORE } from '@/lib/narrative';
import { STAT_LABELS, type HunterStats } from '@/lib/stats';

export function StatGrid({ stats }: { stats: HunterStats }) {
  return (
    <View style={styles.grid}>
      {STAT_LABELS.map(({ key, label, color }) => {
        const v = stats[key];
        const lore = STAT_LORE[key];
        const hint = v >= 40 ? lore.high : lore.low;
        return (
          <View key={key} style={styles.cell}>
            <Text style={[styles.label, { fontFamily: Fonts.headline, color }]}>{label}</Text>
            <View style={styles.track}>
              <View style={[styles.fill, { width: `${v}%`, backgroundColor: color }]} />
            </View>
            <Text style={styles.value}>{v} · {lore.title}</Text>
            <Text style={styles.hint}>{hint}</Text>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: { gap: 10 },
  cell: { marginBottom: 4 },
  label: { fontSize: 18, letterSpacing: 1, color: HunterTheme.text },
  track: {
    height: 6,
    backgroundColor: '#0d1220',
    borderRadius: 4,
    marginTop: 4,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: HunterTheme.panelBorder,
  },
  fill: { height: '100%' },
  value: { fontFamily: Fonts.bodyBold, color: HunterTheme.textMuted, fontSize: 11, marginTop: 2 },
  hint: { fontFamily: Fonts.body, color: HunterTheme.textMuted, fontSize: 10, marginTop: 2, lineHeight: 14 },
});