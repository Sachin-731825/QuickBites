import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Clock,
  Loader2,
  Minus,
  Plus,
  ShoppingBag,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { useQuickBite } from '../../context/QuickBiteContext';
import {
  formatCurrency,
  getNextAvailableSlot,
  getSlotRemainingCapacity,
} from '../../utils/slots';
import { VegIndicator } from '../VegIndicator';
import { SafeFoodImage } from '../SafeFoodImage';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  onOrderPlaced: (orderId: string) => void;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({
  isOpen,
  onClose,
  onOrderPlaced,
}) => {
  const { state, updateCartQuantity, clearCart, placeOrder } = useQuickBite();

  const [studentName, setStudentName] = useState('Jordan Patel');
  const [studentId, setStudentId] = useState('STU-2408');
  const [notes, setNotes] = useState('');
  const [selectedSlotId, setSelectedSlotId] = useState<string>('');
  const [isConfirmStep, setIsConfirmStep] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const outlet = useMemo(() => {
    if (state.cart.length === 0) return undefined;
    return state.outlets.find((o) => o.id === state.cart[0].outletId);
  }, [state.cart, state.outlets]);

  const totalAmount = useMemo(
    () =>
      state.cart.reduce((sum, item) => sum + item.price * item.quantity, 0),
    [state.cart]
  );

  const nextAvailableSlot = useMemo(
    () => getNextAvailableSlot(outlet, state.pickupSlots, state.orders),
    [outlet, state.pickupSlots, state.orders]
  );

  const firstSlotIsFull = useMemo(() => {
    if (!outlet || state.pickupSlots.length === 0) return false;
    // Check if any earlier slots (first 2) are full to highlight smart slot management
    return state.pickupSlots.some(
      (s) => getSlotRemainingCapacity(outlet, state.orders, s.id) === 0
    );
  }, [outlet, state.pickupSlots, state.orders]);

  // Auto-select the first available slot when cart opens or current selection becomes full
  useEffect(() => {
    if (!outlet) {
      setSelectedSlotId('');
      setIsConfirmStep(false);
      return;
    }
    const currentValid =
      selectedSlotId &&
      getSlotRemainingCapacity(outlet, state.orders, selectedSlotId) > 0;
    if (!currentValid) {
      setSelectedSlotId(nextAvailableSlot?.id ?? '');
    }
  }, [outlet, selectedSlotId, state.orders, nextAvailableSlot]);

  if (!isOpen) return null;

  const selectedSlot = state.pickupSlots.find((s) => s.id === selectedSlotId);

  const handleReviewOrder = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (studentName.trim().length < 2) {
      setErrorMsg('Please enter your name (at least 2 characters).');
      return;
    }
    if (studentId.trim().length < 3) {
      setErrorMsg('Please enter a valid Student ID (e.g., STU-2408).');
      return;
    }
    if (!outlet) {
      setErrorMsg('No outlet selected.');
      return;
    }
    if (!outlet.isOpen) {
      setErrorMsg(`${outlet.name} is currently closed for pre-orders.`);
      return;
    }
    if (!selectedSlotId) {
      setErrorMsg('All upcoming pickup slots are currently full. Please check back shortly.');
      return;
    }
    const remaining = getSlotRemainingCapacity(outlet, state.orders, selectedSlotId);
    if (remaining <= 0) {
      setErrorMsg(
        `Slot ${selectedSlot?.shortLabel ?? ''} is full. Please choose the next available slot.`
      );
      return;
    }

    setIsConfirmStep(true);
  };

  const handleFinalSubmit = () => {
    if (isSubmitting) return;
    setErrorMsg(null);
    setIsSubmitting(true);

    // Brief realistic feedback delay while validating live slot capacity
    setTimeout(() => {
      const result = placeOrder({
        studentName,
        studentId,
        pickupSlotId: selectedSlotId,
        notes,
      });

      setIsSubmitting(false);

      if (!result.ok || !result.order) {
        setIsConfirmStep(false);
        setErrorMsg(result.error ?? 'Could not place order.');
        if (result.suggestedSlot) {
          setSelectedSlotId(result.suggestedSlot.id);
        }
        return;
      }

      setNotes('');
      setIsConfirmStep(false);
      onOrderPlaced(result.order.id);
    }, 280);
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-[#102B4E]/40 backdrop-blur-xs">
      <div
        className="fixed inset-0"
        onClick={onClose}
        aria-hidden="true"
      />
      <aside
        aria-label="Shopping cart and checkout"
        className="relative z-10 flex h-full w-full max-w-lg flex-col bg-white shadow-2xl"
      >
        {/* Drawer Header */}
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 text-[#2563EB]">
              <ShoppingBag className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-[#102B4E]">
                {isConfirmStep ? 'Confirm Your Order' : 'Your Break Cart'}
              </h2>
              {outlet && (
                <p className="text-xs font-medium text-slate-500">
                  Ordering from <span className="text-[#2563EB]">{outlet.name}</span>
                </p>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-xl p-2 text-slate-400 transition hover:bg-slate-100 hover:text-[#102B4E]"
            aria-label="Close cart"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Drawer Body */}
        {state.cart.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center px-6 text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#F5F7FB] text-slate-400">
              <ShoppingBag className="h-8 w-8" />
            </div>
            <h3 className="mt-4 text-base font-bold text-[#102B4E]">
              Your cart is empty
            </h3>
            <p className="mt-1.5 max-w-xs text-sm text-slate-500">
              Add meals, snacks, or drinks from any campus outlet to reserve a 5-minute pickup slot.
            </p>
            <button
              type="button"
              onClick={onClose}
              className="mt-5 rounded-xl bg-[#2563EB] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
            >
              Browse Canteen Menu
            </button>
          </div>
        ) : (
          <div className="flex-1 overflow-y-auto px-5 py-4">
            {/* Step 2: Confirmation Review */}
            {isConfirmStep ? (
              <div className="space-y-4">
                <div className="rounded-2xl border border-blue-200 bg-blue-50/70 p-4">
                  <div className="flex items-start gap-3">
                    <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#2563EB]" />
                    <div>
                      <h3 className="text-sm font-bold text-[#102B4E]">
                        Ready to reserve your pickup slot?
                      </h3>
                      <p className="mt-0.5 text-xs text-slate-600">
                        Please review your items and pickup window before submitting. A unique token will be generated immediately.
                      </p>
                    </div>
                  </div>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-[#F5F7FB] p-4 space-y-3">
                  <div className="flex justify-between text-xs">
                    <span className="text-slate-500">Outlet</span>
                    <span className="font-semibold text-[#102B4E]">{outlet?.name}</span>
                  </div>
                  <div className="flex justify-between text-xs">
                    <span className="text-slate-500">Student</span>
                    <span className="font-semibold text-[#102B4E]">
                      {studentName} ({studentId.toUpperCase()})
                    </span>
                  </div>
                  <div className="flex justify-between text-xs">
                    <span className="text-slate-500">Pickup Slot</span>
                    <span className="rounded-md bg-blue-100 px-2 py-0.5 font-bold text-[#2563EB]">
                      {selectedSlot?.label}
                    </span>
                  </div>
                  {notes.trim() && (
                    <div className="flex justify-between gap-4 text-xs">
                      <span className="text-slate-500">Notes</span>
                      <span className="text-right font-medium text-[#102B4E]">
                        {notes}
                      </span>
                    </div>
                  )}
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white p-4">
                  <h4 className="mb-2.5 text-xs font-bold uppercase tracking-wider text-slate-400">
                    Order Summary
                  </h4>
                  <ul className="divide-y divide-slate-100">
                    {state.cart.map((item) => (
                      <li
                        key={item.menuItemId}
                        className="flex items-center justify-between py-2 text-sm"
                      >
                        <div className="flex items-center gap-2">
                          <VegIndicator isVeg={item.isVeg} showLabel={false} />
                          <span className="font-medium text-[#102B4E]">
                            {item.quantity}x {item.name}
                          </span>
                        </div>
                        <span className="font-semibold text-[#102B4E]">
                          {formatCurrency(item.price * item.quantity)}
                        </span>
                      </li>
                    ))}
                  </ul>
                  <div className="mt-3 flex items-center justify-between border-t border-slate-200 pt-3">
                    <span className="text-sm font-bold text-[#102B4E]">Total Payable at Pickup</span>
                    <span className="text-lg font-extrabold text-[#2563EB]">
                      {formatCurrency(totalAmount)}
                    </span>
                  </div>
                </div>

                {errorMsg && (
                  <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-xs font-medium text-red-700">
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                    <span>{errorMsg}</span>
                  </div>
                )}

                <div className="flex gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setIsConfirmStep(false)}
                    disabled={isSubmitting}
                    className="flex-1 rounded-xl border border-slate-200 bg-white py-3 text-sm font-semibold text-[#102B4E] transition hover:bg-slate-50"
                  >
                    Back to Edit
                  </button>
                  <button
                    type="button"
                    onClick={handleFinalSubmit}
                    disabled={isSubmitting}
                    className="flex flex-[1.4] items-center justify-center gap-2 rounded-xl bg-emerald-600 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-700 disabled:opacity-60"
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        <span>Booking Slot...</span>
                      </>
                    ) : (
                      <>
                        <span>Confirm &amp; Place Order</span>
                        <ArrowRight className="h-4 w-4" />
                      </>
                    )}
                  </button>
                </div>
              </div>
            ) : (
              /* Step 1: Cart Items + Slot Picker + Student Info */
              <form id="checkout-form" onSubmit={handleReviewOrder} className="space-y-5">
                {/* Items List */}
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                      Selected Items ({state.cart.reduce((a, b) => a + b.quantity, 0)})
                    </h3>
                    <button
                      type="button"
                      onClick={clearCart}
                      className="inline-flex items-center gap-1 text-xs font-medium text-red-600 hover:text-red-700"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Clear
                    </button>
                  </div>

                  {state.cart.map((item) => (
                    <div
                      key={item.menuItemId}
                      className="flex items-center gap-3 rounded-2xl border border-slate-200/80 bg-[#F5F7FB]/70 p-3"
                    >
                      <SafeFoodImage
                        src={item.image}
                        alt={item.name}
                        className="h-14 w-14 shrink-0 rounded-xl object-cover"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5">
                          <VegIndicator isVeg={item.isVeg} showLabel={false} />
                          <p className="truncate text-sm font-semibold text-[#102B4E]">
                            {item.name}
                          </p>
                        </div>
                        <p className="mt-0.5 text-xs font-medium text-slate-500">
                          {formatCurrency(item.price)} each
                        </p>
                      </div>

                      <div className="flex flex-col items-end gap-1.5">
                        <div className="inline-flex items-center rounded-lg border border-slate-200 bg-white">
                          <button
                            type="button"
                            onClick={() => updateCartQuantity(item.menuItemId, -1)}
                            className="p-1.5 text-slate-600 hover:text-[#2563EB]"
                            aria-label={`Decrease ${item.name} quantity`}
                          >
                            <Minus className="h-3.5 w-3.5" />
                          </button>
                          <span className="min-w-6 text-center text-xs font-bold text-[#102B4E]">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateCartQuantity(item.menuItemId, 1)}
                            className="p-1.5 text-slate-600 hover:text-[#2563EB]"
                            aria-label={`Increase ${item.name} quantity`}
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </button>
                        </div>
                        <span className="text-xs font-bold text-[#102B4E]">
                          {formatCurrency(item.price * item.quantity)}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Smart Pickup Slot Selection */}
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between">
                    <h3 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-400">
                      <Clock className="h-3.5 w-3.5 text-[#2563EB]" />
                      Select 5-Min Pickup Slot
                    </h3>
                    {outlet && (
                      <span className="text-[11px] font-medium text-slate-500">
                        Max {outlet.maxOrdersPerSlot} orders/slot
                      </span>
                    )}
                  </div>

                  {firstSlotIsFull && nextAvailableSlot && (
                    <div className="flex items-center justify-between gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-800">
                      <div className="flex items-center gap-1.5">
                        <Sparkles className="h-3.5 w-3.5 shrink-0 text-amber-600" />
                        <span>
                          High demand! Next open slot:{' '}
                          <strong>{nextAvailableSlot.shortLabel}</strong>
                        </span>
                      </div>
                      {selectedSlotId !== nextAvailableSlot.id && (
                        <button
                          type="button"
                          onClick={() => setSelectedSlotId(nextAvailableSlot.id)}
                          className="shrink-0 rounded-lg bg-amber-600 px-2 py-1 text-[11px] font-bold text-white hover:bg-amber-700"
                        >
                          Use Next
                        </button>
                      )}
                    </div>
                  )}

                  <div className="grid grid-cols-2 gap-2">
                    {state.pickupSlots.slice(0, 8).map((slot) => {
                      const remaining = getSlotRemainingCapacity(
                        outlet,
                        state.orders,
                        slot.id
                      );
                      const full = remaining <= 0;
                      const isSelected = selectedSlotId === slot.id && !full;

                      return (
                        <button
                          key={slot.id}
                          type="button"
                          disabled={full}
                          onClick={() => {
                            setSelectedSlotId(slot.id);
                            setErrorMsg(null);
                          }}
                          className={`flex flex-col items-start rounded-xl border p-2.5 text-left transition ${
                            full
                              ? 'cursor-not-allowed border-slate-200 bg-slate-100 opacity-65'
                              : isSelected
                              ? 'border-[#2563EB] bg-blue-50/80 ring-2 ring-[#2563EB]/20'
                              : 'border-slate-200 bg-white hover:border-blue-300'
                          }`}
                        >
                          <div className="flex w-full items-center justify-between gap-1">
                            <span
                              className={`text-xs font-bold ${
                                full
                                  ? 'text-slate-400 line-through'
                                  : isSelected
                                  ? 'text-[#2563EB]'
                                  : 'text-[#102B4E]'
                              }`}
                            >
                              {slot.shortLabel}
                            </span>
                            <span
                              className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold ${
                                full
                                  ? 'bg-red-100 text-red-700'
                                  : remaining <= 2
                                  ? 'bg-orange-100 text-orange-700'
                                  : 'bg-emerald-100 text-emerald-700'
                              }`}
                            >
                              {full ? 'FULL' : `${remaining} left`}
                            </span>
                          </div>
                          <span className="mt-0.5 text-[11px] text-slate-500">
                            {slot.label}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Student Info */}
                <div className="space-y-3 rounded-2xl border border-slate-200 bg-[#F5F7FB]/70 p-4">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    Pickup Details
                  </h3>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="student-name"
                        className="mb-1 block text-xs font-semibold text-[#102B4E]"
                      >
                        Student Name *
                      </label>
                      <input
                        id="student-name"
                        type="text"
                        required
                        value={studentName}
                        onChange={(e) => setStudentName(e.target.value)}
                        placeholder="e.g. Jordan Patel"
                        className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-[#102B4E] focus:border-[#2563EB] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="student-id"
                        className="mb-1 block text-xs font-semibold text-[#102B4E]"
                      >
                        Student ID *
                      </label>
                      <input
                        id="student-id"
                        type="text"
                        required
                        value={studentId}
                        onChange={(e) => setStudentId(e.target.value)}
                        placeholder="e.g. STU-2408"
                        className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm uppercase text-[#102B4E] focus:border-[#2563EB] focus:outline-none"
                      />
                    </div>
                  </div>
                  <div>
                    <label
                      htmlFor="order-notes"
                      className="mb-1 block text-xs font-semibold text-[#102B4E]"
                    >
                      Special Instructions (optional)
                    </label>
                    <input
                      id="order-notes"
                      type="text"
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="e.g. Less spicy, extra napkins"
                      className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-[#102B4E] focus:border-[#2563EB] focus:outline-none"
                    />
                  </div>
                </div>

                {errorMsg && (
                  <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-xs font-medium text-red-700">
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                    <span>{errorMsg}</span>
                  </div>
                )}
              </form>
            )}
          </div>
        )}

        {/* Drawer Footer for Step 1 */}
        {state.cart.length > 0 && !isConfirmStep && (
          <div className="border-t border-slate-200 bg-white px-5 py-4">
            <div className="mb-3 flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-slate-500">Order Total</p>
                <p className="text-xl font-extrabold text-[#102B4E]">
                  {formatCurrency(totalAmount)}
                </p>
              </div>
              <div className="text-right text-xs text-slate-500">
                <p className="font-semibold text-emerald-700">Zero convenience fee</p>
                <p>{selectedSlot ? `Pickup: ${selectedSlot.shortLabel}` : 'Select slot'}</p>
              </div>
            </div>
            <button
              type="submit"
              form="checkout-form"
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#2563EB] py-3 text-sm font-bold text-white shadow-sm shadow-blue-600/20 transition hover:bg-blue-700"
            >
              <span>Review &amp; Confirm Order</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        )}
      </aside>
    </div>
  );
};
