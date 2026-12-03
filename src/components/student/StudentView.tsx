import React, { useMemo, useState } from 'react';
import {
  Clock,
  Flame,
  MapPin,
  Minus,
  Plus,
  Search,
  ShoppingBag,
  Star,
  Store,
  AlertCircle,
} from 'lucide-react';
import { useQuickBite } from '../../context/QuickBiteContext';
import { FoodCategory, MenuItem } from '../../types';
import {
  formatCurrency,
  getNextAvailableSlot,
  getSlotRemainingCapacity,
} from '../../utils/slots';
import { VegIndicator } from '../VegIndicator';
import { SafeFoodImage } from '../SafeFoodImage';
import { OrderTrackingPanel } from './OrderTrackingPanel';

interface StudentViewProps {
  activeTab: 'browse' | 'orders';
  onTabChange: (tab: 'browse' | 'orders') => void;
  highlightedOrderId: string | null;
  onOpenCart: () => void;
}

const CATEGORIES: Array<'All' | FoodCategory> = [
  'All',
  'Hot Sips',
  'Beat The Heat',
  'Milk Shakes',
  'Mocktails',
  'Chaat Bhandar',
  'Tawa Prantha',
  'Chinese',
  'Power Meals',
  'Pizza, Pasta & Sides',
  'Burger & Wraps',
  'South Indian',
  'Toast & Sandwiches',
  'Meals & Bowls',
  'Wraps & Rolls',
  'Sandwiches',
  'Snacks',
  'Beverages',
  'Combos',
];

