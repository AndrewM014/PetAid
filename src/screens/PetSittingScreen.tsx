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
  Alert,
} from 'react-native';
import { Colors } from '../theme/colors';
import { PET_SITTERS, SITTER_SERVICES, SITTER_PET_TYPES, PetSitter } from '../data/petSittingData';
import PurchaseModal from '../components/PurchaseModal';
import StarRating from '../components/StarRating';

export default function PetSittingScreen() {
  const [search, setSearch] = useState('');
  const [selectedService, setSelectedService] = useState('All');
  const [selectedPetType, setSelectedPetType] = useState('All');
  const [showModal, setShowModal] = useState(false);
  const [selectedSitter, setSelectedSitter] = useState<PetSitter | null>(null);
  const [bookedSitters, setBookedSitters] = useState<string[]>([]);

  const filtered = PET_SITTERS.filter((s) => {
    const matchesSearch =
      search.trim() === '' ||
      s.name.toLowerCase().includes(search.toLowerCase()) ||
      s.city.toLowerCase().includes(search.toLowerCase()) ||
      s.country.toLowerCase().includes(search.toLowerCase());
    const matchesService =
      selectedService === 'All' || s.services.includes(selectedService);
    const matchesPetType =
      selectedPetType === 'All' || s.petTypes.includes(selectedPetType);
    return matchesSearch && matchesService && matchesPetType;
  });

  const handleBook = (sitter: PetSitter) => {
    setSelectedSitter(sitter);
    setShowModal(true);
  };

  const handleConfirmBooking = () => {
    if (selectedSitter) {
      setBookedSitters((prev) => [...prev, selectedSitter.id]);
      setShowModal(false);
      Alert.alert(
        'Booking Request Sent! 🐾',
        `Your booking request has been sent to ${selectedSitter.name}. They typically respond ${selectedSitter.responseTime.toLowerCase()}. You'll receive a confirmation shortly.`,
        [{ text: 'Great!' }]
      );
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="dark-content" backgroundColor={Colors.primaryPale} />

      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>🐾 Pet Sitters</Text>
        <Text style={styles.headerSubtitle}>Trusted sitters & walkers worldwide</Text>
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

      {/* Service Filter */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.filterScroll}
        contentContainerStyle={styles.filterContent}
      >
        {SITTER_SERVICES.map((s) => (
          <TouchableOpacity
            key={s}
            style={[styles.filterChip, selectedService === s && styles.filterChipActive]}
            onPress={() => setSelectedService(s)}
            activeOpacity={0.8}
          >
            <Text style={[styles.filterChipText, selectedService === s && styles.filterChipTextActive]}>
              {s}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Pet Type Filter */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.filterScroll}
        contentContainerStyle={styles.filterContent}
      >
        {SITTER_PET_TYPES.map((pt) => (
          <TouchableOpacity
            key={pt}
            style={[styles.petChip, selectedPetType === pt && styles.petChipActive]}
            onPress={() => setSelectedPetType(pt)}
            activeOpacity={0.8}
          >
            <Text style={[styles.petChipText, selectedPetType === pt && styles.petChipTextActive]}>
              {pt === 'All' ? '🐾 All' : pt === 'Dog' ? '🐕' : pt === 'Cat' ? '🐈' : pt === 'Rabbit' ? '🐇' : pt === 'Bird' ? '🦜' : '🐹'} {pt}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Results Count */}
      <View style={styles.resultsRow}>
        <Text style={styles.resultsText}>{filtered.length} sitter{filtered.length !== 1 ? 's' : ''} available</Text>
      </View>

      {/* Sitter List */}
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.listContent}>
        {filtered.map((sitter) => {
          const isBooked = bookedSitters.includes(sitter.id);
          return (
            <View key={sitter.id} style={styles.sitterCard}>
              {/* Card Header */}
              <View style={styles.sitterCardTop}>
                <View style={styles.sitterAvatarWrap}>
                  <Text style={styles.sitterAvatar}>{sitter.icon}</Text>
                  {sitter.available && <View style={styles.availableDot} />}
                </View>
                <View style={styles.sitterInfoMain}>
                  <View style={styles.sitterNameRow}>
                    <Text style={styles.sitterName}>{sitter.name}</Text>
                    {sitter.verified && <Text style={styles.verifiedBadge}>✓ Verified</Text>}
                  </View>
                  <Text style={styles.sitterLocation}>📍 {sitter.city}, {sitter.country}</Text>
                  <StarRating rating={sitter.rating} reviewCount={sitter.reviewCount} size="sm" />
                  <Text style={styles.sitterExp}>🎓 {sitter.experience} experience</Text>
                </View>
                <View style={styles.sitterPriceCol}>
                  <Text style={styles.sitterPrice}>
                    {sitter.currency} {sitter.pricePerDay.toLocaleString()}
                  </Text>
                  <Text style={styles.sitterPriceLabel}>/day</Text>
                  <Text style={[styles.availabilityText, { color: sitter.available ? Colors.success : Colors.gray400 }]}>
                    {sitter.available ? '● Available' : '○ Busy'}
                  </Text>
                </View>
              </View>

              {/* Bio */}
              <Text style={styles.sitterBio} numberOfLines={2}>{sitter.bio}</Text>

              {/* Badges */}
              {sitter.badges.length > 0 && (
                <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.badgesScroll}>
                  <View style={styles.badgesRow}>
                    {sitter.badges.map((badge) => (
                      <View key={badge} style={styles.badge}>
                        <Text style={styles.badgeText}>🏅 {badge}</Text>
                      </View>
                    ))}
                  </View>
                </ScrollView>
              )}

              {/* Services */}
              <View style={styles.servicesRow}>
                {sitter.services.map((s) => (
                  <Text key={s} style={styles.serviceTag}>{s}</Text>
                ))}
              </View>

              {/* Pet Types */}
              <View style={styles.petTypesRow}>
                <Text style={styles.petTypesLabel}>Accepts: </Text>
                {sitter.petTypes.map((pt) => (
                  <Text key={pt} style={styles.petTypeTag}>{pt}</Text>
                ))}
              </View>

              {/* Response Time */}
              <Text style={styles.responseTime}>⚡ Responds: {sitter.responseTime}</Text>

              {/* Book Button */}
              <TouchableOpacity
                style={[
                  styles.bookBtn,
                  !sitter.available && styles.bookBtnDisabled,
                  isBooked && styles.bookBtnBooked,
                ]}
                onPress={() => sitter.available && !isBooked && handleBook(sitter)}
                activeOpacity={0.85}
                disabled={!sitter.available || isBooked}
              >
                <Text style={styles.bookBtnText}>
                  {isBooked ? '✓ Booking Requested' : !sitter.available ? 'Currently Unavailable' : `Book ${sitter.name.split(' ')[0]} — ${sitter.currency} ${sitter.pricePerDay}/day`}
                </Text>
              </TouchableOpacity>
            </View>
          );
        })}

        {filtered.length === 0 && (
          <View style={styles.empty}>
            <Text style={styles.emptyIcon}>🐾</Text>
            <Text style={styles.emptyText}>No sitters found</Text>
            <Text style={styles.emptySubtext}>Try adjusting your filters</Text>
          </View>
        )}

        <View style={styles.disclaimer}>
          <Text style={styles.disclaimerText}>
            🛡️ All sitters on PetAid are vetted and verified. Payments are handled securely within the app. Your pet's safety is our top priority.
          </Text>
        </View>
      </ScrollView>

      {selectedSitter && (
        <PurchaseModal
          visible={showModal}
          onClose={() => setShowModal(false)}
          title={`Book ${selectedSitter.name}`}
          subtitle={`${selectedSitter.city}, ${selectedSitter.country} · ${selectedSitter.experience} experience`}
          price={selectedSitter.pricePerDay.toLocaleString()}
          currency={selectedSitter.currency}
          features={[
            `Services: ${selectedSitter.services.join(', ')}`,
            `Accepts: ${selectedSitter.petTypes.join(', ')}`,
            selectedSitter.bio,
            `Responds ${selectedSitter.responseTime.toLowerCase()}`,
            'Secure in-app messaging with your sitter',
            'GPS check-ins and daily photo updates',
            'Booking protected by PetAid guarantee',
          ]}
          ctaText={`Send Booking Request — ${selectedSitter.currency} ${selectedSitter.pricePerDay}/day`}
          icon={selectedSitter.icon}
          onPurchase={handleConfirmBooking}
          type="one-time"
        />
      )}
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
  headerTitle: { fontSize: 24, fontWeight: '800', color: Colors.primary },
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

  filterScroll: { maxHeight: 46 },
  filterContent: { paddingHorizontal: 16, gap: 8 },
  filterChip: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20, backgroundColor: Colors.white, borderWidth: 1, borderColor: Colors.gray200 },
  filterChipActive: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  filterChipText: { fontSize: 12, fontWeight: '500', color: Colors.text },
  filterChipTextActive: { color: Colors.white },

  petChip: { paddingHorizontal: 12, paddingVertical: 7, borderRadius: 20, backgroundColor: Colors.white, borderWidth: 1, borderColor: Colors.gray200 },
  petChipActive: { backgroundColor: Colors.secondaryLight, borderColor: Colors.secondaryLight },
  petChipText: { fontSize: 12, fontWeight: '500', color: Colors.text },
  petChipTextActive: { color: Colors.white },

  resultsRow: { paddingHorizontal: 20, paddingTop: 10, paddingBottom: 4 },
  resultsText: { fontSize: 12, color: Colors.textSecondary },

  listContent: { paddingHorizontal: 16, paddingBottom: 32 },

  sitterCard: {
    backgroundColor: Colors.white,
    borderRadius: 18,
    padding: 16,
    marginBottom: 14,
    shadowColor: Colors.shadow,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  sitterCardTop: { flexDirection: 'row', marginBottom: 12, gap: 12 },
  sitterAvatarWrap: { position: 'relative' },
  sitterAvatar: {
    fontSize: 40,
    width: 56,
    height: 56,
    textAlign: 'center',
    lineHeight: 56,
    backgroundColor: Colors.primaryPale,
    borderRadius: 16,
    overflow: 'hidden',
  },
  availableDot: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: Colors.success,
    borderWidth: 2,
    borderColor: Colors.white,
  },
  sitterInfoMain: { flex: 1, gap: 2 },
  sitterNameRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  sitterName: { fontSize: 15, fontWeight: '700', color: Colors.text },
  verifiedBadge: {
    fontSize: 10,
    color: Colors.primary,
    backgroundColor: Colors.primaryPale,
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 8,
    fontWeight: '600',
    overflow: 'hidden',
  },
  sitterLocation: { fontSize: 11, color: Colors.textSecondary },
  sitterExp: { fontSize: 11, color: Colors.gray600, marginTop: 2 },
  sitterPriceCol: { alignItems: 'flex-end', gap: 2 },
  sitterPrice: { fontSize: 17, fontWeight: '800', color: Colors.primary },
  sitterPriceLabel: { fontSize: 11, color: Colors.textSecondary },
  availabilityText: { fontSize: 11, fontWeight: '600', marginTop: 4 },

  sitterBio: { fontSize: 12, color: Colors.gray700, lineHeight: 18, marginBottom: 10 },

  badgesScroll: { maxHeight: 32, marginBottom: 8 },
  badgesRow: { flexDirection: 'row', gap: 6 },
  badge: { backgroundColor: Colors.warningLight, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 10 },
  badgeText: { fontSize: 11, color: Colors.warning, fontWeight: '600' },

  servicesRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginBottom: 8 },
  serviceTag: {
    fontSize: 11,
    color: Colors.primary,
    backgroundColor: Colors.primaryPale,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
    fontWeight: '500',
    overflow: 'hidden',
  },

  petTypesRow: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 6, marginBottom: 8 },
  petTypesLabel: { fontSize: 11, color: Colors.textSecondary },
  petTypeTag: {
    fontSize: 11,
    color: Colors.gray700,
    backgroundColor: Colors.gray100,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
    overflow: 'hidden',
  },

  responseTime: { fontSize: 11, color: Colors.textSecondary, marginBottom: 14 },

  bookBtn: {
    backgroundColor: Colors.primary,
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: 'center',
  },
  bookBtnDisabled: { backgroundColor: Colors.gray300 },
  bookBtnBooked: { backgroundColor: Colors.success },
  bookBtnText: { color: Colors.white, fontWeight: '700', fontSize: 13 },

  empty: { alignItems: 'center', paddingTop: 60, paddingBottom: 40 },
  emptyIcon: { fontSize: 48, marginBottom: 16 },
  emptyText: { fontSize: 16, fontWeight: '600', color: Colors.text, marginBottom: 6 },
  emptySubtext: { fontSize: 13, color: Colors.textSecondary },

  disclaimer: { backgroundColor: Colors.primaryPale, borderRadius: 12, padding: 14, marginTop: 8 },
  disclaimerText: { fontSize: 11, color: Colors.primary, lineHeight: 16 },
});
