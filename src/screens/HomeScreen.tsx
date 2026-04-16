import React from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
  SafeAreaView,
  Dimensions,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Colors } from '../theme/colors';
import { FIRST_AID_GUIDES } from '../data/firstAidData';
import { RootStackParamList } from '../navigation/AppNavigator';
import SeverityBadge from '../components/SeverityBadge';

const { width } = Dimensions.get('window');

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

// Helper to navigate to a tab from HomeScreen (which lives inside the tab navigator)
function useTabNavigate() {
  const navigation = useNavigation();
  return (tabName: string) => (navigation as any).navigate(tabName);
}

const QUICK_TIPS = [
  { icon: '🌡️', text: 'Keep your vet\'s number in your phone' },
  { icon: '🧰', text: 'Have a pet first aid kit at home' },
  { icon: '💉', text: 'Keep vaccinations up to date' },
  { icon: '🪪', text: 'Microchip and ID tag your pet' },
];

const EMERGENCY_GUIDES = FIRST_AID_GUIDES.filter((g) => g.severity === 'critical').slice(0, 3);

export default function HomeScreen() {
  const navigation = useNavigation<NavigationProp>();
  const navigateToTab = useTabNavigate();

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="dark-content" backgroundColor={Colors.primaryPale} />
      <ScrollView
        style={styles.scroll}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
      >
        {/* Hero Header */}
        <View style={styles.hero}>
          <View style={styles.heroTop}>
            <View>
              <Text style={styles.greeting}>Hello, Pet Parent 🐾</Text>
              <Text style={styles.heroTitle}>PetAid</Text>
              <Text style={styles.heroSub}>Your pet's safety companion</Text>
            </View>
            <View style={styles.heroBadge}>
              <Text style={styles.heroBadgeEmoji}>🛡️</Text>
            </View>
          </View>
        </View>

        {/* Emergency Banner */}
        <TouchableOpacity
          style={styles.emergencyBanner}
          onPress={() => navigateToTab('FirstAid')}
          activeOpacity={0.85}
        >
          <Text style={styles.emergencyBannerIcon}>🚨</Text>
          <View style={styles.emergencyBannerText}>
            <Text style={styles.emergencyBannerTitle}>Pet Emergency?</Text>
            <Text style={styles.emergencyBannerSub}>Tap here for instant first aid guides</Text>
          </View>
          <Text style={styles.emergencyBannerArrow}>›</Text>
        </TouchableOpacity>

        {/* Critical Emergencies */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>🚨 Critical Emergencies</Text>
            <TouchableOpacity onPress={() => navigateToTab('FirstAid')}>
              <Text style={styles.seeAll}>See all →</Text>
            </TouchableOpacity>
          </View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.horizontalScroll}>
            {EMERGENCY_GUIDES.map((guide) => (
              <TouchableOpacity
                key={guide.id}
                style={styles.emergencyCard}
                onPress={() => navigation.navigate('FirstAidDetail', { guideId: guide.id })}
                activeOpacity={0.85}
              >
                <Text style={styles.emergencyCardIcon}>{guide.icon}</Text>
                <Text style={styles.emergencyCardTitle}>{guide.title}</Text>
                <Text style={styles.emergencyCardSub} numberOfLines={2}>{guide.subtitle}</Text>
                <View style={styles.emergencyCardBadge}>
                  <SeverityBadge severity={guide.severity} label={guide.severityLabel} compact />
                </View>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* All Guides Grid */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>📋 All First Aid Guides</Text>
          <View style={styles.guideGrid}>
            {FIRST_AID_GUIDES.map((guide) => (
              <TouchableOpacity
                key={guide.id}
                style={styles.guideGridItem}
                onPress={() => navigation.navigate('FirstAidDetail', { guideId: guide.id })}
                activeOpacity={0.8}
              >
                <Text style={styles.guideGridIcon}>{guide.icon}</Text>
                <Text style={styles.guideGridTitle} numberOfLines={2}>{guide.title}</Text>
                <SeverityBadge severity={guide.severity} label={guide.severity.toUpperCase()} compact />
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Quick Tips */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>💡 Quick Safety Tips</Text>
          <View style={styles.tipsContainer}>
            {QUICK_TIPS.map((tip, i) => (
              <View key={i} style={styles.tipRow}>
                <Text style={styles.tipIcon}>{tip.icon}</Text>
                <Text style={styles.tipText}>{tip.text}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* Services Banner */}
        <View style={styles.servicesBanner}>
          <Text style={styles.servicesBannerTitle}>More Pet Services</Text>
          <Text style={styles.servicesBannerSub}>Shop food, find vets, book sitters</Text>
          <View style={styles.servicesRow}>
            {[
              { icon: '🛒', label: 'Pet Food', tab: 'Marketplace' },
              { icon: '🏥', label: 'Find a Vet', tab: 'Vets' },
              { icon: '🐕', label: 'Pet Sitters', tab: 'PetSitting' },
            ].map((s) => (
              <TouchableOpacity
                key={s.label}
                style={styles.serviceChip}
                onPress={() => navigateToTab(s.tab)}
                activeOpacity={0.8}
              >
                <Text style={styles.serviceChipIcon}>{s.icon}</Text>
                <Text style={styles.serviceChipLabel}>{s.label}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <View style={styles.footer}>
          <Text style={styles.footerText}>
            PetAid v1.0 · Always consult a licensed vet for medical advice.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.primaryPale },
  scroll: { flex: 1, backgroundColor: Colors.background },
  content: { paddingBottom: 24 },

  hero: {
    backgroundColor: Colors.primaryPale,
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 24,
  },
  heroTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  greeting: { fontSize: 14, color: Colors.primary, fontWeight: '500', marginBottom: 4 },
  heroTitle: { fontSize: 32, fontWeight: '800', color: Colors.primary, letterSpacing: -1 },
  heroSub: { fontSize: 14, color: Colors.gray600, marginTop: 2 },
  heroBadge: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: Colors.white,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: Colors.shadow,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 4,
  },
  heroBadgeEmoji: { fontSize: 30 },

  emergencyBanner: {
    marginHorizontal: 16,
    marginTop: -12,
    backgroundColor: Colors.danger,
    borderRadius: 16,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: Colors.danger,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  emergencyBannerIcon: { fontSize: 28, marginRight: 12 },
  emergencyBannerText: { flex: 1 },
  emergencyBannerTitle: { color: Colors.white, fontSize: 16, fontWeight: '700' },
  emergencyBannerSub: { color: 'rgba(255,255,255,0.85)', fontSize: 12, marginTop: 2 },
  emergencyBannerArrow: { color: Colors.white, fontSize: 24, fontWeight: '300' },

  section: { paddingHorizontal: 16, paddingTop: 24 },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 },
  sectionTitle: { fontSize: 17, fontWeight: '700', color: Colors.text },
  seeAll: { fontSize: 13, color: Colors.primary, fontWeight: '600' },

  horizontalScroll: { marginHorizontal: -16, paddingHorizontal: 16 },
  emergencyCard: {
    width: 160,
    backgroundColor: Colors.white,
    borderRadius: 16,
    padding: 16,
    marginRight: 12,
    shadowColor: Colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  emergencyCardIcon: { fontSize: 32, marginBottom: 8 },
  emergencyCardTitle: { fontSize: 14, fontWeight: '700', color: Colors.text, marginBottom: 4 },
  emergencyCardSub: { fontSize: 11, color: Colors.textSecondary, marginBottom: 10, lineHeight: 15 },
  emergencyCardBadge: {},

  guideGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginTop: 4,
  },
  guideGridItem: {
    width: (width - 56) / 3,
    backgroundColor: Colors.white,
    borderRadius: 14,
    padding: 12,
    alignItems: 'center',
    shadowColor: Colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 2,
  },
  guideGridIcon: { fontSize: 28, marginBottom: 6 },
  guideGridTitle: { fontSize: 11, fontWeight: '600', color: Colors.text, textAlign: 'center', marginBottom: 6 },

  tipsContainer: {
    backgroundColor: Colors.white,
    borderRadius: 16,
    padding: 16,
    gap: 12,
    marginTop: 4,
    shadowColor: Colors.shadow,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.07,
    shadowRadius: 4,
    elevation: 1,
  },
  tipRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  tipIcon: { fontSize: 20 },
  tipText: { flex: 1, fontSize: 13, color: Colors.text, lineHeight: 18 },

  servicesBanner: {
    margin: 16,
    marginTop: 24,
    backgroundColor: Colors.primary,
    borderRadius: 20,
    padding: 20,
  },
  servicesBannerTitle: { color: Colors.white, fontSize: 18, fontWeight: '700', marginBottom: 4 },
  servicesBannerSub: { color: 'rgba(255,255,255,0.8)', fontSize: 13, marginBottom: 16 },
  servicesRow: { flexDirection: 'row', gap: 10 },
  serviceChip: {
    flex: 1,
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderRadius: 12,
    paddingVertical: 10,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.25)',
  },
  serviceChipIcon: { fontSize: 20, marginBottom: 4 },
  serviceChipLabel: { color: Colors.white, fontSize: 11, fontWeight: '600' },

  footer: { alignItems: 'center', paddingVertical: 16, paddingHorizontal: 20 },
  footerText: { fontSize: 11, color: Colors.gray400, textAlign: 'center', lineHeight: 16 },
});
