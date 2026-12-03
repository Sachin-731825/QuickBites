import React, { useState } from 'react';
import {
  ChefHat,
  GraduationCap,
  MonitorPlay,
  RotateCcw,
  ShoppingBag,
  Zap,
} from 'lucide-react';
import { AppMode } from '../types';
import { useQuickBite } from '../context/QuickBiteContext';
import { formatCurrency } from '../utils/slots';

interface NavbarProps {
  mode: AppMode;
  onModeChange: (mode: AppMode) => void;
  studentTab: 'browse' | 'orders';
  onStudentTabChange: (tab: 'browse' | 'orders') => void;
  onOpenCart: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  mode,
  onModeChange,
  studentTab,
  onStudentTabChange,
  onOpenCart,
}) => {
  const { state, resetDemoData } = useQuickBite();
  const [confirmReset, setConfirmReset] = useState(false);

  const cartCount = state.cart.reduce((sum, item) => sum + item.quantity, 0);
  const cartTotal = state.cart.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  const pendingVendorCount = state.orders.filter(
    (o) => o.status === 'Placed' || o.status === 'Accepted' || o.status === 'Preparing'
  ).length;

  const readyQueueCount = state.orders.filter((o) => o.status === 'Ready').length;

  const activeStudentOrdersCount = state.orders.filter(
    (o) =>
      state.activeStudentOrderIds.includes(o.id) &&
      o.status !== 'Collected' &&
      o.status !== 'Cancelled' &&
      o.status !== 'Rejected'
  ).length;

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/95 backdrop-blur">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between gap-3">
          {/* Brand */}
          <button
            type="button"
            onClick={() => {
              onModeChange('student');
              onStudentTabChange('browse');
            }}
            className="flex items-center gap-2.5 text-left focus:outline-none"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#2563EB] text-white shadow-sm shadow-blue-600/25">
              <Zap className="h-5 w-5 fill-current" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-lg font-extrabold tracking-tight text-[#102B4E]">
                  QuickBite
                </span>
                <span className="hidden rounded-md bg-blue-50 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#2563EB] sm:inline-block">
                  Campus MVP
                </span>
              </div>
              <p className="hidden text-[11px] font-medium text-slate-500 sm:block">
                Skip the break-time queue
              </p>
            </div>
          </button>

          {/* Desktop Mode Switcher */}
          <nav
            aria-label="Demo module switcher"
            className="hidden items-center rounded-xl bg-[#F5F7FB] p-1 ring-1 ring-slate-200/80 md:flex"
          >
            <button
              type="button"
              onClick={() => onModeChange('student')}
              className={`flex items-center gap-2 rounded-lg px-3.5 py-1.5 text-sm font-semibold transition-all ${
                mode === 'student'
                  ? 'bg-white text-[#2563EB] shadow-sm'
                  : 'text-slate-600 hover:text-[#102B4E]'
              }`}
            >
              <GraduationCap className="h-4 w-4" />
              <span>Student</span>
            </button>

            <button
              type="button"
              onClick={() => onModeChange('vendor')}
              className={`flex items-center gap-2 rounded-lg px-3.5 py-1.5 text-sm font-semibold transition-all ${
                mode === 'vendor'
                  ? 'bg-white text-[#2563EB] shadow-sm'
                  : 'text-slate-600 hover:text-[#102B4E]'
              }`}
            >
              <ChefHat className="h-4 w-4" />
              <span>Vendor Dashboard</span>
              {pendingVendorCount > 0 && (
                <span className="rounded-full bg-orange-100 px-1.5 py-0.5 text-[11px] font-bold text-orange-700">
                  {pendingVendorCount}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => onModeChange('queue')}
              className={`flex items-center gap-2 rounded-lg px-3.5 py-1.5 text-sm font-semibold transition-all ${
                mode === 'queue'
                  ? 'bg-white text-[#2563EB] shadow-sm'
                  : 'text-slate-600 hover:text-[#102B4E]'
              }`}
            >
              <MonitorPlay className="h-4 w-4" />
              <span>Live Queue</span>
              {readyQueueCount > 0 && (
                <span className="rounded-full bg-emerald-100 px-1.5 py-0.5 text-[11px] font-bold text-emerald-700">
                  {readyQueueCount}
                </span>
              )}
            </button>
          </nav>

          {/* Right Action Controls */}
          <div className="flex items-center gap-2">
            {mode === 'student' && (
              <>
                <button
                  type="button"
                  onClick={() =>
                    onStudentTabChange(studentTab === 'orders' ? 'browse' : 'orders')
                  }
                  className={`rounded-xl px-3 py-2 text-xs font-semibold transition-colors sm:text-sm ${
                    studentTab === 'orders'
                      ? 'bg-[#102B4E] text-white'
                      : 'border border-slate-200 bg-white text-[#102B4E] hover:bg-slate-50'
                  }`}
                >
                  Track Orders
                  {activeStudentOrdersCount > 0 && (
                    <span className="ml-1.5 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-[#2563EB] px-1.5 text-[11px] font-bold text-white">
                      {activeStudentOrdersCount}
                    </span>
                  )}
                </button>

                <button
                  type="button"
                  onClick={onOpenCart}
                  className="flex items-center gap-2 rounded-xl bg-[#2563EB] px-3.5 py-2 text-xs font-semibold text-white shadow-sm shadow-blue-600/20 transition hover:bg-blue-700 sm:text-sm"
                >
                  <ShoppingBag className="h-4 w-4" />
                  <span>Cart</span>
                  {cartCount > 0 && (
                    <span className="rounded-md bg-white/20 px-1.5 py-0.5 text-xs font-bold">
                      {cartCount} · {formatCurrency(cartTotal)}
                    </span>
                  )}
                </button>
              </>
            )}

            <div className="relative">
              <button
                type="button"
                onClick={() => setConfirmReset((v) => !v)}
                title="Reset demo data"
                className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white p-2 text-xs font-medium text-slate-600 transition hover:bg-slate-50 hover:text-[#102B4E] sm:px-3"
              >
                <RotateCcw className="h-4 w-4" />
                <span className="hidden lg:inline">Reset Demo</span>
              </button>

              {confirmReset && (
                <div className="absolute right-0 mt-2 w-64 rounded-2xl border border-slate-200 bg-white p-4 shadow-xl">
                  <p className="text-xs font-semibold text-[#102B4E]">
                    Restore fresh demo data?
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    Resets orders, pickup slots, cart, and menu edits back to defaults.
                  </p>
                  <div className="mt-3 flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setConfirmReset(false)}
                      className="rounded-lg px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-100"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        resetDemoData();
                        setConfirmReset(false);
                      }}
                      className="rounded-lg bg-red-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-red-700"
                    >
                      Reset
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Mobile Mode Switcher */}
        <div className="flex items-center gap-1 border-t border-slate-100 py-2 md:hidden">
          <button
            type="button"
            onClick={() => onModeChange('student')}
            className={`flex flex-1 items-center justify-center gap-1.5 rounded-lg py-1.5 text-xs font-semibold ${
              mode === 'student'
                ? 'bg-[#2563EB] text-white'
                : 'bg-[#F5F7FB] text-slate-600'
            }`}
          >
            <GraduationCap className="h-3.5 w-3.5" />
            <span>Student</span>
          </button>
          <button
            type="button"
            onClick={() => onModeChange('vendor')}
            className={`flex flex-1 items-center justify-center gap-1.5 rounded-lg py-1.5 text-xs font-semibold ${
              mode === 'vendor'
                ? 'bg-[#2563EB] text-white'
                : 'bg-[#F5F7FB] text-slate-600'
            }`}
          >
            <ChefHat className="h-3.5 w-3.5" />
            <span>Vendor ({pendingVendorCount})</span>
          </button>
          <button
            type="button"
            onClick={() => onModeChange('queue')}
            className={`flex flex-1 items-center justify-center gap-1.5 rounded-lg py-1.5 text-xs font-semibold ${
              mode === 'queue'
                ? 'bg-[#2563EB] text-white'
                : 'bg-[#F5F7FB] text-slate-600'
            }`}
          >
            <MonitorPlay className="h-3.5 w-3.5" />
            <span>Queue ({readyQueueCount})</span>
          </button>
        </div>
      </div>
    </header>
  );
};
