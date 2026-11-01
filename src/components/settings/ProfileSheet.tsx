import { usePalette } from '@/theme/usePalette';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { useState } from 'react';
import { KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { NeuButton, NeuPressable } from '@/components/neu';
import { AppText } from '@/components/ui/AppText';
import { Avatar } from '@/components/ui/Avatar';
import type { Avatar as AvatarValue, KuwiAvatarMood } from '@/store/profileStore';
import { layout } from '@/theme';

const MOODS: KuwiAvatarMood[] = ['happy', 'celebrate', 'sleep', 'worry'];
const MAX_NAME = 20;

interface Props {
  name: string;
  avatar: AvatarValue;
  onSave: (name: string, avatar: AvatarValue) => void;
  onClose: () => void;
}

/** Bottom sheet: change your name and picture. Pick a photo or one of Kuwi's faces. */
export function ProfileSheet({ name: initialName, avatar: initialAvatar, onSave, onClose }: Props) {
  const palette = usePalette();
  const insets = useSafeAreaInsets();
  const [name, setName] = useState(initialName);
  const [avatar, setAvatar] = useState<AvatarValue>(initialAvatar);
  const [message, setMessage] = useState('');

  const pickPhoto = async () => {
    setMessage('');
    try {
      if (Platform.OS !== 'web') {
        const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (!permission.granted) {
          setMessage('Allow photo access in your phone settings to use a photo.');
          return;
        }
      }
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.3,
        base64: true,
      });
      if (result.canceled) return;
      const asset = result.assets[0];
      // A small data URI keeps the picture with the rest of the saved profile.
      const uri = asset.base64 ? `data:image/jpeg;base64,${asset.base64}` : asset.uri;
      setAvatar({ kind: 'photo', uri });
    } catch {
      setMessage('Could not open your photos. Try again.');
    }
  };

  const photoSelected = avatar.kind === 'photo';

  return (
    <Modal visible transparent animationType="slide" onRequestClose={onClose}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
        <Pressable
          accessibilityLabel="Close"
          onPress={onClose}
          style={{ flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(16, 19, 25, 0.35)' }}
        >
          <Pressable
            accessible={false}
            style={{
              backgroundColor: palette.card,
              borderTopLeftRadius: 28,
              borderTopRightRadius: 28,
              paddingHorizontal: layout.screenPadding - 4,
              paddingTop: 20,
              paddingBottom: insets.bottom + 16,
              maxHeight: '94%',
              width: '100%',
              maxWidth: 520,
              alignSelf: 'center',
            }}
          >
            <ScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false} contentContainerStyle={{ gap: 18, padding: 4 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                <AppText variant="title" accessibilityRole="header">
                  Edit profile
                </AppText>
                <NeuPressable
                  onPress={onClose}
                  size="sm"
                  radius={24}
                  accessibilityLabel="Close"
                  style={{ width: 48, height: 48, alignItems: 'center', justifyContent: 'center' }}
                >
                  <Ionicons name="close" size={22} color={palette.ink} />
                </NeuPressable>
              </View>

              <View style={{ alignItems: 'center' }}>
                <Avatar avatar={avatar} size={112} />
              </View>

              <View style={{ gap: 8 }}>
                <AppText variant="label">Picture</AppText>
                <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>
                  {MOODS.map((mood) => {
                    const selected = avatar.kind === 'kuwi' && avatar.mood === mood;
                    return (
                      <NeuPressable
                        key={mood}
                        selected={selected}
                        size="sm"
                        radius={32}
                        accessibilityLabel={`Use Kuwi, ${mood === 'worry' ? 'worried' : mood === 'sleep' ? 'sleepy' : mood === 'celebrate' ? 'celebrating' : 'smiling'}`}
                        onPress={() => setAvatar({ kind: 'kuwi', mood })}
                        style={{ padding: 4 }}
                      >
                        <Avatar avatar={{ kind: 'kuwi', mood }} size={48} />
                      </NeuPressable>
                    );
                  })}
                  <NeuPressable
                    selected={photoSelected}
                    size="sm"
                    radius={32}
                    accessibilityLabel="Choose a photo"
                    onPress={pickPhoto}
                    style={{ width: 56, height: 56, alignItems: 'center', justifyContent: 'center' }}
                  >
                    <Ionicons name="image-outline" size={26} color={palette.accent} />
                  </NeuPressable>
                </View>
                {!!message && (
                  <AppText variant="caption" style={{ color: palette.red }}>
                    {message}
                  </AppText>
                )}
              </View>

              <View style={{ gap: 8 }}>
                <AppText variant="label">Name</AppText>
                <TextInput
                  value={name}
                  onChangeText={setName}
                  maxLength={MAX_NAME}
                  placeholder="What should we call you?"
                  placeholderTextColor={palette.inkSoft}
                  returnKeyType="done"
                  accessibilityLabel="Your name"
                  style={
                    {
                      minHeight: layout.minTouchTarget,
                      paddingHorizontal: 16,
                      borderRadius: 16,
                      backgroundColor: palette.base,
                      color: palette.ink,
                      fontSize: 16,
                      fontFamily: 'Nunito_600SemiBold',
                      outlineStyle: 'none',
                    } as object
                  }
                />
              </View>

              <NeuButton label="Save" onPress={() => onSave(name, avatar)} />
            </ScrollView>
          </Pressable>
        </Pressable>
      </KeyboardAvoidingView>
    </Modal>
  );
}
