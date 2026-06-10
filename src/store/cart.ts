import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface CartItem {
  _id: string;
  name: string;
  price: number;
  quantity: number;
  image?: string;
}

interface CartState {
  items: CartItem[];
  restaurantId: string | null;
  restaurantSlug: string | null;
  tableNumber: string | null;
  orderType: 'dine-in' | 'takeaway';
  addItem: (item: CartItem) => void;
  removeItem: (itemId: string) => void;
  updateQuantity: (itemId: string, quantity: number) => void;
  clearCart: () => void;
  setOrderType: (type: 'dine-in' | 'takeaway') => void;
  setRestaurant: (id: string, slug: string) => void;
  setTableNumber: (tableNumber: string | null) => void;
  getTotal: () => number;
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      restaurantId: null,
      restaurantSlug: null,
      tableNumber: null,
      orderType: 'dine-in',
      
      addItem: (item) => {
        const items = get().items;
        const existingItem = items.find(i => i._id === item._id);
        
        if (existingItem) {
          set({
            items: items.map(i => 
              i._id === item._id 
                ? { ...i, quantity: i.quantity + item.quantity }
                : i
            )
          });
        } else {
          set({ items: [...items, item] });
        }
      },
      
      removeItem: (itemId) => {
        set({ items: get().items.filter(i => i._id !== itemId) });
      },
      
      updateQuantity: (itemId, quantity) => {
        if (quantity <= 0) {
          set({ items: get().items.filter(i => i._id !== itemId) });
        } else {
          set({
            items: get().items.map(i => 
              i._id === itemId ? { ...i, quantity } : i
            )
          });
        }
      },
      
      clearCart: () => {
        set({ items: [], restaurantId: null, restaurantSlug: null, tableNumber: null });
      },
      
      setOrderType: (orderType) => set({ orderType }),
      
      setRestaurant: (restaurantId, restaurantSlug) => set({ restaurantId, restaurantSlug }),
      
      setTableNumber: (tableNumber) => set({ tableNumber }),
      
      getTotal: () => {
        return get().items.reduce((total, item) => total + (item.price * item.quantity), 0);
      }
    }),
    {
      name: 'palatecode-cart',
    }
  )
);