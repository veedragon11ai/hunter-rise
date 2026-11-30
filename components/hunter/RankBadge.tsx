import { StyleSheet, Text, View } from 'react-native';
import { Fonts } from '@/constants/typography';
import { HunterTheme } from '@/constants/theme';

export function RankBadge({
  rank,
  className,
  callsign,
  epithet,
}: {
  rank: string;
  className: string;
  callsign?: string;
  epithet?: string;
}) {
  const color = HunterTheme.rank[rank as keyof typeof HunterTheme.rank] ?? HunterTheme.accent;
  return (
    <View style={[styles.wrap, { borderColor: color, shadowColor: color }]}>
      {callsign ? <Text style={styles.callsign}>{callsign}</Text> : null}
      <Text style={[styles.rank, { color, fontFamily: Fonts.headline }]}>{rank}-RANK</Text>
      <Text style={styles.className}>{className}</Text>
      {epithet ? <Text style={styles.epithet}>{epithet}</Text> : null}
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
  callsign: {
    fontFamily: Fonts.bodyBold,
    color: HunterTheme.text,
    fontSize: 13,
    marginBottom: 4,
    letterSpacing: 0.5,
  },
  epithet: {
    fontFamily: Fonts.digital,
    color: HunterTheme.accent,
    fontSize: 10,
    marginTop: 4,
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
});