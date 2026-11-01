import type { ReactNode } from 'react';
import { useState } from 'react';
import { View, type LayoutChangeEvent } from 'react-native';
import Svg, { Circle, ClipPath, Defs, Image as SvgImage, LinearGradient, Path, Rect, Stop } from 'react-native-svg';

import { extrudedShadow } from '@/theme';

export const SLEEVE_HEIGHT = 226;
/** Where the front panel's top edge sits at the sides, and how far the scoop dips below it. */
const TOP = 78;
const DIP = 28;
const R = 26;

/** The leather front panel: flat top at the sides, a smooth scoop in the middle, round corners. `inset` pulls the outline in (for stitching). */
function panelPath(w: number, h: number, inset = 0): string {
  const t = TOP + inset;
  const l = inset;
  const r = w - inset;
  const b = h - inset;
  const rad = Math.max(4, R - inset);
  const a = w * 0.3;
  const z = w * 0.7;
  const floor = TOP + DIP + inset;
  return [
    `M ${l} ${t + rad}`,
    `Q ${l} ${t} ${l + rad} ${t}`,
    `L ${a - 22} ${t}`,
    `C ${a + 8} ${t} ${a + 2} ${floor} ${a + 38} ${floor}`,
    `L ${z - 38} ${floor}`,
    `C ${z - 2} ${floor} ${z - 8} ${t} ${z + 22} ${t}`,
    `L ${r - rad} ${t}`,
    `Q ${r} ${t} ${r} ${t + rad}`,
    `L ${r} ${b - rad}`,
    `Q ${r} ${b} ${r - rad} ${b}`,
    `L ${l + rad} ${b}`,
    `Q ${l} ${b} ${l} ${b - rad}`,
    'Z',
  ].join(' ');
}

interface Props {
  /** On the card that peeks out of the sleeve (top strip). */
  card: ReactNode;
  /** On the leather. */
  children: ReactNode;
}

/**
 * A black leather card sleeve with a scooped top: a card sits behind it and shows through the scoop.
 * White dashed stitching follows the outline and two rivets pin the top corners.
 */
export function LeatherSleeve({ card, children }: Props) {
  const [w, setW] = useState(0);
  const onLayout = (e: LayoutChangeEvent) => setW(Math.round(e.nativeEvent.layout.width));
  const h = SLEEVE_HEIGHT;

  return (
    <View onLayout={onLayout} style={{ height: h, borderRadius: R, boxShadow: extrudedShadow('lg') }}>
      {w > 0 && (
        <>
          <Svg width={w} height={h} style={{ position: 'absolute', top: 0, left: 0 }}>
            <Defs>
              <LinearGradient id="case" x1="0" y1="0" x2="0" y2="1">
                <Stop offset="0" stopColor="#2A2E37" />
                <Stop offset="1" stopColor="#14161B" />
              </LinearGradient>
              <LinearGradient id="card" x1="0" y1="0" x2="1" y2="1">
                <Stop offset="0" stopColor="#4A505C" />
                <Stop offset="1" stopColor="#2B2F38" />
              </LinearGradient>
              <LinearGradient id="leather" x1="0" y1="0" x2="0.4" y2="1">
                <Stop offset="0" stopColor="#2B2E35" />
                <Stop offset="0.5" stopColor="#1A1C21" />
                <Stop offset="1" stopColor="#121317" />
              </LinearGradient>
              <ClipPath id="panelClip">
                <Path d={panelPath(w, h)} />
              </ClipPath>
            </Defs>

            {/* the case and the card behind the sleeve */}
            <Rect x={0} y={0} width={w} height={h} rx={R} fill="url(#case)" />
            <Rect x={16} y={22} width={w - 32} height={164} rx={16} fill="url(#card)" />
            <Rect x={16.5} y={22.5} width={w - 33} height={163} rx={15.5} fill="none" stroke="rgba(255,255,255,0.14)" strokeWidth={1} />

            {/* the leather front, with grain */}
            <Path d={panelPath(w, h)} fill="url(#leather)" />
            <SvgImage
              href={require('../../../assets/texture/leather.png')}
              x={0}
              y={0}
              width={w}
              height={h}
              preserveAspectRatio="xMidYMid slice"
              opacity={0.55}
              clipPath="url(#panelClip)"
            />
            <Path d={panelPath(w, h)} fill="none" stroke="rgba(255,255,255,0.10)" strokeWidth={1} />

            {/* stitching and rivets */}
            <Path d={panelPath(w, h, 9)} fill="none" stroke="rgba(255,255,255,0.72)" strokeWidth={1.4} strokeDasharray="5 4" strokeLinecap="round" />
            {[26, w - 26].map((cx) => (
              <Circle key={`r${cx}`} cx={cx} cy={TOP + 22} r={4.5} fill="#0E0F12" stroke="rgba(255,255,255,0.22)" strokeWidth={1} />
            ))}
          </Svg>

          {/* text on the card, above the scoop */}
          <View pointerEvents="none" style={{ position: 'absolute', top: 36, left: 34, right: 34, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
            {card}
          </View>

          {/* text on the leather */}
          <View style={{ position: 'absolute', left: 26, right: 26, bottom: 26 }}>{children}</View>
        </>
      )}
    </View>
  );
}
