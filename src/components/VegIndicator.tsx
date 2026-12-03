import React from 'react';

interface VegIndicatorProps {
  isVeg: boolean;
  showLabel?: boolean;
}

export const VegIndicator: React.FC<VegIndicatorProps> = ({
  isVeg,
  showLabel = true,
}) => {
  return (
    <span className="inline-flex items-center gap-1.5">
      <span
        className={`inline-flex h-4 w-4 items-center justify-center rounded-sm border ${
          isVeg ? 'border-emerald-600' : 'border-red-600'
        } bg-white`}
        title={isVeg ? 'Vegetarian' : 'Non-Vegetarian'}
      >
        <span
          className={`h-2 w-2 rounded-full ${
            isVeg ? 'bg-emerald-600' : 'bg-red-600'
          }`}
        />
      </span>
      {showLabel && (
        <span
          className={`text-xs font-medium ${
            isVeg ? 'text-emerald-700' : 'text-red-700'
          }`}
        >
          {isVeg ? 'Veg' : 'Non-Veg'}
        </span>
      )}
    </span>
  );
};
