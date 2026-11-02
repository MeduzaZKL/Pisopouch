import { useCallback, useEffect, useRef, useState } from 'react';
import { Animated, Easing, Image, Pressable, View, type ImageSourcePropType } from 'react-native';

import { useNative, useReducedMotion } from '@/utils/anim';

export type KuwiMood = 'happy' | 'worry' | 'sleep' | 'celebrate' | 'stats' | 'wallet' | 'saving' | 'broke' | 'wave' | 'curled' | 'yawn' | 'stretch';

const SOURCES: Record<KuwiMood, ImageSourcePropType> = {
  happy: require('../../../assets/mascot/kuwi-happy.png'),
  worry: require('../../../assets/mascot/kuwi-worry.png'),
  sleep: require('../../../assets/mascot/kuwi-sleep.png'),
  celebrate: require('../../../assets/mascot/kuwi-celebrate.png'),
  stats: require('../../../assets/mascot/kuwi-stats.png'),
  wallet: require('../../../assets/mascot/kuwi-wallet.png'),
  saving: require('../../../assets/mascot/kuwi-saving.png'),
  broke: require('../../../assets/mascot/kuwi-broke.png'),
  curled: require('../../../assets/mascot/kuwi-curled.png'),
  yawn: require('../../../assets/mascot/kuwi-yawn.png'),
  stretch: require('../../../assets/mascot/kuwi-stretch.png'),
  wave: require('../../../assets/mascot/kuwi-wave.png'),
};

const LABELS: Record<KuwiMood, string> = {
  happy: 'Kuwi the owl, smiling',
  worry: 'Kuwi the owl, worried',
  sleep: 'Kuwi the owl, asleep',
  celebrate: 'Kuwi the owl, celebrating',
  stats: 'Kuwi the owl, wearing glasses and holding a bar chart',
  wallet: 'Kuwi the owl, holding a peso note',
  saving: 'Kuwi the owl, with a stack of coins',
  broke: 'Kuwi the owl, with nothing left in the pouch',
  curled: 'Kuwi the owl, curled up asleep',
  yawn: 'Kuwi the owl, yawning and rubbing its eye',
  stretch: 'Kuwi the owl, stretching with both wings up',
  wave: 'Kuwi the owl, waving hello',
};

/** Extra animation frames that are not moods on their own. */
type Frame = KuwiMood | 'blink';
const BLINK = require('../../../assets/mascot/kuwi-blink.png') as ImageSourcePropType;
const frameSource = (f: Frame): ImageSourcePropType => (f === 'blink' ? BLINK : SOURCES[f]);

/** Kuwi naps after this long with nobody tapping or logging. */
const NAP_AFTER = 25000;
/** Tapping this many times inside DIZZY_WINDOW makes Kuwi dizzy. */
const DIZZY_TAPS = 5;
const DIZZY_WINDOW = 2500;

type Step = [Frame, number];
/** Each tap plays the next reaction, frame by frame, then Kuwi settles back. */
const REACTIONS: Step[][] = [
  [['wave', 900]],
  [['celebrate', 900]],
  [['stretch', 900]],
  [['yawn', 900]],
];
const DIZZY: Step[] = [['worry', 220], ['happy', 100], ['worry', 220], ['happy', 100], ['worry', 260]];
const WAKE: Step[] = [['stretch', 800]];
const NAP: Step[] = [['yawn', 900], ['curled', 0]];

interface Props {
  mood?: KuwiMood;
  /** Use multiples of 32 (64, 96, 128) so every art pixel is a whole number of screen pixels. */
  size?: number;
  /** Kuwi hops whenever this changes (for example, the number of expenses logged today). */
  hopKey?: number | string;
  /** Just the picture: no hop on tap, not a button. Use it inside other buttons. */
  still?: boolean;
  /** Extra action when tapped (Kuwi still hops). */
  onPress?: () => void;
}

/**
 * The app mascot, a Cebu hawk-owl. Frame-by-frame animation on top of the pose art:
 * it breathes, blinks, waves/stretches/yawns as you tap, gets dizzy if you poke it too fast, naps when
 * nobody is around and stretches awake on the next tap. Change `hopKey` and it hops.
 * Blinking and naps run on the default smiling pose; tap reactions play on any pose.
 */
