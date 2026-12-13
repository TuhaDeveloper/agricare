"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import type { Product, ProductVariantItem } from "@/types/content";

export interface CartItem {
  itemKey?: string;
  product: Product;
  variantId?: string;
  variantLabel?: string;
  unitPriceBdt?: number;
  maxStock?: number;
  quantity: number;
}

export function getCartItemKey(entry: Pick<CartItem, "itemKey" | "product" | "variantId">): string {
  return entry.itemKey ?? (entry.variantId ? `${entry.product.id}:${entry.variantId}` : entry.product.id);
}

interface CartContextValue {
  items: CartItem[];
  totalCount: number;
  totalAmountBdt: number;
  addItem: (product: Product, variant?: ProductVariantItem) => void;
  updateQuantity: (itemKey: string, quantity: number) => void;
  removeItem: (itemKey: string) => void;
  clearCart: () => void;
}

const STORAGE_KEY = "krishisheva_cart_v1";
const EMPTY_CART: CartItem[] = [];
const listeners = new Set<() => void>();
let cachedRaw: string | null = null;
let cachedItems: CartItem[] = EMPTY_CART;

function emitChange() {
  for (const listener of listeners) {
    listener();
  }
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  const handleStorage = (event: StorageEvent) => {
    if (event.key === STORAGE_KEY) {
      listener();
    }
  };
  window.addEventListener("storage", handleStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", handleStorage);
  };
}

function getSnapshot(): CartItem[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === cachedRaw) {
      return cachedItems;
    }
    cachedRaw = raw;
    if (!raw) {
      cachedItems = EMPTY_CART;
      return cachedItems;
    }
    const parsed = JSON.parse(raw) as CartItem[];
    cachedItems = Array.isArray(parsed) ? parsed : EMPTY_CART;
    return cachedItems;
  } catch {
    return EMPTY_CART;
  }
}

function getServerSnapshot(): CartItem[] {
  return EMPTY_CART;
}

function writeCart(nextItems: CartItem[]) {
  try {
    const raw = JSON.stringify(nextItems);
    cachedRaw = raw;
    cachedItems = nextItems;
    window.localStorage.setItem(STORAGE_KEY, raw);
  } catch {
    cachedItems = nextItems;
  }
  emitChange();
}

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const items = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  const addItem = useCallback((product: Product, variant?: ProductVariantItem) => {
    const current = getSnapshot();
    const targetKey = variant ? `${product.id}:${variant.id}` : product.id;
    const unitPriceBdt = variant?.priceBdt ?? product.priceBdt;
    const maxStock = variant?.stockCount ?? product.stockCount;
    const existing = current.find((entry) => getCartItemKey(entry) === targetKey);
    if (existing) {
      writeCart(
        current.map((entry) =>
          getCartItemKey(entry) === targetKey
            ? {
                ...entry,
                itemKey: targetKey,
                unitPriceBdt,
                maxStock,
                quantity: Math.min(entry.quantity + 1, maxStock),
              }
            : entry
        )
      );
      return;
    }
    writeCart([
      ...current,
      {
        itemKey: targetKey,
        product,
        variantId: variant?.id,
        variantLabel: variant?.label,
        unitPriceBdt,
        maxStock,
        quantity: 1,
      },
    ]);
  }, []);

  const updateQuantity = useCallback((itemKey: string, quantity: number) => {
    const current = getSnapshot();
    if (quantity <= 0) {
      writeCart(current.filter((entry) => getCartItemKey(entry) !== itemKey));
      return;
    }
    writeCart(
      current.map((entry) =>
        getCartItemKey(entry) === itemKey
          ? {
              ...entry,
              quantity: Math.min(quantity, entry.maxStock ?? entry.product.stockCount),
            }
          : entry
      )
    );
  }, []);

  const removeItem = useCallback((itemKey: string) => {
    const current = getSnapshot();
    writeCart(current.filter((entry) => getCartItemKey(entry) !== itemKey));
  }, []);

  const clearCart = useCallback(() => {
    writeCart(EMPTY_CART);
  }, []);

  const totalCount = useMemo(
    () => items.reduce((sum, entry) => sum + entry.quantity, 0),
    [items]
  );

  const totalAmountBdt = useMemo(
    () =>
      items.reduce(
        (sum, entry) => sum + (entry.unitPriceBdt ?? entry.product.priceBdt) * entry.quantity,
        0
      ),
    [items]
  );

  const value = useMemo(
    () => ({
      items,
      totalCount,
      totalAmountBdt,
      addItem,
      updateQuantity,
      removeItem,
      clearCart,
    }),
    [items, totalCount, totalAmountBdt, addItem, updateQuantity, removeItem, clearCart]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error("useCart must be used within CartProvider");
  }
  return ctx;
}
