import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React, { useCallback, useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { SplashScreenView } from '../components/SplashScreenView';
import { ChatProvider, useChat } from '../context/ChatContext';

const SPLASH_DURATION_MS = 1200;

function AppShell() {
  const { isHydrated } = useChat();
  const [minDelayDone, setMinDelayDone] = useState(false);
  const [isSplashMounted, setIsSplashMounted] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setMinDelayDone(true);
    }, SPLASH_DURATION_MS);

    return () => clearTimeout(timer);
  }, []);

  const isAppReady = isHydrated && minDelayDone;

  const handleSplashFinish = useCallback(() => {
    setIsSplashMounted(false);
  }, []);

  return (
    <View style={styles.container}>
      {isAppReady ? <Stack screenOptions={{ headerShown: false }} /> : null}
      {isSplashMounted ? (
        <SplashScreenView isReady={isAppReady} onFinish={handleSplashFinish} />
      ) : null}
    </View>
  );
}

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <ChatProvider>
        <StatusBar style="dark" />
        <AppShell />
      </ChatProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});
