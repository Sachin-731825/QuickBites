import React from 'react';
import { OrderStatus } from '../types';

interface StatusBadgeProps {
  status: OrderStatus;
  isDelayed?: boolean;
}

const STATUS_STYLES: Record<OrderStatus, string> = {
  Placed: 'bg-orange-50 text-orange-700 border-orange-200',
  Accepted: 'bg-blue-50 text-[#2563EB] border-blue-200',
  Preparing: 'bg-amber-50 text-amber-700 border-amber-200',
  Ready: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Collected: 'bg-slate-100 text-slate-600 border-slate-200',
  Cancelled: 'bg-red-50 text-red-700 border-red-200',
  Rejected: 'bg-red-50 text-red-700 border-red-200',
};

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status, isDelayed }) => {
  return (
    <span className="inline-flex items-center gap-1.5">
      <span
        className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${STATUS_STYLES[status]}`}
      >
        {status}
      </span>
      {isDelayed && (
        <span className="inline-flex items-center rounded-full border border-red-200 bg-red-50 px-2 py-0.5 text-[11px] font-semibold text-red-600">
          Delayed
        </span>
      )}
    </span>
  );
};