export function Kuwi({ mood = 'happy', size = 96, hopKey, still = false, onPress }: Props) {
  const reduced = useReducedMotion();
  const y = useRef(new Animated.Value(0)).current;
  const squash = useRef(new Animated.Value(1)).current;
  const breath = useRef(new Animated.Value(0)).current;

  const [frame, setFrame] = useState<Frame>(mood);
  const alive = !still;
  /** Blinking and napping only suit the open-eyed smiling pose. */
  const idle = alive && mood === 'happy';

  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const nap = useRef<ReturnType<typeof setTimeout> | null>(null);
  const napping = useRef(false);
  const playing = useRef(false);
  const taps = useRef<number[]>([]);
  const next = useRef(0);
  const moodRef = useRef(mood);
  moodRef.current = mood;

  const clearPlay = useCallback(() => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
    playing.current = false;
  }, []);

  /** Plays frames in order. A duration of 0 holds the last frame. After the last timed frame, Kuwi settles back. */
  const play = useCallback(
    (steps: Step[]) => {
      clearPlay();
      let at = 0;
      playing.current = true;
      steps.forEach(([f, ms]) => {
        timers.current.push(setTimeout(() => setFrame(f), at));
        at += ms;
      });
      if (steps[steps.length - 1][1] !== 0) {
        timers.current.push(
          setTimeout(() => {
            setFrame(moodRef.current);
            playing.current = false;
          }, at),
        );
      }
    },
    [clearPlay],
  );

  const armNap = useCallback(() => {
    if (nap.current) clearTimeout(nap.current);
    nap.current = null;
    if (!idle || reduced) return;
    nap.current = setTimeout(() => {
      napping.current = true;
      play(NAP);
    }, NAP_AFTER);
  }, [idle, reduced, play]);

  // Back to the pose the screen asked for whenever it changes.
  useEffect(() => {
    clearPlay();
    napping.current = false;
    setFrame(mood);
  }, [mood, clearPlay]);

  // Blink every few seconds while awake.
  useEffect(() => {
    if (!idle) return;
    let t: ReturnType<typeof setTimeout>;
    const schedule = () => {
      t = setTimeout(() => {
        if (!napping.current && !playing.current) {
          setFrame('blink');
          setTimeout(() => {
            if (!playing.current && !napping.current) setFrame(moodRef.current);
          }, 130);
        }
        schedule();
      }, 2500 + Math.random() * 3500);
    };
    schedule();
    return () => clearTimeout(t);
  }, [idle]);

  // Slow breathing: a 2.5% stretch up and back, transform only.
  useEffect(() => {
    if (still || reduced) {
      breath.setValue(0);
      return;
    }
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(breath, { toValue: 1, duration: 1300, easing: Easing.inOut(Easing.sin), useNativeDriver: useNative }),
        Animated.timing(breath, { toValue: 0, duration: 1300, easing: Easing.inOut(Easing.sin), useNativeDriver: useNative }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [breath, still, reduced]);

  useEffect(() => {
    armNap();
    return () => {
      if (nap.current) clearTimeout(nap.current);
    };
  }, [armNap]);

  useEffect(() => () => clearPlay(), [clearPlay]);

  const hop = useCallback(() => {
    y.setValue(0);
    squash.setValue(1);
    Animated.sequence([
      Animated.timing(squash, { toValue: 0.88, duration: 70, useNativeDriver: useNative }),
      Animated.parallel([
        Animated.timing(y, { toValue: -size * 0.22, duration: 140, useNativeDriver: useNative }),
        Animated.timing(squash, { toValue: 1.06, duration: 140, useNativeDriver: useNative }),
      ]),
      Animated.parallel([
        Animated.spring(y, { toValue: 0, bounciness: 14, speed: 18, useNativeDriver: useNative }),
        Animated.spring(squash, { toValue: 1, bounciness: 14, speed: 18, useNativeDriver: useNative }),
      ]),
    ]).start();
  }, [y, squash, size]);

  const first = useRef(true);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    hop();
    // Logging something counts as company: wake up.
    if (napping.current) {
      napping.current = false;
      play(WAKE);
    }
    armNap();
  }, [hopKey, mood, hop, play, armNap]);

  const tap = () => {
    hop();
    if (alive) {
      const now = Date.now();
      taps.current = [...taps.current.filter((t) => now - t < DIZZY_WINDOW), now];
      if (napping.current) {
        napping.current = false;
        play(WAKE);
      } else if (taps.current.length >= DIZZY_TAPS) {
        taps.current = [];
        play(DIZZY);
      } else {
        play(REACTIONS[next.current % REACTIONS.length]);
        next.current += 1;
      }
      armNap();
    }
    onPress?.();
  };

  // Every frame stays mounted and only the active one is visible, so swapping never flickers or reloads.
  const frames: Frame[] = alive
    ? Array.from(new Set<Frame>([mood, ...(idle ? (['blink', 'curled'] as Frame[]) : []), 'wave', 'celebrate', 'stretch', 'yawn', 'worry', 'happy']))
    : [mood];
  const art = (
    <View style={{ width: size, height: size }}>
      {frames.map((f) => (
        <Image
          key={f}
          source={frameSource(f)}
          style={[
            { position: 'absolute', top: 0, left: 0, width: size, height: size, opacity: f === frame || (!alive && f === mood) ? 1 : 0 },
            { imageRendering: 'pixelated' } as object,
          ]}
          resizeMode="contain"
        />
      ))}
    </View>
  );

  if (still) return art;

  return (
    <Pressable
      onPress={tap}
      accessibilityRole={onPress ? 'button' : 'image'}
      accessibilityLabel={onPress ? `${LABELS[mood]}. Tap to hear from Kuwi` : LABELS[mood]}
      hitSlop={8}
    >
      <Animated.View
        style={{
          transform: [{ translateY: y }, { scaleY: squash }, { scaleY: breath.interpolate({ inputRange: [0, 1], outputRange: [1, 1.025] }) }],
          transformOrigin: 'bottom' as never,
        }}
      >
        {art}
      </Animated.View>
    </Pressable>
  );
}
