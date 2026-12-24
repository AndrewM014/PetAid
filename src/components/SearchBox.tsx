import React, { useState } from 'react';
import { Platform, Pressable, StyleSheet, TextInput, View } from 'react-native';
import { GAP, ROUND, TYPE, useTheme } from '../theme/theme';
import { Icon } from './ui';

/** The whole box shows focus, so the browser's inner outline is not needed. */
const NO_OUTLINE = Platform.OS === 'web' ? ({ outlineWidth: 0 } as object) : null;

export function SearchBox({ value, onChange, label, placeholder }: {
  value: string;
  onChange: (text: string) => void;
  label: string;
  placeholder: string;
}) {
  const t = useTheme();
  const [typing, setTyping] = useState(false);
  return (
    <View style={[styles.box, { backgroundColor: t.surface, borderColor: typing ? t.accent : t.line }]}>
      <Icon name="magnify" color={t.textSoft} />
      <TextInput
        value={value}
        onChangeText={onChange}
        placeholder={placeholder}
        placeholderTextColor={t.textSoft}
        accessibilityLabel={label}
        onFocus={() => setTyping(true)}
        onBlur={() => setTyping(false)}
        autoCorrect={false}
        returnKeyType="search"
        style={[TYPE.body, styles.input, NO_OUTLINE, { color: t.text }]}
      />
      {value ? (
        <Pressable accessibilityRole="button" accessibilityLabel="Clear search" hitSlop={12} onPress={() => onChange('')}>
          <Icon name="close-circle" color={t.textSoft} />
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    flexDirection: 'row', alignItems: 'center', gap: GAP.s, minHeight: 52,
    borderRadius: ROUND.m, borderWidth: 1, paddingHorizontal: GAP.m,
  },
  input: { flex: 1, minWidth: 0, minHeight: 48 },
});
