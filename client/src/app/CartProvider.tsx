import React, { createContext, useContext, useEffect, useState } from 'react';
import { httpClient } from '../services/httpClient';
import { useAuth } from './AuthProvider';

export interface CartItem {
  bookId: number;
  title: string;
  author?: string;
  priceLkr: number;
  quantity: number;
  stockQty?: number;
}

interface CartContextValue {
  items: CartItem[];
  wishlistIds: number[];
  wishlistCount: number;
  itemCount: number;
  subtotalLkr: number;
  drawerOpen: boolean;
  setDrawerOpen: (open: boolean) => void;
  formatLkr: (amount: number) => string;
  addItem: (item: CartItem) => void;
  updateQuantity: (bookId: number, quantity: number) => void;
  removeItem: (bookId: number) => void;
  toggleWishlist: (bookId: number) => void;
  clearCart: () => void;
}

const CartContext = createContext<CartContextValue | undefined>(undefined);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const [items, setItems] = useState<CartItem[]>([]);
  const [wishlistIds, setWishlistIds] = useState<number[]>([]);
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    if (!user) return;
    let cancelled = false;

    async function syncFromServer() {
      try {
        const [cartRes, wishRes] = await Promise.all([
          httpClient.get<{
            success: true;
            data: Array<{
              book_id: number;
              quantity: number;
              title: string;
              author: string;
              price_lkr: string;
              stock_qty: number;
            }>;
          }>('/bookstore/cart'),
          httpClient.get<{
            success: true;
            data: Array<{ book_id: number }>;
          }>('/bookstore/wishlist'),
        ]);

        if (!cancelled) {
          setItems(
            cartRes.data.map((row) => ({
              bookId: row.book_id,
              title: row.title,
              author: row.author,
              priceLkr: Number(row.price_lkr),
              quantity: row.quantity,
              stockQty: row.stock_qty,
            }))
          );
          setWishlistIds(wishRes.data.map((w) => w.book_id));
        }
      } catch {
        // Ignore when offline or unauthenticated
      }
    }

    void syncFromServer();
    return () => {
      cancelled = true;
    };
  }, [user]);

  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);
  const subtotalLkr = items.reduce((sum, item) => sum + item.priceLkr * item.quantity, 0);

  const formatLkr = (amount: number) =>
    `Rs. ${amount.toLocaleString('en-LK', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;

  const addItem = (incoming: CartItem) => {
    setItems((prev) => {
      const existing = prev.find((i) => i.bookId === incoming.bookId);
      const nextQty = existing ? existing.quantity + incoming.quantity : incoming.quantity;
      if (user) {
        void httpClient.put('/bookstore/cart', { bookId: incoming.bookId, quantity: nextQty }).catch(() => {});
      }
      if (existing) {
        return prev.map((i) =>
          i.bookId === incoming.bookId ? { ...i, quantity: nextQty } : i
        );
      }
      return [...prev, incoming];
    });
    setDrawerOpen(true);
  };

  const updateQuantity = (bookId: number, quantity: number) => {
    const safeQty = Math.max(0, quantity);
    if (user) {
      void httpClient.put('/bookstore/cart', { bookId, quantity: safeQty }).catch(() => {});
    }
    setItems((prev) =>
      safeQty === 0
        ? prev.filter((i) => i.bookId !== bookId)
        : prev.map((i) => (i.bookId === bookId ? { ...i, quantity: safeQty } : i))
    );
  };

  const removeItem = (bookId: number) => {
    if (user) {
      void httpClient.delete(`/bookstore/cart/${bookId}`).catch(() => {});
    }
    setItems((prev) => prev.filter((i) => i.bookId !== bookId));
  };

  const toggleWishlist = (bookId: number) => {
    const exists = wishlistIds.includes(bookId);
    if (user) {
      if (exists) {
        void httpClient.delete(`/bookstore/wishlist/${bookId}`).catch(() => {});
      } else {
        void httpClient.post('/bookstore/wishlist', { bookId }).catch(() => {});
      }
    }
    setWishlistIds((prev) =>
      exists ? prev.filter((id) => id !== bookId) : [...prev, bookId]
    );
  };

  const clearCart = () => setItems([]);

  return (
    <CartContext.Provider
      value={{
        items,
        wishlistIds,
        wishlistCount: wishlistIds.length,
        itemCount,
        subtotalLkr,
        drawerOpen,
        setDrawerOpen,
        formatLkr,
        addItem,
        updateQuantity,
        removeItem,
        toggleWishlist,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error('useCart must be used within CartProvider');
  }
  return ctx;
}
