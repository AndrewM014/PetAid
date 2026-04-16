import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  Switch,
  Alert,
} from 'react-native';
import { Colors } from '../theme/colors';

const PET_PROFILES = [
  { id: '1', name: 'Buddy', species: 'Dog', breed: 'Golden Retriever', age: '3 years', icon: '🐕' },
  { id: '2', name: 'Whiskers', species: 'Cat', breed: 'British Shorthair', age: '5 years', icon: '🐈' },
];

export default function ProfileScreen() {
  const [emergencyAlerts, setEmergencyAlerts] = useState(true);
  const [locationServices, setLocationServices] = useState(true);
  const [newsletter, setNewsletter] = useState(false);

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.avatarContainer}>
            <Text style={styles.avatar}>👤</Text>
          </View>
          <Text style={styles.userName}>Andrew</Text>
          <Text style={styles.userEmail}>werdna0.8@gmail.com</Text>
          <View style={styles.premiumBadge}>
            <Text style={styles.premiumBadgeText}>🌟 PetAid Free</Text>
          </View>
        </View>

        {/* Upgrade Banner */}
        <TouchableOpacity
          style={styles.upgradeBanner}
          onPress={() => Alert.alert('PetAid Premium', 'Upgrade to Premium for:\n\n✓ Unlimited vet contacts\n✓ Priority booking for sitters\n✓ Ad-free experience\n✓ Exclusive health reports\n\nStarting from $4.99/month')}
          activeOpacity={0.85}
        >
          <Text style={styles.upgradeIcon}>⭐</Text>
          <View style={styles.upgradeText}>
            <Text style={styles.upgradeTitle}>Upgrade to Premium</Text>
            <Text style={styles.upgradeSub}>Unlock all features — from $4.99/month</Text>
          </View>
          <Text style={styles.upgradeArrow}>›</Text>
        </TouchableOpacity>

        {/* My Pets */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>🐾 My Pets</Text>
            <TouchableOpacity
              onPress={() => Alert.alert('Add Pet', 'Pet profile feature coming soon!')}
            >
              <Text style={styles.addBtn}>+ Add Pet</Text>
            </TouchableOpacity>
          </View>
          {PET_PROFILES.map((pet) => (
            <View key={pet.id} style={styles.petCard}>
              <Text style={styles.petIcon}>{pet.icon}</Text>
              <View style={styles.petInfo}>
                <Text style={styles.petName}>{pet.name}</Text>
                <Text style={styles.petDetails}>{pet.breed} · {pet.age}</Text>
              </View>
              <TouchableOpacity style={styles.editBtn}>
                <Text style={styles.editBtnText}>Edit</Text>
              </TouchableOpacity>
            </View>
          ))}
        </View>

        {/* Settings */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>⚙️ Settings</Text>
          <View style={styles.settingsCard}>
            <SettingRow
              icon="🔔"
              label="Emergency Alerts"
              sublabel="Get alerts for pet health advisories"
              value={emergencyAlerts}
              onToggle={setEmergencyAlerts}
            />
            <View style={styles.divider} />
            <SettingRow
              icon="📍"
              label="Location Services"
              sublabel="Find vets and sitters near you"
              value={locationServices}
              onToggle={setLocationServices}
            />
            <View style={styles.divider} />
            <SettingRow
              icon="📧"
              label="Newsletter"
              sublabel="Pet health tips and app updates"
              value={newsletter}
              onToggle={setNewsletter}
            />
          </View>
        </View>

        {/* Quick Links */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>🔗 Quick Links</Text>
          <View style={styles.linksCard}>
            {[
              { icon: '🩺', label: 'First Aid Guides', sublabel: '10 step-by-step guides' },
              { icon: '🏥', label: 'Vet Directory', sublabel: '7 verified clinics worldwide' },
              { icon: '🐾', label: 'Pet Sitters', sublabel: '6 verified sitters' },
              { icon: '🛒', label: 'Pet Food Shop', sublabel: 'From 6 global stores' },
            ].map((link, i, arr) => (
              <React.Fragment key={link.label}>
                <TouchableOpacity style={styles.linkRow} activeOpacity={0.7}>
                  <Text style={styles.linkIcon}>{link.icon}</Text>
                  <View style={styles.linkText}>
                    <Text style={styles.linkLabel}>{link.label}</Text>
                    <Text style={styles.linkSublabel}>{link.sublabel}</Text>
                  </View>
                  <Text style={styles.linkArrow}>›</Text>
                </TouchableOpacity>
                {i < arr.length - 1 && <View style={styles.divider} />}
              </React.Fragment>
            ))}
          </View>
        </View>

        {/* Emergency Numbers */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>🚨 Global Emergency Numbers</Text>
          <View style={styles.emergencyCard}>
            {[
              { label: 'ASPCA Poison Control (USA)', number: '+1-888-426-4435' },
              { label: 'Pet Poison Helpline (USA)', number: '+1-855-764-7661' },
              { label: 'PDSA (UK)', number: '0800 731 2502' },
              { label: 'Animal Welfare (AUS)', number: '1300 278 3589' },
            ].map((entry) => (
              <View key={entry.label} style={styles.emergencyRow}>
                <Text style={styles.emergencyLabel}>{entry.label}</Text>
                <Text style={styles.emergencyNumber}>{entry.number}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* Footer */}
        <View style={styles.footer}>
          <Text style={styles.footerAppName}>PetAid v1.0.0</Text>
          <Text style={styles.footerText}>Made with ❤️ for pet owners worldwide</Text>
          <Text style={styles.footerDisclaimer}>
            PetAid provides first aid reference information only. Always consult a licensed veterinarian for professional medical advice.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function SettingRow({
  icon,
  label,
  sublabel,
  value,
  onToggle,
}: {
  icon: string;
  label: string;
  sublabel: string;
  value: boolean;
  onToggle: (v: boolean) => void;
}) {
  return (
    <View style={styles.settingRow}>
      <Text style={styles.settingIcon}>{icon}</Text>
      <View style={styles.settingText}>
        <Text style={styles.settingLabel}>{label}</Text>
        <Text style={styles.settingSublabel}>{sublabel}</Text>
      </View>
      <Switch
        value={value}
        onValueChange={onToggle}
        trackColor={{ false: Colors.gray300, true: Colors.primaryLight }}
        thumbColor={value ? Colors.primary : Colors.white}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  content: { paddingBottom: 40 },

  header: {
    backgroundColor: Colors.primaryPale,
    alignItems: 'center',
    paddingTop: 30,
    paddingBottom: 24,
    paddingHorizontal: 20,
  },
  avatarContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: Colors.white,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
    shadowColor: Colors.shadow,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 4,
  },
  avatar: { fontSize: 38 },
  userName: { fontSize: 22, fontWeight: '800', color: Colors.text, marginBottom: 4 },
  userEmail: { fontSize: 13, color: Colors.textSecondary, marginBottom: 10 },
  premiumBadge: {
    backgroundColor: Colors.white,
    paddingHorizontal: 14,
    paddingVertical: 5,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: Colors.gray200,
  },
  premiumBadgeText: { fontSize: 12, fontWeight: '600', color: Colors.text },

  upgradeBanner: {
    marginHorizontal: 16,
    marginTop: 16,
    backgroundColor: Colors.secondary,
    borderRadius: 16,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  upgradeIcon: { fontSize: 26 },
  upgradeText: { flex: 1 },
  upgradeTitle: { color: Colors.white, fontSize: 15, fontWeight: '700' },
  upgradeSub: { color: 'rgba(255,255,255,0.85)', fontSize: 12, marginTop: 2 },
  upgradeArrow: { color: Colors.white, fontSize: 24 },

  section: { paddingHorizontal: 16, paddingTop: 24 },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  sectionTitle: { fontSize: 17, fontWeight: '700', color: Colors.text, marginBottom: 12 },
  addBtn: { color: Colors.primary, fontSize: 14, fontWeight: '600' },

  petCard: {
    backgroundColor: Colors.white,
    borderRadius: 14,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
    shadowColor: Colors.shadow,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.07,
    shadowRadius: 4,
    elevation: 1,
  },
  petIcon: { fontSize: 30, marginRight: 12 },
  petInfo: { flex: 1 },
  petName: { fontSize: 15, fontWeight: '700', color: Colors.text },
  petDetails: { fontSize: 12, color: Colors.textSecondary, marginTop: 2 },
  editBtn: { paddingHorizontal: 12, paddingVertical: 6, backgroundColor: Colors.gray100, borderRadius: 10 },
  editBtnText: { fontSize: 12, color: Colors.text, fontWeight: '500' },

  settingsCard: {
    backgroundColor: Colors.white,
    borderRadius: 16,
    padding: 4,
    shadowColor: Colors.shadow,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.07,
    shadowRadius: 4,
    elevation: 1,
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 14,
    gap: 12,
  },
  settingIcon: { fontSize: 20 },
  settingText: { flex: 1 },
  settingLabel: { fontSize: 14, fontWeight: '600', color: Colors.text },
  settingSublabel: { fontSize: 11, color: Colors.textSecondary, marginTop: 2 },
  divider: { height: 1, backgroundColor: Colors.gray100, marginHorizontal: 16 },

  linksCard: {
    backgroundColor: Colors.white,
    borderRadius: 16,
    padding: 4,
    shadowColor: Colors.shadow,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.07,
    shadowRadius: 4,
    elevation: 1,
  },
  linkRow: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 14, gap: 12 },
  linkIcon: { fontSize: 20 },
  linkText: { flex: 1 },
  linkLabel: { fontSize: 14, fontWeight: '600', color: Colors.text },
  linkSublabel: { fontSize: 11, color: Colors.textSecondary, marginTop: 2 },
  linkArrow: { fontSize: 20, color: Colors.gray400 },

  emergencyCard: {
    backgroundColor: Colors.dangerLight,
    borderRadius: 16,
    padding: 16,
    gap: 10,
  },
  emergencyRow: { gap: 2 },
  emergencyLabel: { fontSize: 12, fontWeight: '600', color: Colors.danger },
  emergencyNumber: { fontSize: 13, color: Colors.text, fontWeight: '500' },

  footer: { alignItems: 'center', paddingTop: 32, paddingHorizontal: 24, gap: 6 },
  footerAppName: { fontSize: 14, fontWeight: '700', color: Colors.text },
  footerText: { fontSize: 12, color: Colors.textSecondary },
  footerDisclaimer: {
    fontSize: 11,
    color: Colors.gray400,
    textAlign: 'center',
    lineHeight: 16,
    marginTop: 4,
  },
});
