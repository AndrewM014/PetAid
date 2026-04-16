export interface Vet {
  id: string;
  name: string;
  clinic: string;
  speciality: string[];
  country: string;
  city: string;
  address: string;
  phone: string;
  emergency24h: boolean;
  rating: number;
  reviewCount: number;
  icon: string;
  distance?: string;
  openNow?: boolean;
  acceptingNewPatients: boolean;
  languages: string[];
  services: string[];
}

export const VETS: Vet[] = [
  {
    id: 'v1',
    name: 'Dr. Sarah Mitchell',
    clinic: 'City Veterinary Hospital',
    speciality: ['Small Animals', 'Emergency & Critical Care'],
    country: 'USA',
    city: 'New York',
    address: '245 West 44th St, Manhattan, NY 10036',
    phone: '+1 (212) 555-0192',
    emergency24h: true,
    rating: 4.9,
    reviewCount: 1240,
    icon: '🏥',
    distance: '0.8 mi',
    openNow: true,
    acceptingNewPatients: true,
    languages: ['English', 'Spanish'],
    services: ['Emergency Care', 'Surgery', 'Diagnostics', 'Vaccinations', 'Dental Care'],
  },
  {
    id: 'v2',
    name: 'Dr. James Okafor',
    clinic: 'Green Paws Animal Clinic',
    speciality: ['Dogs', 'Cats', 'Exotic Animals'],
    country: 'UK',
    city: 'London',
    address: '12 Regent Street, Marylebone, W1B 5NG',
    phone: '+44 20 7946 0012',
    emergency24h: false,
    rating: 4.7,
    reviewCount: 870,
    icon: '🐾',
    distance: '1.2 mi',
    openNow: true,
    acceptingNewPatients: true,
    languages: ['English', 'French'],
    services: ['Routine Care', 'Vaccinations', 'Neutering', 'Microchipping', 'Dentistry'],
  },
  {
    id: 'v3',
    name: 'Dr. Anika Sharma',
    clinic: 'PetCare 24/7',
    speciality: ['Emergency', 'Surgery', 'Oncology'],
    country: 'Australia',
    city: 'Sydney',
    address: '89 Pacific Hwy, Chatswood NSW 2067',
    phone: '+61 2 9410 0021',
    emergency24h: true,
    rating: 4.8,
    reviewCount: 2100,
    icon: '🚨',
    distance: '2.1 mi',
    openNow: true,
    acceptingNewPatients: true,
    languages: ['English', 'Hindi'],
    services: ['24/7 Emergency', 'Surgery', 'Cancer Treatment', 'Diagnostics', 'ICU'],
  },
  {
    id: 'v4',
    name: 'Dr. Carlos Mendez',
    clinic: 'Clínica Veterinaria Central',
    speciality: ['Small Animals', 'Dermatology'],
    country: 'Spain',
    city: 'Madrid',
    address: 'Calle Serrano 45, 28001 Madrid',
    phone: '+34 91 555 0234',
    emergency24h: false,
    rating: 4.6,
    reviewCount: 540,
    icon: '🩺',
    distance: '0.5 mi',
    openNow: false,
    acceptingNewPatients: false,
    languages: ['Spanish', 'English'],
    services: ['Routine Care', 'Dermatology', 'Vaccinations', 'Nutritional Counselling'],
  },
  {
    id: 'v5',
    name: 'Dr. Priya Nair',
    clinic: 'Mumbai Pet Hospital',
    speciality: ['Dogs', 'Cats', 'Birds'],
    country: 'India',
    city: 'Mumbai',
    address: 'Plot 7, Bandra West, Mumbai 400050',
    phone: '+91 98200 12345',
    emergency24h: true,
    rating: 4.5,
    reviewCount: 820,
    icon: '🐕',
    distance: '3.4 mi',
    openNow: true,
    acceptingNewPatients: true,
    languages: ['English', 'Hindi', 'Marathi'],
    services: ['Emergency', 'Vaccinations', 'Surgery', 'Lab Services'],
  },
  {
    id: 'v6',
    name: 'Dr. Yuki Tanaka',
    clinic: 'Shinjuku Animal Clinic',
    speciality: ['Cats', 'Small Mammals', 'Birds'],
    country: 'Japan',
    city: 'Tokyo',
    address: '2-15-3 Takadanobaba, Shinjuku, Tokyo',
    phone: '+81 3 5950 2345',
    emergency24h: false,
    rating: 4.8,
    reviewCount: 1050,
    icon: '🌸',
    distance: '1.0 mi',
    openNow: true,
    acceptingNewPatients: true,
    languages: ['Japanese', 'English'],
    services: ['Cat-friendly Practice', 'Exotic Animal Care', 'Dental Care', 'Vaccinations'],
  },
  {
    id: 'v7',
    name: 'Dr. Amara Diallo',
    clinic: 'Nairobi Veterinary Centre',
    speciality: ['Small Animals', 'Farm Animals'],
    country: 'Kenya',
    city: 'Nairobi',
    address: 'Westlands Road, Nairobi 00200',
    phone: '+254 20 3742 100',
    emergency24h: false,
    rating: 4.5,
    reviewCount: 380,
    icon: '🦁',
    distance: '4.2 mi',
    openNow: true,
    acceptingNewPatients: true,
    languages: ['English', 'Swahili'],
    services: ['General Practice', 'Vaccinations', 'Microchipping', 'Grooming'],
  },
];

export const VET_SPECIALITIES = ['All', 'Emergency', 'Surgery', 'Cats', 'Dogs', 'Exotic Animals', 'Birds'];
