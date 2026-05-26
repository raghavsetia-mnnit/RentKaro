import React, { createContext, useContext, useState, ReactNode, useEffect } from 'react';
import { User, Item, Booking, Conversation } from '../types';
import { mockUsers, mockItems, mockBookings, mockConversations } from '../data/mockData';
import { authAPI, itemsAPI, bookingsAPI, messagesAPI } from '../../services/api';
import { initSocket, disconnectSocket } from '../../services/socket';
import axios from 'axios';

interface AppContextType {
  currentUser: User | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  signup: (name: string, email: string, password: string, zipCode: string, phone: string, address: string, city?: string, state?: string) => Promise<void>;
  logout: () => void;
  items: Item[];
  bookings: Booking[];
  conversations: Conversation[];
  addItem: (item: Omit<Item, '_id'>, files?: File[]) => Promise<void>;
  createBooking: (booking: Omit<Booking, '_id' | 'createdAt'>) => Promise<void>;
  updateBookingStatus: (bookingId: string, status: Booking['status']) => Promise<void>;
  sendMessage: (message: { receiverId: string; itemId: string; text: string }) => Promise<void>;
  userLocation: { lat: number; lng: number };
  setUserLocation: (location: { lat: number; lng: number }) => void;
  fetchItems: () => Promise<void>;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: ReactNode }) {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [items, setItems] = useState<Item[]>(mockItems);
  const [bookings, setBookings] = useState<Booking[]>(mockBookings);
  const [conversations, setConversations] = useState<Conversation[]>(mockConversations);
  const [userLocation, setUserLocation] = useState({ lat: 37.7749, lng: -122.4194 });

  // Load user from localStorage on mount
  useEffect(() => {
    const loadUser = async () => {
      try {
        const savedUser = localStorage.getItem('currentUser');
        const token = localStorage.getItem('authToken');
        
        if (token && savedUser) {
          const user = JSON.parse(savedUser);
          setCurrentUser(user);
          // Initialize Socket.IO with token
          initSocket(token);
        }
      } catch (error) {
        console.error('Failed to load user:', error);
      } finally {
        setIsLoading(false);
      }
    };

    loadUser();
  }, []);

  // Fetch items on mount
  useEffect(() => {
    fetchItems();
  }, []);

  const fetchItems = async () => {
    try {
      const response = await itemsAPI.getAllItems();
      setItems(response.data.items || []);
    } catch (error) {
      console.error('Failed to fetch items:', error);
      // Fallback to mock data
      setItems(mockItems);
    }
  };

  const login = async (email: string, password: string) => {
    try {
      const response = await authAPI.login(email, password);
      const { token, user } = response.data;

      // Save token and user
      localStorage.setItem('authToken', token);
      localStorage.setItem('currentUser', JSON.stringify(user));
      
      setCurrentUser(user);
      // Initialize Socket.IO
      initSocket(token);
    } catch (error: any) {
      const message = error.response?.data?.error || 'Invalid credentials';
      throw new Error(message);
    }
  };

  const signup = async (
    name: string,
    email: string,
    password: string,
    zipCode: string,
    phone: string,
    address: string,
    city?: string,
    state?: string
  ) => {
    try {
      // Get approximate coordinates from zip code (in real app, use geocoding API)
      const latitude = 37.7749;
      const longitude = -122.4194;

      const response = await authAPI.register({
        name,
        email,
        password,
        phone,
        longitude,
        latitude,
        address,
        city,
        state,
        zipcode: zipCode, // Backend expects 'zipcode'
      });

      const { token, user } = response.data;

      // Save token and user
      localStorage.setItem('authToken', token);
      localStorage.setItem('currentUser', JSON.stringify(user));
      
      setCurrentUser(user);
      // Initialize Socket.IO
      initSocket(token);
    } catch (error: any) {
      const message = error.response?.data?.error || error.response?.data?.errors?.[0]?.msg || 'Failed to create account';
      throw new Error(message);
    }
  };

  const logout = () => {
    localStorage.removeItem('authToken');
    localStorage.removeItem('currentUser');
    setCurrentUser(null);
    disconnectSocket();
  };

  const addItem = async (item: Omit<Item, '_id'>, files?: File[]) => {
    try {
      const formData = new FormData();
      formData.append('title', item.title);
      formData.append('description', item.description);
      formData.append('category', item.category);
      formData.append('pricePerDay', String(item.pricePerDay));
      formData.append('condition', item.condition || 'Like New');
      
      // Check if using custom location or inheriting from user
      const isCustomLocation = item.location.address || item.location.city || item.location.state;
      formData.append('isCustomLocation', String(isCustomLocation ? true : false));
      
      // ALWAYS send location data (required by backend validation)
      // Either from custom fields or from owner's default location
      if (isCustomLocation) {
        formData.append('longitude', String(item.location.coordinates[0]));
        formData.append('latitude', String(item.location.coordinates[1]));
        formData.append('address', item.location.address || '');
        formData.append('city', item.location.city || '');
        formData.append('state', item.location.state || '');
        formData.append('zipcode', item.location.zipcode || '');
      } else {
        // Send owner's location even when not custom (backend requires it)
        const ownerLocation = item.owner?.location;
        formData.append('longitude', String(ownerLocation?.coordinates?.[0] || 0));
        formData.append('latitude', String(ownerLocation?.coordinates?.[1] || 0));
        formData.append('address', ownerLocation?.address || '');
        formData.append('city', ownerLocation?.city || '');
        formData.append('state', ownerLocation?.state || '');
        formData.append('zipcode', ownerLocation?.zipcode || '');
      }

      if (files) {
        files.forEach(file => {
          formData.append('images', file);
        });
      }

      const response = await itemsAPI.createItem(formData);
      setItems(prev => [response.data.item, ...prev]);
    } catch (error: any) {
      const message = error.response?.data?.error || 'Failed to create item';
      throw new Error(message);
    }
  };

  const createBooking = async (booking: Omit<Booking, '_id' | 'createdAt'>) => {
    try {
      const response = await bookingsAPI.createBooking(booking);
      setBookings(prev => [response.data.booking, ...prev]);
    } catch (error: any) {
      const message = error.response?.data?.error || 'Failed to create booking';
      throw new Error(message);
    }
  };

  const updateBookingStatus = async (bookingId: string, status: Booking['status']) => {
    try {
      const response = await bookingsAPI.updateBookingStatus(bookingId, status);
      setBookings(prev =>
        prev.map(b => (b._id === bookingId ? response.data.booking : b))
      );
    } catch (error: any) {
      const message = error.response?.data?.error || 'Failed to update booking';
      throw new Error(message);
    }
  };

  const sendMessage = async (message: { receiverId: string; itemId: string; text: string }) => {
    try {
      await messagesAPI.sendMessage(message);
    } catch (error: any) {
      const errorMsg = error.response?.data?.error || 'Failed to send message';
      throw new Error(errorMsg);
    }
  };

  return (
    <AppContext.Provider
      value={{
        currentUser,
        isLoading,
        login,
        signup,
        logout,
        items,
        bookings,
        conversations,
        addItem,
        createBooking,
        updateBookingStatus,
        sendMessage,
        userLocation,
        setUserLocation,
        fetchItems,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within AppProvider');
  }
  return context;
}
