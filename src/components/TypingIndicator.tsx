import React, { useEffect, useState } from 'react';
import { Animated, StyleSheet, Text, View } from 'react-native';

import { COLORS } from '../constants/theme';

interface TypingIndicatorProps {
  typerName: string | null;
}

export function TypingIndicator({ typerName }: TypingIndicatorProps) {
  const [pulse] = useState(() => new Animated.Value(0));

  useEffect(() => {
    if (!typerName) return;

    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, {
          toValue: 1,
          duration: 600,
          useNativeDriver: true,
        }),
        Animated.timing(pulse, {
          toValue: 0,
          duration: 600,
          useNativeDriver: true,
        }),
      ])
    );

    animation.start();
    return () => animation.stop();
  }, [typerName, pulse]);

  if (!typerName) {
    return null;
  }

  return (
    <View style={styles.container}>
      <View style={styles.dotsRow}>
        {[0, 1, 2].map((index) => (
          <Animated.View
            key={index}
            style={[
              styles.dot,
              {
                opacity: pulse.interpolate({
                  inputRange: [0, 0.5, 1],
                  outputRange: index === 1 ? [0.4, 1, 0.4] : [0.9, 0.35, 0.9],
                }),
              },
            ]}
          />
        ))}
      </View>
      <Text style={styles.label}>{typerName} is typing...</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.background,
    paddingHorizontal: 16,
    paddingTop: 6,
    paddingBottom: 4,
  },
  dotsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginRight: 8,
  },
  dot: {
    width: 5,
    height: 5,
    borderRadius: 2.5,
    backgroundColor: COLORS.textMuted,
  },
  label: {
    fontSize: 12.5,
    color: COLORS.textMuted,
    fontStyle: 'italic',
  },
});
