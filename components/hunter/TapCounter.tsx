import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Fonts } from '@/constants/typography';
import { HunterTheme } from '@/constants/theme';

export function TapCounter({
  label,
  value,
  goal,
  onAdd,
  increments = [1, 5, 10],
}: {
  label: string;
  value: number;
  goal?: number;
  onAdd: (n: number) => void;
  increments?: number[];
}) {
  const pct = goal ? Math.min(1, value / goal) : 0;
  return (
    <View style={styles.wrap}>
      <Text style={styles.label}>{label}</Text>
      <Text style={styles.value}>
        {value}
        {goal != null ? ` / ${goal}` : ''}
      </Text>
      {goal != null && (
        <View style={styles.track}>
          <View style={[styles.fill, { width: `${pct * 100}%` }]} />
        </View>
      )}
      <View style={styles.row}>
        {increments.map((n) => (
          <TouchableOpacity key={n} style={styles.btn} onPress={() => onAdd(n)} activeOpacity={0.7}>
            <Text style={styles.btnText}>+{n}</Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { marginBottom: 16 },
  label: { color: HunterTheme.textMuted, fontSize: 13, fontFamily: Fonts.body, marginBottom: 4 },
  value: { color: HunterTheme.text, fontSize: 28, fontFamily: Fonts.headline, marginBottom: 8 },
  track: {
    height: 6,
    backgroundColor: '#0d1220',
    borderRadius: 4,
    marginBottom: 10,
    overflow: 'hidden',
  },
  fill: { height: '100%', backgroundColor: HunterTheme.accent },
  row: { flexDirection: 'row', gap: 8 },
  btn: {
    flex: 1,
    backgroundColor: HunterTheme.accentGlow,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  btnText: { color: '#fff', fontWeight: '800', fontSize: 16 },
});