import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import React from 'react';
import { Pressable, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import type { IconName, Level } from '../data/types';
import { GAP, ROUND, TYPE, useTheme } from '../theme/theme';

export function Icon({ name, size = 24, color }: { name: IconName; size?: number; color: string }) {
  return (
    <MaterialCommunityIcons
      name={name}
      size={size}
      color={color}
      accessibilityElementsHidden
      importantForAccessibility="no"
    />
  );
}

type ButtonKind = 'primary' | 'alert' | 'quiet';

export function Button({
  label, icon, onPress, kind = 'primary', style, hint, trailingIcon, disabled,
}: {
  label: string;
  icon?: IconName;
  trailingIcon?: IconName;
  onPress: () => void;
  kind?: ButtonKind;
  style?: StyleProp<ViewStyle>;
  hint?: string;
  disabled?: boolean;
}) {
  const t = useTheme();
  const colours = {
    primary: [t.accent, t.onAccent],
    alert: [t.alert, t.onAlert],
    quiet: [t.accentSoft, t.accent],
  }[kind];
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      // Without this, VoiceOver on iPhone reads the icon's character before the words.
      accessibilityLabel={label}
      accessibilityHint={hint}
      accessibilityState={{ disabled }}
      style={({ pressed }) => [
        styles.button,
        { backgroundColor: colours[0], opacity: disabled ? 0.4 : pressed ? 0.8 : 1 },
        style,
      ]}
    >
      {icon ? <Icon name={icon} size={22} color={colours[1]} /> : null}
      <Text style={[TYPE.strong, { color: colours[1] }]} numberOfLines={1}>{label}</Text>
      {trailingIcon ? <Icon name={trailingIcon} size={22} color={colours[1]} /> : null}
    </Pressable>
  );
}

export function IconButton({ icon, label, onPress, style }: {
  icon: IconName; label: string; onPress: () => void; style?: StyleProp<ViewStyle>;
}) {
  const t = useTheme();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={({ pressed }) => [styles.iconButton, { backgroundColor: t.surface, opacity: pressed ? 0.7 : 1 }, style]}
    >
      <Icon name={icon} color={t.text} />
    </Pressable>
  );
}

/** A row of choices where exactly one is on. */
export function Choices<T extends string>({ value, options, onChange, label }: {
  value: T;
  options: { value: T; label: string; icon?: IconName }[];
  onChange: (value: T) => void;
  label: string;
}) {
  const t = useTheme();
  return (
    <View accessibilityRole="tablist" accessibilityLabel={label} style={[styles.choices, { backgroundColor: t.accentSoft }]}>
      {options.map((option) => {
        const on = option.value === value;
        return (
          <Pressable
            key={option.value}
            onPress={() => onChange(option.value)}
            accessibilityRole="tab"
            accessibilityLabel={option.label}
            accessibilityState={{ selected: on }}
            aria-selected={on}
            style={[styles.choice, on && { backgroundColor: t.surface }]}
          >
            {option.icon ? <Icon name={option.icon} size={20} color={on ? t.text : t.accent} /> : null}
            <Text style={[TYPE.strong, { color: on ? t.text : t.accent }]} numberOfLines={1}>{option.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const LEVEL_TEXT: Record<Level, string> = {
  emergency: 'Emergency',
  urgent: 'See a vet today',
  watch: 'Often fine at home',
};

export function levelText(level: Level) {
  return LEVEL_TEXT[level];
}

export function useLevelColours(level: Level) {
  const t = useTheme();
  return {
    emergency: { soft: t.alertSoft, text: t.alertText },
    urgent: { soft: t.cautionSoft, text: t.caution },
    watch: { soft: t.accentSoft, text: t.accent },
  }[level];
}

/** Instructions to follow, or things to avoid. The icon and heading say which, not colour alone. */
export function Points({ items, kind }: { items: string[]; kind: 'do' | 'dont' | 'plain' }) {
  const t = useTheme();
  const look = {
    do: { icon: 'check-bold' as IconName, colour: t.accent, heading: 'Do' },
    dont: { icon: 'close-thick' as IconName, colour: t.alertText, heading: 'Do not' },
    plain: { icon: 'circle-small' as IconName, colour: t.accent, heading: '' },
  }[kind];
  return (
    <View style={styles.points}>
      {look.heading ? <Text style={[TYPE.strong, { color: look.colour }]}>{look.heading}</Text> : null}
      {items.map((item) => (
        <View key={item} style={styles.point}>
          <View style={styles.pointIcon}><Icon name={look.icon} size={18} color={look.colour} /></View>
          <Text style={[TYPE.body, styles.pointText, { color: t.text }]}>{kind === 'dont' ? withoutDoNot(item) : item}</Text>
        </View>
      ))}
    </View>
  );
}

/** The heading already says "Do not". */
function withoutDoNot(text: string) {
  const rest = text.replace(/^Do not /, '');
  return rest === text ? text : rest.charAt(0).toUpperCase() + rest.slice(1);
}

export function Heading({ children }: { children: React.ReactNode }) {
  const t = useTheme();
  return <Text accessibilityRole="header" style={[TYPE.heading, { color: t.text }]}>{children}</Text>;
}

const styles = StyleSheet.create({
  button: {
    minHeight: 52, borderRadius: ROUND.m, paddingHorizontal: GAP.m,
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: GAP.s,
  },
  iconButton: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  choices: { flexDirection: 'row', borderRadius: ROUND.m, padding: GAP.xs },
  choice: {
    flex: 1, minHeight: 44, borderRadius: ROUND.m - GAP.xs, paddingHorizontal: GAP.s,
    flexDirection: 'row', gap: GAP.s, alignItems: 'center', justifyContent: 'center',
  },
  points: { gap: GAP.s },
  point: { flexDirection: 'row', gap: GAP.s },
  pointIcon: { height: 23, justifyContent: 'center' },
  pointText: { flex: 1 },
});
