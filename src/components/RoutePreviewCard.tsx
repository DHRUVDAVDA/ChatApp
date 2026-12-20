import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Defs, LinearGradient, Path, Polygon, Rect, Stop } from 'react-native-svg';

import { COLORS, RADII } from '../constants/theme';
import { RoutePreviewData } from '../types/chat';

interface RoutePreviewCardProps {
  route: RoutePreviewData;
}

export function RoutePreviewCard({ route }: RoutePreviewCardProps) {
  return (
    <View style={styles.wrapper}>
      <View style={styles.metaPill}>
        <Text style={styles.metaText}>
          {route.trailName} · {route.distanceLabel}
        </Text>
      </View>

      <View style={styles.mapFrame}>
        <Svg width="100%" height={116} viewBox="0 0 260 116" preserveAspectRatio="xMidYMid slice">
          <Defs>
            <LinearGradient id="skyGrad" x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0" stopColor="#E4ECE2" />
              <Stop offset="1" stopColor="#D3E0CE" />
            </LinearGradient>
          </Defs>

          <Rect x="0" y="0" width="260" height="116" fill="url(#skyGrad)" />

          {/* Distant rolling mountain ridge */}
          <Path
            d="M0 78 Q42 54 90 66 T180 50 Q222 36 260 58 L260 116 L0 116 Z"
            fill={COLORS.routeHillBack}
          />

          {/* Foreground hill */}
          <Path
            d="M0 98 Q56 76 118 88 T260 72 L260 116 L0 116 Z"
            fill={COLORS.routeHillFront}
          />

          {/* Summit peak accent */}
          <Polygon points="175,38 183,52 167,52" fill="#465D4B" />

          {/* Dashed trail path across the ridge */}
          <Path
            d="M20 96 C54 88, 72 68, 108 72 C142 76, 152 44, 198 48 C218 50, 232 60, 242 64"
            fill="none"
            stroke={COLORS.routeTrail}
            strokeWidth="3"
            strokeDasharray="6 5"
            strokeLinecap="round"
          />

          {/* Start & destination markers */}
          <Circle cx="20" cy="96" r="4.5" fill="#FFFFFF" stroke={COLORS.routeTrail} strokeWidth="2.5" />
          <Circle cx="242" cy="64" r="4.5" fill={COLORS.routeTrail} stroke="#FFFFFF" strokeWidth="2" />
        </Svg>

        {route.elevationLabel ? (
          <View style={styles.elevationBadge}>
            <Text style={styles.elevationText}>{route.elevationLabel}</Text>
          </View>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    marginTop: 4,
  },
  metaPill: {
    alignSelf: 'flex-start',
    backgroundColor: '#E8ECEF',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: RADII.pill,
    marginBottom: 8,
  },
  metaText: {
    fontSize: 12.5,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  mapFrame: {
    borderRadius: RADII.md,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#DCE3DC',
    position: 'relative',
  },
  elevationBadge: {
    position: 'absolute',
    right: 8,
    bottom: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: RADII.pill,
  },
  elevationText: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
});
