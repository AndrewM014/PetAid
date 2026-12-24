import React, { useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { dial, NEARBY_VETS, open } from '../components/links';
import { Button, Heading, Icon } from '../components/ui';
import { POISON_LINES } from '../data/help';
import { useAppState } from '../state/AppState';
import { GAP, MAX_WIDTH, ROUND, TYPE, useTheme } from '../theme/theme';

const digits = (text: string) => text.replace(/\D/g, '');

export default function VetScreen() {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const { vet, setVet } = useAppState();
  const [editing, setEditing] = useState(!vet.phone);
  const [name, setName] = useState(vet.name);
  const [phone, setPhone] = useState(vet.phone);
  const [error, setError] = useState('');

  const save = () => {
    if (digits(phone).length < 3) {
      setError('Enter the phone number, such as 01202 555 000.');
      return;
    }
    setError('');
    setVet({ name: name.trim(), phone: phone.trim() });
    setEditing(false);
  };

  const field = [TYPE.body, styles.field, { color: t.text, backgroundColor: t.background, borderColor: t.line }];

  return (
    <KeyboardAvoidingView style={styles.fill} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView style={{ backgroundColor: t.background }} contentContainerStyle={{ paddingBottom: GAP.xxl }} keyboardShouldPersistTaps="handled">
        <View style={[styles.page, { paddingTop: insets.top + GAP.l }]}>
          <Text accessibilityRole="header" style={[TYPE.display, { color: t.text }]}>Call a vet</Text>

          <View style={[styles.card, { backgroundColor: t.surface }]}>
            {editing ? (
              <>
                <Heading>Save your vet</Heading>
                <Text style={[TYPE.body, { color: t.textSoft }]}>
                  Then “Call vet” in every guide rings them in one tap. The number stays on this phone.
                </Text>
                <View style={styles.label}>
                  <Text style={[TYPE.strong, { color: t.text }]}>Clinic name</Text>
                  <TextInput value={name} onChangeText={setName} accessibilityLabel="Clinic name" autoComplete="off" style={field} />
                </View>
                <View style={styles.label}>
                  <Text style={[TYPE.strong, { color: t.text }]}>Phone number</Text>
                  <TextInput
                    value={phone}
                    onChangeText={setPhone}
                    accessibilityLabel="Phone number"
                    keyboardType="phone-pad"
                    autoComplete="off"
                    onSubmitEditing={save}
                    style={field}
                  />
                  {error ? <Text accessibilityLiveRegion="polite" style={[TYPE.small, { color: t.alertText }]}>{error}</Text> : null}
                </View>
                <Button label="Save vet" onPress={save} />
              </>
            ) : (
              <>
                <Heading>{vet.name || 'My vet'}</Heading>
                <Text style={[TYPE.lead, { color: t.textSoft }]}>{vet.phone}</Text>
                <Button kind="alert" icon="phone" label="Call now" onPress={() => dial(vet.phone)} />
                <Button kind="quiet" label="Change" onPress={() => setEditing(true)} />
              </>
            )}
          </View>

          <Button kind={vet.phone ? 'quiet' : 'alert'} icon="map-marker" label="Find an emergency vet near me" onPress={() => open(NEARBY_VETS)} />

          <View style={styles.group}>
            <Heading>Poison lines</Heading>
            <Text style={[TYPE.body, { color: t.textSoft }]}>They tell you if what your pet ate is dangerous, and what to do next.</Text>
            {POISON_LINES.map((line) => (
              <Pressable
                key={line.region}
                onPress={() => dial(line.phone)}
                accessibilityRole="button"
                accessibilityLabel={`Call ${line.name}, ${line.region}. ${line.note}`}
                style={({ pressed }) => [styles.line, { backgroundColor: t.surface, opacity: pressed ? 0.75 : 1 }]}
              >
                <View style={styles.fill}>
                  <Text style={[TYPE.small, { color: t.textSoft }]}>{line.region}</Text>
                  <Text style={[TYPE.strong, { color: t.text }]}>{line.name}</Text>
                  <Text style={[TYPE.body, { color: t.text }]}>{line.phone}</Text>
                  <Text style={[TYPE.small, { color: t.textSoft }]}>{line.note}</Text>
                </View>
                <Icon name="phone" color={t.alertText} size={26} />
              </Pressable>
            ))}
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  page: { width: '100%', maxWidth: MAX_WIDTH, alignSelf: 'center', paddingHorizontal: GAP.l, gap: GAP.l },
  card: { borderRadius: ROUND.m, padding: GAP.l, gap: GAP.m },
  label: { gap: GAP.xs },
  field: { minHeight: 50, borderWidth: 1, borderRadius: ROUND.s, paddingHorizontal: GAP.m },
  group: { gap: GAP.s, marginTop: GAP.s },
  line: { flexDirection: 'row', alignItems: 'center', gap: GAP.m, borderRadius: ROUND.m, padding: GAP.l },
});
