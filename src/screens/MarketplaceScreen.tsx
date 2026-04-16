import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  StatusBar,
  Alert,
} from 'react-native';
import { Colors } from '../theme/colors';
import { STORES, PRODUCTS, CATEGORIES_STORE, PetStore, PetProduct } from '../data/storeData';
import PurchaseModal from '../components/PurchaseModal';
import StarRating from '../components/StarRating';

export default function MarketplaceScreen() {
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [showModal, setShowModal] = useState(false);
  const [selectedItem, setSelectedItem] = useState<PetProduct | null>(null);
  const [cart, setCart] = useState<string[]>([]);

  const handleAddToCart = (product: PetProduct) => {
    setSelectedItem(product);
    setShowModal(true);
  };

  const handlePurchase = () => {
    if (selectedItem) {
      setCart((prev) => [...prev, selectedItem.id]);
      setShowModal(false);
      Alert.alert(
        'Added to Cart! 🛒',
        `${selectedItem.name} has been added to your cart. You'll be redirected to ${STORES.find(s => s.id === selectedItem.storeId)?.name} to complete checkout.`,
        [{ text: 'OK' }]
      );
    }
  };

  const filteredProducts = selectedCategory === 'All'
    ? PRODUCTS
    : PRODUCTS.filter((p) => p.category.toLowerCase().includes(selectedCategory.toLowerCase()) || p.petType.includes(selectedCategory));

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="dark-content" backgroundColor={Colors.white} />

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.headerTitle}>🛒 Pet Food Shop</Text>
            <Text style={styles.headerSubtitle}>From trusted stores worldwide</Text>
          </View>
          {cart.length > 0 && (
            <View style={styles.cartBadge}>
              <Text style={styles.cartIcon}>🛒</Text>
              <Text style={styles.cartCount}>{cart.length}</Text>
            </View>
          )}
        </View>

        {/* In-app purchase banner */}
        <View style={styles.premiumBanner}>
          <Text style={styles.premiumBannerIcon}>⭐</Text>
          <View style={styles.premiumBannerText}>
            <Text style={styles.premiumBannerTitle}>Unlock Premium Shopping</Text>
            <Text style={styles.premiumBannerSub}>Free delivery, price alerts & subscription delivery</Text>
          </View>
          <TouchableOpacity
            style={styles.premiumBannerBtn}
            onPress={() => Alert.alert('Premium', 'Upgrade to PetAid Premium for exclusive shopping benefits!')}
          >
            <Text style={styles.premiumBannerBtnText}>Upgrade</Text>
          </TouchableOpacity>
        </View>

        {/* Featured Stores */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>🌍 Featured Stores</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.horizontalScroll}>
            {STORES.map((store) => (
              <StoreCard key={store.id} store={store} />
            ))}
          </ScrollView>
        </View>

        {/* Category Chips */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.catsScroll}
          contentContainerStyle={styles.catsContent}
        >
          {CATEGORIES_STORE.map((cat) => (
            <TouchableOpacity
              key={cat}
              style={[styles.catChip, selectedCategory === cat && styles.catChipActive]}
              onPress={() => setSelectedCategory(cat)}
              activeOpacity={0.8}
            >
              <Text style={[styles.catChipText, selectedCategory === cat && styles.catChipTextActive]}>
                {cat}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* Products */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>🐾 Popular Products</Text>
          <View style={styles.productGrid}>
            {filteredProducts.map((product) => {
              const store = STORES.find((s) => s.id === product.storeId);
              const inCart = cart.includes(product.id);
              return (
                <View key={product.id} style={styles.productCard}>
                  <View style={styles.productIconContainer}>
                    <Text style={styles.productIcon}>{product.icon}</Text>
                    {product.popular && <View style={styles.popularBadge}><Text style={styles.popularText}>🔥 Popular</Text></View>}
                  </View>
                  <Text style={styles.productName} numberOfLines={2}>{product.name}</Text>
                  <Text style={styles.productBrand}>{product.brand}</Text>
                  <Text style={styles.productDesc} numberOfLines={2}>{product.description}</Text>
                  <View style={styles.petTypesRow}>
                    {product.petType.map((pt) => (
                      <Text key={pt} style={styles.petTypeTag}>{pt}</Text>
                    ))}
                  </View>
                  <View style={styles.productFooter}>
                    <View>
                      <Text style={styles.productPrice}>
                        {product.currency} {product.price.toFixed(2)}
                      </Text>
                      <Text style={styles.storeLabel}>{store?.name}</Text>
                    </View>
                    <TouchableOpacity
                      style={[styles.addBtn, inCart && styles.addBtnInCart]}
                      onPress={() => handleAddToCart(product)}
                      activeOpacity={0.8}
                    >
                      <Text style={styles.addBtnText}>{inCart ? '✓ Added' : '+ Add'}</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              );
            })}
          </View>
        </View>

        {/* Disclaimer */}
        <View style={styles.disclaimer}>
          <Text style={styles.disclaimerText}>
            🌍 Prices shown are indicative and may vary by region. Tap any product to proceed to the store's checkout. PetAid earns a referral fee from partner stores.
          </Text>
        </View>
      </ScrollView>

      {/* Purchase Modal */}
      {selectedItem && (
        <PurchaseModal
          visible={showModal}
          onClose={() => setShowModal(false)}
          title={selectedItem.name}
          subtitle={`From ${STORES.find(s => s.id === selectedItem.storeId)?.name}`}
          price={selectedItem.price.toFixed(2)}
          currency={selectedItem.currency}
          features={[
            `${selectedItem.description}`,
            `Delivered by ${STORES.find(s => s.id === selectedItem.storeId)?.deliveryTime}`,
            `Free delivery on orders over ${selectedItem.currency} ${STORES.find(s => s.id === selectedItem.storeId)?.freeDeliveryOver}`,
            'Secure payment via store checkout',
            'Track your order in the app',
          ]}
          ctaText="Add to Cart & Checkout"
          icon={selectedItem.icon}
          onPurchase={handlePurchase}
          type="one-time"
        />
      )}
    </SafeAreaView>
  );
}

function StoreCard({ store }: { store: PetStore }) {
  return (
    <TouchableOpacity style={styles.storeCard} activeOpacity={0.85}>
      <Text style={styles.storeLogo}>{store.logo}</Text>
      <Text style={styles.storeName}>{store.name}</Text>
      <Text style={styles.storeCountry}>{store.country}</Text>
      <StarRating rating={store.rating} size="sm" />
      <View style={styles.storeDeliveryRow}>
        <Text style={styles.storeDelivery}>🚚 {store.deliveryTime}</Text>
      </View>
      {store.featured && <View style={styles.featuredBadge}><Text style={styles.featuredText}>Featured</Text></View>}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  content: { paddingBottom: 32 },

  header: {
    backgroundColor: Colors.white,
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: Colors.gray100,
  },
  headerTitle: { fontSize: 24, fontWeight: '800', color: Colors.text },
  headerSubtitle: { fontSize: 13, color: Colors.textSecondary, marginTop: 2 },
  cartBadge: { flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.primary, borderRadius: 20, paddingHorizontal: 12, paddingVertical: 6, gap: 6 },
  cartIcon: { fontSize: 16 },
  cartCount: { color: Colors.white, fontWeight: '700', fontSize: 14 },

  premiumBanner: {
    margin: 16,
    backgroundColor: Colors.secondary,
    borderRadius: 16,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  premiumBannerIcon: { fontSize: 24 },
  premiumBannerText: { flex: 1 },
  premiumBannerTitle: { color: Colors.white, fontSize: 14, fontWeight: '700' },
  premiumBannerSub: { color: 'rgba(255,255,255,0.85)', fontSize: 11, marginTop: 2 },
  premiumBannerBtn: { backgroundColor: Colors.white, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 7 },
  premiumBannerBtnText: { color: Colors.secondary, fontWeight: '700', fontSize: 12 },

  section: { paddingHorizontal: 16, paddingTop: 8, paddingBottom: 8 },
  sectionTitle: { fontSize: 17, fontWeight: '700', color: Colors.text, marginBottom: 14 },

  horizontalScroll: { marginHorizontal: -16 },
  storeCard: {
    width: 140,
    backgroundColor: Colors.white,
    borderRadius: 16,
    padding: 14,
    marginLeft: 16,
    shadowColor: Colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 3,
    position: 'relative',
  },
  storeLogo: { fontSize: 30, marginBottom: 8 },
  storeName: { fontSize: 13, fontWeight: '700', color: Colors.text, marginBottom: 2 },
  storeCountry: { fontSize: 11, color: Colors.textSecondary, marginBottom: 6 },
  storeDeliveryRow: { marginTop: 8 },
  storeDelivery: { fontSize: 11, color: Colors.gray600 },
  featuredBadge: {
    position: 'absolute',
    top: 8,
    right: 8,
    backgroundColor: Colors.secondary,
    borderRadius: 6,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  featuredText: { color: Colors.white, fontSize: 9, fontWeight: '700' },

  catsScroll: { maxHeight: 46, marginTop: 8 },
  catsContent: { paddingHorizontal: 16, gap: 8 },
  catChip: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20, backgroundColor: Colors.white, borderWidth: 1, borderColor: Colors.gray200 },
  catChipActive: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  catChipText: { fontSize: 13, fontWeight: '500', color: Colors.text },
  catChipTextActive: { color: Colors.white },

  productGrid: { gap: 12 },
  productCard: {
    backgroundColor: Colors.white,
    borderRadius: 16,
    padding: 16,
    shadowColor: Colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 2,
  },
  productIconContainer: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 10 },
  productIcon: { fontSize: 36 },
  popularBadge: { backgroundColor: Colors.warningLight, borderRadius: 8, paddingHorizontal: 8, paddingVertical: 4 },
  popularText: { fontSize: 11, color: Colors.warning, fontWeight: '600' },
  productName: { fontSize: 15, fontWeight: '700', color: Colors.text, marginBottom: 3 },
  productBrand: { fontSize: 12, color: Colors.primary, fontWeight: '600', marginBottom: 6 },
  productDesc: { fontSize: 12, color: Colors.textSecondary, lineHeight: 17, marginBottom: 8 },
  petTypesRow: { flexDirection: 'row', gap: 6, marginBottom: 12 },
  petTypeTag: {
    fontSize: 11,
    color: Colors.primary,
    backgroundColor: Colors.primaryPale,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
    fontWeight: '500',
    overflow: 'hidden',
  },
  productFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end' },
  productPrice: { fontSize: 17, fontWeight: '800', color: Colors.text },
  storeLabel: { fontSize: 11, color: Colors.textSecondary, marginTop: 2 },
  addBtn: { backgroundColor: Colors.primary, borderRadius: 10, paddingHorizontal: 16, paddingVertical: 9 },
  addBtnInCart: { backgroundColor: Colors.success },
  addBtnText: { color: Colors.white, fontWeight: '700', fontSize: 13 },

  disclaimer: { margin: 16, backgroundColor: Colors.gray100, borderRadius: 12, padding: 12 },
  disclaimerText: { fontSize: 11, color: Colors.textSecondary, lineHeight: 16 },
});
