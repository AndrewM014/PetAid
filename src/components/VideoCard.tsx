import React, { useState } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import type { Video } from '../data/types';
import { GAP, ROUND, TYPE, useTheme } from '../theme/theme';
import { open, videoUrl } from './links';
import { Icon } from './ui';

function length(seconds: number) {
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
}

/** Opens the video in YouTube. `compact` is the one-line link under a step. */
export function VideoCard({ video, compact }: { video: Video; compact?: boolean }) {
  const t = useTheme();
  const [noPicture, setNoPicture] = useState(false);
  const label = `Watch on YouTube: ${video.title}, by ${video.channel}, ${length(video.seconds)}`;

  if (compact) {
    return (
      <Pressable
        onPress={() => open(videoUrl(video.id))}
        accessibilityRole="link"
        accessibilityLabel={label}
        style={({ pressed }) => [styles.line, { borderColor: t.line, opacity: pressed ? 0.7 : 1 }]}
      >
        <Icon name="youtube" size={28} color={t.alertText} />
        <View style={styles.fill}>
          <Text style={[TYPE.strong, { color: t.text }]} numberOfLines={2}>{video.title}</Text>
          <Text style={[TYPE.small, { color: t.textSoft }]} numberOfLines={1}>{video.channel}, {length(video.seconds)}</Text>
        </View>
        <Icon name="open-in-new" size={20} color={t.textSoft} />
      </Pressable>
    );
  }

  return (
    <Pressable
      onPress={() => open(videoUrl(video.id))}
      accessibilityRole="link"
      accessibilityLabel={label}
      style={({ pressed }) => [styles.card, { backgroundColor: t.surface, opacity: pressed ? 0.85 : 1 }]}
    >
      <View style={styles.picture}>
        {noPicture ? null : (
          <Image
            source={{ uri: `https://i.ytimg.com/vi/${video.id}/hqdefault.jpg` }}
            onError={() => setNoPicture(true)}
            style={StyleSheet.absoluteFill}
            resizeMode="cover"
            accessibilityIgnoresInvertColors
          />
        )}
        <View style={styles.play}><Icon name="play" size={34} color="#FFFFFF" /></View>
        <Text style={[TYPE.small, styles.time]}>{length(video.seconds)}</Text>
      </View>
      <View style={styles.words}>
        <Text style={[TYPE.strong, { color: t.text }]}>{video.title}</Text>
        <Text style={[TYPE.small, { color: t.textSoft }]}>{video.channel} on YouTube</Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  line: {
    flexDirection: 'row', alignItems: 'center', gap: GAP.m, minHeight: 56,
    borderTopWidth: 1, borderBottomWidth: 1, paddingVertical: GAP.m,
  },
  card: { borderRadius: ROUND.m, overflow: 'hidden' },
  picture: { aspectRatio: 16 / 9, backgroundColor: '#1A323C', alignItems: 'center', justifyContent: 'center' },
  play: { width: 64, height: 64, borderRadius: 32, backgroundColor: 'rgba(196,40,27,0.94)', alignItems: 'center', justifyContent: 'center' },
  time: {
    position: 'absolute', right: GAP.s, bottom: GAP.s, color: '#FFFFFF', overflow: 'hidden',
    backgroundColor: 'rgba(8,18,24,0.85)', paddingHorizontal: 6, borderRadius: 4,
  },
  words: { padding: GAP.l, gap: 2 },
});
