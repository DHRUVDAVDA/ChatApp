import React, { useEffect, useState } from 'react';
import { Animated, Image, StyleSheet, Text } from 'react-native';

import { COLORS } from '../constants/theme';

interface SplashScreenViewProps {
  isReady: boolean;
  onFinish: () => void;
}

export function SplashScreenView({ isReady, onFinish }: SplashScreenViewProps) {
  const [opacity] = useState(() => new Animated.Value(1));
  const [scale] = useState(() => new Animated.Value(0.94));

  useEffect(() => {
    Animated.spring(scale, {
      toValue: 1,
      useNativeDriver: true,
      tension: 90,
      friction: 12,
    }).start();
  }, [scale]);

  useEffect(() => {
    if (!isReady) {
      return undefined;
    }

    const animation = Animated.timing(opacity, {
      toValue: 0,
      duration: 240,
      useNativeDriver: true,
    });

    animation.start(({ finished }) => {
      if (finished) {
        onFinish();
      }
    });

    return () => animation.stop();
  }, [isReady, opacity, onFinish]);

  return (
    <Animated.View
      pointerEvents={isReady ? 'none' : 'auto'}
      style={[styles.overlay, { opacity }]}
    >
      <Animated.View style={[styles.brandBlock, { transform: [{ scale }] }]}>
        <Image source={require('../../assets/icon.png')} style={styles.logo} />
        <Text style={styles.title}>ChatApp</Text>
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: COLORS.background,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 100,
  },
  brandBlock: {
    alignItems: 'center',
  },
  logo: {
    width: 84,
    height: 84,
    borderRadius: 22,
    marginBottom: 16,
  },
  title: {
    fontSize: 30,
    fontWeight: '700',
    color: COLORS.textPrimary,
    letterSpacing: -0.5,
  },
});
