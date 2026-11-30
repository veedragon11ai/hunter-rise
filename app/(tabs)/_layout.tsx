import { Tabs } from 'expo-router';
import { Text } from 'react-native';
import { Fonts } from '@/constants/typography';
import { HunterTheme } from '@/constants/theme';

function TabIcon({ label }: { label: string }) {
  return <Text style={{ fontSize: 18 }}>{label}</Text>;
}

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: HunterTheme.accent,
        tabBarInactiveTintColor: HunterTheme.textMuted,
        tabBarStyle: {
          backgroundColor: HunterTheme.panel,
          borderTopColor: HunterTheme.panelBorder,
        },
        headerStyle: { backgroundColor: HunterTheme.panel },
        headerTintColor: HunterTheme.text,
        headerTitleStyle: { fontFamily: Fonts.headline, fontSize: 20, letterSpacing: 1 },
      }}>
      <Tabs.Screen
        name="index"
        options={{
          title: 'System',
          tabBarIcon: () => <TabIcon label="⚔" />,
        }}
      />
      <Tabs.Screen
        name="train"
        options={{
          title: 'Train',
          tabBarIcon: () => <TabIcon label="💪" />,
        }}
      />
      <Tabs.Screen
        name="quests"
        options={{
          title: 'Quests',
          tabBarIcon: () => <TabIcon label="📜" />,
        }}
      />
      <Tabs.Screen
        name="arsenal"
        options={{
          title: 'Arsenal',
          tabBarIcon: () => <TabIcon label="🗡" />,
        }}
      />
      <Tabs.Screen
        name="hunter"
        options={{
          title: 'Hunter',
          tabBarIcon: () => <TabIcon label="🎯" />,
        }}
      />
    </Tabs>
  );
}