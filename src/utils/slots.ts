import { Order, Outlet, PickupSlot } from '../types';

const INACTIVE_SLOT_STATUSES = new Set(['Cancelled', 'Rejected']);

export function getSlotBookedCount(
  orders: Order[],
  outletId: string,
  slotId: string
): number {
  return orders.filter(
    (o) =>
      o.outletId === outletId &&
      o.pickupSlotId === slotId &&
      !INACTIVE_SLOT_STATUSES.has(o.status)
  ).length;
}

export function getSlotRemainingCapacity(
  outlet: Outlet | undefined,
  orders: Order[],
  slotId: string
): number {
  if (!outlet) return 0;
  const booked = getSlotBookedCount(orders, outlet.id, slotId);
  return Math.max(0, outlet.maxOrdersPerSlot - booked);
}

export function isSlotFull(
  outlet: Outlet | undefined,
  orders: Order[],
  slotId: string
): boolean {
  return getSlotRemainingCapacity(outlet, orders, slotId) <= 0;
}

export function getNextAvailableSlot(
  outlet: Outlet | undefined,
  slots: PickupSlot[],
  orders: Order[],
  afterSlotId?: string
): PickupSlot | null {
  if (!outlet) return null;
  let startIndex = 0;
  if (afterSlotId) {
    const idx = slots.findIndex((s) => s.id === afterSlotId);
    if (idx !== -1) startIndex = idx + 1;
  }

  for (let i = startIndex; i < slots.length; i++) {
    if (!isSlotFull(outlet, orders, slots[i].id)) {
      return slots[i];
    }
  }

  // Fallback: check from beginning if none after the target slot were open
  for (let i = 0; i < startIndex; i++) {
    if (!isSlotFull(outlet, orders, slots[i].id)) {
      return slots[i];
    }
  }

  return null;
}

export function formatCurrency(amount: number): string {
  const hasDecimals = Math.abs(amount % 1) > 0.001;
  return `₹${amount.toLocaleString('en-IN', {
    minimumFractionDigits: hasDecimals ? 2 : 0,
    maximumFractionDigits: 2,
  })}`;
}

export function isOrderDelayed(order: Order, now = Date.now()): boolean {
  if (order.status === 'Collected' || order.status === 'Cancelled' || order.status === 'Rejected') {
    return false;
  }
  if (order.isDelayed) return true;
  // Considered delayed if pickup window has passed and order is not yet Ready
  if (order.status !== 'Ready' && now > order.pickupTimestamp + 5 * 60 * 1000) {
    return true;
  }
  return false;
}
