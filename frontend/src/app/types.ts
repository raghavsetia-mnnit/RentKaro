// Backend-aligned data structures

export interface Location {
  type: 'Point';
  coordinates: [number, number]; // [longitude, latitude]
  address?: string;
  zipcode?: string;  // Backend uses 'zipcode' not 'zipCode'
  city?: string;
  state?: string;
}

export interface User {
  _id: string;
  name: string;
  email: string;
  location: Location;
  rating: number;
  reviewCount: number;
  avatar?: string;
  joinedDate: string;
  bio?: string;
}

export interface Item {
  _id: string;
  title: string;
  description: string;
  pricePerDay: number;
  images: string[];
  ownerId: string;
  owner?: User;
  location: Location;
  category: Category;
  availabilityDates: string[];
  rating: number;
  reviewCount: number;
  distance?: number; // calculated based on user location
}

export interface Booking {
  _id: string;
  itemId: string;
  item?: Item;
  renterId: string;
  renter?: User;
  ownerId: string;
  owner?: User;
  startDate: string;
  endDate: string;
  status: 'pending' | 'accepted' | 'rejected' | 'completed' | 'cancelled';
  totalPrice: number;
  createdAt: string;
}

export interface Message {
  _id: string;
  senderId: string;
  sender?: User;
  receiverId: string;
  receiver?: User;
  itemId: string;
  item?: Item;
  text: string;
  timestamp: string;
  read: boolean;
}

export interface Conversation {
  _id: string;
  participants: User[];
  item: Item;
  lastMessage: Message;
  unreadCount: number;
}

export type Category =
  | 'Electronics'
  | 'Furniture'
  | 'Tools'
  | 'Sports'
  | 'Vehicles'
  | 'Books'
  | 'Clothing'
  | 'Other';

export const CATEGORIES: Category[] = [
  'Electronics',
  'Furniture',
  'Tools',
  'Sports',
  'Vehicles',
  'Books',
  'Clothing',
  'Other',
];
