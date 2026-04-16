export interface PetStore {
  id: string;
  name: string;
  logo: string;
  country: string;
  city: string;
  deliveryTime: string;
  rating: number;
  reviewCount: number;
  freeDeliveryOver: number;
  categories: string[];
  featured: boolean;
}

export interface PetProduct {
  id: string;
  storeId: string;
  name: string;
  brand: string;
  category: string;
  petType: string[];
  price: number;
  currency: string;
  icon: string;
  description: string;
  inStock: boolean;
  popular: boolean;
}

export const STORES: PetStore[] = [
  {
    id: 'petsathome',
    name: "Pets at Home",
    logo: '🐾',
    country: 'UK',
    city: 'Nationwide',
    deliveryTime: 'Next Day',
    rating: 4.7,
    reviewCount: 24500,
    freeDeliveryOver: 39,
    categories: ['Food', 'Accessories', 'Health', 'Grooming'],
    featured: true,
  },
  {
    id: 'petco',
    name: 'Petco',
    logo: '🦮',
    country: 'USA',
    city: 'Nationwide',
    deliveryTime: '2–3 Days',
    rating: 4.6,
    reviewCount: 58000,
    freeDeliveryOver: 50,
    categories: ['Food', 'Toys', 'Health', 'Grooming', 'Accessories'],
    featured: true,
  },
  {
    id: 'chewy',
    name: 'Chewy',
    logo: '🐶',
    country: 'USA',
    city: 'Nationwide',
    deliveryTime: '1–2 Days',
    rating: 4.9,
    reviewCount: 112000,
    freeDeliveryOver: 49,
    categories: ['Food', 'Pharmacy', 'Toys', 'Beds'],
    featured: true,
  },
  {
    id: 'zooplus',
    name: 'Zooplus',
    logo: '🐈',
    country: 'EU/UK',
    city: 'Nationwide',
    deliveryTime: '2–4 Days',
    rating: 4.5,
    reviewCount: 43000,
    freeDeliveryOver: 29,
    categories: ['Food', 'Accessories', 'Health'],
    featured: false,
  },
  {
    id: 'petstock',
    name: 'PetStock',
    logo: '🐨',
    country: 'Australia',
    city: 'Nationwide',
    deliveryTime: '2–3 Days',
    rating: 4.6,
    reviewCount: 18500,
    freeDeliveryOver: 55,
    categories: ['Food', 'Accessories', 'Health', 'Grooming'],
    featured: false,
  },
  {
    id: 'petsplanet',
    name: "Pet's Planet",
    logo: '🌍',
    country: 'India',
    city: 'Nationwide',
    deliveryTime: '3–5 Days',
    rating: 4.4,
    reviewCount: 9200,
    freeDeliveryOver: 500,
    categories: ['Food', 'Accessories', 'Health'],
    featured: false,
  },
];

export const PRODUCTS: PetProduct[] = [
  {
    id: 'p1',
    storeId: 'chewy',
    name: 'Blue Buffalo Life Protection Formula',
    brand: 'Blue Buffalo',
    category: 'Dry Food',
    petType: ['Dog'],
    price: 54.99,
    currency: 'USD',
    icon: '🥩',
    description: 'Natural dry dog food with chicken & brown rice. No corn, wheat, or soy.',
    inStock: true,
    popular: true,
  },
  {
    id: 'p2',
    storeId: 'chewy',
    name: "Hill's Science Diet Adult Cat",
    brand: "Hill's",
    category: 'Dry Food',
    petType: ['Cat'],
    price: 44.99,
    currency: 'USD',
    icon: '🐟',
    description: 'Precise nutrition for optimal health in adult cats. Made with real chicken.',
    inStock: true,
    popular: true,
  },
  {
    id: 'p3',
    storeId: 'petco',
    name: 'Royal Canin Size Health Nutrition',
    brand: 'Royal Canin',
    category: 'Dry Food',
    petType: ['Dog', 'Cat'],
    price: 62.99,
    currency: 'USD',
    icon: '👑',
    description: 'Breed-specific nutrition tailored to your pet\'s size and life stage.',
    inStock: true,
    popular: true,
  },
  {
    id: 'p4',
    storeId: 'petsathome',
    name: 'James Wellbeloved Adult Turkey & Rice',
    brand: 'James Wellbeloved',
    category: 'Dry Food',
    petType: ['Dog'],
    price: 28.99,
    currency: 'GBP',
    icon: '🦃',
    description: 'Hypoallergenic, single-protein dog food. Ideal for sensitive tummies.',
    inStock: true,
    popular: false,
  },
  {
    id: 'p5',
    storeId: 'zooplus',
    name: 'Orijen Original Dry Cat Food',
    brand: 'Orijen',
    category: 'Dry Food',
    petType: ['Cat'],
    price: 34.99,
    currency: 'EUR',
    icon: '🐾',
    description: 'Biologically appropriate cat food with 85% quality animal ingredients.',
    inStock: true,
    popular: true,
  },
  {
    id: 'p6',
    storeId: 'chewy',
    name: 'Wellness CORE Grain-Free Wet Dog Food',
    brand: 'Wellness',
    category: 'Wet Food',
    petType: ['Dog'],
    price: 39.99,
    currency: 'USD',
    icon: '🍖',
    description: 'Protein-rich, grain-free wet food with high-quality meats.',
    inStock: true,
    popular: false,
  },
  {
    id: 'p7',
    storeId: 'petstock',
    name: 'Advance Puppy Original',
    brand: 'Advance',
    category: 'Puppy Food',
    petType: ['Dog'],
    price: 42.95,
    currency: 'AUD',
    icon: '🐶',
    description: 'Complete nutrition for puppies to support healthy growth and immunity.',
    inStock: true,
    popular: true,
  },
];

export const CATEGORIES_STORE = ['All', 'Food', 'Health', 'Toys', 'Grooming', 'Accessories'];
