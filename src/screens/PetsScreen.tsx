import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { PetPicture } from '../components/PetPicture';
import { SearchBox } from '../components/SearchBox';
import { Heading, IconButton } from '../components/ui';
import { PET_GROUPS, searchPets } from '../data/pets';
import type { RootStackParamList } from '../navigation/AppNavigator';
import { useAppState } from '../state/AppState';
import { GAP, MAX_WIDTH, ROUND, TYPE, useTheme } from '../theme/theme';

type Props = NativeStackScreenProps<RootStackParamList, 'Pets'>;

export default function PetsScreen({ navigation }: Props) {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const { petId, setPet } = useAppState();
  const [query, setQuery] = useState('');
  const found = searchPets(query);
  const space = Math.min(width, MAX_WIDTH) - GAP.l * 2;
  const columns = Math.max(3, Math.floor(space / 125));
  const tile = Math.floor((space - GAP.s * (columns - 1)) / columns);

  const leave = () => (navigation.canGoBack() ? navigation.goBack() : navigation.navigate('Tabs', { screen: 'Home' }));

  return (
    <View style={[styles.fill, { backgroundColor: t.background, paddingTop: insets.top }]}>
      <View style={styles.top}>
        <View style={styles.header}>
          <Text accessibilityRole="header" style={[TYPE.display, styles.fill, { color: t.text }]}>Choose your pet</Text>
          <IconButton icon="close" label="Close" onPress={leave} />
        </View>
        <SearchBox value={query} onChange={setQuery} label="Search pets" placeholder="Search, such as parrot or gecko" />
      </View>
      <ScrollView contentContainerStyle={[styles.page, { paddingBottom: insets.bottom + GAP.xxl }]} keyboardShouldPersistTaps="handled">
        {PET_GROUPS.map(({ title, kinds }) => {
          const pets = found.filter((pet) => kinds.includes(pet.kind));
          if (pets.length === 0) return null;
          return (
            <View key={title} style={styles.group}>
              <Heading>{title}</Heading>
              <View style={styles.grid}>
                {pets.map((pet) => {
                  const on = pet.id === petId;
                  return (
                    <Pressable
                      key={pet.id}
                      onPress={() => {
                        setPet(pet.id);
                        leave();
                      }}
                      accessibilityRole="button"
                      accessibilityLabel={pet.name}
                      accessibilityState={{ selected: on }}
                      style={({ pressed }) => [
                        styles.tile,
                        { width: tile, backgroundColor: t.surface, borderColor: on ? t.accent : t.surface, opacity: pressed ? 0.75 : 1 },
                      ]}
                    >
                      <PetPicture id={pet.id} size={Math.min(84, tile - GAP.l)} />
                      <Text numberOfLines={2} style={[TYPE.small, styles.name, { color: t.text }]}>{pet.name}</Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>
          );
        })}
        {found.length === 0 ? (
          <View style={styles.group}>
            <Heading>No pet called “{query.trim()}”</Heading>
            <Text style={[TYPE.body, { color: t.textSoft }]}>
              Try a wider word, such as snake, bird or fish, and pick the closest one. First aid is the same for close relatives.
            </Text>
          </View>
        ) : null}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  top: { width: '100%', maxWidth: MAX_WIDTH, alignSelf: 'center', paddingHorizontal: GAP.l, paddingTop: GAP.l, paddingBottom: GAP.m, gap: GAP.m },
  header: { flexDirection: 'row', alignItems: 'center', gap: GAP.m },
  page: { width: '100%', maxWidth: MAX_WIDTH, alignSelf: 'center', paddingHorizontal: GAP.l, gap: GAP.xl },
  group: { gap: GAP.m },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: GAP.s },
  tile: { alignItems: 'center', gap: GAP.xs, borderRadius: ROUND.m, borderWidth: 2, paddingTop: GAP.s, paddingBottom: GAP.m, paddingHorizontal: GAP.xs },
  name: { textAlign: 'center', fontFamily: TYPE.strong.fontFamily, minHeight: 40 },
});
