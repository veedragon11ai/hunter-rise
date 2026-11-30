import { ReactNode } from 'react';
import { Pressable, PressableProps, StyleSheet } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export function BouncyPress({
  children,
  style,
  ...rest
}: PressableProps & { children: ReactNode }) {
  const scale = useSharedValue(1);
  const anim = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));

  return (
    <AnimatedPressable
      {...rest}
      style={[styles.base, style, anim]}
      onPressIn={() => {
        scale.value = withSpring(0.96, { damping: 14, stiffness: 400 });
      }}
      onPressOut={() => {
        scale.value = withSpring(1, { damping: 12, stiffness: 320 });
      }}>
      {children}
    </AnimatedPressable>
  );
}

const styles = StyleSheet.create({
  base: {},
});