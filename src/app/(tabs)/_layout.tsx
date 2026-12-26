import { Ionicons } from '@expo/vector-icons';
import { Tabs } from 'expo-router';

import { C } from '@/lib/theme';

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: C.blue,
        tabBarInactiveTintColor: C.muted,
        tabBarLabelStyle: { fontSize: 12, fontWeight: '700' },
        sceneStyle: { backgroundColor: C.bg },
      }}>
      <Tabs.Screen
        name="index"
        options={{ title: '일지', tabBarIcon: ({ color, size }) => <Ionicons name="calendar-outline" color={color as string} size={size} /> }}
      />
      <Tabs.Screen
        name="gi"
        options={{ title: '도복', tabBarIcon: ({ color, size }) => <Ionicons name="shirt-outline" color={color as string} size={size} /> }}
      />
      <Tabs.Screen
        name="gym"
        options={{ title: '도장', tabBarIcon: ({ color, size }) => <Ionicons name="location-outline" color={color as string} size={size} /> }}
      />
    </Tabs>
  );
}
