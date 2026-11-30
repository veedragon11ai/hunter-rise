import { StyleSheet, Text, View } from 'react-native';
import { useEffect, useState } from 'react';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { Fonts, Type } from '@/constants/typography';
import { HunterTheme } from '@/constants/theme';

export function GoalBar({
  label,
  value,
  goal,
  unit,
  emoji,
  accent = HunterTheme.accent,
}: {
  label: string;
  value: number;
  goal: number;
  unit: string;
  emoji?: string;
  accent?: string;
}) {
  const pct = goal > 0 ? Math.min(1, value / goal) : 0;
  const width = useSharedValue(0);
  const [trackW, setTrackW] = useState(0);

  useEffect(() => {
    width.value = withTiming(pct, { duration: 600 });
  }, [pct, width]);

  const fillStyle = useAnimatedStyle(() => ({
    width: trackW > 0 ? width.value * trackW : 0,
  }));

  return (
    <View style={styles.wrap}>
      <View style={styles.row}>
        <Text style={Type.statLabel}>
          {emoji ? `${emoji} ` : ''}
          {label}
        </Text>
        <Text style={[styles.goalText, { color: accent }]}>
          {value.toLocaleString()}
          <Text style={styles.unit}> {unit}</Text>
          <Text style={styles.slash}> / {goal.toLocaleString()}</Text>
        </Text>
      </View>
      <View style={styles.track} onLayout={(e) => setTrackW(e.nativeEvent.layout.width)}>
        <Animated.View style={[styles.fill, { backgroundColor: accent }, fillStyle]} />
      </View>
      <Text style={styles.pct}>{Math.round(pct * 100)}% to target</Text>
    </View>
  );
}

export function StepRing({
  steps,
  goal,
}: {
  steps: number;
  goal: number;
}) {
  const pct = goal > 0 ? Math.min(1, steps / goal) : 0;
  const ringColor = pct >= 1 ? HunterTheme.success : HunterTheme.accent;
  const deg = Math.round(pct * 360);

  return (
    <View style={styles.ringOuter}>
      <View style={[styles.ringBase, { borderColor: '#152238' }]} />
      <View
        style={[
          styles.ringProgress,
          {
            borderColor: ringColor,
            borderRightColor: deg > 90 ? ringColor : 'transparent',
            borderBottomColor: deg > 180 ? ringColor : 'transparent',
            borderLeftColor: deg > 270 ? ringColor : 'transparent',
            borderTopColor: deg > 0 ? ringColor : 'transparent',
            transform: [{ rotate: '-45deg' }],
          },
        ]}
      />
      <View style={styles.ringInner}>
        <Text style={styles.ringSteps}>{steps.toLocaleString()}</Text>
        <Text style={styles.ringSub}>steps</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { marginBottom: 14 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: 6 },
  goalText: { fontFamily: Fonts.stats, fontSize: 22, color: HunterTheme.text },
  unit: { fontFamily: Fonts.body, fontSize: 12, color: HunterTheme.textMuted },
  slash: { fontFamily: Fonts.body, fontSize: 12, color: HunterTheme.textMuted },
  track: {
    height: 10,
    backgroundColor: '#0c1220',
    borderRadius: 6,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: HunterTheme.panelBorder,
  },
  fill: { height: '100%', borderRadius: 5 },
  pct: { fontFamily: Fonts.body, fontSize: 10, color: HunterTheme.textMuted, marginTop: 4 },
  ringOuter: {
    width: 140,
    height: 140,
    alignSelf: 'center',
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 8,
  },
  ringBase: {
    position: 'absolute',
    width: 140,
    height: 140,
    borderRadius: 70,
    borderWidth: 10,
  },
  ringProgress: {
    position: 'absolute',
    width: 140,
    height: 140,
    borderRadius: 70,
    borderWidth: 10,
  },
  ringInner: { alignItems: 'center' },
  ringSteps: { fontFamily: Fonts.stats, fontSize: 28, color: HunterTheme.text },
  ringSub: { fontFamily: Fonts.bodyBold, fontSize: 11, color: HunterTheme.textMuted, marginTop: 2 },
});