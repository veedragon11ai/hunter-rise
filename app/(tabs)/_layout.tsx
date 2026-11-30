import { Tabs } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import { Fonts } from '@/constants/typography';
import { HunterTheme } from '@/constants/theme';

function TabIcon({ label, focused }: { label: string; focused: boolean }) {
  return (
    <View style={[styles.iconWrap, focused && styles.iconWrapActive]}>
      <Text style={[styles.icon, focused && styles.iconActive]}>{label}</Text>
    </View>
  );
}

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: HunterTheme.accent,
        tabBarInactiveTintColor: HunterTheme.textMuted,
        tabBarLabelStyle: {
          fontFamily: Fonts.bodyBold,
          fontSize: 10,
          letterSpacing: 0.4,
          marginBottom: 4,
        },
        tabBarStyle: {
          backgroundColor: '#0d1424',
          borderTopColor: HunterTheme.panelBorder,
          borderTopWidth: 1,
          height: 62,
          paddingTop: 4,
        },
        headerStyle: { backgroundColor: HunterTheme.panel },
        headerTintColor: HunterTheme.text,
        headerTitleStyle: { fontFamily: Fonts.headline, fontSize: 20, letterSpacing: 1 },
        headerShadowVisible: false,
      }}>
      <Tabs.Screen
        name="index"
        options={{
          title: 'System',
          tabBarIcon: ({ focused }) => <TabIcon label="⚔" focused={focused} />,
        }}
      />
      <Tabs.Screen
        name="train"
        options={{
          title: 'Train',
          tabBarIcon: ({ focused }) => <TabIcon label="💪" focused={focused} />,
        }}
      />
      <Tabs.Screen
        name="stats"
        options={{
          title: 'Stats',
          tabBarIcon: ({ focused }) => <TabIcon label="📊" focused={focused} />,
        }}
      />
      <Tabs.Screen
        name="pulse"
        options={{
          title: 'Pulse',
          tabBarIcon: ({ focused }) => <TabIcon label="⌚" focused={focused} />,
        }}
      />
      <Tabs.Screen
        name="focus"
        options={{
          title: 'Focus',
          tabBarIcon: ({ focused }) => <TabIcon label="📚" focused={focused} />,
        }}
      />
      <Tabs.Screen
        name="quests"
        options={{
          title: 'Quests',
          tabBarIcon: ({ focused }) => <TabIcon label="📜" focused={focused} />,
        }}
      />
      <Tabs.Screen
        name="arsenal"
        options={{
          title: 'Arsenal',
          tabBarIcon: ({ focused }) => <TabIcon label="🗡" focused={focused} />,
        }}
      />
      <Tabs.Screen
        name="hunter"
        options={{
          title: 'Hunter',
          tabBarIcon: ({ focused }) => <TabIcon label="🎯" focused={focused} />,
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  iconWrap: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  iconWrapActive: {
    backgroundColor: 'rgba(91, 141, 239, 0.18)',
  },
  icon: { fontSize: 17, opacity: 0.75 },
  iconActive: { fontSize: 19, opacity: 1 },
});