export interface PetSitter {
  id: string;
  name: string;
  icon: string;
  country: string;
  city: string;
  rating: number;
  reviewCount: number;
  pricePerDay: number;
  currency: string;
  services: string[];
  petTypes: string[];
  experience: string;
  bio: string;
  verified: boolean;
  available: boolean;
  responseTime: string;
  languages: string[];
  badges: string[];
}

export const PET_SITTERS: PetSitter[] = [
  {
    id: 's1',
    name: 'Emma Thompson',
    icon: '👩',
    country: 'UK',
    city: 'London',
    rating: 4.9,
    reviewCount: 312,
    pricePerDay: 45,
    currency: 'GBP',
    services: ['Dog Walking', 'House Sitting', 'Overnight Care', 'Drop-In Visits'],
    petTypes: ['Dog', 'Cat'],
    experience: '5 years',
    bio: 'Lifelong animal lover with 5 years of professional experience. I treat every pet like my own. DBS checked and pet first aid certified.',
    verified: true,
    available: true,
    responseTime: 'Under 1 hour',
    languages: ['English'],
    badges: ['Top Sitter', 'First Aid Certified', 'Police Checked'],
  },
  {
    id: 's2',
    name: 'Carlos Reyes',
    icon: '👨',
    country: 'USA',
    city: 'Los Angeles',
    rating: 4.8,
    reviewCount: 198,
    pricePerDay: 60,
    currency: 'USD',
    services: ['Boarding at My Home', 'Dog Walking', 'Pet Taxi'],
    petTypes: ['Dog', 'Cat', 'Rabbit'],
    experience: '3 years',
    bio: 'Former veterinary technician, now a full-time pet sitter. I have a large fenced yard and two calm resident dogs.',
    verified: true,
    available: true,
    responseTime: 'Under 2 hours',
    languages: ['English', 'Spanish'],
    badges: ['Vet Background', 'Large Home', 'Police Checked'],
  },
  {
    id: 's3',
    name: 'Sophie Laurent',
    icon: '🧑',
    country: 'France',
    city: 'Paris',
    rating: 4.7,
    reviewCount: 154,
    pricePerDay: 50,
    currency: 'EUR',
    services: ['House Sitting', 'Drop-In Visits', 'Cat Care'],
    petTypes: ['Cat', 'Rabbit', 'Bird', 'Small Pets'],
    experience: '4 years',
    bio: 'Specialist in cats and small animals. I am comfortable with shy and nervous pets and give them space to settle in.',
    verified: true,
    available: false,
    responseTime: 'Same day',
    languages: ['French', 'English'],
    badges: ['Cat Specialist', 'Small Animals'],
  },
  {
    id: 's4',
    name: 'Ravi Patel',
    icon: '👨',
    country: 'India',
    city: 'Bengaluru',
    rating: 4.6,
    reviewCount: 87,
    pricePerDay: 800,
    currency: 'INR',
    services: ['Dog Walking', 'Boarding', 'Drop-In Visits'],
    petTypes: ['Dog', 'Cat'],
    experience: '2 years',
    bio: 'Dog trainer and pet sitter in Bengaluru. I follow positive reinforcement principles and keep detailed daily updates for pet owners.',
    verified: true,
    available: true,
    responseTime: 'Under 3 hours',
    languages: ['English', 'Kannada', 'Hindi'],
    badges: ['Dog Trainer', 'Daily Updates'],
  },
  {
    id: 's5',
    name: 'Mia Johansson',
    icon: '👩',
    country: 'Sweden',
    city: 'Stockholm',
    rating: 5.0,
    reviewCount: 63,
    pricePerDay: 550,
    currency: 'SEK',
    services: ['House Sitting', 'Overnight Care', 'Dog Walking', 'Drop-In Visits'],
    petTypes: ['Dog', 'Cat', 'Rabbit', 'Bird'],
    experience: '6 years',
    bio: 'I grew up on a farm and have been caring for animals my whole life. All pets are welcome, big or small.',
    verified: true,
    available: true,
    responseTime: 'Within 1 hour',
    languages: ['Swedish', 'English', 'Norwegian'],
    badges: ['5-Star Rating', 'Farm Experience', 'All Pets Welcome'],
  },
  {
    id: 's6',
    name: 'Lena Müller',
    icon: '👩',
    country: 'Germany',
    city: 'Berlin',
    rating: 4.8,
    reviewCount: 221,
    pricePerDay: 55,
    currency: 'EUR',
    services: ['Dog Walking', 'Boarding', 'Training', 'House Sitting'],
    petTypes: ['Dog'],
    experience: '7 years',
    bio: 'Certified dog trainer and behaviourist. Ideal for energetic or challenging dogs that need structure and mental stimulation.',
    verified: true,
    available: true,
    responseTime: 'Same day',
    languages: ['German', 'English'],
    badges: ['Certified Trainer', 'Behaviourist', 'Police Checked'],
  },
];

export const SITTER_SERVICES = ['All', 'Dog Walking', 'Boarding', 'House Sitting', 'Drop-In Visits', 'Overnight Care'];
export const SITTER_PET_TYPES = ['All', 'Dog', 'Cat', 'Rabbit', 'Bird', 'Small Pets'];
