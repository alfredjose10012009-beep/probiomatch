import { useState } from 'react';
import { Dna } from 'lucide-react';

interface SafeImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackLabel?: string;
  initials?: string;
}

export function SafeImage({
  src,
  alt,
  className = '',
  fallbackLabel = 'Laboratory preview',
  initials,
}: SafeImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    if (initials) {
      return (
        <div
          aria-label={alt}
          className={`flex items-center justify-center rounded-full bg-gradient-to-br from-indigo-100 via-teal-100 to-purple-100 text-indigo-950 font-semibold border border-indigo-200/70 shadow-inner ${className}`}
        >
          <span>{initials}</span>
        </div>
      );
    }

    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center gap-2 rounded-2xl bg-gradient-to-br from-indigo-50 via-teal-50 to-amber-50 border border-indigo-200/60 text-text-secondary p-4 text-center ${className}`}
      >
        <div className="h-9 w-9 rounded-full bg-white/80 border border-indigo-200/60 flex items-center justify-center text-accent-primary shadow-sm">
          <Dna className="h-4 w-4" />
        </div>
        <span className="text-xs font-medium text-text-muted">{fallbackLabel}</span>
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
}
