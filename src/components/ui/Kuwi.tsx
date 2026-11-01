import { useCallback, useEffect, useRef } from 'react';
import { Animated, Image, Pressable, type ImageSourcePropType } from 'react-native';

import { useNative } from '@/utils/anim';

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

/** The app mascot, a Cebu hawk-owl. Tap it, or change `hopKey`, and it hops. */
export function Kuwi({ mood = 'happy', size = 96, hopKey, still = false, onPress }: Props) {
  const y = useRef(new Animated.Value(0)).current;
  const squash = useRef(new Animated.Value(1)).current;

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
  }, [hopKey, mood, hop]);

  if (still) {
    return (
      <Image
        source={SOURCES[mood]}
        style={[{ width: size, height: size }, { imageRendering: 'pixelated' } as object]}
        resizeMode="contain"
      />
    );
  }

  return (
    <Pressable
      onPress={() => {
        hop();
        onPress?.();
      }}
      accessibilityRole={onPress ? 'button' : 'image'}
      accessibilityLabel={onPress ? `${LABELS[mood]}. Tap to hear from Kuwi` : LABELS[mood]}
      hitSlop={8}
    >
      <Animated.View style={{ transform: [{ translateY: y }, { scaleY: squash }], transformOrigin: 'bottom' as never }}>
        <Image
          source={SOURCES[mood]}
          style={[{ width: size, height: size }, { imageRendering: 'pixelated' } as object]}
          resizeMode="contain"
        />
      </Animated.View>
    </Pressable>
  );
}
