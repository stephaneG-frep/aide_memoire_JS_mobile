import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

import { AppProvider, useAppContext } from '@/src/context/AppContext';

export default function RootLayout() {
  return (
    <AppProvider>
      <AppNavigator />
    </AppProvider>
  );
}

function AppNavigator() {
  const { themeMode } = useAppContext();

  return (
    <>
      <StatusBar style={themeMode === 'dark' ? 'light' : 'light'} />
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="(tabs)" />
      </Stack>
    </>
  );
}
