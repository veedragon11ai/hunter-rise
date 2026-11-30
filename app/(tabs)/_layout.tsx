import { Tabs } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import { TabGlyph } from '@/components/hunter/TabGlyphs';
import { Fonts } from '@/constants/typography';
import { HunterTheme } from '@/constants/theme';

function TabIcon({ name, focused }: { name: Parameters<typeof TabGlyph>[0]['name']; focused: boolean }) {
  return (
    <View style={[styles.iconWrap, focused && styles.iconWrapActive]}>
      <TabGlyph name={name} focused={focused} />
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
          tabBarIcon: ({ focused }) => <TabIcon name="system" focused={focused} />,
        }}
      />
      <Tabs.Screen
        name="train"
        options={{
          title: 'Train',
          tabBarIcon: ({ focused }) => <TabIcon name="train" focused={focused} />,
        }}
      />
      <Tabs.Screen
        name="stats"
        options={{
          title: 'Stats',
          tabBarIcon: ({ focused }) => <TabIcon name="stats" focused={focused} />,
        }}
      />
      <Tabs.Screen
        name="pulse"
        options={{
          title: 'Pulse',
          tabBarIcon: ({ focused }) => <TabIcon name="pulse" focused={focused} />,
        }}
      />
      <Tabs.Screen
        name="focus"
        options={{
          title: 'Focus',
          tabBarIcon: ({ focused }) => <TabIcon name="focus" focused={focused} />,
        }}
      />
      <Tabs.Screen
        name="quests"
        options={{
          title: 'Quests',
          tabBarIcon: ({ focused }) => <TabIcon name="quests" focused={focused} />,
        }}
      />
      <Tabs.Screen
        name="arsenal"
        options={{
          title: 'Arsenal',
          tabBarIcon: ({ focused }) => <TabIcon name="arsenal" focused={focused} />,
        }}
      />
      <Tabs.Screen
        name="hunter"
        options={{
          title: 'Hunter',
          tabBarIcon: ({ focused }) => <TabIcon name="hunter" focused={focused} />,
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
});