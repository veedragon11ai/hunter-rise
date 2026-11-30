import { StyleSheet, Text, View } from 'react-native';
import { Fonts } from '@/constants/typography';
import { HunterTheme } from '@/constants/theme';

export function XpBar({
  level,
  xpInLevel,
  xpNeeded,
  rank,
}: {
  level: number;
  xpInLevel: number;
  xpNeeded: number;
  rank: string;
}) {
  const pct = Math.min(1, xpInLevel / xpNeeded);
  return (
    <View>
      <View style={styles.row}>
        <Text style={styles.level}>LV {level}</Text>
        <Text style={[styles.rank, { color: HunterTheme.rank[rank as keyof typeof HunterTheme.rank] ?? HunterTheme.text }]}>
          {rank}-RANK
        </Text>
      </View>
      <View style={styles.track}>
        <View style={[styles.fill, { width: `${pct * 100}%` }]} />
      </View>
      <Text style={styles.caption}>
        {xpInLevel} / {xpNeeded} XP
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 },
  level: { color: HunterTheme.text, fontSize: 24, fontFamily: Fonts.headline, letterSpacing: 1 },
  rank: { fontSize: 14, fontFamily: Fonts.bodyBold, alignSelf: 'flex-end' },
  track: {
    height: 10,
    backgroundColor: '#0d1220',
    borderRadius: 6,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: HunterTheme.panelBorder,
  },
  fill: {
    height: '100%',
    backgroundColor: HunterTheme.xp,
    shadowColor: HunterTheme.xp,
    shadowOpacity: 0.9,
    shadowRadius: 6,
  },
  caption: { color: HunterTheme.textMuted, fontSize: 12, marginTop: 4 },
});