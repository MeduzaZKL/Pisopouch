import type { ReactNode } from 'react';
import { Image, View } from 'react-native';

import { extrudedShadow, gradient, palette } from '@/theme';

/** Cream text and trims that sit on the leather. */
export const LEATHER_TEXT = '#FBEFD6';
export const LEATHER_TEXT_SOFT = 'rgba(251,239,214,0.8)';
export const LEATHER_LINE = 'rgba(251,239,214,0.22)';

/**
 * The Wallet hero as a real leather wallet: a green note peeking out of the top, pebbled leather with
 * a dashed stitch line, and a metal snap. The content goes on the leather.
 */
export function WalletCard({ children }: { children: ReactNode }) {
  return (
    <View>
      {/* A note tucked in the wallet */}
      <View
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
        style={{
          marginHorizontal: 26,
          height: 54,
          borderTopLeftRadius: 12,
          borderTopRightRadius: 12,
          backgroundColor: '#4E9B6B',
          ...gradient('linear-gradient(180deg, #7BC79A, #4E9B6B)'),
          alignItems: 'center',
          justifyContent: 'flex-start',
          paddingTop: 8,
        }}
      >
        <View style={{ width: '88%', height: 30, borderRadius: 8, borderWidth: 1.5, borderColor: 'rgba(255,255,255,0.45)', alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: 10 }}>
          <View style={{ width: 20, height: 20, borderRadius: 10, backgroundColor: 'rgba(255,255,255,0.35)' }} />
          <View style={{ width: 54, height: 5, borderRadius: 3, backgroundColor: 'rgba(255,255,255,0.35)' }} />
          <View style={{ width: 20, height: 20, borderRadius: 10, backgroundColor: 'rgba(255,255,255,0.35)' }} />
        </View>
      </View>

      {/* The leather body */}
      <View
        style={{
          marginTop: -26,
          borderRadius: 26,
          backgroundColor: palette.leather,
          boxShadow: extrudedShadow('lg'),
        }}
      >
        <View style={{ borderRadius: 26, overflow: 'hidden', backgroundColor: palette.leather }}>
          <Image
            source={require('../../../assets/texture/leather.png')}
            accessibilityElementsHidden
            importantForAccessibility="no-hide-descendants"
            style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%' }}
            resizeMode="cover"
          />
          {/* light from the top, edge darkening */}
          <View
            pointerEvents="none"
            style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, ...gradient(`linear-gradient(170deg, rgba(255,255,255,0.16), rgba(255,255,255,0) 45%, ${palette.leatherEdge}66)`) }}
          />
          {/* stitching */}
          <View
            pointerEvents="none"
            style={{ position: 'absolute', top: 9, left: 9, right: 9, bottom: 9, borderRadius: 19, borderWidth: 1.5, borderStyle: 'dashed', borderColor: 'rgba(255,226,170,0.6)' }}
          />
          {/* snap button */}
          <View
            pointerEvents="none"
            accessibilityElementsHidden
            importantForAccessibility="no-hide-descendants"
            style={{
              position: 'absolute',
              top: 22,
              right: 22,
              width: 30,
              height: 30,
              borderRadius: 15,
              backgroundColor: '#C9B27A',
              ...gradient('linear-gradient(145deg, #F4E6B8, #A88D4E)'),
              boxShadow: '0px 2px 4px rgba(0,0,0,0.45), inset 0px 1px 0px rgba(255,255,255,0.6)',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <View style={{ width: 14, height: 14, borderRadius: 7, backgroundColor: '#B79B5C', ...gradient('linear-gradient(145deg, #A88D4E, #E8D7A0)') }} />
          </View>

          <View style={{ padding: 26, paddingTop: 24, gap: 6 }}>{children}</View>
        </View>
      </View>
    </View>
  );
}
