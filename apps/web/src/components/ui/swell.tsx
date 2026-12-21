/** La ola del logo en grande, tono sobre tono: da profundidad a las franjas de color. */
export function Swell({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 900 400" preserveAspectRatio="xMaxYMax slice" aria-hidden="true" className={`pointer-events-none absolute inset-y-0 right-0 h-full w-[min(62rem,100%)] fill-white ${className}`}>
      <path opacity="0.07" d="M0 400C150 210 330 190 520 250s290 10 380-140v290z" />
      <path opacity="0.08" d="M210 400c120-130 260-140 400-90s220 0 290-90v180z" />
    </svg>
  );
}
