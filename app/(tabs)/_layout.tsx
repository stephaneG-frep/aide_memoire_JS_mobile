import { Ionicons } from '@expo/vector-icons';
import { Tabs } from 'expo-router';

import { useAppContext } from '@/src/context/AppContext';

export default function TabLayout() {
  const { colors } = useAppContext();

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: colors.surface,
          borderTopColor: colors.border,
        },
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.muted,
      }}
    >
      <Tabs.Screen
        name='index'
        options={{
          title: 'Playground',
          tabBarIcon: ({ color, size }) => <Ionicons name='code-slash' size={size} color={color} />,
        }}
      />
      <Tabs.Screen
        name='snippets'
        options={{
          title: 'Snippets',
          tabBarIcon: ({ color, size }) => <Ionicons name='library' size={size} color={color} />,
        }}
      />
      <Tabs.Screen
        name='templates'
        options={{
          title: 'Templates',
          tabBarIcon: ({ color, size }) => <Ionicons name='albums' size={size} color={color} />,
        }}
      />
      <Tabs.Screen
        name='reference'
        options={{
          title: 'Reference',
          tabBarIcon: ({ color, size }) => <Ionicons name='book' size={size} color={color} />,
        }}
      />
      <Tabs.Screen
        name='memoire'
        options={{
          title: 'Memoire',
          tabBarIcon: ({ color, size }) => <Ionicons name='heart' size={size} color={color} />,
        }}
      />
      <Tabs.Screen
        name='chatbot'
        options={{
          title: 'Chatbot IA',
          tabBarIcon: ({ color, size }) => <Ionicons name='chatbubbles' size={size} color={color} />,
        }}
      />
    </Tabs>
  );
}
