import Link from 'next/link';
import type { AnchorHTMLAttributes } from 'react';
import { isExternal } from '@/lib/format';

/** Enlace que sabe si sale del sitio: en ese caso abre aparte y lo avisa. */
export function SmartLink({ href, children, ...props }: { href: string } & AnchorHTMLAttributes<HTMLAnchorElement>) {
  if (isExternal(href)) {
    return <a href={href} target="_blank" rel="noopener noreferrer" {...props}>{children}<span className="sr-only"> (se abre en otra pestaña)</span></a>;
  }
  if (!href.startsWith('/') || href.startsWith('/media/')) return <a href={href} {...props}>{children}</a>;
  return <Link href={href} {...props}>{children}</Link>;
}
