import { useIsFocused, useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { type NativeScrollEvent, type NativeSyntheticEvent, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AdBanner } from '../ads/AdBanner';
import { checkAds } from '../ads/ads';
import { PetPicture } from '../components/PetPicture';
import { SearchBox } from '../components/SearchBox';
import { Button, Heading, Icon, IconButton, useLevelColours } from '../components/ui';
import { SHORT_DISCLAIMER } from '../data/about';
import { guidesFor, searchGuides } from '../data/guides';
import { bodyMap, findPet, PETS } from '../data/pets';
import type { Guide, Level, SceneSpec } from '../data/types';
import type { RootStackParamList } from '../navigation/AppNavigator';
import { useAppState } from '../state/AppState';
import { GAP, MAX_WIDTH, ROUND, TYPE, useTheme } from '../theme/theme';
import ModelStage from '../viewer/ModelStage';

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
  const { petId, shortlist, setPet } = useAppState();
  const pet = findPet(petId);
  const [query, setQuery] = useState('');
  const [nearEnd, setNearEnd] = useState(false);

  useEffect(() => {
    void checkAds();
  }, []);

  // The ad loads only for people who scroll past the guides, so it never slows the first screen.
  const onScroll = ({ nativeEvent: { contentOffset, contentSize, layoutMeasurement } }: NativeSyntheticEvent<NativeScrollEvent>) => {
    if (contentOffset.y > 0 && contentOffset.y + layoutMeasurement.height > contentSize.height - 400) setNearEnd(true);
  };

  const openGuide = useCallback((id: string) => navigation.navigate('Guide', { id }), [navigation]);
  const guides = useMemo(() => guidesFor(pet), [pet]);
  const scene = useMemo(
    (): SceneSpec & { model: string } => ({ pose: 'stand', view: 'full', model: pet.id, options: { happy: true }, marks: bodyMap(pet, guides.map((g) => g.id)) }),
    [pet, guides],
  );
  const searching = query.trim() !== '';
  const found = searching ? searchGuides(query, pet) : guides;

  return (
    <ScrollView
      style={{ backgroundColor: t.background, marginTop: insets.top }}
      contentContainerStyle={{ paddingBottom: GAP.xxl }}
      keyboardShouldPersistTaps="handled"
      onScroll={nearEnd ? undefined : onScroll}
      scrollEventThrottle={100}
    >
      <View style={[styles.page, { paddingTop: GAP.l }]}>
        <View style={styles.top}>
          <Text accessibilityRole="header" style={[TYPE.display, styles.title, { color: t.text }]}>What’s wrong?</Text>
          <IconButton icon="help-circle-outline" label="Help and about" onPress={() => navigation.navigate('Help')} />
        </View>
        <View accessibilityRole="tablist" accessibilityLabel="Your pet" style={styles.pets}>
          {shortlist.map((id) => {
            const on = id === pet.id;
            const option = findPet(id);
            return (
              <Pressable
                key={id}
                onPress={() => setPet(id)}
                accessibilityRole="tab"
                accessibilityState={{ selected: on }}
                aria-selected={on}
                accessibilityLabel={option.name}
                style={[styles.pet, { backgroundColor: on ? t.surface : t.accentSoft, borderColor: on ? t.accent : t.accentSoft }]}
              >
                <PetPicture id={id} size={52} />
                <Text numberOfLines={1} style={[TYPE.small, { color: t.text, fontFamily: TYPE.strong.fontFamily }]}>{option.name}</Text>
              </Pressable>
            );
          })}
          <Pressable
            onPress={() => navigation.navigate('Pets')}
            accessibilityRole="button"
            accessibilityLabel={`Choose another pet from ${PETS.length}`}
            style={({ pressed }) => [styles.pet, { backgroundColor: t.accent, borderColor: t.accent, opacity: pressed ? 0.8 : 1 }]}
          >
            <View style={styles.more}><Icon name="paw" size={30} color={t.onAccent} /></View>
            <Text numberOfLines={1} style={[TYPE.small, { color: t.onAccent, fontFamily: TYPE.strong.fontFamily }]}>All {PETS.length}</Text>
          </Pressable>
        </View>
        <SearchBox value={query} onChange={setQuery} label="Search the guides" placeholder="Search, such as bleeding or not eating" />

        {searching ? null : (
          <View style={[styles.stage, { backgroundColor: t.stage }]}>
            <ModelStage
              scene={scene}
              active={focused}
              turnable={false}
              onMark={openGuide}
              label={`3D model, ${pet.name}. Tap a label to open that guide.`}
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
          GROUPS.filter(({ level }) => found.some((g) => g.level === level)).map(({ level, title }) => (
            <View key={level} style={styles.group}>
              <Heading>{title}</Heading>
              {found.filter((g) => g.level === level).map((guide) => (
                <GuideRow key={guide.id} guide={guide} onPress={() => openGuide(guide.id)} />
              ))}
            </View>
          ))
        )}

        <Text style={[TYPE.small, { color: t.textSoft }]}>{SHORT_DISCLAIMER}</Text>
        <Button kind="quiet" label="Questions, contact and privacy" onPress={() => navigation.navigate('Help')} />
        {nearEnd && !searching ? <AdBanner /> : null}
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
  top: { flexDirection: 'row', alignItems: 'center', gap: GAP.m },
  title: { flex: 1 },
  pets: { flexDirection: 'row', gap: GAP.s },
  pet: { flex: 1, minWidth: 0, alignItems: 'center', borderRadius: ROUND.m, borderWidth: 2, paddingVertical: GAP.s, paddingHorizontal: 2 },
  more: { height: 52, justifyContent: 'center' },
  stage: { height: 320, borderRadius: ROUND.m, overflow: 'hidden' },
  group: { gap: GAP.s, marginTop: GAP.s },
  row: { flexDirection: 'row', alignItems: 'center', gap: GAP.m, borderRadius: ROUND.m, padding: GAP.m },
  rowIcon: { width: 48, height: 48, borderRadius: ROUND.s, alignItems: 'center', justifyContent: 'center' },
  rowText: { flex: 1, gap: 1 },
  nothing: { gap: GAP.s, paddingVertical: GAP.l },
});
