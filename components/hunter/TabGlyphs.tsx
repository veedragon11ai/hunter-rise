import { StyleSheet, View } from 'react-native';
import { HunterTheme } from '@/constants/theme';

type G = 'system' | 'train' | 'stats' | 'pulse' | 'focus' | 'quests' | 'arsenal' | 'hunter';

export function TabGlyph({ name, focused }: { name: G; focused: boolean }) {
  const c = focused ? HunterTheme.accent : HunterTheme.textMuted;
  const s = focused ? styles.focused : styles.idle;

  switch (name) {
    case 'system':
      return (
        <View style={[styles.box, s]}>
          <View style={[styles.hexTop, { borderBottomColor: c }]} />
          <View style={[styles.hexMid, { backgroundColor: c }]} />
        </View>
      );
    case 'train':
      return (
        <View style={s}>
          <View style={[styles.bar, { backgroundColor: c, height: 10 }]} />
          <View style={[styles.bar, { backgroundColor: c, height: 6, width: 12, marginTop: 2 }]} />
        </View>
      );
    case 'stats':
      return (
        <View style={[styles.rowEnd, s]}>
          <View style={[styles.col, { height: 6, backgroundColor: c }]} />
          <View style={[styles.col, { height: 12, backgroundColor: c }]} />
          <View style={[styles.col, { height: 9, backgroundColor: c }]} />
        </View>
      );
    case 'pulse':
      return (
        <View style={[styles.ring, s, { borderColor: c }]}>
          <View style={[styles.dot, { backgroundColor: c }]} />
        </View>
      );
    case 'focus':
      return (
        <View style={s}>
          <View style={[styles.line, { backgroundColor: c }]} />
          <View style={[styles.line, { backgroundColor: c, width: 12 }]} />
          <View style={[styles.line, { backgroundColor: c, width: 16 }]} />
        </View>
      );
    case 'quests':
      return <View style={[styles.flag, s, { borderLeftColor: c, borderTopColor: c }]} />;
    case 'arsenal':
      return <View style={[styles.diamond, s, { borderColor: c }]} />;
    case 'hunter':
      return (
        <View style={[styles.crosshair, s]}>
          <View style={[styles.chH, { backgroundColor: c }]} />
          <View style={[styles.chV, { backgroundColor: c }]} />
        </View>
      );
    default:
      return <View style={[styles.dot, { backgroundColor: c }]} />;
  }
}

const styles = StyleSheet.create({
  focused: { transform: [{ scale: 1.08 }] },
  idle: { opacity: 0.75 },
  box: { width: 18, height: 16, alignItems: 'center' },
  hexTop: {
    width: 0,
    height: 0,
    borderLeftWidth: 9,
    borderRightWidth: 9,
    borderBottomWidth: 6,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
  },
  hexMid: { width: 12, height: 8, borderRadius: 2, marginTop: -1 },
  bar: { width: 16, borderRadius: 2 },
  rowEnd: { flexDirection: 'row', alignItems: 'flex-end', gap: 2, height: 14 },
  col: { width: 4, borderRadius: 1 },
  ring: {
    width: 16,
    height: 16,
    borderRadius: 8,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dot: { width: 4, height: 4, borderRadius: 2 },
  line: { height: 2, width: 14, borderRadius: 1, marginBottom: 2 },
  flag: {
    width: 0,
    height: 0,
    borderLeftWidth: 10,
    borderTopWidth: 8,
    borderBottomWidth: 8,
    borderBottomColor: 'transparent',
    borderRightWidth: 0,
  },
  diamond: {
    width: 12,
    height: 12,
    borderWidth: 2,
    transform: [{ rotate: '45deg' }],
  },
  crosshair: { width: 16, height: 16, alignItems: 'center', justifyContent: 'center' },
  chH: { position: 'absolute', width: 14, height: 2, borderRadius: 1 },
  chV: { position: 'absolute', width: 2, height: 14, borderRadius: 1 },
});