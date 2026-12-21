/** Versión provisoria del logo (sol, ola y nombre en serifa). Reemplazar cuando ASUNT envíe el vector oficial. */
export function Logo({ inverted = false }: { inverted?: boolean }) {
  return (
    <span className="flex items-center gap-2 sm:gap-2.5">
      <svg viewBox="0 0 120 66" className="h-7 w-auto sm:h-8" aria-hidden="true">
        <path d="M41 39a29 29 0 1 1 56-3c-14 7-28 2-40 1-6 0-11 1-16 2Z" fill="var(--color-sol)" />
        <path d="M1 62C22 36 44 38 66 45c22 6 42 2 53-15-6 28-32 35-58 28-22-6-40-5-60 4Z" fill={inverted ? '#5cc4e4' : 'var(--color-celeste)'} />
      </svg>
      <span className={`font-display text-[1.45rem] leading-none tracking-[0.01em] sm:text-[1.75rem] ${inverted ? 'text-white' : 'text-tinta'}`}>ASUNT</span>
    </span>
  );
}
