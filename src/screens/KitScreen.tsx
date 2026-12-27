import { useFocusEffect, useIsFocused } from '@react-navigation/native';
import React, { useCallback } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AdBanner } from '../ads/AdBanner';
import { askConsent, changeChoices, useAds } from '../ads/ads';
import { tell } from '../components/links';
import { Button, Icon } from '../components/ui';
import { kitFor } from '../data/help';
import { findPet } from '../data/pets';
import { useAppState } from '../state/AppState';
import { GAP, MAX_WIDTH, ROUND, TYPE, useTheme } from '../theme/theme';
import ModelStage from '../viewer/ModelStage';

const SCENE = { model: 'kit' } as const;

export default function KitScreen() {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const focused = useIsFocused();
  const { choices } = useAds();
  const { kit, petId, toggleKit } = useAppState();
  const pet = findPet(petId);
  const items = kitFor(pet.kind);
  const packed = items.filter((item) => kit.includes(item.id)).length;

  // Packing a kit is not an emergency, so the consent question for ads waits for this page.
  useFocusEffect(
    useCallback(() => {
      let here = true;
      void askConsent(() => here);
      return () => {
        here = false;
      };
    }, []),
  );

  return (
    <ScrollView style={{ backgroundColor: t.background, marginTop: insets.top }} contentContainerStyle={{ paddingBottom: GAP.xxl }}>
      <View style={[styles.page, { paddingTop: GAP.l }]}>
        <Text accessibilityRole="header" style={[TYPE.display, { color: t.text }]}>First aid kit</Text>
        <Text style={[TYPE.body, { color: t.textSoft }]}>Pet: {pet.name}. Tick what you already have.</Text>
        <View style={[styles.stage, { backgroundColor: t.stage }]}>
          <ModelStage scene={SCENE} active={focused} turnable={false} label="3D model of a first aid kit" />
        </View>
        <Text accessibilityLiveRegion="polite" style={[TYPE.heading, { color: t.text }]}>
          {packed === items.length ? 'Your kit is complete' : `${packed} of ${items.length} packed`}
        </Text>
        <View style={[styles.list, { backgroundColor: t.surface }]}>
          {items.map((item, i) => {
            const on = kit.includes(item.id);
            return (
              <Pressable
                key={item.id}
                onPress={() => toggleKit(item.id)}
                accessibilityRole="checkbox"
                accessibilityState={{ checked: on }}
                aria-checked={on}
                accessibilityLabel={`${item.name}. ${item.use}`}
                style={({ pressed }) => [styles.item, i > 0 && { borderTopWidth: 1, borderColor: t.line }, { opacity: pressed ? 0.7 : 1 }]}
              >
                <Icon name={on ? 'checkbox-marked' : 'checkbox-blank-outline'} size={28} color={on ? t.accent : t.textSoft} />
                <View style={styles.fill}>
                  <Text style={[TYPE.strong, { color: t.text }]}>{item.name}</Text>
                  <Text style={[TYPE.small, { color: t.textSoft }]}>{item.use}</Text>
                </View>
              </Pressable>
            );
          })}
        </View>
        <View style={[styles.warning, { backgroundColor: t.alertSoft }]}>
          <Icon name="pill-off" color={t.alertText} />
          <Text style={[TYPE.strong, styles.fill, { color: t.alertText }]}>
            Leave out human painkillers. Paracetamol and ibuprofen can kill pets.
          </Text>
        </View>
        <AdBanner />
        {choices ? (
          <Button
            kind="quiet"
            label="Ad privacy choices"
            onPress={() => changeChoices().catch(() => tell('Could not open your ad choices', 'Check your connection, then try again.'))}
          />
        ) : null}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  page: { width: '100%', maxWidth: MAX_WIDTH, alignSelf: 'center', paddingHorizontal: GAP.l, gap: GAP.l },
  stage: { height: 230, borderRadius: ROUND.m, overflow: 'hidden' },
  list: { borderRadius: ROUND.m, paddingHorizontal: GAP.l },
  item: { flexDirection: 'row', alignItems: 'center', gap: GAP.m, minHeight: 64, paddingVertical: GAP.m },
  warning: { flexDirection: 'row', alignItems: 'center', gap: GAP.m, borderRadius: ROUND.m, padding: GAP.l },
});
