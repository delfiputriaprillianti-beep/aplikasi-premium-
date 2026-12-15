import { useState } from 'react';

interface ProductIconProps {
  name: string;
  imageUrl?: string | null;
  badgeCode: string;
  brandColor?: string;
  sizeClass?: string;
}

export function ProductIcon({
  name,
  imageUrl,
  badgeCode,
  brandColor = '#282828',
  sizeClass = 'w-12 h-12',
}: ProductIconProps) {
  const [imgError, setImgError] = useState(false);

  if (imageUrl && !imgError) {
    return (
      <div
        className={`${sizeClass} rounded-[6px] bg-white border border-[#282828]/10 p-1.5 flex items-center justify-center shrink-0 shadow-sm overflow-hidden`}
      >
        <img
          src={imageUrl}
          alt={`Ikon ${name}`}
          onError={() => setImgError(true)}
          className="w-full h-full object-contain rounded-[3px]"
          loading="lazy"
        />
      </div>
    );
  }

  return (
    <div
      className={`${sizeClass} rounded-[6px] font-display font-bold text-base text-white flex items-center justify-center shrink-0 shadow-sm`}
      style={{ backgroundColor: brandColor || '#282828' }}
      aria-hidden="true"
    >
      {badgeCode}
    </div>
  );
}
