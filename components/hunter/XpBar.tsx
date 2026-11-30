import { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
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
  const width = useSharedValue(0);
  const [trackW, setTrackW] = useState(0);

  useEffect(() => {
    width.value = withSpring(pct, { damping: 16, stiffness: 120 });
  }, [pct, width]);

  const fillStyle = useAnimatedStyle(() => ({
    width: trackW > 0 ? width.value * trackW : 0,
  }));

  const rankColor = HunterTheme.rank[rank as keyof typeof HunterTheme.rank] ?? HunterTheme.text;

  return (
    <View>
      <View style={styles.row}>
        <Text style={styles.level}>LV {level}</Text>
        <Text style={[styles.rank, { color: rankColor }]}>{rank}-RANK</Text>
      </View>
      <View style={styles.track} onLayout={(e) => setTrackW(e.nativeEvent.layout.width)}>
        <Animated.View style={[styles.fill, fillStyle]}>
          <View style={styles.fillShine} />
        </Animated.View>
      </View>
      <Text style={styles.caption}>
        {xpInLevel} / {xpNeeded} XP · keep the streak alive ✦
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
    shadowRadius: 8,
    overflow: 'hidden',
  },
  fillShine: {
    position: 'absolute',
    right: 0,
    top: 0,
    bottom: 0,
    width: 24,
    backgroundColor: 'rgba(255,255,255,0.25)',
  },
  caption: { color: HunterTheme.textMuted, fontSize: 12, marginTop: 4, fontFamily: Fonts.body },
});