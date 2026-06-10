import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface User {
  uid: string;
  phone: string;
  name?: string;
  email?: string;
  role: 'customer' | 'owner' | 'admin';
  restaurantId?: string;
}

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  customerId: string | null;
  setUser: (user: User | null) => void;
  setCustomerId: (id: string | null) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      isAuthenticated: false,
      customerId: null,
      
      setUser: (user) => set({ user, isAuthenticated: !!user }),
      
      setCustomerId: (customerId) => set({ customerId }),
      
      logout: () => set({ user: null, isAuthenticated: false, customerId: null }),
    }),
    {
      name: 'palatecode-auth',
    }
  )
);