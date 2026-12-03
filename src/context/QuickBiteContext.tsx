import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react';
import {
  CartItem,
  MenuItem,
  Order,
  OrderStatus,
  Outlet,
  PickupSlot,
  QuickBiteState,
} from '../types';
import { createSeedState } from '../data/seedData';
import { getNextAvailableSlot, getSlotRemainingCapacity } from '../utils/slots';

const STORAGE_KEY = 'quickbite_app_state_v4';

interface PlaceOrderInput {
  studentName: string;
  studentId: string;
  pickupSlotId: string;
  notes?: string;
}

interface PlaceOrderResult {
  ok: boolean;
  order?: Order;
  error?: string;
  suggestedSlot?: PickupSlot | null;
}

interface ActionResult {
  ok: boolean;
  error?: string;
}

interface QuickBiteContextValue {
  state: QuickBiteState;
  addToCart: (item: MenuItem, replaceExistingOutlet?: boolean) => {
    ok: boolean;
    conflictOutletName?: string;
  };
  updateCartQuantity: (menuItemId: string, delta: number) => void;
  clearCart: () => void;
  placeOrder: (input: PlaceOrderInput) => PlaceOrderResult;
  cancelOrder: (orderId: string) => ActionResult;
  updateOrderStatus: (
    orderId: string,
    status: OrderStatus,
    rejectionReason?: string
  ) => void;
  toggleOrderDelayed: (orderId: string) => void;
  updateMenuItem: (
    itemId: string,
    updates: Partial<Pick<MenuItem, 'price' | 'isAvailable' | 'name' | 'prepTimeMin'>>
  ) => void;
  updateOutletConfig: (
    outletId: string,
    updates: Partial<Pick<Outlet, 'maxOrdersPerSlot' | 'isOpen' | 'estimatedPrepMin'>>
  ) => void;
  setSelectedVendorOutletId: (outletId: string) => void;
  resetDemoData: () => void;
}

const QuickBiteContext = createContext<QuickBiteContextValue | undefined>(undefined);

function loadPersistedState(): QuickBiteState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const seed = createSeedState();
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(seed));
      return seed;
    }
    const parsed = JSON.parse(raw) as QuickBiteState;
    if (
      !parsed ||
      !Array.isArray(parsed.outlets) ||
      !Array.isArray(parsed.menuItems) ||
      !Array.isArray(parsed.orders) ||
      !Array.isArray(parsed.pickupSlots)
    ) {
      const seed = createSeedState();
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(seed));
      return seed;
    }
    return parsed;
  } catch {
    return createSeedState();
  }
}

function savePersistedState(state: QuickBiteState): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors in restricted environments
  }
}

