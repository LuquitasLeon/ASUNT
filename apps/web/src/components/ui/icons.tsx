import type { SVGProps } from 'react';

const PATHS = {
  pause: 'M8 5v14M16 5v14', play: 'M7 4.500l12 7.500-12 7.500z', lock: 'M6 11h12v10H6zM8.500 11V7.500a3.500 3.500 0 0 1 7 0V11', expand: 'M14 4h6v6M10 20H4v-6M20 4l-7 7M4 20l7-7', calendar: 'M4 6h16v14H4zM4 10h16M8 3v5M16 3v5', sparkle: 'M12 3l2 6 6 2-6 2-2 6-2-6-6-2 6-2z',
  order: 'M6 3h9l4 4v14H6zM15 3v4h4M9 14l2.500 2.500L16 12', stethoscope: 'M6 3v6a4 4 0 0 0 8 0V3M10 13v3a5 5 0 0 0 10 0v-3M20 13a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z', pill: 'M4.900 12.600l7.700-7.700a4.600 4.600 0 0 1 6.500 6.500l-7.700 7.700a4.600 4.600 0 0 1-6.500-6.500ZM8.700 8.700l6.600 6.600',
  tube: 'M9 3v13a3.500 3.500 0 0 0 7 0V3M7 3h11M9 11h7', video: 'M3 6h12v12H3zM15 10.500l6-3.500v10l-6-3.500', card: 'M3 5h18v14H3zM3 10h18M7 15h4', shield: 'M12 3l8 3v6c0 5-3.500 7.500-8 9-4.500-1.500-8-4-8-9V6zM8.500 12l2.500 2.500 4.500-4.500',
  join: 'M10 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM3 21c0-4 3-6.500 7-6.500 1.500 0 2.800.300 4 1M18 14v7M14.500 17.500h7', home: 'M3 11l9-7 9 7M6 9v11h12V9',
  arrow: 'M4 12h15M13 6l6 6-6 6', external: 'M8 6h10v10M18 6 6 18', search: 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14ZM16 16l5 5', menu: 'M4 7h16M4 13h16M4 19h10',
  close: 'M5 5l14 14M19 5 5 19', chevron: 'M6 9l6 6 6-6', download: 'M12 4v11M7 11l5 5 5-5M5 20h14', check: 'M5 12.5l5 5L20 7', pin: 'M12 21s7-6.2 7-11.5a7 7 0 1 0-14 0C5 14.8 12 21 12 21ZM12 7v5M9.5 9.5h5',
  phone: 'M6 3h4l1.5 5L9 10a12 12 0 0 0 5 5l2-2.5 5 1.5v4a2 2 0 0 1-2 2A16 16 0 0 1 4 5a2 2 0 0 1 2-2Z', email: 'M3 6h18v12H3zM3 7l9 7 9-7', web: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18ZM3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18',
  whatsapp: 'M4 20l1.3-4A8.5 8.5 0 1 1 8.3 19zM9 8.5c0 4 2.8 6.6 6.3 6.7l.9-1.8-2.2-1.2-1 1c-1.200-.5-2-1.300-2.500-2.500l1-1L10.500 7.500z', info: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18ZM12 11v6M12 7.200v.1', warning: 'M12 3 2.500 20h19zM12 10v5M12 17.500v.1', clock: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18ZM12 7v5l3.500 2',
} as const;
export type IconName = keyof typeof PATHS;

export function Icon({ name, className = '', ...props }: { name: IconName } & SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={`shrink-0 ${/(^|\s)size-/.test(className) ? '' : 'size-6'} ${className}`} {...props}>
      <path d={PATHS[name]} />
    </svg>
  );
}
