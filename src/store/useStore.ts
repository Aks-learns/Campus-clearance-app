import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Listing, User, FilterState } from '@/types';
import {
  registerUser,
  loginUser,
  logoutUser,
  createListing,
  approveListing as approveListingFB,
  rejectListing as rejectListingFB,
  deleteListing as deleteListingFB,
  toggleListingField,
  createReport,
  resolveReport as resolveReportFB,
  createSupportTicket,
  updateTicketStatus as updateTicketStatusFB,
  subscribeToListings,
  subscribeToReports,
  subscribeToSupportTickets
} from '@/services/firebaseService';
import { sendOTPEmail, verifyOTP } from '@/services/emailService';
import { onAuthStateChanged } from 'firebase/auth';
import { auth } from '@/config/firebase';

interface Report {
  id: string;
  itemId: string;
  itemTitle: string;
  reporterName: string;
  reporterEmail: string;
  reason: string;
  createdAt: number;
  status: 'pending' | 'resolved';
}

interface SupportTicket {
  id: string;
  name: string;
  email: string;
  phone: string;
  issueType: string;
  message: string;
  createdAt: number;
  status: 'open' | 'in-progress' | 'resolved';
}

interface StoreState {
  // User state
  currentUser: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  
  // Listings
  listings: Listing[];
  pendingListings: Listing[];
  
  // Reports & Support
  reports: Report[];
  supportTickets: SupportTicket[];
  
  // Filters
  filters: FilterState;
  
  // Actions
  initializeAuth: () => void;
  setUser: (user: User | null) => void;
  login: (email: string, password: string) => Promise<boolean>;
  logout: () => Promise<void>;
  register: (userData: { name: string; email: string; phone: string; password: string }) => Promise<boolean>;
  sendOTP: (email: string) => Promise<{ success: boolean; otp?: string; error?: string }>;
  verifyOTPCode: (email: string, otp: string) => boolean;
  
  // Listing actions
  addListing: (listing: Omit<Listing, 'id' | 'createdAt' | 'updatedAt' | 'status'>) => Promise<boolean>;
  approveListing: (id: string) => Promise<void>;
  rejectListing: (id: string, reason: string) => Promise<void>;
  deleteListing: (id: string) => Promise<void>;
  toggleFeatured: (id: string) => Promise<void>;
  toggleUrgent: (id: string) => Promise<void>;
  toggleVerified: (id: string) => Promise<void>;
  
  // Report actions
  addReport: (report: Omit<Report, 'id' | 'createdAt' | 'status'>) => Promise<void>;
  resolveReport: (id: string) => Promise<void>;
  
  // Support actions
  addSupportTicket: (ticket: Omit<SupportTicket, 'id' | 'createdAt' | 'status'>) => Promise<boolean>;
  updateTicketStatus: (id: string, status: SupportTicket['status']) => Promise<void>;
  
  // Filter actions
  setFilter: (key: keyof FilterState, value: any) => void;
  resetFilters: () => void;
  
  // Getters
  getApprovedListings: () => Listing[];
  getFilteredListings: () => Listing[];
  getListingById: (id: string) => Listing | undefined;
  getUserListings: (userId: string) => Listing[];
  getPendingReports: () => Report[];
  getOpenTickets: () => SupportTicket[];
}

const defaultFilters: FilterState = {
  category: 'all',
  minPrice: null,
  maxPrice: null,
  location: null,
  condition: null,
  searchQuery: ''
};

