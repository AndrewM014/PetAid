import { useIsFocused, useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import React, { useCallback, useMemo, useState } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Choices, Heading, Icon, useLevelColours } from '../components/ui';
import { GUIDES, searchGuides } from '../data/guides';
import type { Guide, Level, SceneSpec, Species } from '../data/types';
import type { RootStackParamList } from '../navigation/AppNavigator';
import { useAppState } from '../state/AppState';
import { GAP, MAX_WIDTH, ROUND, TYPE, useTheme } from '../theme/theme';
import ModelStage from '../viewer/ModelStage';

/** Places on the pet that open the guide people usually need there. */
const BODY_MAP: Record<Species, SceneSpec> = {
  dog: {
    pose: 'stand',
    view: 'full',
    marks: [
      { at: 'mouth', label: 'Choking', id: 'choking', below: true },
      { at: 'eye', label: 'Eye', id: 'eye-injury' },
      { at: 'shoulders', label: 'Not breathing', id: 'cpr' },
      { at: 'bellySide', label: 'Belly', id: 'bloat' },
      { at: 'paw', label: 'Bleeding', id: 'bleeding', below: true },
    ],
  },
  cat: {
    pose: 'stand',
    view: 'full',
    marks: [
      { at: 'mouth', label: 'Choking', id: 'choking', below: true },
      { at: 'eye', label: 'Eye', id: 'eye-injury' },
      { at: 'shoulders', label: 'Not breathing', id: 'cpr' },
      { at: 'flank', label: 'Burn', id: 'burns' },
      { at: 'paw', label: 'Bleeding', id: 'bleeding' },
    ],
  },
};

/** The whole search box shows focus, so the browser's inner outline is not needed. */
const NO_OUTLINE = Platform.OS === 'web' ? ({ outlineWidth: 0 } as object) : null;

const GROUPS: { level: Level; title: string }[] = [
  { level: 'emergency', title: 'Emergency: act now' },
  { level: 'urgent', title: 'See a vet today' },
  { level: 'watch', title: 'Check at home' },
];

export default function HomeScreen() {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const focused = useIsFocused();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { species, setSpecies } = useAppState();
  const [query, setQuery] = useState('');
  const [typing, setTyping] = useState(false);

  const openGuide = useCallback((id: string) => navigation.navigate('Guide', { id }), [navigation]);
  const scene = useMemo(() => ({ ...BODY_MAP[species], model: species }), [species]);
  const searching = query.trim() !== '';
  const found = searching ? searchGuides(query, species) : GUIDES.filter((g) => g.species.includes(species));

  return (
    <ScrollView
      style={{ backgroundColor: t.background }}
      contentContainerStyle={{ paddingBottom: GAP.xxl }}
      keyboardShouldPersistTaps="handled"
    >
      <View style={[styles.page, { paddingTop: insets.top + GAP.l }]}>
        <Text accessibilityRole="header" style={[TYPE.display, { color: t.text }]}>What’s wrong?</Text>
        <Choices
          label="Your pet"
          value={species}
          onChange={setSpecies}
          options={[{ value: 'dog', label: 'Dog', icon: 'dog-side' }, { value: 'cat', label: 'Cat', icon: 'cat' }]}
        />
        <View style={[styles.search, { backgroundColor: t.surface, borderColor: typing ? t.accent : t.line }]}>
          <Icon name="magnify" color={t.textSoft} />
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="Search, such as chocolate or limping"
            placeholderTextColor={t.textSoft}
            accessibilityLabel="Search the guides"
            onFocus={() => setTyping(true)}
            onBlur={() => setTyping(false)}
            autoCorrect={false}
            returnKeyType="search"
            style={[TYPE.body, styles.input, NO_OUTLINE, { color: t.text }]}
          />
          {searching ? (
            <Pressable accessibilityRole="button" accessibilityLabel="Clear search" hitSlop={12} onPress={() => setQuery('')}>
              <Icon name="close-circle" color={t.textSoft} />
            </Pressable>
          ) : null}
        </View>

        {searching ? null : (
          <View style={[styles.stage, { backgroundColor: t.stage }]}>
            <ModelStage
              scene={scene}
              active={focused}
              turnable={false}
              onMark={openGuide}
              label={`3D ${species}. Tap a label to open that guide.`}
            />
          </View>
        )}

        {searching ? (
          <View style={styles.group}>
            {found.map((guide) => <GuideRow key={guide.id} guide={guide} onPress={() => openGuide(guide.id)} />)}
            {found.length === 0 ? (
              <View style={styles.nothing}>
                <Heading>No guide for “{query.trim()}”</Heading>
                <Text style={[TYPE.body, { color: t.textSoft }]}>
                  Try a sign you can see, such as shaking or swelling. If you are worried, phone a vet.
                </Text>
              </View>
            ) : null}
          </View>
        ) : (
          GROUPS.map(({ level, title }) => (
            <View key={level} style={styles.group}>
              <Heading>{title}</Heading>
              {found.filter((g) => g.level === level).map((guide) => (
                <GuideRow key={guide.id} guide={guide} onPress={() => openGuide(guide.id)} />
              ))}
            </View>
          ))
        )}

        <Text style={[TYPE.small, { color: t.textSoft }]}>
          First aid keeps your pet safe until a vet can help. It does not replace one.
        </Text>
      </View>
    </ScrollView>
  );
}

function GuideRow({ guide, onPress }: { guide: Guide; onPress: () => void }) {
  const t = useTheme();
  const colours = useLevelColours(guide.level);
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${guide.title}. ${guide.sees}`}
      style={({ pressed }) => [styles.row, { backgroundColor: t.surface, opacity: pressed ? 0.75 : 1 }]}
    >
      <View style={[styles.rowIcon, { backgroundColor: colours.soft }]}>
        <Icon name={guide.icon} size={26} color={colours.text} />
      </View>
      <View style={styles.rowText}>
        <Text style={[TYPE.heading, { color: t.text }]}>{guide.title}</Text>
        <Text style={[TYPE.small, { color: t.textSoft }]}>{guide.sees}</Text>
      </View>
      <Icon name="chevron-right" color={t.textSoft} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  page: { width: '100%', maxWidth: MAX_WIDTH, alignSelf: 'center', paddingHorizontal: GAP.l, gap: GAP.l },
  search: {
    flexDirection: 'row', alignItems: 'center', gap: GAP.s, minHeight: 52,
    borderRadius: ROUND.m, borderWidth: 1, paddingHorizontal: GAP.m,
  },
  input: { flex: 1, minHeight: 48 },
  stage: { height: 320, borderRadius: ROUND.m, overflow: 'hidden' },
  group: { gap: GAP.s, marginTop: GAP.s },
  row: { flexDirection: 'row', alignItems: 'center', gap: GAP.m, borderRadius: ROUND.m, padding: GAP.m },
  rowIcon: { width: 48, height: 48, borderRadius: ROUND.s, alignItems: 'center', justifyContent: 'center' },
  rowText: { flex: 1, gap: 1 },
  nothing: { gap: GAP.s, paddingVertical: GAP.l },
});
