import { Rule } from '../motion/rule';

export function BlockTitle({ children }: { children?: string }) {
  return children ? <><Rule className="mb-4" /><h2 className="title-md mb-6">{children}</h2></> : null;
}
