interface SafinaLogoProps {
  size?: 'sm' | 'md' | 'lg';
  inverted?: boolean;
}

export function SafinaLogo({ size = 'md', inverted = false }: SafinaLogoProps) {
  const iconDim = size === 'sm' ? 'w-8 h-8' : size === 'lg' ? 'w-12 h-12' : 'w-9 h-9';
  const textClass =
    size === 'sm' ? 'text-lg' : size === 'lg' ? 'text-2xl' : 'text-xl';

  return (
    <div className="flex items-center gap-2.5 shrink-0">
      <div
        className={`${iconDim} rounded-xl flex items-center justify-center shrink-0 ${
          inverted
            ? 'bg-white/15 border border-white/25'
            : 'bg-[#0D4A36] border border-[#093828]'
        }`}
      >
        <svg
          viewBox="0 0 36 36"
          fill="none"
          className="w-5 h-5"
          aria-hidden="true"
        >
          {/* Minimalist geometric Islamic eight-point star / ark motif */}
          <path
            d="M18 4L22.2 13.8L32 18L22.2 22.2L18 32L13.8 22.2L4 18L13.8 13.8L18 4Z"
            stroke="#D4AF37"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <circle cx="18" cy="18" r="4.5" fill="#FFFFFF" />
        </svg>
      </div>
      <span
        className={`font-display font-bold tracking-tight whitespace-nowrap ${textClass} ${
          inverted ? 'text-white' : 'text-[#0D4A36]'
        }`}
      >
        SAFINA
      </span>
    </div>
  );
}
