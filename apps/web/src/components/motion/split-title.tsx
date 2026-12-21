import { cx } from '@/lib/format';

/** Título principal: cada palabra sube desde su línea base. Los lectores de pantalla lo leen entero. */
export function SplitTitle({ children, className }: { children: string; className?: string }) {
  return (
    <h1 className={cx('title-xl', className)}>
      <span className="sr-only">{children}</span>
      <span aria-hidden="true">
        {children.split(' ').map((word, i) => (
          <span key={i}>{i > 0 && ' '}<span className="title-word"><span style={{ '--i': i } as React.CSSProperties}>{word}</span></span></span>
        ))}
      </span>
    </h1>
  );
}
