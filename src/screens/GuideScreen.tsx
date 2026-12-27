import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useIsFocused } from '@react-navigation/native';
import { useKeepAwake } from 'expo-keep-awake';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Beat } from '../components/Beat';
import { dial, open } from '../components/links';
import { Stopwatch } from '../components/Stopwatch';
import { Button, Choices, Heading, Icon, IconButton, levelText, Points, useLevelColours } from '../components/ui';
import { VideoCard } from '../components/VideoCard';
import { SHORT_DISCLAIMER } from '../data/about';
import { findGuide, guideFits, stepFor, videosFor } from '../data/guides';
import { findPet, PETS } from '../data/pets';
import type { Guide } from '../data/types';
import type { RootStackParamList } from '../navigation/AppNavigator';
import { useAppState } from '../state/AppState';
import { GAP, MAX_WIDTH, ROUND, TYPE, useTheme } from '../theme/theme';
import ModelStage from '../viewer/ModelStage';

type Props = NativeStackScreenProps<RootStackParamList, 'Guide'>;
type Tab = 'steps' | 'signs' | 'videos';

export default function GuideScreen({ route, navigation }: Props) {
  const t = useTheme();
  const guide = findGuide(route.params.id);
  if (!guide) {
    return (
      <View style={[styles.missing, { backgroundColor: t.background }]}>
        <Heading>This guide does not exist</Heading>
        <Button label="See all guides" onPress={() => navigation.navigate('Tabs', { screen: 'Home' })} />
      </View>
    );
  }
  return <GuideView guide={guide} navigation={navigation} />;
}

