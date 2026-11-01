import { usePalette } from '@/theme/usePalette';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { NeuButton } from '@/components/neu';
import { AppText } from '@/components/ui/AppText';
import { EnterView } from '@/components/ui/EnterView';
import { Kuwi, type KuwiMood } from '@/components/ui/Kuwi';
import { Wordmark } from '@/components/ui/Wordmark';
import { useProfileStore } from '@/store/profileStore';
import { useTutorialStore } from '@/store/tutorialStore';
import { layout } from '@/theme';

type Phase = 'asleep' | 'waking' | 'hello' | 'name';

const MOOD: Record<Phase, KuwiMood> = { asleep: 'curled', waking: 'yawn', hello: 'stretch', name: 'happy' };

/**
 * First screen of the app. Kuwi sleeps, wakes up with a yawn, stretches and says hello,
 * then asks what to call you. Tap anywhere to move faster.
 */
export default function Welcome() {
  const palette = usePalette();
  const [phase, setPhase] = useState<Phase>('asleep');
  const [name, setName] = useState('');
  const setWelcomed = useTutorialStore((s) => s.setWelcomed);
  const setProfile = useProfileStore((s) => s.setProfile);
  const avatar = useProfileStore((s) => s.avatar);

  // Wake-up timing: asleep -> yawn -> stretch.
  useEffect(() => {
    if (phase === 'asleep') {
      const t = setTimeout(() => setPhase('waking'), 1500);
      return () => clearTimeout(t);
    }
    if (phase === 'waking') {
      const t = setTimeout(() => setPhase('hello'), 1400);
      return () => clearTimeout(t);
    }
  }, [phase]);

  const advance = () => {
    if (phase === 'asleep') setPhase('waking');
    else if (phase === 'waking') setPhase('hello');
    else if (phase === 'hello') setPhase('name');
  };

  const done = (withName: boolean) => {
    if (withName && name.trim()) setProfile(name, avatar);
    setWelcomed();
    router.replace('/frequency');
  };

  const line =
    phase === 'asleep' ? 'Shh... Kuwi is sleeping.' : phase === 'waking' ? 'Hoo-aah...' : phase === 'hello' ? "Hi, I'm Kuwi.\nIt's great to meet you!" : 'What should I call you?';

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: palette.base }} edges={['top', 'bottom']}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
        <Tap
          enabled={phase !== 'name'}
          onPress={advance}
          style={{ flex: 1, paddingHorizontal: layout.screenPadding, paddingVertical: 24 }}
        >
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <Wordmark size={28} />
            {phase !== 'name' && (
              <Pressable onPress={() => setPhase('name')} accessibilityRole="button" accessibilityLabel="Skip intro" hitSlop={10} style={{ minHeight: 44, justifyContent: 'center' }}>
                <AppText variant="label" tone="muted">
                  Skip
                </AppText>
              </Pressable>
            )}
          </View>

          <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: 20 }}>
            <View pointerEvents="none">
              <Kuwi mood={MOOD[phase]} size={192} hopKey={phase} />
            </View>
            <View style={{ minHeight: 64, alignItems: 'center', justifyContent: 'center' }} accessibilityLiveRegion="polite">
              <EnterView key={phase}>
                <AppText variant={phase === 'hello' || phase === 'name' ? 'title' : 'heading'} tone={phase === 'hello' || phase === 'name' ? 'text' : 'muted'} style={{ textAlign: 'center' }}>
                  {line}
                </AppText>
              </EnterView>
            </View>

            {phase === 'name' && (
              <EnterView style={{ width: '100%', maxWidth: 420, gap: 12 }}>
                <TextInput
                  value={name}
                  onChangeText={setName}
                  maxLength={20}
                  autoFocus
                  placeholder="Your name"
                  placeholderTextColor={palette.inkSoft}
                  returnKeyType="done"
                  onSubmitEditing={() => done(true)}
                  accessibilityLabel="Your name. Optional"
                  style={{ minHeight: 56, paddingHorizontal: 18, borderRadius: 18, backgroundColor: palette.card, color: palette.ink, fontSize: 18, fontFamily: 'Nunito_700Bold', textAlign: 'center', outlineStyle: 'none' } as object}
                />
                <AppText variant="caption" tone="muted" style={{ textAlign: 'center' }}>
                  Only used to say hello. You can change it later in Settings.
                </AppText>
              </EnterView>
            )}
          </View>

          {phase === 'name' ? (
            <View style={{ gap: 10 }}>
              <NeuButton label={name.trim() ? `Nice to meet you, ${name.trim()}` : 'Continue'} onPress={() => done(true)} />
              <Pressable onPress={() => done(false)} accessibilityRole="button" style={{ minHeight: 44, alignItems: 'center', justifyContent: 'center' }}>
                <AppText variant="label" tone="muted">
                  Skip for now
                </AppText>
              </Pressable>
            </View>
          ) : (
            <AppText variant="caption" tone="muted" style={{ textAlign: 'center' }}>
              {phase === 'hello' ? 'Tap anywhere to continue' : ' '}
            </AppText>
          )}
        </Tap>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

/** Tap anywhere to move on, except on the name step where the keyboard and buttons need to work normally. */
function Tap({ enabled, onPress, style, children }: { enabled: boolean; onPress: () => void; style: object; children: React.ReactNode }) {
  if (!enabled) return <View style={style}>{children}</View>;
  return (
    <Pressable onPress={onPress} accessibilityLabel="Continue" style={style}>
      {children}
    </Pressable>
  );
}
