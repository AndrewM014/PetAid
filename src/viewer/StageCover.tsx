import React from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { TYPE, type Theme } from '../theme/theme';
import type { StageStatus } from './useViewer';

/** Shown until the model appears. The written steps never depend on it. */
export function StageCover({ status, theme, onRetry }: { status: StageStatus; theme: Theme; onRetry: () => void }) {
  if (status === 'shown') return null;
  return (
    <View pointerEvents={status === 'failed' ? 'auto' : 'none'} style={[StyleSheet.absoluteFill, styles.cover, { backgroundColor: theme.stage }]}>
      {status === 'loading' ? (
        <ActivityIndicator color={theme.accent} />
      ) : (
        <>
          <Text style={[TYPE.body, styles.text, { color: theme.textSoft }]}>
            The 3D model did not open. The written steps have everything you need.
          </Text>
          <Pressable accessibilityRole="button" onPress={onRetry} hitSlop={8} style={styles.retry}>
            <Text style={[TYPE.strong, { color: theme.accent }]}>Try again</Text>
          </Pressable>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  cover: { alignItems: 'center', justifyContent: 'center', padding: 24 },
  retry: { minHeight: 44, justifyContent: 'center', paddingHorizontal: 16 },
  text: { textAlign: 'center', maxWidth: 320 },
});
