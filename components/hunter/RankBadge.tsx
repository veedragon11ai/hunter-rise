import { StyleSheet, Text, View } from 'react-native';
import { Fonts } from '@/constants/typography';
import { HunterTheme } from '@/constants/theme';

export function RankBadge({ rank, className }: { rank: string; className: string }) {
  const color = HunterTheme.rank[rank as keyof typeof HunterTheme.rank] ?? HunterTheme.accent;
  return (
    <View style={[styles.wrap, { borderColor: color, shadowColor: color }]}>
      <Text style={[styles.rank, { color, fontFamily: Fonts.headline }]}>{rank}-RANK</Text>
      <Text style={styles.className}>{className}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 8,
    alignItems: 'center',
    shadowOpacity: 0.45,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 0 },
  },
  rank: { fontSize: 22, letterSpacing: 2, color: HunterTheme.text },
  className: { fontFamily: Fonts.body, color: HunterTheme.textMuted, fontSize: 11, marginTop: 2 },
});