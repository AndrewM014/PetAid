import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  StatusBar,
  Linking,
} from 'react-native';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { Colors } from '../theme/colors';
import { FIRST_AID_GUIDES } from '../data/firstAidData';
import { RootStackParamList } from '../navigation/AppNavigator';
import SeverityBadge from '../components/SeverityBadge';

type RouteType = RouteProp<RootStackParamList, 'FirstAidDetail'>;

const severityGradients: Record<string, string> = {
  critical: Colors.dangerLight,
  urgent: Colors.warningLight,
  moderate: Colors.infoLight,
  mild: Colors.successLight,
};

export default function FirstAidDetailScreen() {
  const navigation = useNavigation();
  const route = useRoute<RouteType>();
  const { guideId } = route.params;
  const [activeTab, setActiveTab] = useState<'steps' | 'symptoms' | 'prevention'>('steps');
  const [expandedStep, setExpandedStep] = useState<number | null>(0);

  const guide = FIRST_AID_GUIDES.find((g) => g.id === guideId);

  if (!guide) {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.notFound}>
          <Text style={styles.notFoundIcon}>🐾</Text>
          <Text style={styles.notFoundText}>Guide not found</Text>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <Text style={styles.backLink}>← Go back</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  const bgColor = severityGradients[guide.severity] || Colors.primaryPale;

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: bgColor }]}>
      <StatusBar barStyle="dark-content" backgroundColor={bgColor} />

      {/* Back Button & Title Row */}
      <View style={[styles.headerBar, { backgroundColor: bgColor }]}>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <Text style={styles.backBtnIcon}>‹</Text>
          <Text style={styles.backBtnLabel}>Back</Text>
        </TouchableOpacity>
        <SeverityBadge severity={guide.severity} label={guide.severityLabel} />
      </View>

      <ScrollView
        style={styles.scroll}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
      >
        {/* Hero */}
        <View style={[styles.hero, { backgroundColor: bgColor }]}>
          <Text style={styles.heroIcon}>{guide.icon}</Text>
          <Text style={styles.heroTitle}>{guide.title}</Text>
          <Text style={styles.heroSub}>{guide.subtitle}</Text>

          {/* Affected animals */}
          <View style={styles.animalsRow}>
            {guide.affectedAnimals.map((a) => (
              <View key={a} style={styles.animalTag}>
                <Text style={styles.animalTagText}>{a}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* Call Vet Banner */}
        {guide.callVetFirst && (
          <View style={styles.callVetBanner}>
            <Text style={styles.callVetIcon}>📞</Text>
            <View style={styles.callVetText}>
              <Text style={styles.callVetTitle}>Call your vet FIRST</Text>
              {guide.callVetNote && (
                <Text style={styles.callVetNote}>{guide.callVetNote}</Text>
              )}
            </View>
          </View>
        )}

        {/* Overview */}
        <View style={styles.overviewCard}>
          <Text style={styles.overviewTitle}>Overview</Text>
          <Text style={styles.overviewText}>{guide.overview}</Text>
        </View>

        {/* Tabs */}
        <View style={styles.tabs}>
          {(['steps', 'symptoms', 'prevention'] as const).map((tab) => (
            <TouchableOpacity
              key={tab}
              style={[styles.tab, activeTab === tab && styles.tabActive]}
              onPress={() => setActiveTab(tab)}
              activeOpacity={0.8}
            >
              <Text style={[styles.tabLabel, activeTab === tab && styles.tabLabelActive]}>
                {tab === 'steps' ? '📋 Steps' : tab === 'symptoms' ? '🩺 Symptoms' : '🛡️ Prevention'}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Steps Tab */}
        {activeTab === 'steps' && (
          <View style={styles.stepsContainer}>
            {guide.steps.map((step, index) => {
              const isExpanded = expandedStep === index;
              return (
                <TouchableOpacity
                  key={step.stepNumber}
                  style={[styles.stepCard, isExpanded && styles.stepCardExpanded]}
                  onPress={() => setExpandedStep(isExpanded ? null : index)}
                  activeOpacity={0.85}
                >
                  {/* Step Header */}
                  <View style={styles.stepHeader}>
                    <View style={styles.stepNumberBubble}>
                      <Text style={styles.stepNumberText}>{step.stepNumber}</Text>
                    </View>
                    <View style={styles.stepIcon}>
                      <Text style={styles.stepIconText}>{step.icon}</Text>
                    </View>
                    <View style={styles.stepTitleArea}>
                      <Text style={styles.stepTitle}>{step.title}</Text>
                    </View>
                    <Text style={styles.stepChevron}>{isExpanded ? '▲' : '▼'}</Text>
                  </View>

                  {/* Expanded Content */}
                  {isExpanded && (
                    <View style={styles.stepBody}>
                      <Text style={styles.stepDescription}>{step.description}</Text>

                      {step.warning && (
                        <View style={styles.warningBox}>
                          <Text style={styles.warningIcon}>⚠️</Text>
                          <Text style={styles.warningText}>{step.warning}</Text>
                        </View>
                      )}

                      {step.doThis && step.doThis.length > 0 && (
                        <View style={styles.listSection}>
                          <Text style={styles.listSectionTitle}>✅ Do this:</Text>
                          {step.doThis.map((item, i) => (
                            <View key={i} style={styles.listRow}>
                              <Text style={styles.listBullet}>•</Text>
                              <Text style={styles.listText}>{item}</Text>
                            </View>
                          ))}
                        </View>
                      )}

                      {step.dontDo && step.dontDo.length > 0 && (
                        <View style={styles.listSection}>
                          <Text style={[styles.listSectionTitle, { color: Colors.danger }]}>❌ Don't do:</Text>
                          {step.dontDo.map((item, i) => (
                            <View key={i} style={styles.listRow}>
                              <Text style={[styles.listBullet, { color: Colors.danger }]}>•</Text>
                              <Text style={[styles.listText, { color: Colors.danger }]}>{item}</Text>
                            </View>
                          ))}
                        </View>
                      )}
                    </View>
                  )}
                </TouchableOpacity>
              );
            })}

            {/* After Care */}
            <View style={styles.afterCareCard}>
              <Text style={styles.afterCareTitle}>🏡 After Care</Text>
              {guide.afterCare.map((item, i) => (
                <View key={i} style={styles.listRow}>
                  <Text style={styles.listBullet}>•</Text>
                  <Text style={styles.listText}>{item}</Text>
                </View>
              ))}
            </View>
          </View>
        )}

        {/* Symptoms Tab */}
        {activeTab === 'symptoms' && (
          <View style={styles.symptomsContainer}>
            <Text style={styles.symptomsIntro}>Watch for these signs in your pet:</Text>
            {guide.symptoms.map((symptom, i) => (
              <View key={i} style={styles.symptomRow}>
                <Text style={styles.symptomDot}>●</Text>
                <Text style={styles.symptomText}>{symptom}</Text>
              </View>
            ))}
          </View>
        )}

        {/* Prevention Tab */}
        {activeTab === 'prevention' && (
          <View style={styles.preventionContainer}>
            {guide.preventionTips.map((tip, i) => (
              <View key={i} style={styles.preventionCard}>
                <Text style={styles.preventionIcon}>🛡️</Text>
                <Text style={styles.preventionText}>{tip}</Text>
              </View>
            ))}

            {/* Emergency Numbers */}
            {guide.emergencyNumbers.length > 0 && (
              <View style={styles.emergencyNumbers}>
                <Text style={styles.emergencyNumbersTitle}>📞 Emergency Contacts</Text>
                {guide.emergencyNumbers.map((num, i) => (
                  <Text key={i} style={styles.emergencyNumber}>{num}</Text>
                ))}
              </View>
            )}
          </View>
        )}

        {/* Bottom Disclaimer */}
        <View style={styles.disclaimerBox}>
          <Text style={styles.disclaimerText}>
            ⚠️ This guide is for first-aid reference only and does not replace professional veterinary care. Always consult a licensed veterinarian.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  notFound: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12 },
  notFoundIcon: { fontSize: 48 },
  notFoundText: { fontSize: 18, fontWeight: '600', color: Colors.text },
  backLink: { color: Colors.primary, fontSize: 14 },

  headerBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  backBtn: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  backBtnIcon: { fontSize: 24, color: Colors.text, lineHeight: 28 },
  backBtnLabel: { fontSize: 15, color: Colors.text, fontWeight: '500' },

  scroll: { flex: 1, backgroundColor: Colors.background },
  content: { paddingBottom: 40 },

  hero: {
    padding: 20,
    paddingTop: 0,
    alignItems: 'center',
  },
  heroIcon: { fontSize: 56, marginBottom: 12 },
  heroTitle: { fontSize: 26, fontWeight: '800', color: Colors.text, textAlign: 'center', marginBottom: 6 },
  heroSub: { fontSize: 14, color: Colors.textSecondary, textAlign: 'center', lineHeight: 20 },
  animalsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 14, justifyContent: 'center' },
  animalTag: {
    backgroundColor: Colors.white,
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: Colors.gray200,
  },
  animalTagText: { fontSize: 12, fontWeight: '500', color: Colors.text },

  callVetBanner: {
    marginHorizontal: 16,
    marginVertical: 12,
    backgroundColor: Colors.danger,
    borderRadius: 14,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  callVetIcon: { fontSize: 24 },
  callVetText: { flex: 1 },
  callVetTitle: { color: Colors.white, fontSize: 16, fontWeight: '700', marginBottom: 4 },
  callVetNote: { color: 'rgba(255,255,255,0.9)', fontSize: 12, lineHeight: 18 },

  overviewCard: {
    marginHorizontal: 16,
    marginBottom: 16,
    backgroundColor: Colors.white,
    borderRadius: 16,
    padding: 18,
    shadowColor: Colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 2,
  },
  overviewTitle: { fontSize: 15, fontWeight: '700', color: Colors.text, marginBottom: 8 },
  overviewText: { fontSize: 13, color: Colors.gray700, lineHeight: 20 },

  tabs: {
    flexDirection: 'row',
    marginHorizontal: 16,
    marginBottom: 16,
    backgroundColor: Colors.gray100,
    borderRadius: 14,
    padding: 4,
    gap: 2,
  },
  tab: {
    flex: 1,
    paddingVertical: 10,
    alignItems: 'center',
    borderRadius: 11,
  },
  tabActive: { backgroundColor: Colors.white, shadowColor: Colors.shadow, shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.1, shadowRadius: 3, elevation: 2 },
  tabLabel: { fontSize: 11, fontWeight: '500', color: Colors.textSecondary },
  tabLabelActive: { color: Colors.text, fontWeight: '700' },

  stepsContainer: { paddingHorizontal: 16, gap: 10 },
  stepCard: {
    backgroundColor: Colors.white,
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: Colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 2,
  },
  stepCardExpanded: { borderWidth: 2, borderColor: Colors.primary },
  stepHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    gap: 10,
  },
  stepNumberBubble: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepNumberText: { color: Colors.white, fontSize: 13, fontWeight: '700' },
  stepIcon: { width: 36, height: 36, alignItems: 'center', justifyContent: 'center' },
  stepIconText: { fontSize: 22 },
  stepTitleArea: { flex: 1 },
  stepTitle: { fontSize: 14, fontWeight: '700', color: Colors.text },
  stepChevron: { fontSize: 11, color: Colors.gray500 },

  stepBody: {
    paddingHorizontal: 16,
    paddingBottom: 16,
    borderTopWidth: 1,
    borderTopColor: Colors.gray100,
    paddingTop: 12,
    gap: 12,
  },
  stepDescription: { fontSize: 13, color: Colors.gray700, lineHeight: 20 },
  warningBox: {
    flexDirection: 'row',
    backgroundColor: Colors.warningLight,
    borderRadius: 10,
    padding: 12,
    gap: 8,
    alignItems: 'flex-start',
  },
  warningIcon: { fontSize: 14 },
  warningText: { flex: 1, fontSize: 12, color: Colors.warning, lineHeight: 18, fontWeight: '500' },

  listSection: { gap: 6 },
  listSectionTitle: { fontSize: 13, fontWeight: '700', color: Colors.success, marginBottom: 2 },
  listRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 8 },
  listBullet: { color: Colors.primary, fontSize: 14, width: 12 },
  listText: { flex: 1, fontSize: 13, color: Colors.gray700, lineHeight: 19 },

  afterCareCard: {
    backgroundColor: Colors.successLight,
    borderRadius: 16,
    padding: 16,
    gap: 8,
    marginTop: 6,
  },
  afterCareTitle: { fontSize: 15, fontWeight: '700', color: Colors.success, marginBottom: 4 },

  symptomsContainer: { paddingHorizontal: 16, gap: 10 },
  symptomsIntro: { fontSize: 14, fontWeight: '600', color: Colors.text, marginBottom: 4 },
  symptomRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: Colors.white,
    borderRadius: 12,
    padding: 14,
    gap: 10,
    shadowColor: Colors.shadow,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 3,
    elevation: 1,
  },
  symptomDot: { color: Colors.danger, fontSize: 10, marginTop: 4 },
  symptomText: { flex: 1, fontSize: 13, color: Colors.text, lineHeight: 20 },

  preventionContainer: { paddingHorizontal: 16, gap: 10 },
  preventionCard: {
    flexDirection: 'row',
    backgroundColor: Colors.white,
    borderRadius: 14,
    padding: 14,
    gap: 12,
    alignItems: 'flex-start',
    shadowColor: Colors.shadow,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 3,
    elevation: 1,
  },
  preventionIcon: { fontSize: 20 },
  preventionText: { flex: 1, fontSize: 13, color: Colors.text, lineHeight: 20 },

  emergencyNumbers: {
    backgroundColor: Colors.dangerLight,
    borderRadius: 14,
    padding: 16,
    gap: 8,
    marginTop: 6,
  },
  emergencyNumbersTitle: { fontSize: 15, fontWeight: '700', color: Colors.danger, marginBottom: 4 },
  emergencyNumber: { fontSize: 13, color: Colors.danger, fontWeight: '500' },

  disclaimerBox: {
    margin: 16,
    marginTop: 24,
    backgroundColor: Colors.warningLight,
    borderRadius: 12,
    padding: 14,
  },
  disclaimerText: { fontSize: 12, color: Colors.warning, lineHeight: 18, fontWeight: '500' },
});
