import { usePalette } from '@/theme/usePalette';
import { Image, View } from 'react-native';

import { Kuwi } from '@/components/ui/Kuwi';

import type { Avatar as AvatarValue } from '@/store/profileStore';

interface Props {
  avatar: AvatarValue;
  /** Diameter of the circle. */
  size: number;
}

/** Round profile picture: the person's photo, or one of Kuwi's faces on a soft blue disc. */
export function Avatar({ avatar, size }: Props) {
  const palette = usePalette();
  const base = { width: size, height: size, borderRadius: size / 2, overflow: 'hidden' as const };

  if (avatar.kind === 'photo') {
    return (
      <Image
        source={{ uri: avatar.uri }}
        accessibilityLabel="Your profile picture"
        style={{ ...base, backgroundColor: palette.pressed }}
      />
    );
  }

  // Kuwi is drawn on a 32px grid; keep the art a whole multiple of 32 so the pixels stay sharp.
  const art = Math.max(32, Math.floor((size * 0.85) / 32) * 32);
  return (
    <View
      accessible
      accessibilityLabel="Your profile picture, Kuwi the owl"
      style={{ ...base, backgroundColor: palette.accentSoft, alignItems: 'center', justifyContent: 'center' }}
    >
      <Kuwi mood={avatar.mood} size={art} still />
    </View>
  );
}
