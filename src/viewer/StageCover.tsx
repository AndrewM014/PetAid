import React from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { TYPE, type Theme } from '../theme/theme';
import type { StageStatus } from './useViewer';

/** Shown until the model appears. The written steps never depend on it. */
export function StageCover({ status, theme }: { status: StageStatus; theme: Theme }) {
  if (status === 'shown') return null;
  return (
    <View pointerEvents="none" style={[StyleSheet.absoluteFill, styles.cover, { backgroundColor: theme.stage }]}>
      {status === 'loading' ? (
        <ActivityIndicator color={theme.accent} />
      ) : (
        <Text style={[TYPE.body, styles.text, { color: theme.textSoft }]}>
          This device cannot show the 3D model. The steps below have everything you need.
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  cover: { alignItems: 'center', justifyContent: 'center', padding: 24 },
  text: { textAlign: 'center', maxWidth: 320 },
});
