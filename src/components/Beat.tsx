import * as Haptics from 'expo-haptics';
import React, { useEffect, useRef, useState } from 'react';
import { Animated, Platform, StyleSheet, Text, View } from 'react-native';
import { FONT, GAP, ROUND, TYPE, useTheme } from '../theme/theme';
import { Button } from './ui';

const BEATS_PER_MINUTE = 110;
const PUSHES = 30;
/** Long enough for two one-second breaths and the move between them. */
const BREATHS_MS = 5000;
const BEAT_MS = 60000 / BEATS_PER_MINUTE;
const ROUND_MS = PUSHES * BEAT_MS + BREATHS_MS;

/** Counts 30 pushes, then 2 breaths, and taps the phone on every push. */
export function Beat() {
  const t = useTheme();
  const [startedAt, setStartedAt] = useState<number | null>(null);
  const [count, setCount] = useState(0);
  const [rounds, setRounds] = useState(0);
  const size = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (startedAt === null) return;
    let timer: ReturnType<typeof setTimeout>;
    // Each beat is timed from the start, so small delays never add up.
    const tick = () => {
      const elapsed = Date.now() - startedAt;
      const round = Math.floor(elapsed / ROUND_MS);
      const within = elapsed - round * ROUND_MS;
      const push = Math.floor(within / BEAT_MS) + 1;
      setRounds(round);
      let next: number;
      if (push <= PUSHES) {
        setCount(push);
        if (Platform.OS !== 'web') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy).catch(() => undefined);
        size.setValue(1);
        Animated.timing(size, { toValue: 0, duration: BEAT_MS * 0.8, useNativeDriver: Platform.OS !== 'web' }).start();
        next = push * BEAT_MS;
      } else {
        setCount(0);
        next = ROUND_MS;
      }
      timer = setTimeout(tick, Math.max(10, next - within + 4));
    };
    tick();
    return () => clearTimeout(timer);
  }, [startedAt, size]);

  const running = startedAt !== null;
  const breathing = running && count === 0;
  return (
    <View style={[styles.box, { backgroundColor: t.accentSoft }]}>
      <View style={styles.face}>
        <Animated.View
          style={[styles.pulse, {
            backgroundColor: breathing ? t.caution : t.accent,
            opacity: size.interpolate({ inputRange: [0, 1], outputRange: [0.12, 0.4] }),
            transform: [{ scale: size.interpolate({ inputRange: [0, 1], outputRange: [0.78, 1] }) }],
          }]}
        />
        <Text style={[styles.count, { color: t.text, fontSize: breathing ? 20 : 36 }]}>
          {breathing ? '2 breaths' : running ? count : BEATS_PER_MINUTE}
        </Text>
      </View>
      <View style={styles.side}>
        <Text style={[TYPE.strong, { color: t.text }]}>
          {!running ? 'Beats per minute' : breathing ? 'Breathe into the nose, twice' : 'Push on every beat'}
        </Text>
        <Text style={[TYPE.small, { color: t.textSoft }]}>
          {running
            ? `Round ${rounds + 1}. Check for breathing every 2 minutes.`
            : Platform.OS === 'web' ? 'Follow the count.' : 'Follow the count. Your phone taps on each push.'}
        </Text>
        <Button
          label={running ? 'Stop' : 'Start the beat'}
          icon={running ? 'stop' : 'play'}
          kind={running ? 'quiet' : 'primary'}
          style={running ? { backgroundColor: t.surface } : undefined}
          onPress={() => {
            setCount(0);
            setRounds(0);
            setStartedAt(running ? null : Date.now());
          }}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  box: { borderRadius: ROUND.m, padding: GAP.l, flexDirection: 'row', alignItems: 'center', gap: GAP.l },
  face: { width: 104, height: 104, alignItems: 'center', justifyContent: 'center' },
  pulse: { ...StyleSheet.absoluteFillObject, borderRadius: 52 },
  count: { fontFamily: FONT.bold, fontVariant: ['tabular-nums'], textAlign: 'center' },
  side: { flex: 1, gap: GAP.s },
});
