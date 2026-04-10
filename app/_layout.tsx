import { Stack, useSegments } from 'expo-router';
import { useEffect, useState } from 'react';
import { View } from 'react-native';
import BottomMenu from './components/BottomMenu';

export default function RootLayout() {
  const segments = useSegments();
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    setIsReady(true);
  }, []);

  if (!isReady) return null;

  return (
    <View style={{ flex: 1 }}>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="index" />
        <Stack.Screen name="dashboard" />
        <Stack.Screen name="inventory" />
        <Stack.Screen name="pos" />
      </Stack>

      {/* Solo mostramos el menú fuera del login */}
      {segments[0] !== undefined && segments[0] !== 'index' && <BottomMenu />}
    </View>
  );
}