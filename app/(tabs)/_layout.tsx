import { Tabs } from 'expo-router';
import { Text } from 'react-native';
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
        headerTitleStyle: { fontWeight: '800' },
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
        name="hair"
        options={{
          title: 'Hair',
          tabBarIcon: () => <TabIcon label="🧬" />,
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: 'Profile',
          tabBarIcon: () => <TabIcon label="📊" />,
        }}
      />
      <Tabs.Screen name="two" options={{ href: null }} />
    </Tabs>
  );
}