export const QuickBiteProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [state, setState] = useState<QuickBiteState>(() => loadPersistedState());

  // Sync changes to localStorage
  useEffect(() => {
    savePersistedState(state);
  }, [state]);

  // Listen for cross-tab localStorage updates so Student, Vendor & Queue stay live across tabs
  useEffect(() => {
    const handleStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY && e.newValue) {
        try {
          const next = JSON.parse(e.newValue) as QuickBiteState;
          setState(next);
        } catch {
          // ignore invalid JSON
        }
      }
    };
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  const addToCart = useCallback(
    (item: MenuItem, replaceExistingOutlet = false) => {
      if (!item.isAvailable) {
        return { ok: false };
      }

      let conflictOutletName: string | undefined;
      let added = false;

      setState((prev) => {
        if (
          prev.cart.length > 0 &&
          prev.cart[0].outletId !== item.outletId &&
          !replaceExistingOutlet
        ) {
          const existingOutlet = prev.outlets.find(
            (o) => o.id === prev.cart[0].outletId
          );
          conflictOutletName = existingOutlet?.name ?? 'another outlet';
          return prev;
        }

        const baseCart: CartItem[] =
          prev.cart.length > 0 && prev.cart[0].outletId !== item.outletId
            ? []
            : [...prev.cart];

        const existingIndex = baseCart.findIndex(
          (c) => c.menuItemId === item.id
        );
        if (existingIndex >= 0) {
          baseCart[existingIndex] = {
            ...baseCart[existingIndex],
            quantity: baseCart[existingIndex].quantity + 1,
          };
        } else {
          baseCart.push({
            menuItemId: item.id,
            outletId: item.outletId,
            name: item.name,
            price: item.price,
            isVeg: item.isVeg,
            image: item.image,
            quantity: 1,
          });
        }

        added = true;
        return { ...prev, cart: baseCart };
      });

      return { ok: added, conflictOutletName };
    },
    []
  );

  const updateCartQuantity = useCallback((menuItemId: string, delta: number) => {
    setState((prev) => {
      const nextCart = prev.cart
        .map((item) =>
          item.menuItemId === menuItemId
            ? { ...item, quantity: item.quantity + delta }
            : item
        )
        .filter((item) => item.quantity > 0);
      return { ...prev, cart: nextCart };
    });
  }, []);

  const clearCart = useCallback(() => {
    setState((prev) => ({ ...prev, cart: [] }));
  }, []);

  const placeOrder = useCallback((input: PlaceOrderInput): PlaceOrderResult => {
    const trimmedName = input.studentName.trim();
    const trimmedId = input.studentId.trim().toUpperCase();

    if (trimmedName.length < 2) {
      return { ok: false, error: 'Please enter your full name (at least 2 characters).' };
    }
    if (trimmedId.length < 3) {
      return { ok: false, error: 'Please enter a valid Student ID (e.g. STU-2045).' };
    }

    // Read fresh state to avoid race conditions or cross-tab overbooking
    const latest = loadPersistedState();
    const cart = state.cart.length > 0 ? state.cart : latest.cart;

    if (cart.length === 0) {
      return { ok: false, error: 'Your cart is empty. Add food items before checking out.' };
    }

    const outletId = cart[0].outletId;
    const outlet = latest.outlets.find((o) => o.id === outletId);
    if (!outlet) {
      return { ok: false, error: 'Selected canteen outlet could not be found.' };
    }
    if (!outlet.isOpen) {
      return {
        ok: false,
        error: `${outlet.name} is currently closed for pre-orders. Please choose another outlet.`,
      };
    }

    // Verify item availability and get latest prices
    const resolvedItems = [];
    for (const cartItem of cart) {
      const liveItem = latest.menuItems.find((m) => m.id === cartItem.menuItemId);
      if (!liveItem || !liveItem.isAvailable) {
        return {
          ok: false,
          error: `"${cartItem.name}" was just marked unavailable by the vendor. Please remove it from your cart.`,
        };
      }
      resolvedItems.push({
        menuItemId: liveItem.id,
        name: liveItem.name,
        price: liveItem.price,
        quantity: cartItem.quantity,
        isVeg: liveItem.isVeg,
      });
    }

    const slot = latest.pickupSlots.find((s) => s.id === input.pickupSlotId);
    if (!slot) {
      return { ok: false, error: 'Please select a valid pickup time slot.' };
    }

    // Capacity validation
    const remaining = getSlotRemainingCapacity(outlet, latest.orders, slot.id);
    if (remaining <= 0) {
      const nextSlot = getNextAvailableSlot(
        outlet,
        latest.pickupSlots,
        latest.orders,
        slot.id
      );
      return {
        ok: false,
        error: `The ${slot.shortLabel} slot for ${outlet.name} is now full (${outlet.maxOrdersPerSlot}/${outlet.maxOrdersPerSlot} booked).`,
        suggestedSlot: nextSlot,
      };
    }

    // Prevent duplicate booking: identical student, outlet, slot & items within 60s
    const cartSignature = resolvedItems
      .map((i) => `${i.menuItemId}:${i.quantity}`)
      .sort()
      .join('|');
    const now = Date.now();
    const duplicate = latest.orders.find((o) => {
      if (
        o.outletId !== outletId ||
        o.pickupSlotId !== slot.id ||
        o.studentId.toUpperCase() !== trimmedId ||
        o.status === 'Cancelled' ||
        o.status === 'Rejected'
      ) {
        return false;
      }
      if (now - o.createdAt > 60_000) return false;
      const orderSig = o.items
        .map((i) => `${i.menuItemId}:${i.quantity}`)
        .sort()
        .join('|');
      return orderSig === cartSignature;
    });

    if (duplicate) {
      return {
        ok: false,
        error: `Duplicate booking prevented: Token ${duplicate.token} for this exact order and slot was already placed.`,
      };
    }

    const totalAmount = Number(
      resolvedItems
        .reduce((sum, item) => sum + item.price * item.quantity, 0)
        .toFixed(2)
    );

    const token = `QB-${latest.nextTokenNumber}`;
    const newOrder: Order = {
      id: `ord-${now}-${Math.random().toString(36).slice(2, 6)}`,
      token,
      outletId: outlet.id,
      outletName: outlet.name,
      studentName: trimmedName,
      studentId: trimmedId,
      notes: input.notes?.trim() || undefined,
      items: resolvedItems,
      totalAmount,
      pickupSlotId: slot.id,
      pickupSlotLabel: slot.label,
      pickupTimestamp: slot.startTimestamp,
      status: 'Placed',
      createdAt: now,
      updatedAt: now,
    };

    const nextState: QuickBiteState = {
      ...latest,
      orders: [newOrder, ...latest.orders],
      cart: [],
      activeStudentOrderIds: [newOrder.id, ...latest.activeStudentOrderIds],
      nextTokenNumber: latest.nextTokenNumber + 1,
    };

    savePersistedState(nextState);
    setState(nextState);

    return { ok: true, order: newOrder };
  }, [state.cart]);

  const cancelOrder = useCallback((orderId: string): ActionResult => {
    const latest = loadPersistedState();
    const target = latest.orders.find((o) => o.id === orderId);
    if (!target) {
      return { ok: false, error: 'Order not found.' };
    }
    if (target.status !== 'Placed' && target.status !== 'Accepted') {
      return {
        ok: false,
        error: `Order ${target.token} cannot be cancelled because its status is already "${target.status}".`,
      };
    }

    const nextOrders = latest.orders.map((o) =>
      o.id === orderId
        ? { ...o, status: 'Cancelled' as OrderStatus, updatedAt: Date.now() }
        : o
    );
    const nextState: QuickBiteState = { ...latest, orders: nextOrders };
    savePersistedState(nextState);
    setState(nextState);
    return { ok: true };
  }, []);

  const updateOrderStatus = useCallback(
    (orderId: string, status: OrderStatus, rejectionReason?: string) => {
      setState((prev) => ({
        ...prev,
        orders: prev.orders.map((o) =>
          o.id === orderId
            ? {
                ...o,
                status,
                rejectionReason: rejectionReason ?? o.rejectionReason,
                isDelayed:
                  status === 'Ready' || status === 'Collected' ? false : o.isDelayed,
                updatedAt: Date.now(),
              }
            : o
        ),
      }));
    },
    []
  );

  const toggleOrderDelayed = useCallback((orderId: string) => {
    setState((prev) => ({
      ...prev,
      orders: prev.orders.map((o) =>
        o.id === orderId
          ? { ...o, isDelayed: !o.isDelayed, updatedAt: Date.now() }
          : o
      ),
    }));
  }, []);

  const updateMenuItem = useCallback(
    (
      itemId: string,
      updates: Partial<Pick<MenuItem, 'price' | 'isAvailable' | 'name' | 'prepTimeMin'>>
    ) => {
      setState((prev) => ({
        ...prev,
        menuItems: prev.menuItems.map((m) =>
          m.id === itemId ? { ...m, ...updates } : m
        ),
      }));
    },
    []
  );

  const updateOutletConfig = useCallback(
    (
      outletId: string,
      updates: Partial<Pick<Outlet, 'maxOrdersPerSlot' | 'isOpen' | 'estimatedPrepMin'>>
    ) => {
      setState((prev) => ({
        ...prev,
        outlets: prev.outlets.map((o) =>
          o.id === outletId ? { ...o, ...updates } : o
        ),
      }));
    },
    []
  );

  const setSelectedVendorOutletId = useCallback((outletId: string) => {
    setState((prev) => ({ ...prev, selectedVendorOutletId: outletId }));
  }, []);

  const resetDemoData = useCallback(() => {
    const fresh = createSeedState();
    savePersistedState(fresh);
    setState(fresh);
  }, []);

  return (
    <QuickBiteContext.Provider
      value={{
        state,
        addToCart,
        updateCartQuantity,
        clearCart,
        placeOrder,
        cancelOrder,
        updateOrderStatus,
        toggleOrderDelayed,
        updateMenuItem,
        updateOutletConfig,
        setSelectedVendorOutletId,
        resetDemoData,
      }}
    >
      {children}
    </QuickBiteContext.Provider>
  );
};

export function useQuickBite(): QuickBiteContextValue {
  const ctx = useContext(QuickBiteContext);
  if (!ctx) {
    throw new Error('useQuickBite must be used within QuickBiteProvider');
  }
  return ctx;
}
