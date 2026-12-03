import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ChefHat,
  Clock,
  DollarSign,
  Edit3,
  PackageCheck,
  Save,
  Settings,
  SlidersHorizontal,
  Store,
  Utensils,
  XCircle,
} from 'lucide-react';
import { useQuickBite } from '../../context/QuickBiteContext';
import { MenuItem, Order, OrderStatus } from '../../types';
import {
  formatCurrency,
  getSlotBookedCount,
  isOrderDelayed,
} from '../../utils/slots';
import { StatusBadge } from '../StatusBadge';
import { VegIndicator } from '../VegIndicator';
import { SafeFoodImage } from '../SafeFoodImage';

type VendorTab = 'orders' | 'menu' | 'slots' | 'completed';

export const VendorDashboard: React.FC = () => {
  const {
    state,
    updateOrderStatus,
    toggleOrderDelayed,
    updateMenuItem,
    updateOutletConfig,
    setSelectedVendorOutletId,
  } = useQuickBite();

  const [activeTab, setActiveTab] = useState<VendorTab>('orders');
  const [rejectingOrderId, setRejectingOrderId] = useState<string | null>(null);
  const [rejectionReason, setRejectionReason] = useState('Item temporarily unavailable');

  // Menu inline price editor
  const [editingPriceId, setEditingPriceId] = useState<string | null>(null);
  const [priceDraft, setPriceDraft] = useState<string>('');
  const [priceError, setPriceError] = useState<string | null>(null);

  const selectedOutletId = state.selectedVendorOutletId || 'all';

  const scopedOrders = useMemo(() => {
    if (selectedOutletId === 'all') return state.orders;
    return state.orders.filter((o) => o.outletId === selectedOutletId);
  }, [state.orders, selectedOutletId]);

  const metrics = useMemo(() => {
    const validOrders = scopedOrders.filter(
      (o) => o.status !== 'Cancelled' && o.status !== 'Rejected'
    );
    const revenue = validOrders.reduce((sum, o) => sum + o.totalAmount, 0);
    const pending = validOrders.filter(
      (o) => o.status === 'Placed' || o.status === 'Accepted' || o.status === 'Preparing'
    ).length;
    const ready = validOrders.filter((o) => o.status === 'Ready').length;
    return {
      totalOrders: validOrders.length,
      revenue,
      pending,
      ready,
    };
  }, [scopedOrders]);

  const activeOrders = useMemo(
    () =>
      scopedOrders
        .filter(
          (o) =>
            o.status === 'Placed' ||
            o.status === 'Accepted' ||
            o.status === 'Preparing' ||
            o.status === 'Ready'
        )
        .sort((a, b) => a.pickupTimestamp - b.pickupTimestamp || a.createdAt - b.createdAt),
    [scopedOrders]
  );

  // Organise active orders by pickup time slot
  const ordersGroupedByPickup = useMemo(() => {
    const groups = new Map<
      string,
      { slotId: string; slotLabel: string; timestamp: number; orders: Order[] }
    >();

    for (const order of activeOrders) {
      const key = `${order.pickupSlotId}|${order.pickupSlotLabel}`;
      const existing = groups.get(key);
      if (existing) {
        existing.orders.push(order);
      } else {
        groups.set(key, {
          slotId: order.pickupSlotId,
          slotLabel: order.pickupSlotLabel,
          timestamp: order.pickupTimestamp,
          orders: [order],
        });
      }
    }

    return Array.from(groups.values()).sort((a, b) => a.timestamp - b.timestamp);
  }, [activeOrders]);

  const completedOrders = useMemo(
    () =>
      scopedOrders
        .filter(
          (o) =>
            o.status === 'Collected' ||
            o.status === 'Cancelled' ||
            o.status === 'Rejected'
        )
        .sort((a, b) => b.updatedAt - a.updatedAt),
    [scopedOrders]
  );

  const scopedMenuItems = useMemo(() => {
    if (selectedOutletId === 'all') return state.menuItems;
    return state.menuItems.filter((m) => m.outletId === selectedOutletId);
  }, [state.menuItems, selectedOutletId]);

  const scopedOutlets = useMemo(() => {
    if (selectedOutletId === 'all') return state.outlets;
    return state.outlets.filter((o) => o.id === selectedOutletId);
  }, [state.outlets, selectedOutletId]);

  const handleSavePrice = (item: MenuItem) => {
    const parsed = Number(priceDraft);
    if (!Number.isFinite(parsed) || parsed < 5 || parsed > 5000) {
      setPriceError('Enter a valid price between ₹5 and ₹5,000');
      return;
    }
    updateMenuItem(item.id, { price: Number(parsed.toFixed(2)) });
    setEditingPriceId(null);
    setPriceError(null);
  };

  const handleRejectSubmit = (orderId: string) => {
    updateOrderStatus(
      orderId,
      'Rejected',
      rejectionReason.trim() || 'Rejected by vendor'
    );
    setRejectingOrderId(null);
    setRejectionReason('Item temporarily unavailable');
  };

  return (
    <div className="space-y-6 pb-10">
      {/* Top Bar */}
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs lg:flex-row lg:items-center">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-bold text-[#2563EB]">
            <ChefHat className="h-3.5 w-3.5" />
            <span>Vendor Operations Console</span>
          </div>
          <h1 className="mt-1.5 text-xl font-extrabold text-[#102B4E] sm:text-2xl">
            Kitchen Queue, Menu &amp; Pickup Slot Control
          </h1>
        </div>

        {/* Outlet Switcher */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setSelectedVendorOutletId('all')}
            className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
              selectedOutletId === 'all'
                ? 'bg-[#102B4E] text-white shadow-xs'
                : 'border border-slate-200 bg-[#F5F7FB] text-slate-600 hover:bg-slate-100'
            }`}
          >
            All Outlets
          </button>
          {state.outlets.map((outlet) => (
            <button
              key={outlet.id}
              type="button"
              onClick={() => setSelectedVendorOutletId(outlet.id)}
              className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                selectedOutletId === outlet.id
                  ? 'bg-[#2563EB] text-white shadow-xs'
                  : 'border border-slate-200 bg-[#F5F7FB] text-slate-600 hover:bg-slate-100'
              }`}
            >
              {outlet.name}
            </button>
          ))}
        </div>
      </div>

      {/* KPI Metrics */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">
              Today&apos;s Orders
            </span>
            <div className="rounded-xl bg-blue-50 p-2 text-[#2563EB]">
              <Store className="h-4 w-4" />
            </div>
          </div>
          <p className="mt-2 text-2xl font-extrabold text-[#102B4E]">
            {metrics.totalOrders}
          </p>
          <p className="mt-0.5 text-[11px] text-slate-400">
            Active &amp; fulfilled bookings
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">
              Today&apos;s Revenue
            </span>
            <div className="rounded-xl bg-emerald-50 p-2 text-emerald-600">
              <DollarSign className="h-4 w-4" />
            </div>
          </div>
          <p className="mt-2 text-2xl font-extrabold text-[#102B4E]">
            {formatCurrency(metrics.revenue)}
          </p>
          <p className="mt-0.5 text-[11px] text-emerald-600 font-medium">
            Excludes cancelled &amp; rejected
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">
              Pending Orders
            </span>
            <div className="rounded-xl bg-orange-50 p-2 text-orange-600">
              <Clock className="h-4 w-4" />
            </div>
          </div>
          <p className="mt-2 text-2xl font-extrabold text-orange-600">
            {metrics.pending}
          </p>
          <p className="mt-0.5 text-[11px] text-slate-400">
            Placed, accepted or preparing
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">
              Ready at Counter
            </span>
            <div className="rounded-xl bg-emerald-50 p-2 text-emerald-600">
              <PackageCheck className="h-4 w-4" />
            </div>
          </div>
          <p className="mt-2 text-2xl font-extrabold text-emerald-600">
            {metrics.ready}
          </p>
          <p className="mt-0.5 text-[11px] text-slate-400">
            Awaiting student pickup
          </p>
        </div>
      </div>

      {/* Sub-navigation Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-3">
        <button
          type="button"
          onClick={() => setActiveTab('orders')}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition ${
            activeTab === 'orders'
              ? 'bg-[#2563EB] text-white shadow-xs'
              : 'bg-white text-slate-600 hover:bg-slate-50 border border-slate-200'
          }`}
        >
          <Clock className="h-4 w-4" />
          Incoming &amp; Active Orders ({activeOrders.length})
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('menu')}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition ${
            activeTab === 'menu'
              ? 'bg-[#2563EB] text-white shadow-xs'
              : 'bg-white text-slate-600 hover:bg-slate-50 border border-slate-200'
          }`}
        >
          <Utensils className="h-4 w-4" />
          Manage Menu ({scopedMenuItems.length})
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('slots')}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition ${
            activeTab === 'slots'
              ? 'bg-[#2563EB] text-white shadow-xs'
              : 'bg-white text-slate-600 hover:bg-slate-50 border border-slate-200'
          }`}
        >
          <SlidersHorizontal className="h-4 w-4" />
          Pickup Slot Capacity
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('completed')}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition ${
            activeTab === 'completed'
              ? 'bg-[#2563EB] text-white shadow-xs'
              : 'bg-white text-slate-600 hover:bg-slate-50 border border-slate-200'
          }`}
        >
          <CheckCircle2 className="h-4 w-4" />
          Completed &amp; Closed ({completedOrders.length})
        </button>
      </div>

      {/* TAB 1: Incoming & Active Orders Organised by Pickup Time */}
      {activeTab === 'orders' && (
        <div className="space-y-6">
          {ordersGroupedByPickup.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
              <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-400" />
              <h3 className="mt-3 text-base font-bold text-[#102B4E]">
                All caught up! No active orders
              </h3>
              <p className="mt-1 text-sm text-slate-500">
                New student pre-orders will appear here automatically grouped by their 5-minute pickup window.
              </p>
            </div>
          ) : (
            ordersGroupedByPickup.map((group) => (
              <div key={`${group.slotId}-${group.slotLabel}`} className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#102B4E] px-4 py-2.5 text-white">
                  <div className="flex items-center gap-2">
                    <Clock className="h-4 w-4 text-blue-300" />
                    <span className="text-sm font-bold">
                      Pickup Window: {group.slotLabel}
                    </span>
                  </div>
                  <span className="rounded-lg bg-white/15 px-2.5 py-0.5 text-xs font-semibold">
                    {group.orders.length} active order
                    {group.orders.length > 1 ? 's' : ''}
                  </span>
                </div>

                <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
                  {group.orders.map((order) => {
                    const delayed = isOrderDelayed(order);
                    return (
                      <div
                        key={order.id}
                        className={`flex flex-col justify-between rounded-2xl border bg-white p-4 shadow-xs transition ${
                          order.status === 'Placed'
                            ? 'border-orange-300 ring-1 ring-orange-200'
                            : delayed
                            ? 'border-red-300 ring-1 ring-red-200'
                            : 'border-slate-200/80'
                        }`}
                      >
                        <div>
                          {/* Card Header */}
                          <div className="flex items-start justify-between gap-2 border-b border-slate-100 pb-3">
                            <div>
                              <div className="flex items-center gap-2">
                                <span className="rounded-lg bg-[#102B4E] px-2.5 py-1 text-sm font-extrabold text-white">
                                  {order.token}
                                </span>
                                <StatusBadge
                                  status={order.status}
                                  isDelayed={delayed}
                                />
                              </div>
                              <p className="mt-2 text-xs font-bold text-[#2563EB]">
                                {order.outletName}
                              </p>
                              <p className="text-xs text-slate-500">
                                {order.studentName} · {order.studentId}
                              </p>
                            </div>
                            <span className="text-base font-extrabold text-[#102B4E]">
                              {formatCurrency(order.totalAmount)}
                            </span>
                          </div>

                          {/* Items */}
                          <ul className="my-3 space-y-1.5">
                            {order.items.map((item) => (
                              <li
                                key={item.menuItemId}
                                className="flex items-center justify-between text-xs"
                              >
                                <div className="flex items-center gap-1.5 font-medium text-[#102B4E]">
                                  <VegIndicator
                                    isVeg={item.isVeg}
                                    showLabel={false}
                                  />
                                  <span>
                                    {item.quantity}x {item.name}
                                  </span>
                                </div>
                                <span className="text-slate-500">
                                  {formatCurrency(item.price * item.quantity)}
                                </span>
                              </li>
                            ))}
                          </ul>

                          {order.notes && (
                            <div className="mb-3 rounded-xl bg-amber-50 px-3 py-2 text-xs font-medium text-amber-800">
                              Note: {order.notes}
                            </div>
                          )}
                        </div>

                        {/* Actions */}
                        <div className="space-y-2 border-t border-slate-100 pt-3">
                          {order.status === 'Placed' && (
                            <>
                              {rejectingOrderId === order.id ? (
                                <div className="space-y-2 rounded-xl bg-red-50 p-2.5">
                                  <input
                                    type="text"
                                    value={rejectionReason}
                                    onChange={(e) =>
                                      setRejectionReason(e.target.value)
                                    }
                                    placeholder="Reason for rejection"
                                    className="w-full rounded-lg border border-red-200 bg-white px-2.5 py-1.5 text-xs text-[#102B4E]"
                                  />
                                  <div className="flex gap-2">
                                    <button
                                      type="button"
                                      onClick={() => handleRejectSubmit(order.id)}
                                      className="flex-1 rounded-lg bg-red-600 py-1.5 text-xs font-bold text-white hover:bg-red-700"
                                    >
                                      Confirm Reject
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => setRejectingOrderId(null)}
                                      className="rounded-lg bg-white px-3 py-1.5 text-xs font-semibold text-slate-600"
                                    >
                                      Cancel
                                    </button>
                                  </div>
                                </div>
                              ) : (
                                <div className="flex gap-2">
                                  <button
                                    type="button"
                                    onClick={() =>
                                      updateOrderStatus(order.id, 'Accepted')
                                    }
                                    className="flex-1 rounded-xl bg-[#2563EB] py-2 text-xs font-bold text-white transition hover:bg-blue-700"
                                  >
                                    Accept Order
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setRejectingOrderId(order.id)}
                                    className="inline-flex items-center gap-1 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-bold text-red-600 transition hover:bg-red-100"
                                  >
                                    <XCircle className="h-3.5 w-3.5" />
                                    Reject
                                  </button>
                                </div>
                              )}
                            </>
                          )}

                          {order.status === 'Accepted' && (
                            <div className="flex gap-2">
                              <button
                                type="button"
                                onClick={() =>
                                  updateOrderStatus(order.id, 'Preparing')
                                }
                                className="flex-1 rounded-xl bg-amber-500 py-2 text-xs font-bold text-white transition hover:bg-amber-600"
                              >
                                Start Preparing
                              </button>
                              <button
                                type="button"
                                onClick={() => toggleOrderDelayed(order.id)}
                                className={`rounded-xl border px-3 py-2 text-xs font-semibold transition ${
                                  order.isDelayed
                                    ? 'border-red-300 bg-red-50 text-red-700'
                                    : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                                }`}
                              >
                                {order.isDelayed ? 'Delayed On' : 'Flag Delay'}
                              </button>
                            </div>
                          )}

                          {order.status === 'Preparing' && (
                            <div className="flex gap-2">
                              <button
                                type="button"
                                onClick={() =>
                                  updateOrderStatus(order.id, 'Ready')
                                }
                                className="flex-1 rounded-xl bg-emerald-600 py-2 text-xs font-bold text-white transition hover:bg-emerald-700"
                              >
                                Mark Ready for Pickup
                              </button>
                              <button
                                type="button"
                                onClick={() => toggleOrderDelayed(order.id)}
                                title="Toggle delayed indicator on queue screen"
                                className={`inline-flex items-center gap-1 rounded-xl border px-3 py-2 text-xs font-semibold transition ${
                                  order.isDelayed
                                    ? 'border-red-300 bg-red-50 text-red-700'
                                    : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                                }`}
                              >
                                <AlertTriangle className="h-3.5 w-3.5" />
                                {order.isDelayed ? 'Delayed' : 'Delay'}
                              </button>
                            </div>
                          )}

                          {order.status === 'Ready' && (
                            <button
                              type="button"
                              onClick={() =>
                                updateOrderStatus(order.id, 'Collected')
                              }
                              className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-[#102B4E] py-2 text-xs font-bold text-white transition hover:bg-slate-800"
                            >
                              <PackageCheck className="h-4 w-4" />
                              Mark as Collected
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* TAB 2: Manage Menu & Outlet Open/Close */}
      {activeTab === 'menu' && (
        <div className="space-y-6">
          {/* Outlet Availability Controls */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {scopedOutlets.map((outlet) => (
              <div
                key={outlet.id}
                className="flex items-center justify-between rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs"
              >
                <div>
                  <h3 className="text-sm font-bold text-[#102B4E]">
                    {outlet.name}
                  </h3>
                  <p className="text-xs text-slate-500">
                    Est. prep: {outlet.estimatedPrepMin} min · Max{' '}
                    {outlet.maxOrdersPerSlot}/slot
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    updateOutletConfig(outlet.id, { isOpen: !outlet.isOpen })
                  }
                  className={`rounded-xl px-3.5 py-2 text-xs font-bold transition ${
                    outlet.isOpen
                      ? 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200'
                      : 'bg-red-100 text-red-700 hover:bg-red-200'
                  }`}
                >
                  {outlet.isOpen ? 'Open for Orders' : 'Closed'}
                </button>
              </div>
            ))}
          </div>

          {priceError && (
            <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-xs font-semibold text-red-700">
              {priceError}
            </div>
          )}

          {/* Menu Items Table / Cards */}
          <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs">
            <div className="divide-y divide-slate-100">
              {scopedMenuItems.map((item) => {
                const outlet = state.outlets.find((o) => o.id === item.outletId);
                const isEditing = editingPriceId === item.id;

                return (
                  <div
                    key={item.id}
                    className="flex flex-col justify-between gap-4 p-4 sm:flex-row sm:items-center"
                  >
                    <div className="flex items-center gap-3.5">
                      <SafeFoodImage
                        src={item.image}
                        alt={item.name}
                        className="h-14 w-14 shrink-0 rounded-xl object-cover"
                      />
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <VegIndicator isVeg={item.isVeg} showLabel={false} />
                          <h4 className="text-sm font-bold text-[#102B4E]">
                            {item.name}
                          </h4>
                          <span className="rounded-md bg-[#F5F7FB] px-2 py-0.5 text-[11px] font-semibold text-slate-600">
                            {outlet?.name}
                          </span>
                        </div>
                        <p className="mt-0.5 text-xs text-slate-500">
                          {item.category} · ~{item.prepTimeMin} min prep
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                      {/* Price editor */}
                      {isEditing ? (
                        <div className="flex items-center gap-1.5">
                          <span className="text-xs font-bold text-slate-500">₹</span>
                          <input
                            type="number"
                            step="1"
                            min="5"
                            value={priceDraft}
                            onChange={(e) => setPriceDraft(e.target.value)}
                            className="w-20 rounded-lg border border-[#2563EB] px-2 py-1 text-sm font-bold text-[#102B4E] focus:outline-none"
                          />
                          <button
                            type="button"
                            onClick={() => handleSavePrice(item)}
                            className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1.5 text-xs font-bold text-white hover:bg-emerald-700"
                          >
                            <Save className="h-3.5 w-3.5" />
                            Save
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setEditingPriceId(null);
                              setPriceError(null);
                            }}
                            className="rounded-lg px-2 py-1.5 text-xs font-semibold text-slate-500 hover:bg-slate-100"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => {
                            setEditingPriceId(item.id);
                            setPriceDraft(String(item.price));
                            setPriceError(null);
                          }}
                          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-[#F5F7FB] px-3 py-1.5 text-xs font-bold text-[#102B4E] hover:border-[#2563EB] hover:text-[#2563EB]"
                        >
                          <span>{formatCurrency(item.price)}</span>
                          <Edit3 className="h-3.5 w-3.5 text-slate-400" />
                        </button>
                      )}

                      {/* Availability Toggle */}
                      <button
                        type="button"
                        onClick={() =>
                          updateMenuItem(item.id, {
                            isAvailable: !item.isAvailable,
                          })
                        }
                        className={`min-w-28 rounded-xl px-3.5 py-2 text-xs font-bold transition ${
                          item.isAvailable
                            ? 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200 hover:bg-emerald-100'
                            : 'bg-red-50 text-red-700 ring-1 ring-red-200 hover:bg-red-100'
                        }`}
                      >
                        {item.isAvailable ? 'Available' : 'Unavailable'}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: Smart Pickup Slot Capacity Configuration */}
      {activeTab === 'slots' && (
        <div className="space-y-6">
          <div className="rounded-2xl border border-blue-200 bg-blue-50/70 p-4 text-sm text-[#102B4E]">
            <div className="flex items-start gap-3">
              <Settings className="mt-0.5 h-5 w-5 shrink-0 text-[#2563EB]" />
              <div>
                <p className="font-bold">
                  Smart 5-Minute Pickup Slot Capacity Control
                </p>
                <p className="mt-0.5 text-xs text-slate-600">
                  Adjust the maximum orders allowed per 5-minute break window. When a slot reaches capacity, students are automatically blocked from booking it and guided to the next open slot.
                </p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            {scopedOutlets.map((outlet) => (
              <div
                key={outlet.id}
                className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs space-y-4"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="text-base font-bold text-[#102B4E]">
                      {outlet.name}
                    </h3>
                    <p className="text-xs text-slate-500">{outlet.location}</p>
                  </div>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                      outlet.isOpen
                        ? 'bg-emerald-100 text-emerald-700'
                        : 'bg-red-100 text-red-700'
                    }`}
                  >
                    {outlet.isOpen ? 'Open' : 'Closed'}
                  </span>
                </div>

                {/* Max Orders Per Slot Control */}
                <div className="rounded-xl bg-[#F5F7FB] p-3.5">
                  <div className="flex items-center justify-between">
                    <label
                      htmlFor={`cap-${outlet.id}`}
                      className="text-xs font-bold text-[#102B4E]"
                    >
                      Max orders / 5-min slot
                    </label>
                    <span className="rounded-lg bg-[#2563EB] px-2.5 py-0.5 text-xs font-extrabold text-white">
                      {outlet.maxOrdersPerSlot} orders
                    </span>
                  </div>
                  <input
                    id={`cap-${outlet.id}`}
                    type="range"
                    min={1}
                    max={15}
                    value={outlet.maxOrdersPerSlot}
                    onChange={(e) =>
                      updateOutletConfig(outlet.id, {
                        maxOrdersPerSlot: Number(e.target.value),
                      })
                    }
                    className="mt-3 w-full accent-[#2563EB]"
                  />
                  <div className="mt-1 flex justify-between text-[11px] text-slate-400">
                    <span>1 (Strict)</span>
                    <span>5 (Default)</span>
                    <span>15 (High)</span>
                  </div>
                </div>

                {/* Live Slot Occupancy Preview */}
                <div className="space-y-2">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    Upcoming Slot Load
                  </h4>
                  <div className="grid grid-cols-2 gap-2">
                    {state.pickupSlots.slice(0, 6).map((slot) => {
                      const booked = getSlotBookedCount(
                        state.orders,
                        outlet.id,
                        slot.id
                      );
                      const full = booked >= outlet.maxOrdersPerSlot;
                      return (
                        <div
                          key={slot.id}
                          className={`flex items-center justify-between rounded-xl border px-2.5 py-2 text-xs ${
                            full
                              ? 'border-red-200 bg-red-50 text-red-700'
                              : booked > 0
                              ? 'border-orange-200 bg-orange-50/70 text-[#102B4E]'
                              : 'border-slate-200 bg-white text-slate-600'
                          }`}
                        >
                          <span className="font-semibold">{slot.shortLabel}</span>
                          <span className="font-extrabold">
                            {booked}/{outlet.maxOrdersPerSlot}
                            {full ? ' FULL' : ''}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 4: Completed & Closed Orders */}
      {activeTab === 'completed' && (
        <div className="space-y-3">
          {completedOrders.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
              <PackageCheck className="mx-auto h-10 w-10 text-slate-300" />
              <h3 className="mt-3 text-base font-bold text-[#102B4E]">
                No completed or closed orders yet
              </h3>
              <p className="mt-1 text-sm text-slate-500">
                Orders marked as Collected, Cancelled, or Rejected will appear here.
              </p>
            </div>
          ) : (
            <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs">
              <div className="divide-y divide-slate-100">
                {completedOrders.map((order) => (
                  <div
                    key={order.id}
                    className="flex flex-col justify-between gap-3 p-4 sm:flex-row sm:items-center"
                  >
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-extrabold text-[#102B4E]">
                          {order.token}
                        </span>
                        <StatusBadge status={order.status as OrderStatus} />
                        <span className="text-xs font-bold text-[#2563EB]">
                          {order.outletName}
                        </span>
                      </div>
                      <p className="text-xs text-slate-600">
                        <strong>{order.studentName}</strong> ({order.studentId}) ·
                        Slot: {order.pickupSlotLabel}
                      </p>
                      <p className="text-xs text-slate-500">
                        {order.items
                          .map((i) => `${i.quantity}x ${i.name}`)
                          .join(', ')}
                      </p>
                    </div>
                    <div className="text-left sm:text-right">
                      <p className="text-sm font-extrabold text-[#102B4E]">
                        {formatCurrency(order.totalAmount)}
                      </p>
                      {order.rejectionReason && (
                        <p className="text-xs text-red-600">
                          {order.rejectionReason}
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
