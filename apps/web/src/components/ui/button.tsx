import type { ReactNode } from 'react';
import { cx, isExternal } from '@/lib/format';
import { Icon } from './icons';
import { SmartLink } from './smart-link';

const STYLES = {
  primary: 'bg-azul text-white hover:bg-tinta',
  light: 'bg-white text-tinta hover:bg-niebla',
  outline: 'border border-current hover:bg-tinta hover:text-white',
} as const;
export const buttonClass = (style: keyof typeof STYLES = 'primary') =>
  cx('group/b inline-flex min-h-12 items-center justify-center gap-3 rounded-[3px] px-5 py-2 text-center font-semibold transition-colors duration-300', STYLES[style]);

export function ButtonLink({ href, children, variant = 'primary', className }: { href: string; children: ReactNode; variant?: keyof typeof STYLES; className?: string }) {
  return (
    <SmartLink href={href} className={cx(buttonClass(variant), className)}>
      {children}
      <Icon name={isExternal(href) ? 'external' : 'arrow'} className="size-5 transition-transform duration-300 ease-suave group-hover/b:translate-x-1" />
    </SmartLink>
  );
}

/** Enlace de texto con flecha, para acciones secundarias. */
export function TextLink({ href, children, className }: { href: string; children: ReactNode; className?: string }) {
  return (
    <SmartLink href={href} className={cx('group inline-flex min-h-11 items-center gap-2 font-semibold text-enlace', className)}>
      <span className="link-draw">{children}</span>
      <Icon name={isExternal(href) ? 'external' : 'arrow'} className="size-4.5 transition-transform duration-300 ease-suave group-hover:translate-x-1" />
    </SmartLink>
  );
}
