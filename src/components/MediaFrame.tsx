import React, { useState } from 'react';
import { Truck } from 'lucide-react';

interface MediaFrameProps {
  src: string;
  alt: string;
  className?: string;
  imgClassName?: string;
  fallbackLabel?: string;
  children?: React.ReactNode;
}

export const MediaFrame: React.FC<MediaFrameProps> = ({
  src,
  alt,
  className = '',
  imgClassName = 'object-cover',
  fallbackLabel,
  children,
}) => {
  const [failed, setFailed] = useState(false);

  return (
    <div
      className={`relative overflow-hidden bg-gradient-to-br from-[#0A0A0A] via-[#141A1D] to-[#0A0A0A] ${className}`}
    >
      {!failed ? (
        <img
          src={src}
          alt={alt}
          referrerPolicy="no-referrer"
          loading="eager"
          onError={() => setFailed(true)}
          className={`w-full h-full ${imgClassName}`}
        />
      ) : (
        <div className="w-full h-full flex flex-col items-center justify-center p-6 text-neutral-400">
          <Truck className="w-10 h-10 mb-2 text-[#079FC0]" />
          {fallbackLabel && (
            <span className="text-xs font-medium tracking-wide text-neutral-300 text-center">
              {fallbackLabel}
            </span>
          )}
        </div>
      )}
      {children}
    </div>
  );
};
