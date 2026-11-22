interface LogoProps {
  className?: string;
  showWordmark?: boolean;
}

export function Logo({ className = '', showWordmark = true }: LogoProps) {
  return (
    <span className={`inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 ${className}`}>
      <svg
        width="28"
        height="28"
        viewBox="0 0 32 32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect width="32" height="32" rx="8" className="fill-slate-900 dark:fill-slate-800" />
        <path d="M16 5 A11 11 0 0 1 27 16 L16 16 Z" fill="#7C3AED" />
        <path d="M27 16 A11 11 0 0 1 16 27 L16 16 Z" fill="#6366F1" />
        <path d="M16 27 A11 11 0 0 1 5 16 L16 16 Z" fill="#10B981" />
        <path d="M5 16 A11 11 0 0 1 16 5 L16 16 Z" fill="#F59E0B" />
        <circle cx="16" cy="16" r="4.2" className="fill-slate-900 dark:fill-slate-950" stroke="#F8FAFC" strokeWidth="1.5" />
        <circle cx="16" cy="16" r="1.4" fill="#F8FAFC" />
        <path d="M16 1.5 L18.6 6.8 L13.4 6.8 Z" fill="#F8FAFC" />
      </svg>
      {showWordmark && (
        <span className="text-[17px] font-bold tracking-tight text-slate-900 dark:text-slate-50 whitespace-nowrap">
          RandomPickFlow
        </span>
      )}
    </span>
  );
}
