import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

interface AvatarProps {
  initial: string;
  color: string;
  size?: number;
}

export function Avatar({ initial, color, size = 34 }: AvatarProps) {
  const fontSize = Math.round(size * 0.42);

  return (
    <View
      style={[
        styles.circle,
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: color,
        },
      ]}
    >
      <Text style={[styles.initial, { fontSize }]}>{initial}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  circle: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  initial: {
    color: '#FFFFFF',
    fontWeight: '700',
    letterSpacing: 0.2,
  },
});