function GuideView({ guide, navigation }: { guide: Guide; navigation: Props['navigation'] }) {
  // Hands are busy and wet. The screen must not switch off.
  useKeepAwake(undefined, { suppressDeactivateWarnings: true });
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const focused = useIsFocused();
  const { petId, vet } = useAppState();
  const pet = guideFits(guide, findPet(petId)) ? findPet(petId) : PETS.find((p) => guideFits(guide, p)) ?? PETS[0];
  const [tab, setTab] = useState<Tab>('steps');
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [resetKey, setResetKey] = useState(0);
  const [startedAt, setStartedAt] = useState<number | null>(null);
  const scroll = useRef<ScrollView>(null);

  const step = stepFor(guide.steps[index], pet);
  const videos = videosFor(guide, pet);
  const colours = useLevelColours(guide.level);
  const scene = useMemo(() => ({ ...step.scene, model: pet.id }), [step.scene, pet.id]);
  const last = index === guide.steps.length - 1;
  const wide = width >= 900;
  const stageHeight = Math.round(Math.min(360, Math.max(220, height * 0.36)));

  useEffect(() => {
    scroll.current?.scrollTo({ y: 0, animated: false });
  }, [index, tab]);

  const call = () => (vet.phone ? dial(vet.phone) : navigation.navigate('Tabs', { screen: 'Vet' }));

  const stage = (
    <View style={[wide ? styles.stageWide : { height: stageHeight }, { backgroundColor: t.stage }]}>
      <ModelStage
        scene={scene}
        active={focused}
        playing={playing}
        resetKey={resetKey}
        label={`3D model, ${pet.name}: ${step.title}`}
      />
      <View style={styles.stageButtons}>
        <IconButton style={{ borderWidth: 1, borderColor: t.line }} icon={playing ? 'pause' : 'play'} label={playing ? 'Pause the model' : 'Play the model'} onPress={() => setPlaying(!playing)} />
        <IconButton style={{ borderWidth: 1, borderColor: t.line }} icon="cached" label="Reset the view" onPress={() => setResetKey((k) => k + 1)} />
      </View>
    </View>
  );

  const progress = (
    <View style={styles.progress} accessibilityLabel={`Step ${index + 1} of ${guide.steps.length}`}>
      {guide.steps.map((s, i) => (
        <Pressable
          key={s.title}
          onPress={() => setIndex(i)}
          accessibilityRole="button"
          accessibilityLabel={`Go to step ${i + 1}: ${stepFor(s, pet).title}`}
          accessibilityState={{ selected: i === index }}
          hitSlop={{ top: 14, bottom: 14 }}
          style={[styles.bar, { backgroundColor: i <= index ? t.accent : t.line }]}
        />
      ))}
    </View>
  );

  return (
    <View style={[styles.screen, { backgroundColor: t.background, paddingTop: insets.top }]}>
      <View style={styles.header}>
        <IconButton icon="arrow-left" label="Back to all guides" onPress={() => (navigation.canGoBack() ? navigation.goBack() : navigation.navigate('Tabs', { screen: 'Home' }))} />
        <Text accessibilityRole="header" numberOfLines={2} style={[TYPE.heading, styles.headerTitle, { color: t.text }]}>{guide.title}</Text>
        <Text style={[TYPE.small, styles.level, { backgroundColor: colours.soft, color: colours.text }]}>{levelText(guide.level)}</Text>
      </View>

      <View style={wide ? styles.columns : styles.fill}>
        {stage}
        <View style={styles.fill}>
          <View style={styles.tabs}>
            <Choices
              label="Guide sections"
              value={tab}
              onChange={setTab}
              options={[
                { value: 'steps', label: 'Steps' },
                { value: 'signs', label: 'Signs' },
                { value: 'videos', label: 'Videos' },
              ]}
            />
          </View>
          <ScrollView ref={scroll} contentContainerStyle={styles.content}>
            {tab === 'steps' ? (
              <>
                {progress}
                <Text accessibilityRole="header" style={[TYPE.title, { color: t.text }]}>{index + 1}. {step.title}</Text>
                <Text style={[TYPE.lead, { color: t.text }]}>{step.body}</Text>
                {step.tool === 'beat' ? <Beat /> : null}
                {step.tool === 'stopwatch' || startedAt !== null ? (
                  <Stopwatch startedAt={startedAt} onChange={setStartedAt} goal={step.goal} />
                ) : null}
                {step.donts ? <Points kind="dont" items={step.donts} /> : null}
                {step.dos ? <Points kind="do" items={step.dos} /> : null}
                {last ? (
                  <View style={styles.block}>
                    <Heading>Afterwards</Heading>
                    <Points kind="plain" items={guide.after} />
                    <Text style={[TYPE.small, { color: t.textSoft }]}>{SHORT_DISCLAIMER}</Text>
                  </View>
                ) : null}
                {videos[0] ? <VideoCard compact video={videos[0]} /> : null}
              </>
            ) : null}

            {tab === 'signs' ? (
              <>
                <View style={[styles.callNote, { backgroundColor: colours.soft }]}>
                  <Icon name="phone" color={colours.text} />
                  <Text style={[TYPE.strong, styles.fill, { color: colours.text }]}>{guide.call}</Text>
                </View>
                <View style={styles.block}>
                  <Heading>What you may see</Heading>
                  <Points kind="plain" items={guide.signs} />
                </View>
                <View style={styles.block}>
                  <Heading>Stop it happening again</Heading>
                  <Points kind="plain" items={guide.prevent} />
                </View>
                <View style={styles.block}>
                  <Heading>Where this advice comes from</Heading>
                  {guide.sources.map((source) => (
                    <Pressable key={source.url} accessibilityRole="link" onPress={() => open(source.url)} style={styles.source}>
                      <Text style={[TYPE.body, { color: t.accent, textDecorationLine: 'underline' }]}>{source.name}</Text>
                    </Pressable>
                  ))}
                  <Text style={[TYPE.small, { color: t.textSoft }]}>{SHORT_DISCLAIMER} These organisations are not part of PetAid.</Text>
                </View>
              </>
            ) : null}

            {tab === 'videos' ? (
              <>
                {videos.map((video) => <VideoCard key={video.id} video={video} />)}
                {videos.length === 0 ? (
                  <Text style={[TYPE.body, { color: t.text }]}>We have not found a good video for this pet yet. Follow the steps and phone a vet.</Text>
                ) : null}
                <Text style={[TYPE.small, { color: t.textSoft }]}>
                  Videos open in YouTube and need a connection. The people who made them are not part of PetAid. If a video and a vet disagree, follow the vet.
                </Text>
              </>
            ) : null}
          </ScrollView>
        </View>
      </View>

      <View style={[styles.footer, { backgroundColor: t.surface, borderColor: t.line, paddingBottom: insets.bottom + GAP.m }]}>
        <View style={styles.footerRow}>
        <Button kind="alert" icon="phone" label="Call vet" onPress={call} style={styles.footerCall} hint={vet.phone ? undefined : 'Opens a page to find and save a vet'} />
        <Button kind="quiet" label="Back" disabled={tab === 'steps' && index === 0} onPress={() => (tab === 'steps' ? setIndex(index - 1) : setTab('steps'))} />
        <Button
          label={tab !== 'steps' ? 'Steps' : last ? 'Done' : 'Next'}
          trailingIcon={tab === 'steps' && !last ? 'arrow-right' : undefined}
          style={styles.footerNext}
          onPress={() => {
            if (tab !== 'steps') setTab('steps');
            else if (last) navigation.navigate('Tabs', { screen: 'Home' });
            else setIndex(index + 1);
          }}
        />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  fill: { flex: 1 },
  missing: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: GAP.l, padding: GAP.l },
  header: { flexDirection: 'row', alignItems: 'center', gap: GAP.m, paddingHorizontal: GAP.l, paddingVertical: GAP.s },
  headerTitle: { flex: 1 },
  level: { paddingHorizontal: GAP.s, paddingVertical: 3, borderRadius: ROUND.s, overflow: 'hidden' },
  columns: { flex: 1, flexDirection: 'row' },
  stageWide: { flex: 1.15 },
  stageButtons: { position: 'absolute', right: GAP.m, bottom: GAP.m, flexDirection: 'row', gap: GAP.s },
  tabs: { width: '100%', maxWidth: MAX_WIDTH, alignSelf: 'center', paddingHorizontal: GAP.l, paddingTop: GAP.m },
  content: { width: '100%', maxWidth: MAX_WIDTH, alignSelf: 'center', padding: GAP.l, paddingBottom: GAP.xl, gap: GAP.l },
  progress: { flexDirection: 'row', gap: GAP.xs },
  bar: { flex: 1, height: 6, borderRadius: 3 },
  block: { gap: GAP.m },
  callNote: { flexDirection: 'row', alignItems: 'center', gap: GAP.m, borderRadius: ROUND.m, padding: GAP.l },
  source: { minHeight: 32, justifyContent: 'center' },
  footer: { paddingHorizontal: GAP.l, paddingTop: GAP.m, borderTopWidth: 1 },
  footerRow: { flexDirection: 'row', gap: GAP.s, width: '100%', maxWidth: MAX_WIDTH, alignSelf: 'center' },
  footerCall: { flexGrow: 1.25 },
  footerNext: { flexGrow: 1 },
});
