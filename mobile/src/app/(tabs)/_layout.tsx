import { Tabs } from 'expo-router';
import { BookOpen, Home, Newspaper, TrendingUp, UserRound } from 'lucide-react-native';
import type { ComponentType } from 'react';
import { StyleSheet, type ColorValue } from 'react-native';

import { Colors, Fonts } from '@/constants/theme';

type TabIconProps = {
  color: ColorValue | null;
  focused: boolean;
};

function tabIcon(Icon: ComponentType<{ color?: string; size?: number; strokeWidth?: number }>) {
  return function TabIcon({ color, focused }: TabIconProps) {
    return (
      <Icon
        color={typeof color === 'string' ? color : Colors.text}
        size={22}
        strokeWidth={focused ? 2.3 : 1.8}
      />
    );
  };
}

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: Colors.teal,
        tabBarInactiveTintColor: Colors.textMuted,
        tabBarStyle: styles.tabBar,
        tabBarLabelStyle: styles.tabLabel,
        tabBarItemStyle: styles.tabItem,
        tabBarHideOnKeyboard: true,
        sceneStyle: { backgroundColor: Colors.bg },
      }}>
      <Tabs.Screen
        name="index"
        options={{ title: 'Home', tabBarIcon: tabIcon(Home) }}
      />
      <Tabs.Screen
        name="markets"
        options={{ title: 'Markets', tabBarIcon: tabIcon(TrendingUp) }}
      />
      <Tabs.Screen
        name="learn"
        options={{ title: 'Learn', tabBarIcon: tabIcon(BookOpen) }}
      />
      <Tabs.Screen
        name="news"
        options={{ title: 'News', tabBarIcon: tabIcon(Newspaper) }}
      />
      <Tabs.Screen
        name="account"
        options={{ title: 'Account', tabBarIcon: tabIcon(UserRound) }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    backgroundColor: '#081120',
    borderTopColor: Colors.border,
    borderTopWidth: StyleSheet.hairlineWidth,
    paddingTop: 6,
  },
  tabLabel: {
    fontFamily: Fonts.medium,
    fontSize: 10,
    lineHeight: 14,
  },
  tabItem: {
    paddingVertical: 4,
  },
});