export const useStore = create<StoreState>()(
  persist(
    (set, get) => ({
      // Initial state
      currentUser: null,
      isAuthenticated: false,
      isLoading: true,
      listings: [],
      pendingListings: [],
      reports: [],
      supportTickets: [],
      filters: defaultFilters,

      // Initialize auth state
      initializeAuth: () => {
        onAuthStateChanged(auth, async (firebaseUser) => {
          if (firebaseUser) {
            // User is signed in
            const user: User = {
              id: firebaseUser.uid,
              name: firebaseUser.displayName || firebaseUser.email?.split('@')[0] || 'User',
              email: firebaseUser.email || '',
              phone: '',
              isVerified: true,
              isAdmin: firebaseUser.email === 'admin@campusclearance.in',
              createdAt: Date.now()
            };
            set({ currentUser: user, isAuthenticated: true, isLoading: false });
          } else {
            // User is signed out
            set({ currentUser: null, isAuthenticated: false, isLoading: false });
          }
        });

        // Subscribe to real-time updates
        subscribeToListings((listings) => {
          set({ listings: listings.filter(l => l.status === 'approved') });
        }, 'approved');

        subscribeToListings((listings) => {
          set({ pendingListings: listings.filter(l => l.status === 'pending') });
        }, 'pending');

        subscribeToReports((reports) => {
          set({ reports });
        });

        subscribeToSupportTickets((tickets) => {
          set({ supportTickets: tickets });
        });
      },

      // User actions
      setUser: (user) => set({ currentUser: user, isAuthenticated: !!user }),
      
      login: async (email, password) => {
        const result = await loginUser(email, password);
        if (result.success && result.user) {
          set({ currentUser: result.user, isAuthenticated: true });
          return true;
        }
        return false;
      },
      
      logout: async () => {
        await logoutUser();
        set({ currentUser: null, isAuthenticated: false });
      },
      
      register: async (userData) => {
        const result = await registerUser(userData.email, userData.password, userData.name, userData.phone);
        if (result.success && result.user) {
          set({ currentUser: result.user, isAuthenticated: true });
          return true;
        }
        return false;
      },

      // OTP actions
      sendOTP: async (email) => {
        try {
          const result = await sendOTPEmail(email);
          return result;
        } catch (error: any) {
          console.error('Store sendOTP error:', error);
          return { success: false, error: error.message || 'Failed to send OTP' };
        }
      },

      verifyOTPCode: (email, otp) => {
        return verifyOTP(email, otp);
      },

      // Listing actions
      addListing: async (listingData) => {
        const result = await createListing(listingData);
        return result.success;
      },

      approveListing: async (id) => {
        await approveListingFB(id);
      },

      rejectListing: async (id, reason) => {
        await rejectListingFB(id, reason);
      },

      deleteListing: async (id) => {
        await deleteListingFB(id);
      },

      toggleFeatured: async (id) => {
        await toggleListingField(id, 'isFeatured');
      },

      toggleUrgent: async (id) => {
        await toggleListingField(id, 'isUrgent');
      },

      toggleVerified: async (id) => {
        await toggleListingField(id, 'isVerified');
      },

      // Report actions
      addReport: async (reportData) => {
        await createReport(reportData);
      },

      resolveReport: async (id) => {
        await resolveReportFB(id);
      },

      // Support actions
      addSupportTicket: async (ticketData) => {
        return await createSupportTicket(ticketData);
      },

      updateTicketStatus: async (id, status) => {
        await updateTicketStatusFB(id, status);
      },

      // Filter actions
      setFilter: (key, value) => {
        set((state) => ({
          filters: { ...state.filters, [key]: value }
        }));
      },

      resetFilters: () => {
        set({ filters: defaultFilters });
      },

      // Getters
      getApprovedListings: () => {
        return get().listings.filter(l => l.status === 'approved');
      },

      getFilteredListings: () => {
        const { listings, filters } = get();
        let filtered = listings.filter(l => l.status === 'approved');

        if (filters.category && filters.category !== 'all') {
          filtered = filtered.filter(l => l.category === filters.category);
        }

        if (filters.minPrice !== null) {
          filtered = filtered.filter(l => l.price >= filters.minPrice!);
        }

        if (filters.maxPrice !== null) {
          filtered = filtered.filter(l => l.price <= filters.maxPrice!);
        }

        if (filters.location) {
          filtered = filtered.filter(l => l.location === filters.location);
        }

        if (filters.condition) {
          filtered = filtered.filter(l => l.condition === filters.condition);
        }

        if (filters.searchQuery) {
          const query = filters.searchQuery.toLowerCase();
          filtered = filtered.filter(l => 
            l.title.toLowerCase().includes(query) ||
            l.description.toLowerCase().includes(query)
          );
        }

        // Sort: Featured first, then urgent, then by date
        return filtered.sort((a, b) => {
          if (a.isFeatured && !b.isFeatured) return -1;
          if (!a.isFeatured && b.isFeatured) return 1;
          if (a.isUrgent && !b.isUrgent) return -1;
          if (!a.isUrgent && b.isUrgent) return 1;
          return b.createdAt - a.createdAt;
        });
      },

      getListingById: (id) => {
        return get().listings.find(l => l.id === id) || get().pendingListings.find(l => l.id === id);
      },

      getUserListings: (userId) => {
        return get().listings.filter(l => l.sellerId === userId);
      },

      getPendingReports: () => {
        return get().reports.filter(r => r.status === 'pending');
      },

      getOpenTickets: () => {
        return get().supportTickets.filter(t => t.status !== 'resolved');
      }
    }),
    {
      name: 'campus-clearance-storage',
      partialize: (state) => ({
        currentUser: state.currentUser,
        isAuthenticated: state.isAuthenticated,
        filters: state.filters
      })
    }
  )
);
