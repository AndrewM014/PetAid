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
  Linking,
  Alert,
} from 'react-native';
import { Colors } from '../theme/colors';
import { VETS, VET_SPECIALITIES, Vet } from '../data/vetsData';
import PurchaseModal from '../components/PurchaseModal';
import StarRating from '../components/StarRating';

export default function VetContactsScreen() {
  const [search, setSearch] = useState('');
  const [selectedSpec, setSelectedSpec] = useState('All');
  const [showModal, setShowModal] = useState(false);
  const [selectedVet, setSelectedVet] = useState<Vet | null>(null);
  const [unlockedVets, setUnlockedVets] = useState<string[]>([]);

  const filtered = VETS.filter((v) => {
    const matchesSearch =
      search.trim() === '' ||
      v.name.toLowerCase().includes(search.toLowerCase()) ||
      v.clinic.toLowerCase().includes(search.toLowerCase()) ||
      v.city.toLowerCase().includes(search.toLowerCase()) ||
      v.country.toLowerCase().includes(search.toLowerCase());
    const matchesSpec =
      selectedSpec === 'All' ||
      v.speciality.some((s) => s.toLowerCase().includes(selectedSpec.toLowerCase()));
    return matchesSearch && matchesSpec;
  });

  const handleCall = (vet: Vet) => {
    if (unlockedVets.includes(vet.id)) {
      Linking.openURL(`tel:${vet.phone.replace(/\s/g, '')}`);
    } else {
      setSelectedVet(vet);
      setShowModal(true);
    }
  };

  const handleUnlock = () => {
    if (selectedVet) {
      setUnlockedVets((prev) => [...prev, selectedVet.id]);
      setShowModal(false);
      Alert.alert(
        'Vet Contact Unlocked! 🏥',
        `You now have full access to ${selectedVet.name}'s contact details at ${selectedVet.clinic}.`,
        [{ text: 'Call Now', onPress: () => Linking.openURL(`tel:${selectedVet!.phone.replace(/\s/g, '')}`) }, { text: 'Later' }]
      );
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="dark-content" backgroundColor={Colors.infoLight} />

      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>🏥 Vet Contacts</Text>
        <Text style={styles.headerSubtitle}>Find veterinarians near you, worldwide</Text>
      </View>

      {/* Search */}
      <View style={styles.searchContainer}>
        <Text style={styles.searchIcon}>🔍</Text>
        <TextInput
          style={styles.searchInput}
          placeholder="Search by name, city or country..."
          value={search}
          onChangeText={setSearch}
          placeholderTextColor={Colors.gray400}
        />
        {search !== '' && (
          <TouchableOpacity onPress={() => setSearch('')}>
            <Text style={styles.clearBtn}>✕</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Speciality Filter */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.specScroll}
        contentContainerStyle={styles.specContent}
      >
        {VET_SPECIALITIES.map((spec) => (
          <TouchableOpacity
            key={spec}
            style={[styles.specChip, selectedSpec === spec && styles.specChipActive]}
            onPress={() => setSelectedSpec(spec)}
            activeOpacity={0.8}
          >
            <Text style={[styles.specChipText, selectedSpec === spec && styles.specChipTextActive]}>
              {spec}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Results Count */}
      <View style={styles.resultsRow}>
        <Text style={styles.resultsText}>{filtered.length} vet{filtered.length !== 1 ? 's' : ''} found</Text>
        <Text style={styles.unlockNote}>🔒 Tap a vet to unlock full contact details</Text>
      </View>

      {/* Vet List */}
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.listContent}
      >
        {filtered.map((vet) => {
          const isUnlocked = unlockedVets.includes(vet.id);
          return (
            <View key={vet.id} style={styles.vetCard}>
              {/* Top Row */}
              <View style={styles.vetCardTop}>
                <View style={styles.vetAvatarContainer}>
                  <Text style={styles.vetAvatar}>{vet.icon}</Text>
                  {vet.emergency24h && (
                    <View style={styles.emergencyDot} />
                  )}
                </View>
                <View style={styles.vetInfo}>
                  <Text style={styles.vetName}>{vet.name}</Text>
                  <Text style={styles.vetClinic}>{vet.clinic}</Text>
                  <Text style={styles.vetLocation}>📍 {vet.city}, {vet.country}</Text>
                  <StarRating rating={vet.rating} reviewCount={vet.reviewCount} size="sm" />
                </View>
                <View style={styles.vetRight}>
                  {vet.openNow !== undefined && (
                    <View style={[styles.openBadge, { backgroundColor: vet.openNow ? Colors.successLight : Colors.gray200 }]}>
                      <Text style={[styles.openText, { color: vet.openNow ? Colors.success : Colors.gray600 }]}>
                        {vet.openNow ? 'Open' : 'Closed'}
                      </Text>
                    </View>
                  )}
                  {vet.distance && (
                    <Text style={styles.distanceText}>{vet.distance}</Text>
                  )}
                </View>
              </View>

              {/* Specialities */}
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.specialitiesScroll}>
                <View style={styles.specialitiesRow}>
                  {vet.speciality.map((s) => (
                    <Text key={s} style={styles.specialityTag}>{s}</Text>
                  ))}
                  {vet.emergency24h && (
                    <Text style={styles.emergencyTag}>🚨 24/7 Emergency</Text>
                  )}
                </View>
              </ScrollView>

              {/* Services */}
              <View style={styles.servicesRow}>
                {vet.services.slice(0, 3).map((service) => (
                  <Text key={service} style={styles.serviceTag}>{service}</Text>
                ))}
                {vet.services.length > 3 && (
                  <Text style={styles.moreServices}>+{vet.services.length - 3} more</Text>
                )}
              </View>

              {/* Contact Row */}
              <View style={styles.contactRow}>
                <View style={styles.phoneRow}>
                  <Text style={styles.phoneLock}>{isUnlocked ? '📞' : '🔒'}</Text>
                  <Text style={styles.phoneText}>
                    {isUnlocked ? vet.phone : '•••• •••• ••••'}
                  </Text>
                </View>
                <TouchableOpacity
                  style={[styles.callBtn, vet.emergency24h && styles.callBtnEmergency]}
                  onPress={() => handleCall(vet)}
                  activeOpacity={0.85}
                >
                  <Text style={styles.callBtnText}>
                    {isUnlocked ? '📞 Call Now' : '🔓 Unlock & Call'}
                  </Text>
                </TouchableOpacity>
              </View>

              {!vet.acceptingNewPatients && (
                <Text style={styles.notAccepting}>⛔ Not accepting new patients</Text>
              )}
            </View>
          );
        })}

        {filtered.length === 0 && (
          <View style={styles.empty}>
            <Text style={styles.emptyIcon}>🏥</Text>
            <Text style={styles.emptyText}>No vets found</Text>
            <Text style={styles.emptySubtext}>Try a different city or speciality</Text>
          </View>
        )}
      </ScrollView>

      {selectedVet && (
        <PurchaseModal
          visible={showModal}
          onClose={() => setShowModal(false)}
          title="Unlock Vet Contact"
          subtitle={`Get full contact details for ${selectedVet.name} at ${selectedVet.clinic}`}
          price="0.99"
          currency="USD"
          features={[
            `Full phone number for ${selectedVet.name}`,
            'Direct call from within the app',
            'Clinic address and directions',
            'Service list and operating hours',
            'Unlimited access to this vet\'s contact',
          ]}
          ctaText="Unlock Contact — $0.99"
          icon={selectedVet.icon}
          onPurchase={handleUnlock}
          type="one-time"
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  header: {
    backgroundColor: Colors.infoLight,
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 20,
  },
  headerTitle: { fontSize: 24, fontWeight: '800', color: Colors.info },
  headerSubtitle: { fontSize: 13, color: Colors.gray600, marginTop: 2 },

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
  clearBtn: { fontSize: 14, color: Colors.gray400, padding: 4 },

  specScroll: { maxHeight: 46 },
  specContent: { paddingHorizontal: 16, gap: 8 },
  specChip: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20, backgroundColor: Colors.white, borderWidth: 1, borderColor: Colors.gray200 },
  specChipActive: { backgroundColor: Colors.info, borderColor: Colors.info },
  specChipText: { fontSize: 12, fontWeight: '500', color: Colors.text },
  specChipTextActive: { color: Colors.white },

  resultsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 4,
  },
  resultsText: { fontSize: 12, color: Colors.textSecondary },
  unlockNote: { fontSize: 11, color: Colors.gray400 },

  listContent: { paddingHorizontal: 16, paddingBottom: 32 },

  vetCard: {
    backgroundColor: Colors.white,
    borderRadius: 18,
    padding: 16,
    marginBottom: 12,
    shadowColor: Colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.09,
    shadowRadius: 8,
    elevation: 3,
  },
  vetCardTop: { flexDirection: 'row', marginBottom: 12 },
  vetAvatarContainer: { position: 'relative', marginRight: 12 },
  vetAvatar: {
    fontSize: 36,
    width: 52,
    height: 52,
    textAlign: 'center',
    lineHeight: 52,
    backgroundColor: Colors.infoLight,
    borderRadius: 14,
    overflow: 'hidden',
  },
  emergencyDot: {
    position: 'absolute',
    top: -2,
    right: -2,
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: Colors.danger,
    borderWidth: 2,
    borderColor: Colors.white,
  },
  vetInfo: { flex: 1, gap: 2 },
  vetName: { fontSize: 15, fontWeight: '700', color: Colors.text },
  vetClinic: { fontSize: 12, color: Colors.primary, fontWeight: '600' },
  vetLocation: { fontSize: 11, color: Colors.textSecondary },
  vetRight: { alignItems: 'flex-end', gap: 6 },
  openBadge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8 },
  openText: { fontSize: 11, fontWeight: '600' },
  distanceText: { fontSize: 11, color: Colors.textSecondary },

  specialitiesScroll: { marginBottom: 8 },
  specialitiesRow: { flexDirection: 'row', gap: 6 },
  specialityTag: {
    fontSize: 11,
    color: Colors.info,
    backgroundColor: Colors.infoLight,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
    fontWeight: '500',
    overflow: 'hidden',
  },
  emergencyTag: {
    fontSize: 11,
    color: Colors.danger,
    backgroundColor: Colors.dangerLight,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
    fontWeight: '600',
    overflow: 'hidden',
  },

  servicesRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginBottom: 14 },
  serviceTag: {
    fontSize: 11,
    color: Colors.gray700,
    backgroundColor: Colors.gray100,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
    overflow: 'hidden',
  },
  moreServices: { fontSize: 11, color: Colors.textSecondary, paddingVertical: 3 },

  contactRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  phoneRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  phoneLock: { fontSize: 14 },
  phoneText: { fontSize: 13, color: Colors.text, fontWeight: '500', letterSpacing: 0.5 },
  callBtn: {
    backgroundColor: Colors.info,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  callBtnEmergency: { backgroundColor: Colors.danger },
  callBtnText: { color: Colors.white, fontWeight: '700', fontSize: 12 },

  notAccepting: { fontSize: 11, color: Colors.gray500, marginTop: 8 },

  empty: { alignItems: 'center', paddingTop: 60, paddingBottom: 40 },
  emptyIcon: { fontSize: 48, marginBottom: 16 },
  emptyText: { fontSize: 16, fontWeight: '600', color: Colors.text, marginBottom: 6 },
  emptySubtext: { fontSize: 13, color: Colors.textSecondary },
});
