import type { ButtonHTMLAttributes } from 'react';
import { BitButton, type BitButtonSize } from './button';

export interface BitTabButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  active: boolean;
  size?: BitButtonSize;
}

export function BitTabButton({
  active,
  size = 'md',
  className,
  children,
  ...props
}: BitTabButtonProps) {
  return (
    <BitButton
      role="tab"
      aria-selected={active}
      variant={active ? 'primary' : 'default'}
      size={size}
      className={className}
      {...props}
    >
      {children}
    </BitButton>
  );
}
