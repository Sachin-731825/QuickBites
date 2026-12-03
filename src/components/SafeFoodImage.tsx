import React, { useState } from 'react';
import { UtensilsCrossed } from 'lucide-react';

interface SafeFoodImageProps {
  src: string;
  alt: string;
  className?: string;
}

export const SafeFoodImage: React.FC<SafeFoodImageProps> = ({
  src,
  alt,
  className = '',
}) => {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div
        className={`flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 text-[#2563EB] ${className}`}
        aria-label={alt}
      >
        <UtensilsCrossed className="h-8 w-8 opacity-60" />
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      onError={() => setFailed(true)}
      className={className}
    />
  );
};
