export type Category = 'all' | 'furniture' | 'electronics' | 'books' | 'vehicles' | 'hostel' | 'appliances' | 'misc';

export type Condition = 'Like New' | 'Good' | 'Fair';

export type ListingStatus = 'pending' | 'approved' | 'rejected';

export interface Listing {
  id: string;
  title: string;
  category: Category;
  price: number;
  condition: Condition;
  description: string;
  location: string;
  images: string[];
  sellerName: string;
  sellerEmail: string;
  sellerPhone: string;
  sellerId?: string;
  status: ListingStatus;
  isFeatured: boolean;
  isUrgent: boolean;
  isVerified: boolean;
  createdAt: number;
  updatedAt: number;
  rejectionReason?: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  isVerified: boolean;
  isAdmin: boolean;
  location?: string;
  createdAt: number;
}

export interface FilterState {
  category: Category;
  minPrice: number | null;
  maxPrice: number | null;
  location: string | null;
  condition: Condition | null;
  searchQuery: string;
}

export const CATEGORY_LABELS: Record<Category, string> = {
  all: 'All Items',
  furniture: 'Furniture',
  electronics: 'Electronics',
  books: 'Books',
  vehicles: 'Vehicles',
  hostel: 'Hostel Items',
  appliances: 'Appliances',
  misc: 'Miscellaneous'
};

export const CATEGORY_ICONS: Record<Category, string> = {
  all: '📦',
  furniture: '🪑',
  electronics: '💻',
  books: '📚',
  vehicles: '🛵',
  hostel: '🛏️',
  appliances: '🔌',
  misc: '📎'
};

export const LOCATIONS = [
  'Hulimavu',
  'Begur',
  'Arekere',
  'Bannerghatta Road',
  'Christ Hostel',
  'Off-campus PG',
  'Other'
];
