import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Colors } from '../theme/colors';
import { Severity } from '../data/firstAidData';

interface Props {
  severity: Severity;
  label: string;
  compact?: boolean;
}

const severityStyles: Record<Severity, { bg: string; text: string; border: string }> = {
  critical: { bg: Colors.dangerLight, text: Colors.danger, border: Colors.danger },
  urgent: { bg: Colors.warningLight, text: Colors.warning, border: Colors.warning },
  moderate: { bg: Colors.infoLight, text: Colors.info, border: Colors.info },
  mild: { bg: Colors.successLight, text: Colors.success, border: Colors.success },
};

export default function SeverityBadge({ severity, label, compact = false }: Props) {
  const style = severityStyles[severity];
  return (
    <View
      style={[
        styles.badge,
        { backgroundColor: style.bg, borderColor: style.border },
        compact && styles.compact,
      ]}
    >
      <View style={[styles.dot, { backgroundColor: style.text }]} />
      <Text style={[styles.text, { color: style.text }, compact && styles.compactText]}>
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
    borderWidth: 1,
    alignSelf: 'flex-start',
  },
  compact: {
    paddingHorizontal: 7,
    paddingVertical: 2,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginRight: 5,
  },
  text: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  compactText: {
    fontSize: 10,
  },
});
