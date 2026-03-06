// app/_layout.tsx
// Root layout for Expo Router — sets up gesture handler, safe area, and
// Reanimated.
import React from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Stack } from 'expo-router';

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <Stack
          screenOptions={{
            headerStyle: { backgroundColor: '#FF6B35' },
            headerTintColor: '#FFFFFF',
            headerTitleStyle: { fontWeight: '700' },
          }}
        >
          <Stack.Screen name="index" options={{ headerShown: false }} />
          <Stack.Screen name="tabs" options={{ headerShown: false }} />
          <Stack.Screen name="auth" options={{ headerShown: false }} />
          <Stack.Screen
            name="trip-wizard"
            options={{ title: 'Plan a Trip', presentation: 'modal' }}
          />
          <Stack.Screen
            name="trip/[id]"
            options={{ title: 'Trip Details' }}
          />
          <Stack.Screen
            name="trip/[id]/planner"
            options={{ title: 'Day Planner' }}
          />
        </Stack>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