export const StudentView: React.FC<StudentViewProps> = ({
  activeTab,
  onTabChange,
  highlightedOrderId,
  onOpenCart,
}) => {
  const { state, addToCart, updateCartQuantity } = useQuickBite();

  const [selectedOutletId, setSelectedOutletId] = useState<string>('all');
  const [selectedCategory, setSelectedCategory] = useState<'All' | FoodCategory>('All');
  const [dietFilter, setDietFilter] = useState<'all' | 'veg' | 'nonveg'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [outletConflict, setOutletConflict] = useState<{
    item: MenuItem;
    conflictOutletName: string;
  } | null>(null);

  const availableCategories = useMemo(() => {
    const itemsInOutlet =
      selectedOutletId === 'all'
        ? state.menuItems
        : state.menuItems.filter((m) => m.outletId === selectedOutletId);
    const present = new Set(itemsInOutlet.map((m) => m.category));
    return CATEGORIES.filter((cat) => cat === 'All' || present.has(cat));
  }, [state.menuItems, selectedOutletId]);

  const popularItems = useMemo(
    () =>
      state.menuItems.filter((item) => {
        const outlet = state.outlets.find((o) => o.id === item.outletId);
        return item.isPopular && item.isAvailable && outlet?.isOpen;
      }),
    [state.menuItems, state.outlets]
  );

  const filteredMenuItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return state.menuItems.filter((item) => {
      if (selectedOutletId !== 'all' && item.outletId !== selectedOutletId) {
        return false;
      }
      if (selectedCategory !== 'All' && item.category !== selectedCategory) {
        return false;
      }
      if (dietFilter === 'veg' && !item.isVeg) return false;
      if (dietFilter === 'nonveg' && item.isVeg) return false;

      if (q) {
        const outletName =
          state.outlets.find((o) => o.id === item.outletId)?.name.toLowerCase() ?? '';
        return (
          item.name.toLowerCase().includes(q) ||
          item.description.toLowerCase().includes(q) ||
          item.category.toLowerCase().includes(q) ||
          outletName.includes(q)
        );
      }
      return true;
    });
  }, [
    state.menuItems,
    state.outlets,
    selectedOutletId,
    selectedCategory,
    dietFilter,
    searchQuery,
  ]);

  const getCartQty = (menuItemId: string) =>
    state.cart.find((c) => c.menuItemId === menuItemId)?.quantity ?? 0;

  const handleAdd = (item: MenuItem) => {
    const outlet = state.outlets.find((o) => o.id === item.outletId);
    if (!outlet?.isOpen || !item.isAvailable) return;

    const res = addToCart(item, false);
    if (!res.ok && res.conflictOutletName) {
      setOutletConflict({
        item,
        conflictOutletName: res.conflictOutletName,
      });
    }
  };

  const cartItemCount = state.cart.reduce((s, c) => s + c.quantity, 0);
  const cartTotal = state.cart.reduce((s, c) => s + c.price * c.quantity, 0);

  if (activeTab === 'orders') {
    return (
      <OrderTrackingPanel
        highlightedOrderId={highlightedOrderId}
        onBackToMenu={() => onTabChange('browse')}
      />
    );
  }

  return (
    <div className="space-y-8 pb-20 sm:pb-8">
      {/* Hero Banner */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#102B4E] via-[#173B6B] to-[#2563EB] p-6 text-white shadow-lg sm:p-8">
        <div className="relative z-10 flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
          <div className="max-w-2xl space-y-3">
            <div className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-blue-100 backdrop-blur">
              <Clock className="h-3.5 w-3.5" />
              <span>10-Minute Class Break? Pre-order &amp; Skip the Line</span>
            </div>
            <h1 className="text-2xl font-extrabold tracking-tight sm:text-4xl">
              Fresh Campus Food, Ready Right When Your Break Starts.
            </h1>
            <p className="text-sm text-blue-100/90 sm:text-base">
              Browse live canteen outlets, reserve a 5-minute pickup slot, and collect your order with a unique QuickBite token.
            </p>
          </div>

          {/* Search Bar inside Hero */}
          <div className="w-full lg:max-w-md">
            <div className="relative">
              <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search biryani, iced latte, wraps, bowls..."
                className="w-full rounded-2xl border-0 bg-white py-3.5 pl-12 pr-4 text-sm font-medium text-[#102B4E] shadow-lg placeholder:text-slate-400 focus:ring-2 focus:ring-blue-300 focus:outline-none"
              />
            </div>
            <div className="mt-2.5 flex flex-wrap gap-2 text-xs text-blue-100">
              <span>Quick picks:</span>
              {['Biryani', 'Dosa', 'Chai', 'Paneer'].map((term) => (
                <button
                  key={term}
                  type="button"
                  onClick={() => setSearchQuery(term)}
                  className="rounded-lg bg-white/15 px-2.5 py-0.5 font-medium transition hover:bg-white/25"
                >
                  {term}
                </button>
              ))}
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="rounded-lg bg-white/25 px-2.5 py-0.5 font-semibold text-white"
                >
                  Clear
                </button>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Canteen Outlets */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-extrabold text-[#102B4E] sm:text-xl">
              Campus Canteen Outlets
            </h2>
            <p className="text-xs text-slate-500 sm:text-sm">
              Select an outlet to view its menu and live pickup slot availability
            </p>
          </div>

          {selectedOutletId !== 'all' && (
            <button
              type="button"
              onClick={() => setSelectedOutletId('all')}
              className="rounded-xl border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-[#2563EB] hover:bg-blue-50"
            >
              Show All Outlets
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
          {state.outlets.map((outlet) => {
            const isSelected = selectedOutletId === outlet.id;
            const nextSlot = getNextAvailableSlot(
              outlet,
              state.pickupSlots,
              state.orders
            );
            const nextRemaining = nextSlot
              ? getSlotRemainingCapacity(outlet, state.orders, nextSlot.id)
              : 0;

            return (
              <button
                key={outlet.id}
                type="button"
                onClick={() => {
                  setSelectedOutletId(isSelected ? 'all' : outlet.id);
                  setSelectedCategory('All');
                }}
                className={`group overflow-hidden rounded-2xl border bg-white text-left shadow-xs transition-all hover:shadow-md ${
                  isSelected
                    ? 'border-[#2563EB] ring-2 ring-[#2563EB]/20'
                    : 'border-slate-200/80'
                }`}
              >
                <div className="relative h-36 w-full overflow-hidden">
                  <SafeFoodImage
                    src={outlet.image}
                    alt={outlet.name}
                    className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#102B4E]/80 via-[#102B4E]/20 to-transparent" />
                  <div className="absolute left-3 top-3 flex items-center gap-1.5">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold shadow-xs ${
                        outlet.isOpen
                          ? 'bg-emerald-500 text-white'
                          : 'bg-red-600 text-white'
                      }`}
                    >
                      {outlet.isOpen ? 'Open Now' : 'Closed'}
                    </span>
                    <span className="rounded-full bg-white/90 px-2 py-0.5 text-[11px] font-bold text-[#102B4E]">
                      ~{outlet.estimatedPrepMin} min prep
                    </span>
                  </div>
                  <div className="absolute bottom-3 left-3 right-3 flex items-end justify-between text-white">
                    <div>
                      <h3 className="text-base font-bold leading-tight">
                        {outlet.name}
                      </h3>
                      <p className="mt-0.5 flex items-center gap-1 text-[11px] text-slate-200">
                        <MapPin className="h-3 w-3" />
                        {outlet.location}
                      </p>
                    </div>
                    <span className="inline-flex items-center gap-1 rounded-lg bg-white/20 px-2 py-0.5 text-xs font-bold backdrop-blur">
                      <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                      {outlet.rating}
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-between px-4 py-3 text-xs">
                  <span className="font-medium text-slate-600">{outlet.cuisine}</span>
                  {outlet.isOpen && nextSlot ? (
                    <span className="rounded-lg bg-blue-50 px-2 py-1 font-semibold text-[#2563EB]">
                      Next: {nextSlot.shortLabel} ({nextRemaining} left)
                    </span>
                  ) : (
                    <span className="rounded-lg bg-red-50 px-2 py-1 font-semibold text-red-600">
                      {outlet.isOpen ? 'Slots Full' : 'Unavailable'}
                    </span>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Popular Items */}
      {!searchQuery && selectedOutletId === 'all' && selectedCategory === 'All' && (
        <section className="space-y-4">
          <div className="flex items-center gap-2">
            <Flame className="h-5 w-5 text-orange-500" />
            <h2 className="text-lg font-extrabold text-[#102B4E] sm:text-xl">
              Popular Right Now
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {popularItems.slice(0, 4).map((item) => {
              const outlet = state.outlets.find((o) => o.id === item.outletId);
              const qty = getCartQty(item.id);
              return (
                <div
                  key={item.id}
                  className="flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-3.5 shadow-xs transition hover:shadow-md"
                >
                  <div>
                    <div className="relative h-32 w-full overflow-hidden rounded-xl bg-slate-100">
                      <SafeFoodImage
                        src={item.image}
                        alt={item.name}
                        className="h-full w-full object-cover object-center"
                      />
                      <span className="absolute left-2 top-2 rounded-md bg-white/95 px-2 py-0.5 text-[10px] font-bold text-[#102B4E] shadow-xs">
                        {outlet?.name}
                      </span>
                    </div>
                    <div className="mt-3 flex items-start justify-between gap-2">
                      <h3 className="text-sm font-bold text-[#102B4E] line-clamp-1">
                        {item.name}
                      </h3>
                      <VegIndicator isVeg={item.isVeg} showLabel={false} />
                    </div>
                    <p className="mt-1 text-xs text-slate-500 line-clamp-2">
                      {item.description}
                    </p>
                  </div>

                  <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-3">
                    <span className="text-sm font-extrabold text-[#102B4E]">
                      {formatCurrency(item.price)}
                    </span>
                    {qty > 0 ? (
                      <div className="inline-flex items-center rounded-xl bg-[#2563EB] text-white">
                        <button
                          type="button"
                          onClick={() => updateCartQuantity(item.id, -1)}
                          className="p-1.5 hover:bg-blue-700 rounded-l-xl"
                          aria-label={`Remove one ${item.name}`}
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="min-w-6 text-center text-xs font-bold">
                          {qty}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateCartQuantity(item.id, 1)}
                          className="p-1.5 hover:bg-blue-700 rounded-r-xl"
                          aria-label={`Add one more ${item.name}`}
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handleAdd(item)}
                        className="inline-flex items-center gap-1 rounded-xl bg-blue-50 px-3 py-1.5 text-xs font-bold text-[#2563EB] transition hover:bg-[#2563EB] hover:text-white"
                      >
                        <Plus className="h-3.5 w-3.5" />
                        Add
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Food Menu & Filters */}
      <section className="space-y-4">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div>
            <h2 className="text-lg font-extrabold text-[#102B4E] sm:text-xl">
              {selectedOutletId === 'all'
                ? 'All Campus Menu Items'
                : `${
                    state.outlets.find((o) => o.id === selectedOutletId)?.name ??
                    'Outlet'
                  } Menu`}
            </h2>
            <p className="text-xs text-slate-500">
              Showing {filteredMenuItems.length} items · Live vendor availability
            </p>
          </div>

          {/* Veg/Non-Veg filter */}
          <div className="flex flex-wrap items-center gap-2">
            {(['all', 'veg', 'nonveg'] as const).map((diet) => (
              <button
                key={diet}
                type="button"
                onClick={() => setDietFilter(diet)}
                className={`rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
                  dietFilter === diet
                    ? 'border-[#102B4E] bg-[#102B4E] text-white'
                    : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                }`}
              >
                {diet === 'all'
                  ? 'All Dietary'
                  : diet === 'veg'
                  ? 'Veg Only'
                  : 'Non-Veg Only'}
              </button>
            ))}
          </div>
        </div>

        {/* Category Pills */}
        <div className="flex gap-2 overflow-x-auto pb-1">
          {availableCategories.map((category) => (
            <button
              key={category}
              type="button"
              onClick={() => setSelectedCategory(category)}
              className={`shrink-0 rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                selectedCategory === category
                  ? 'bg-[#2563EB] text-white shadow-xs'
                  : 'border border-slate-200 bg-white text-slate-600 hover:border-blue-300 hover:text-[#102B4E]'
              }`}
            >
              {category}
            </button>
          ))}
        </div>

        {/* Menu Grid */}
        {filteredMenuItems.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
            <Store className="mx-auto h-10 w-10 text-slate-300" />
            <h3 className="mt-3 text-base font-bold text-[#102B4E]">
              No matching food items
            </h3>
            <p className="mt-1 text-sm text-slate-500">
              Try clearing your search or changing the category and dietary filters.
            </p>
            <button
              type="button"
              onClick={() => {
                setSelectedOutletId('all');
                setSelectedCategory('All');
                setDietFilter('all');
                setSearchQuery('');
              }}
              className="mt-4 rounded-xl bg-[#2563EB] px-4 py-2 text-xs font-bold text-white hover:bg-blue-700"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {filteredMenuItems.map((item) => {
              const outlet = state.outlets.find((o) => o.id === item.outletId);
              const outletClosed = !outlet?.isOpen;
              const unavailable = !item.isAvailable || outletClosed;
              const qty = getCartQty(item.id);

              return (
                <div
                  key={item.id}
                  className={`flex flex-col justify-between overflow-hidden rounded-2xl border bg-white shadow-xs transition ${
                    unavailable
                      ? 'border-slate-200 opacity-75'
                      : 'border-slate-200/80 hover:shadow-md'
                  }`}
                >
                  <div>
                    <div className="relative h-48 w-full overflow-hidden bg-slate-100">
                      <SafeFoodImage
                        src={item.image}
                        alt={item.name}
                        className={`h-full w-full object-cover object-center ${
                          unavailable ? 'grayscale-[40%]' : ''
                        }`}
                      />
                      <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
                        <span className="rounded-lg bg-white/95 px-2.5 py-1 text-[11px] font-bold text-[#102B4E] shadow-xs">
                          {outlet?.name}
                        </span>
                        <span className="rounded-lg bg-[#102B4E]/80 px-2 py-1 text-[11px] font-semibold text-white backdrop-blur">
                          ~{item.prepTimeMin}m
                        </span>
                      </div>

                      <div className="absolute right-3 top-3">
                        <span
                          className={`rounded-full px-2.5 py-1 text-[11px] font-bold shadow-xs ${
                            unavailable
                              ? 'bg-red-600 text-white'
                              : 'bg-emerald-600 text-white'
                          }`}
                        >
                          {outletClosed
                            ? 'Outlet Closed'
                            : item.isAvailable
                            ? 'Available'
                            : 'Sold Out'}
                        </span>
                      </div>
                    </div>

                    <div className="p-4">
                      <div className="flex items-center justify-between gap-2">
                        <VegIndicator isVeg={item.isVeg} />
                        <span className="text-[11px] font-semibold text-slate-400">
                          {item.category}
                        </span>
                      </div>
                      <h3 className="mt-2 text-base font-bold text-[#102B4E]">
                        {item.name}
                      </h3>
                      <p className="mt-1 text-xs leading-relaxed text-slate-500">
                        {item.description}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between border-t border-slate-100 px-4 py-3">
                    <span className="text-base font-extrabold text-[#102B4E]">
                      {formatCurrency(item.price)}
                    </span>

                    {unavailable ? (
                      <span className="rounded-xl bg-red-50 px-3 py-1.5 text-xs font-bold text-red-600">
                        Unavailable
                      </span>
                    ) : qty > 0 ? (
                      <div className="inline-flex items-center rounded-xl bg-[#2563EB] text-white shadow-xs">
                        <button
                          type="button"
                          onClick={() => updateCartQuantity(item.id, -1)}
                          className="rounded-l-xl px-2.5 py-2 hover:bg-blue-700"
                          aria-label={`Decrease quantity of ${item.name}`}
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="min-w-7 text-center text-xs font-bold">
                          {qty}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateCartQuantity(item.id, 1)}
                          className="rounded-r-xl px-2.5 py-2 hover:bg-blue-700"
                          aria-label={`Increase quantity of ${item.name}`}
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handleAdd(item)}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-[#2563EB] px-4 py-2 text-xs font-bold text-white shadow-xs transition hover:bg-blue-700"
                      >
                        <Plus className="h-3.5 w-3.5" />
                        Add to Cart
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Sticky Mobile Cart Bar */}
      {cartItemCount > 0 && (
        <div className="fixed bottom-4 left-4 right-4 z-30 md:hidden">
          <button
            type="button"
            onClick={onOpenCart}
            className="flex w-full items-center justify-between rounded-2xl bg-[#102B4E] px-5 py-3.5 text-white shadow-xl"
          >
            <div className="flex items-center gap-2.5">
              <ShoppingBag className="h-5 w-5 text-blue-300" />
              <span className="text-sm font-bold">
                {cartItemCount} item{cartItemCount > 1 ? 's' : ''} in cart
              </span>
            </div>
            <span className="rounded-xl bg-[#2563EB] px-3 py-1 text-sm font-extrabold">
              Checkout · {formatCurrency(cartTotal)}
            </span>
          </button>
        </div>
      )}

      {/* Outlet Conflict Modal */}
      {outletConflict && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#102B4E]/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
            <div className="flex items-start gap-3">
              <div className="rounded-xl bg-amber-50 p-2.5 text-amber-600">
                <AlertCircle className="h-6 w-6" />
              </div>
              <div>
                <h3 className="text-base font-bold text-[#102B4E]">
                  Switch Canteen Outlet?
                </h3>
                <p className="mt-1 text-sm text-slate-600">
                  Your cart currently has items from{' '}
                  <strong>{outletConflict.conflictOutletName}</strong>. Each order
                  is tied to one outlet’s pickup queue. Replace your cart with{' '}
                  <strong>{outletConflict.item.name}</strong>?
                </p>
              </div>
            </div>
            <div className="mt-5 flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setOutletConflict(null)}
                className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50"
              >
                Keep Current Cart
              </button>
              <button
                type="button"
                onClick={() => {
                  addToCart(outletConflict.item, true);
                  setOutletConflict(null);
                }}
                className="rounded-xl bg-[#2563EB] px-4 py-2 text-xs font-bold text-white hover:bg-blue-700"
              >
                Replace &amp; Add Item
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
