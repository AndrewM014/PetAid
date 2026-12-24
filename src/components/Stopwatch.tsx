import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import type { Step } from '../data/types';
import { FONT, GAP, ROUND, TYPE, useTheme } from '../theme/theme';
import { Button } from './ui';

/** The start time lives in the guide, so moving between steps keeps the count. */
export function Stopwatch({ startedAt, onChange, goal }: {
  startedAt: number | null;
  onChange: (startedAt: number | null) => void;
  goal?: Step['goal'];
}) {
  const t = useTheme();
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    if (startedAt === null) return;
    setNow(Date.now());
    const timer = setInterval(() => setNow(Date.now()), 250);
    return () => clearInterval(timer);
  }, [startedAt]);

  const seconds = startedAt === null ? 0 : Math.max(0, Math.floor((now - startedAt) / 1000));
  const reached = goal !== undefined && seconds >= goal.seconds;
  const time = `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
  return (
    <View style={[styles.box, { backgroundColor: reached ? t.cautionSoft : t.accentSoft }]}>
      <View style={styles.fill}>
        <Text accessibilityLabel={`${seconds} seconds`} style={[styles.time, { color: t.text }]}>{time}</Text>
        {reached ? (
          <Text accessibilityLiveRegion="assertive" style={[TYPE.strong, { color: t.caution }]}>{goal.label}</Text>
        ) : null}
      </View>
      <Button
        label={startedAt === null ? 'Start timer' : 'Reset'}
        icon={startedAt === null ? 'timer-outline' : 'restart'}
        kind={startedAt === null ? 'primary' : 'quiet'}
        style={startedAt === null ? undefined : { backgroundColor: t.surface }}
        onPress={() => onChange(startedAt === null ? Date.now() : null)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  box: { borderRadius: ROUND.m, padding: GAP.l, flexDirection: 'row', alignItems: 'center', gap: GAP.m },
  fill: { flex: 1 },
  time: { fontFamily: FONT.bold, fontSize: 36, lineHeight: 42, fontVariant: ['tabular-nums'] },
});
