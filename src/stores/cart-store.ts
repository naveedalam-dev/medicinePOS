import { create } from 'zustand';
import { db } from '../lib/offline-db';
import { toast } from 'sonner';

export interface CartItem {
  medicine_id: string;
  name: string;
  quantity: number;
  unit_price: number;
  mrp: number;
  gst_rate: number;
  line_discount: number;
  requires_prescription: boolean;
  units_per_pack: number;
}

interface CartState {
  items: CartItem[];
  customer_id: string | null;
  prescription_image_url: string | null;
  
  // Actions
  addItem: (item: Omit<CartItem, 'quantity' | 'line_discount'>) => void;
  removeItem: (medicine_id: string) => void;
  updateQuantity: (medicine_id: string, delta: number) => void;
  updateDiscount: (medicine_id: string, discount: number) => void;
  setCustomer: (id: string | null) => void;
  clearCart: () => void;
  
  // Hold / Resume
  holdCart: (name: string) => Promise<void>;
  resumeCart: (id: number) => Promise<void>;
  
  // Computed (getters handled in components for simplicity, but could be here)
}

export const useCartStore = create<CartState>((set, get) => ({
  items: [],
  customer_id: null,
  prescription_image_url: null,

  addItem: (newItem) => {
    set((state) => {
      const existing = state.items.find(i => i.medicine_id === newItem.medicine_id);
      if (existing) {
        return {
          items: state.items.map(i => 
            i.medicine_id === newItem.medicine_id 
              ? { ...i, quantity: i.quantity + 1 }
              : i
          )
        };
      }
      return {
        items: [...state.items, { ...newItem, quantity: 1, line_discount: 0 }]
      };
    });
  },

  removeItem: (medicine_id) => {
    set((state) => ({
      items: state.items.filter(i => i.medicine_id !== medicine_id)
    }));
  },

  updateQuantity: (medicine_id, delta) => {
    set((state) => ({
      items: state.items.map(i => {
        if (i.medicine_id === medicine_id) {
          const newQty = Math.max(1, i.quantity + delta);
          return { ...i, quantity: newQty };
        }
        return i;
      })
    }));
  },

  updateDiscount: (medicine_id, discount) => {
    set((state) => ({
      items: state.items.map(i => 
        i.medicine_id === medicine_id 
          ? { ...i, line_discount: Math.max(0, discount) }
          : i
      )
    }));
  },

  setCustomer: (id) => set({ customer_id: id }),

  clearCart: () => set({ items: [], customer_id: null, prescription_image_url: null }),

  holdCart: async (name) => {
    const { items } = get();
    if (items.length === 0) return;
    
    try {
      await db.heldCarts.add({
        name,
        items,
        saved_at: Date.now()
      });
      get().clearCart();
      toast.success(`Cart "${name}" held successfully`);
    } catch (err) {
      toast.error('Failed to hold cart');
    }
  },

  resumeCart: async (id) => {
    try {
      const held = await db.heldCarts.get(id);
      if (held) {
        set({ items: held.items });
        await db.heldCarts.delete(id);
        toast.success(`Cart "${held.name}" resumed`);
      }
    } catch (err) {
      toast.error('Failed to resume cart');
    }
  }
}));
