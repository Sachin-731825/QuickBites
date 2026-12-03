import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Flame,
  MonitorPlay,
  PackageCheck,
} from 'lucide-react';
import { useQuickBite } from '../../context/QuickBiteContext';
import { isOrderDelayed } from '../../utils/slots';

export const LiveQueueView: React.FC = () => {
  const { state } = useQuickBite();
  const [selectedOutletId, setSelectedOutletId] = useState<string>('all');
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 15_000);
    return () => window.clearInterval(id);
  }, []);

  const scopedOrders = useMemo(() => {
    if (selectedOutletId === 'all') return state.orders;
    return state.orders.filter((o) => o.outletId === selectedOutletId);
  }, [state.orders, selectedOutletId]);

  const readyOrders = useMemo(
    () =>
      scopedOrders
        .filter((o) => o.status === 'Ready')
        .sort((a, b) => b.updatedAt - a.updatedAt),
    [scopedOrders]
  );

  const preparingOrders = useMemo(
    () =>
      scopedOrders
        .filter(
          (o) =>
            o.status === 'Preparing' ||
            o.status === 'Accepted' ||
            o.status === 'Placed'
        )
        .sort((a, b) => a.pickupTimestamp - b.pickupTimestamp),
    [scopedOrders]
  );

  const collectedOrders = useMemo(
    () =>
      scopedOrders
        .filter((o) => o.status === 'Collected')
        .sort((a, b) => b.updatedAt - a.updatedAt)
        .slice(0, 12),
    [scopedOrders]
  );

  const delayedCount = useMemo(
    () => preparingOrders.filter((o) => isOrderDelayed(o, now)).length,
    [preparingOrders, now]
  );

  const liveClock = new Date(now).toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  });

  return (
    <div className="space-y-6 pb-10">
      {/* Queue Header Banner */}
      <div className="flex flex-col justify-between gap-4 rounded-2xl bg-[#102B4E] p-5 text-white shadow-md lg:flex-row lg:items-center">
        <div className="flex items-start gap-3.5">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#2563EB] text-white">
            <MonitorPlay className="h-6 w-6" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-xl font-extrabold tracking-tight sm:text-2xl">
                Live Campus Pickup Queue
              </h1>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/20 px-2.5 py-0.5 text-xs font-bold text-emerald-300">
                <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400" />
                LIVE · {liveClock}
              </span>
              {delayedCount > 0 && (
                <span className="inline-flex items-center gap-1 rounded-full bg-red-500/20 px-2.5 py-0.5 text-xs font-bold text-red-300">
                  <AlertTriangle className="h-3.5 w-3.5" />
                  {delayedCount} Delayed
                </span>
              )}
            </div>
            <p className="mt-1 text-xs text-blue-200 sm:text-sm">
              Watch your QuickBite token number. Head to the outlet counter as soon as it turns green.
            </p>
          </div>
        </div>

        {/* Outlet Filter */}
        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => setSelectedOutletId('all')}
            className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
              selectedOutletId === 'all'
                ? 'bg-[#2563EB] text-white'
                : 'bg-white/10 text-blue-100 hover:bg-white/20'
            }`}
          >
            All Outlets
          </button>
          {state.outlets.map((outlet) => (
            <button
              key={outlet.id}
              type="button"
              onClick={() => setSelectedOutletId(outlet.id)}
              className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                selectedOutletId === outlet.id
                  ? 'bg-[#2563EB] text-white'
                  : 'bg-white/10 text-blue-100 hover:bg-white/20'
              }`}
            >
              {outlet.name}
            </button>
          ))}
        </div>
      </div>

      {/* Three-Column Live Board */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* READY FOR PICKUP */}
        <section className="flex flex-col rounded-3xl border-2 border-emerald-500/40 bg-white shadow-sm lg:col-span-5">
          <div className="flex items-center justify-between rounded-t-[22px] bg-emerald-600 px-5 py-4 text-white">
            <div className="flex items-center gap-2.5">
              <CheckCircle2 className="h-6 w-6" />
              <div>
                <h2 className="text-lg font-extrabold tracking-tight">
                  READY FOR PICKUP
                </h2>
                <p className="text-xs text-emerald-100">
                  Collect at outlet pickup counter
                </p>
              </div>
            </div>
            <span className="rounded-xl bg-white/20 px-3 py-1 text-sm font-extrabold">
              {readyOrders.length}
            </span>
          </div>

          <div className="flex-1 p-4 space-y-3">
            {readyOrders.length === 0 ? (
              <div className="flex h-48 flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-[#F5F7FB] text-center p-6">
                <CheckCircle2 className="h-8 w-8 text-slate-300" />
                <p className="mt-2 text-sm font-semibold text-slate-600">
                  No orders waiting at the counter
                </p>
                <p className="text-xs text-slate-400">
                  Orders marked Ready by vendors appear here immediately.
                </p>
              </div>
            ) : (
              readyOrders.map((order) => (
                <div
                  key={order.id}
                  className="flex items-center justify-between gap-4 rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4 shadow-xs"
                >
                  <div>
                    <div className="text-3xl font-black tracking-tight text-emerald-700">
                      {order.token}
                    </div>
                    <p className="mt-1 text-sm font-bold text-[#102B4E]">
                      {order.outletName}
                    </p>
                    <p className="text-xs text-slate-600">
                      {order.studentName} · Slot {order.pickupSlotLabel}
                    </p>
                  </div>
                  <div className="text-right">
                    <span className="inline-flex items-center rounded-full bg-emerald-600 px-3 py-1 text-xs font-extrabold uppercase tracking-wider text-white">
                      Now Serving
                    </span>
                    <p className="mt-2 text-xs font-medium text-slate-500">
                      {order.items.reduce((s, i) => s + i.quantity, 0)} item(s)
                    </p>
                  </div>
                </div>
              ))
            )}
          </div>
        </section>

        {/* PREPARING / IN KITCHEN */}
        <section className="flex flex-col rounded-3xl border border-slate-200 bg-white shadow-sm lg:col-span-4">
          <div className="flex items-center justify-between rounded-t-3xl bg-[#2563EB] px-5 py-4 text-white">
            <div className="flex items-center gap-2.5">
              <Flame className="h-6 w-6" />
              <div>
                <h2 className="text-lg font-extrabold tracking-tight">
                  PREPARING
                </h2>
                <p className="text-xs text-blue-100">
                  Kitchen queue &amp; upcoming slots
                </p>
              </div>
            </div>
            <span className="rounded-xl bg-white/20 px-3 py-1 text-sm font-extrabold">
              {preparingOrders.length}
            </span>
          </div>

          <div className="flex-1 p-4 space-y-2.5">
            {preparingOrders.length === 0 ? (
              <div className="flex h-48 flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-[#F5F7FB] text-center p-6">
                <Clock className="h-8 w-8 text-slate-300" />
                <p className="mt-2 text-sm font-semibold text-slate-600">
                  Kitchen queue is clear
                </p>
              </div>
            ) : (
              preparingOrders.map((order) => {
                const delayed = isOrderDelayed(order, now);
                return (
                  <div
                    key={order.id}
                    className={`flex items-center justify-between gap-3 rounded-2xl border p-3.5 ${
                      delayed
                        ? 'border-red-300 bg-red-50/80'
                        : 'border-slate-200/80 bg-[#F5F7FB]'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xl font-black text-[#102B4E]">
                          {order.token}
                        </span>
                        <span
                          className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
                            order.status === 'Preparing'
                              ? 'bg-amber-100 text-amber-800'
                              : order.status === 'Accepted'
                              ? 'bg-blue-100 text-[#2563EB]'
                              : 'bg-orange-100 text-orange-700'
                          }`}
                        >
                          {order.status}
                        </span>
                      </div>
                      <p className="mt-0.5 truncate text-xs font-bold text-slate-700">
                        {order.outletName}
                      </p>
                      <p className="text-[11px] text-slate-500">
                        Pickup: {order.pickupSlotLabel}
                      </p>
                    </div>

                    {delayed ? (
                      <span className="inline-flex shrink-0 items-center gap-1 rounded-xl bg-red-600 px-2.5 py-1 text-[11px] font-bold text-white shadow-xs">
                        <AlertTriangle className="h-3.5 w-3.5" />
                        Delayed
                      </span>
                    ) : (
                      <span className="shrink-0 text-xs font-semibold text-slate-500">
                        On Time
                      </span>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </section>

        {/* RECENTLY COLLECTED */}
        <section className="flex flex-col rounded-3xl border border-slate-200 bg-white shadow-sm lg:col-span-3">
          <div className="flex items-center justify-between rounded-t-3xl bg-slate-800 px-5 py-4 text-white">
            <div className="flex items-center gap-2">
              <PackageCheck className="h-5 w-5 text-slate-300" />
              <div>
                <h2 className="text-base font-extrabold tracking-tight">
                  COLLECTED
                </h2>
                <p className="text-[11px] text-slate-300">
                  Recently picked up
                </p>
              </div>
            </div>
            <span className="rounded-xl bg-white/15 px-2.5 py-1 text-xs font-extrabold">
              {collectedOrders.length}
            </span>
          </div>

          <div className="flex-1 p-4 space-y-2">
            {collectedOrders.length === 0 ? (
              <div className="flex h-48 flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-[#F5F7FB] text-center p-6">
                <PackageCheck className="h-8 w-8 text-slate-300" />
                <p className="mt-2 text-xs font-semibold text-slate-500">
                  No collected orders yet
                </p>
              </div>
            ) : (
              collectedOrders.map((order) => (
                <div
                  key={order.id}
                  className="flex items-center justify-between rounded-xl border border-slate-200/70 bg-[#F5F7FB]/80 px-3.5 py-2.5"
                >
                  <div>
                    <span className="text-sm font-extrabold text-slate-700">
                      {order.token}
                    </span>
                    <p className="text-[11px] font-medium text-slate-500">
                      {order.outletName}
                    </p>
                  </div>
                  <span className="rounded-full bg-slate-200 px-2 py-0.5 text-[10px] font-bold uppercase text-slate-600">
                    Collected
                  </span>
                </div>
              ))
            )}
          </div>
        </section>
      </div>
    </div>
  );
};
