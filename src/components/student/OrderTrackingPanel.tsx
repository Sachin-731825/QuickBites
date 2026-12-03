import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  Check,
  Clock,
  MapPin,
  Receipt,
  Search,
  XCircle,
} from 'lucide-react';
import { useQuickBite } from '../../context/QuickBiteContext';
import { Order, OrderStatus } from '../../types';
import { formatCurrency, isOrderDelayed } from '../../utils/slots';
import { StatusBadge } from '../StatusBadge';
import { VegIndicator } from '../VegIndicator';

interface OrderTrackingPanelProps {
  highlightedOrderId: string | null;
  onBackToMenu: () => void;
}

const PROGRESS_STEPS: OrderStatus[] = [
  'Placed',
  'Accepted',
  'Preparing',
  'Ready',
  'Collected',
];

export const OrderTrackingPanel: React.FC<OrderTrackingPanelProps> = ({
  highlightedOrderId,
  onBackToMenu,
}) => {
  const { state, cancelOrder } = useQuickBite();
  const [tokenQuery, setTokenQuery] = useState('');
  const [confirmCancelId, setConfirmCancelId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(
    null
  );

  const visibleOrders = useMemo(() => {
    const q = tokenQuery.trim().toLowerCase();
    if (q) {
      return state.orders.filter(
        (o) =>
          o.token.toLowerCase().includes(q) ||
          o.studentName.toLowerCase().includes(q) ||
          o.outletName.toLowerCase().includes(q)
      );
    }

    const myIds = new Set(state.activeStudentOrderIds);
    const mine = state.orders.filter((o) => myIds.has(o.id));
    if (mine.length > 0) return mine;
    return state.orders.slice(0, 4);
  }, [state.orders, state.activeStudentOrderIds, tokenQuery]);

  const handleCancel = (order: Order) => {
    const res = cancelOrder(order.id);
    setConfirmCancelId(null);
    if (res.ok) {
      setFeedback({
        type: 'success',
        text: `Order ${order.token} cancelled. Its ${order.pickupSlotLabel} pickup slot capacity has been released.`,
      });
    } else {
      setFeedback({
        type: 'error',
        text: res.error ?? 'Could not cancel order.',
      });
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs sm:flex-row sm:items-center">
        <div>
          <button
            type="button"
            onClick={onBackToMenu}
            className="mb-2 inline-flex items-center gap-1.5 text-xs font-semibold text-[#2563EB] hover:underline"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Canteen Menu
          </button>
          <h1 className="text-xl font-extrabold text-[#102B4E] sm:text-2xl">
            Order Tracking &amp; Pickup Tokens
          </h1>
          <p className="mt-0.5 text-sm text-slate-500">
            Track live kitchen status or cancel unprepared orders to free up your slot.
          </p>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={tokenQuery}
            onChange={(e) => setTokenQuery(e.target.value)}
            placeholder="Search token (e.g. QB-107)..."
            className="w-full rounded-xl border border-slate-200 bg-[#F5F7FB] py-2.5 pl-9 pr-3 text-sm text-[#102B4E] focus:border-[#2563EB] focus:bg-white focus:outline-none"
          />
        </div>
      </div>

      {feedback && (
        <div
          className={`flex items-center justify-between rounded-2xl border px-4 py-3 text-sm font-medium ${
            feedback.type === 'success'
              ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
              : 'border-red-200 bg-red-50 text-red-700'
          }`}
        >
          <span>{feedback.text}</span>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            className="text-xs font-bold underline"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Orders List */}
      {visibleOrders.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
          <Receipt className="mx-auto h-10 w-10 text-slate-300" />
          <h3 className="mt-3 text-base font-bold text-[#102B4E]">
            No matching orders found
          </h3>
          <p className="mt-1 text-sm text-slate-500">
            Place a pre-order from any outlet or search by a valid token like QB-101.
          </p>
          <button
            type="button"
            onClick={onBackToMenu}
            className="mt-4 rounded-xl bg-[#2563EB] px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
          >
            Order Food Now
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5">
          {visibleOrders.map((order) => {
            const outlet = state.outlets.find((o) => o.id === order.outletId);
            const isHighlighted = highlightedOrderId === order.id;
            const isTerminalNegative =
              order.status === 'Cancelled' || order.status === 'Rejected';
            const canCancel =
              order.status === 'Placed' || order.status === 'Accepted';
            const currentStepIndex = PROGRESS_STEPS.indexOf(order.status);
            const delayed = isOrderDelayed(order);

            return (
              <div
                key={order.id}
                className={`rounded-2xl border bg-white p-5 shadow-xs transition ${
                  isHighlighted
                    ? 'border-[#2563EB] ring-2 ring-[#2563EB]/20'
                    : 'border-slate-200/80'
                }`}
              >
                {/* Top Summary */}
                <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-4">
                  <div className="flex items-center gap-3.5">
                    <div className="flex flex-col items-center justify-center rounded-2xl bg-[#102B4E] px-4 py-2.5 text-white">
                      <span className="text-[10px] font-semibold uppercase tracking-wider text-blue-200">
                        Token
                      </span>
                      <span className="text-xl font-extrabold tracking-tight">
                        {order.token}
                      </span>
                    </div>

                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-base font-bold text-[#102B4E]">
                          {order.outletName}
                        </h3>
                        <StatusBadge status={order.status} isDelayed={delayed} />
                      </div>
                      <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
                        <span className="inline-flex items-center gap-1 font-medium text-[#2563EB]">
                          <Clock className="h-3.5 w-3.5" />
                          Pickup: {order.pickupSlotLabel}
                        </span>
                        {outlet && (
                          <span className="inline-flex items-center gap-1">
                            <MapPin className="h-3.5 w-3.5" />
                            {outlet.location}
                          </span>
                        )}
                        <span>
                          Student: <strong className="text-[#102B4E]">{order.studentName}</strong> ({order.studentId})
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="text-right">
                    <p className="text-xs text-slate-500">Total</p>
                    <p className="text-lg font-extrabold text-[#102B4E]">
                      {formatCurrency(order.totalAmount)}
                    </p>
                  </div>
                </div>

                {/* Progress Stepper */}
                {isTerminalNegative ? (
                  <div className="my-4 flex items-center gap-2.5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                    <XCircle className="h-5 w-5 shrink-0" />
                    <div>
                      <span className="font-bold">Order {order.status}.</span>{' '}
                      {order.rejectionReason
                        ? `Reason: ${order.rejectionReason}`
                        : 'Pickup slot capacity was automatically released.'}
                    </div>
                  </div>
                ) : (
                  <div className="my-5">
                    <div className="grid grid-cols-5 gap-2">
                      {PROGRESS_STEPS.map((step, idx) => {
                        const completed = idx <= currentStepIndex;
                        const active = idx === currentStepIndex;
                        return (
                          <div key={step} className="flex flex-col items-center">
                            <div className="relative flex w-full items-center justify-center">
                              {idx > 0 && (
                                <div
                                  className={`absolute right-1/2 top-1/2 h-0.5 w-full -translate-y-1/2 ${
                                    idx <= currentStepIndex
                                      ? 'bg-[#2563EB]'
                                      : 'bg-slate-200'
                                  }`}
                                />
                              )}
                              <div
                                className={`relative z-10 flex h-7 w-7 items-center justify-center rounded-full border-2 text-xs font-bold transition ${
                                  step === 'Ready' && active
                                    ? 'border-emerald-600 bg-emerald-600 text-white ring-4 ring-emerald-100'
                                    : completed
                                    ? 'border-[#2563EB] bg-[#2563EB] text-white'
                                    : 'border-slate-200 bg-white text-slate-400'
                                }`}
                              >
                                {completed ? (
                                  <Check className="h-3.5 w-3.5" />
                                ) : (
                                  idx + 1
                                )}
                              </div>
                            </div>
                            <span
                              className={`mt-1.5 text-center text-[11px] font-semibold sm:text-xs ${
                                active
                                  ? step === 'Ready'
                                    ? 'text-emerald-700'
                                    : 'text-[#2563EB]'
                                  : completed
                                  ? 'text-[#102B4E]'
                                  : 'text-slate-400'
                              }`}
                            >
                              {step}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Items & Cancellation Action */}
                <div className="flex flex-col justify-between gap-4 rounded-xl bg-[#F5F7FB] p-3.5 sm:flex-row sm:items-center">
                  <div className="flex flex-wrap gap-2">
                    {order.items.map((item) => (
                      <span
                        key={item.menuItemId}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-[#102B4E]"
                      >
                        <VegIndicator isVeg={item.isVeg} showLabel={false} />
                        <span>
                          {item.quantity}x {item.name}
                        </span>
                      </span>
                    ))}
                    {order.notes && (
                      <span className="inline-flex items-center rounded-lg bg-blue-50 px-2.5 py-1 text-xs text-[#2563EB]">
                        Note: {order.notes}
                      </span>
                    )}
                  </div>

                  {!isTerminalNegative && order.status !== 'Collected' && (
                    <div className="shrink-0">
                      {canCancel ? (
                        confirmCancelId === order.id ? (
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-medium text-red-700">
                              Confirm cancel?
                            </span>
                            <button
                              type="button"
                              onClick={() => handleCancel(order)}
                              className="rounded-lg bg-red-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-red-700"
                            >
                              Yes, Cancel
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmCancelId(null)}
                              className="rounded-lg bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-600 ring-1 ring-slate-200"
                            >
                              Keep
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmCancelId(order.id)}
                            className="inline-flex items-center gap-1.5 rounded-xl border border-red-200 bg-white px-3.5 py-2 text-xs font-semibold text-red-600 transition hover:bg-red-50"
                          >
                            <AlertTriangle className="h-3.5 w-3.5" />
                            Cancel Order
                          </button>
                        )
                      ) : (
                        <span className="inline-block rounded-lg bg-slate-200/70 px-3 py-1.5 text-xs font-medium text-slate-600">
                          {order.status === 'Ready'
                            ? 'Ready at counter — show token!'
                            : 'Preparing — cancellation locked'}
                        </span>
                      )}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
