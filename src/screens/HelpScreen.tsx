import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import app from '../../app.json';
import { AdChoices } from '../ads/AdChoices';
import { open, writeTo } from '../components/links';
import { Button, Heading, Icon, IconButton, Points } from '../components/ui';
import { ALL_CREDITS, CONTACT, CREDITS, DISCLAIMER, PRIVACY_POLICY, PUBLISHER, QUESTIONS } from '../data/about';
import type { IconName } from '../data/types';
import type { RootStackParamList } from '../navigation/AppNavigator';
import { GAP, MAX_WIDTH, ROUND, TYPE, useTheme } from '../theme/theme';

const VERSION = app.expo.version;

export default function HelpScreen() {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const [shown, setShown] = useState<string | null>(null);

  return (
    <View style={[styles.fill, { backgroundColor: t.background, paddingTop: insets.top }]}>
      <View style={styles.header}>
        <IconButton icon="arrow-left" label="Back" onPress={() => (navigation.canGoBack() ? navigation.goBack() : navigation.navigate('Tabs', { screen: 'Home' }))} />
        <Text accessibilityRole="header" style={[TYPE.title, styles.fill, { color: t.text }]}>Help and about</Text>
      </View>
      <ScrollView contentContainerStyle={[styles.page, { paddingBottom: insets.bottom + GAP.xxl }]}>
        <Button kind="alert" icon="phone" label="Pet hurt now? Call a vet" onPress={() => navigation.navigate('Tabs', { screen: 'Vet' })} />

        <View style={styles.group}>
          <Heading>Questions</Heading>
          <View style={[styles.card, { backgroundColor: t.surface }]}>
            {QUESTIONS.map(({ question, answer }, i) => {
              const on = shown === question;
              return (
                <View key={question} style={i > 0 && { borderTopWidth: 1, borderColor: t.line }}>
                  <Pressable
                    onPress={() => setShown(on ? null : question)}
                    accessibilityRole="button"
                    accessibilityLabel={question}
                    accessibilityState={{ expanded: on }}
                    aria-expanded={on}
                    style={({ pressed }) => [styles.row, { opacity: pressed ? 0.7 : 1 }]}
                  >
                    <Text style={[TYPE.strong, styles.fill, { color: t.text }]}>{question}</Text>
                    <Icon name={on ? 'chevron-up' : 'chevron-down'} color={t.textSoft} />
                  </Pressable>
                  {on ? <Text style={[TYPE.body, styles.answer, { color: t.text }]}>{answer}</Text> : null}
                </View>
              );
            })}
          </View>
        </View>

        <View style={styles.group}>
          <Heading>Please read</Heading>
          <View style={[styles.card, styles.padded, { backgroundColor: t.surface }]}>
            <Points kind="plain" items={DISCLAIMER} />
          </View>
        </View>

        <View style={styles.group}>
          <Heading>Contact and privacy</Heading>
          <View style={[styles.card, { backgroundColor: t.surface }]}>
            <LinkRow first icon="email-outline" title="Email us" detail={CONTACT} onPress={() => writeTo(CONTACT, `PetAid ${VERSION}`)} />
            <LinkRow icon="shield-lock-outline" title="Privacy policy" onPress={() => open(PRIVACY_POLICY)} />
          </View>
          <AdChoices />
        </View>

        <View style={styles.group}>
          <Heading>Credits</Heading>
          <View style={[styles.card, { backgroundColor: t.surface }]}>
            {CREDITS.map(({ what, who, url }, i) => <LinkRow key={url} first={i === 0} title={what} detail={who} onPress={() => open(url)} />)}
            <LinkRow title="All credits and licences" onPress={() => open(ALL_CREDITS)} />
          </View>
          <Text style={[TYPE.small, { color: t.textSoft }]}>Videos belong to the channels named beside them.</Text>
        </View>

        <Text style={[TYPE.small, { color: t.textSoft }]}>PetAid {VERSION}, by {PUBLISHER}</Text>
      </ScrollView>
    </View>
  );
}

function LinkRow({ title, detail, icon, first, onPress }: { title: string; detail?: string; icon?: IconName; first?: boolean; onPress: () => void }) {
  const t = useTheme();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="link"
      accessibilityLabel={detail ? `${title}. ${detail}` : title}
      style={({ pressed }) => [styles.row, !first && { borderTopWidth: 1, borderColor: t.line }, { opacity: pressed ? 0.7 : 1 }]}
    >
      {icon ? <Icon name={icon} color={t.accent} /> : null}
      <View style={styles.fill}>
        <Text style={[TYPE.strong, { color: t.text }]}>{title}</Text>
        {detail ? <Text style={[TYPE.small, { color: t.textSoft }]}>{detail}</Text> : null}
      </View>
      <Icon name="open-in-new" size={20} color={t.textSoft} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', gap: GAP.m, paddingHorizontal: GAP.l, paddingVertical: GAP.s },
  page: { width: '100%', maxWidth: MAX_WIDTH, alignSelf: 'center', padding: GAP.l, gap: GAP.xl },
  group: { gap: GAP.s },
  card: { borderRadius: ROUND.m, paddingHorizontal: GAP.l },
  padded: { paddingVertical: GAP.l },
  row: { flexDirection: 'row', alignItems: 'center', gap: GAP.m, minHeight: 56, paddingVertical: GAP.m },
  answer: { paddingBottom: GAP.l },
});
