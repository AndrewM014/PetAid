import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  StatusBar,
  TextInput,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Colors } from '../theme/colors';
import { FIRST_AID_GUIDES, CATEGORIES, Severity } from '../data/firstAidData';
import { RootStackParamList } from '../navigation/AppNavigator';
import SeverityBadge from '../components/SeverityBadge';

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

const severityOrder: Record<Severity, number> = { critical: 0, urgent: 1, moderate: 2, mild: 3 };

export default function FirstAidListScreen() {
  const navigation = useNavigation<NavigationProp>();
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [search, setSearch] = useState('');

  const filtered = FIRST_AID_GUIDES
    .filter((g) => {
      const matchesCat = selectedCategory === 'all' || g.severity === selectedCategory;
      const matchesSearch =
        search.trim() === '' ||
        g.title.toLowerCase().includes(search.toLowerCase()) ||
        g.subtitle.toLowerCase().includes(search.toLowerCase()) ||
        g.affectedAnimals.some((a) => a.toLowerCase().includes(search.toLowerCase()));
      return matchesCat && matchesSearch;
    })
    .sort((a, b) => severityOrder[a.severity] - severityOrder[b.severity]);

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="dark-content" backgroundColor={Colors.primaryPale} />

      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>🩺 Pet First Aid</Text>
        <Text style={styles.subtitle}>Step-by-step emergency guides</Text>
      </View>

      {/* Search */}
      <View style={styles.searchContainer}>
        <Text style={styles.searchIcon}>🔍</Text>
        <TextInput
          style={styles.searchInput}
          placeholder="Search guides (e.g. poisoning, dog...)"
          value={search}
          onChangeText={setSearch}
          placeholderTextColor={Colors.gray400}
          returnKeyType="search"
        />
        {search !== '' && (
          <TouchableOpacity onPress={() => setSearch('')}>
            <Text style={styles.searchClear}>✕</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Category Chips */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.categoriesScroll}
        contentContainerStyle={styles.categoriesContent}
      >
        {CATEGORIES.map((cat) => (
          <TouchableOpacity
            key={cat.id}
            style={[styles.chip, selectedCategory === cat.id && styles.chipActive]}
            onPress={() => setSelectedCategory(cat.id)}
            activeOpacity={0.8}
          >
            <Text style={styles.chipIcon}>{cat.icon}</Text>
            <Text style={[styles.chipLabel, selectedCategory === cat.id && styles.chipLabelActive]}>
              {cat.label}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Results Count */}
      <View style={styles.resultsRow}>
        <Text style={styles.resultsText}>
          {filtered.length} guide{filtered.length !== 1 ? 's' : ''}
        </Text>
      </View>

      {/* Guide List */}
      <ScrollView
        style={styles.list}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.listContent}
      >
        {filtered.map((guide) => (
          <TouchableOpacity
            key={guide.id}
            style={styles.card}
            onPress={() => navigation.navigate('FirstAidDetail', { guideId: guide.id })}
            activeOpacity={0.85}
          >
            <View style={styles.cardLeft}>
              <Text style={styles.cardIcon}>{guide.icon}</Text>
            </View>
            <View style={styles.cardCenter}>
              <Text style={styles.cardTitle}>{guide.title}</Text>
              <Text style={styles.cardSubtitle} numberOfLines={1}>{guide.subtitle}</Text>
              <View style={styles.cardMeta}>
                <SeverityBadge severity={guide.severity} label={guide.severityLabel} compact />
                <View style={styles.animalChips}>
                  {guide.affectedAnimals.slice(0, 3).map((a) => (
                    <Text key={a} style={styles.animalChip}>{a}</Text>
                  ))}
                </View>
              </View>
            </View>
            <View style={styles.cardRight}>
              {guide.callVetFirst && (
                <Text style={styles.callVetBadge}>📞 Call vet first</Text>
              )}
              <Text style={styles.cardArrow}>›</Text>
            </View>
          </TouchableOpacity>
        ))}

        {filtered.length === 0 && (
          <View style={styles.empty}>
            <Text style={styles.emptyIcon}>🐾</Text>
            <Text style={styles.emptyText}>No guides found for "{search}"</Text>
            <Text style={styles.emptySubtext}>Try a different search term</Text>
          </View>
        )}

        <View style={styles.disclaimer}>
          <Text style={styles.disclaimerText}>
            ⚠️ These guides are for first aid reference only. Always consult a licensed veterinarian for professional medical advice and treatment.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  header: {
    backgroundColor: Colors.primaryPale,
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 20,
  },
  title: { fontSize: 26, fontWeight: '800', color: Colors.primary },
  subtitle: { fontSize: 13, color: Colors.gray600, marginTop: 2 },

  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 16,
    marginVertical: 12,
    backgroundColor: Colors.white,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: Colors.gray200,
    shadowColor: Colors.shadow,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.07,
    shadowRadius: 4,
    elevation: 2,
  },
  searchIcon: { fontSize: 16, marginRight: 8 },
  searchInput: { flex: 1, fontSize: 14, color: Colors.text },
  searchClear: { fontSize: 14, color: Colors.gray400, padding: 4 },

  categoriesScroll: { maxHeight: 48 },
  categoriesContent: { paddingHorizontal: 16, gap: 8 },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: Colors.white,
    borderWidth: 1,
    borderColor: Colors.gray200,
    gap: 6,
  },
  chipActive: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  chipIcon: { fontSize: 14 },
  chipLabel: { fontSize: 13, fontWeight: '500', color: Colors.text },
  chipLabelActive: { color: Colors.white },

  resultsRow: { paddingHorizontal: 20, paddingTop: 12, paddingBottom: 4 },
  resultsText: { fontSize: 12, color: Colors.textSecondary },

  list: { flex: 1 },
  listContent: { paddingHorizontal: 16, paddingBottom: 24 },

  card: {
    backgroundColor: Colors.white,
    borderRadius: 16,
    padding: 16,
    marginBottom: 10,
    flexDirection: 'row',
    alignItems: 'flex-start',
    shadowColor: Colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 2,
  },
  cardLeft: {
    width: 52,
    height: 52,
    borderRadius: 14,
    backgroundColor: Colors.gray100,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },
  cardIcon: { fontSize: 26 },
  cardCenter: { flex: 1 },
  cardTitle: { fontSize: 15, fontWeight: '700', color: Colors.text, marginBottom: 3 },
  cardSubtitle: { fontSize: 12, color: Colors.textSecondary, marginBottom: 8 },
  cardMeta: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 6 },
  animalChips: { flexDirection: 'row', gap: 4 },
  animalChip: {
    fontSize: 10,
    color: Colors.primary,
    backgroundColor: Colors.primaryPale,
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 8,
    fontWeight: '500',
    overflow: 'hidden',
  },
  cardRight: { alignItems: 'flex-end', gap: 6, paddingLeft: 8 },
  callVetBadge: {
    fontSize: 10,
    color: Colors.danger,
    fontWeight: '600',
    backgroundColor: Colors.dangerLight,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
    overflow: 'hidden',
  },
  cardArrow: { fontSize: 24, color: Colors.gray400, lineHeight: 28 },

  empty: { alignItems: 'center', paddingTop: 60, paddingBottom: 40 },
  emptyIcon: { fontSize: 48, marginBottom: 16 },
  emptyText: { fontSize: 16, fontWeight: '600', color: Colors.text, marginBottom: 6 },
  emptySubtext: { fontSize: 13, color: Colors.textSecondary },

  disclaimer: {
    backgroundColor: Colors.warningLight,
    borderRadius: 12,
    padding: 14,
    marginTop: 8,
  },
  disclaimerText: {
    fontSize: 12,
    color: Colors.warning,
    lineHeight: 18,
    fontWeight: '500',
  },
});
