import type { ReactNode } from 'react';
import { Image, View } from 'react-native';

import { extrudedShadow, gradient } from '@/theme';

/** White text and trims, matching the dashboard's charcoal leather sleeve. */
export const LEATHER_TEXT = '#FFFFFF';
export const LEATHER_TEXT_SOFT = 'rgba(255,255,255,0.8)';
export const LEATHER_LINE = 'rgba(255,255,255,0.22)';

/**
 * The Wallet hero as a real leather wallet: a green note peeking out of the top, pebbled leather with
 * a dashed stitch line, and a metal snap. The content goes on the leather.
 */
export function WalletCard({ children }: { children: ReactNode }) {
  return (
    <View style={{ width: '100%', maxWidth: 380, alignSelf: 'center' }}>
      {/* A note tucked in the wallet */}
      <View
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
        style={{
          marginHorizontal: 26,
          height: 46,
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
          backgroundColor: '#1A1C21',
          boxShadow: extrudedShadow('md'),
        }}
      >
        <View style={{ borderRadius: 26, overflow: 'hidden', backgroundColor: '#1A1C21', ...gradient('linear-gradient(158deg, #2B2E35, #1A1C21 50%, #121317)') }}>
          <Image
            source={require('../../../assets/texture/leather.png')}
            accessibilityElementsHidden
            importantForAccessibility="no-hide-descendants"
            style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', opacity: 0.55 }}
            resizeMode="cover"
          />
          {/* Fine edge highlight, matching the dashboard sleeve. */}
          <View
            pointerEvents="none"
            style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, borderRadius: 26, borderWidth: 1, borderColor: 'rgba(255,255,255,0.10)' }}
          />
          {/* stitching */}
          <View
            pointerEvents="none"
            style={{ position: 'absolute', top: 9, left: 9, right: 9, bottom: 9, borderRadius: 19, borderWidth: 1.4, borderStyle: 'dashed', borderColor: 'rgba(255,255,255,0.72)' }}
          />
          {/* snap button */}
          <View
            pointerEvents="none"
            accessibilityElementsHidden
            importantForAccessibility="no-hide-descendants"
            style={{
              position: 'absolute',
              top: 18,
              right: 18,
              width: 26,
              height: 26,
              borderRadius: 13,
              backgroundColor: '#25282E',
              ...gradient('linear-gradient(145deg, #4A505C, #0E0F12)'),
              boxShadow: '0px 2px 4px rgba(0,0,0,0.45), inset 0px 1px 0px rgba(255,255,255,0.6)',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <View style={{ width: 14, height: 14, borderRadius: 7, backgroundColor: '#0E0F12', borderWidth: 1, borderColor: 'rgba(255,255,255,0.22)' }} />
          </View>

          <View style={{ paddingHorizontal: 22, paddingVertical: 18, gap: 4 }}>{children}</View>
        </View>
      </View>
    </View>
  );
}
