import React from 'react';
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  SafeAreaView,
} from 'react-native';
import { Colors } from '../theme/colors';

interface PurchaseModalProps {
  visible: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  price: string;
  currency?: string;
  features: string[];
  ctaText: string;
  icon: string;
  onPurchase: () => void;
  type: 'subscription' | 'one-time';
}

export default function PurchaseModal({
  visible,
  onClose,
  title,
  subtitle,
  price,
  currency = 'USD',
  features,
  ctaText,
  icon,
  onPurchase,
  type,
}: PurchaseModalProps) {
  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <View style={styles.sheet}>
          <View style={styles.handle} />

          <ScrollView showsVerticalScrollIndicator={false}>
            {/* Header */}
            <View style={styles.header}>
              <Text style={styles.headerIcon}>{icon}</Text>
              <Text style={styles.title}>{title}</Text>
              {subtitle && <Text style={styles.subtitle}>{subtitle}</Text>}
            </View>

            {/* Pricing */}
            <View style={styles.pricingBox}>
              <Text style={styles.priceLabel}>
                {type === 'subscription' ? 'Starting from' : 'One-time purchase'}
              </Text>
              <View style={styles.priceRow}>
                <Text style={styles.currency}>{currency}</Text>
                <Text style={styles.price}>{price}</Text>
                {type === 'subscription' && (
                  <Text style={styles.period}>/month</Text>
                )}
              </View>
              {type === 'subscription' && (
                <Text style={styles.billingNote}>Billed monthly. Cancel anytime.</Text>
              )}
            </View>

            {/* Features */}
            <View style={styles.featuresSection}>
              <Text style={styles.featuresTitle}>What you get:</Text>
              {features.map((f, i) => (
                <View key={i} style={styles.featureRow}>
                  <Text style={styles.featureCheck}>✓</Text>
                  <Text style={styles.featureText}>{f}</Text>
                </View>
              ))}
            </View>

            {/* Note */}
            <View style={styles.noteBox}>
              <Text style={styles.noteText}>
                🔒 Payments are processed securely. In-app purchases are subject to Apple App Store / Google Play billing terms. Subscriptions auto-renew unless cancelled 24 hours before the renewal date.
              </Text>
            </View>
          </ScrollView>

          {/* CTA Buttons */}
          <View style={styles.footer}>
            <TouchableOpacity style={styles.primaryBtn} onPress={onPurchase} activeOpacity={0.85}>
              <Text style={styles.primaryBtnText}>{ctaText}</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.secondaryBtn} onPress={onClose} activeOpacity={0.7}>
              <Text style={styles.secondaryBtnText}>Maybe Later</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: Colors.overlay,
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: Colors.white,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: '90%',
    paddingBottom: 34,
  },
  handle: {
    width: 40,
    height: 4,
    backgroundColor: Colors.gray300,
    borderRadius: 2,
    alignSelf: 'center',
    marginTop: 12,
    marginBottom: 8,
  },
  header: {
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingVertical: 20,
  },
  headerIcon: {
    fontSize: 48,
    marginBottom: 12,
  },
  title: {
    fontSize: 22,
    fontWeight: '700',
    color: Colors.text,
    textAlign: 'center',
    marginBottom: 6,
  },
  subtitle: {
    fontSize: 14,
    color: Colors.textSecondary,
    textAlign: 'center',
    lineHeight: 20,
  },
  pricingBox: {
    marginHorizontal: 24,
    backgroundColor: Colors.primaryPale,
    borderRadius: 16,
    padding: 20,
    alignItems: 'center',
    marginBottom: 20,
  },
  priceLabel: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginBottom: 4,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 2,
  },
  currency: {
    fontSize: 18,
    color: Colors.primary,
    fontWeight: '600',
    paddingBottom: 4,
  },
  price: {
    fontSize: 40,
    fontWeight: '800',
    color: Colors.primary,
    lineHeight: 44,
  },
  period: {
    fontSize: 16,
    color: Colors.primary,
    paddingBottom: 6,
  },
  billingNote: {
    fontSize: 11,
    color: Colors.textSecondary,
    marginTop: 4,
  },
  featuresSection: {
    paddingHorizontal: 24,
    marginBottom: 16,
  },
  featuresTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.text,
    marginBottom: 12,
  },
  featureRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 10,
    gap: 10,
  },
  featureCheck: {
    color: Colors.primary,
    fontSize: 16,
    fontWeight: '700',
    width: 20,
  },
  featureText: {
    flex: 1,
    fontSize: 14,
    color: Colors.text,
    lineHeight: 20,
  },
  noteBox: {
    marginHorizontal: 24,
    marginBottom: 20,
    backgroundColor: Colors.gray100,
    borderRadius: 12,
    padding: 12,
  },
  noteText: {
    fontSize: 11,
    color: Colors.textSecondary,
    lineHeight: 16,
  },
  footer: {
    paddingHorizontal: 24,
    gap: 10,
  },
  primaryBtn: {
    backgroundColor: Colors.primary,
    borderRadius: 14,
    paddingVertical: 16,
    alignItems: 'center',
  },
  primaryBtnText: {
    color: Colors.white,
    fontSize: 16,
    fontWeight: '700',
  },
  secondaryBtn: {
    alignItems: 'center',
    paddingVertical: 10,
  },
  secondaryBtnText: {
    color: Colors.textSecondary,
    fontSize: 14,
  },
});
