import Link from 'next/link';
import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from 'react';
import { cn } from './cn';

export type BitButtonVariant =
  | 'default'
  | 'primary'
  | 'success'
  | 'warning'
  | 'danger'
  | 'outline';

export type BitButtonSize = 'xs' | 'sm' | 'md' | 'lg';

const VARIANT_BODY: Record<BitButtonVariant, string> = {
  default: 'bg-surface-2 text-ink hover:bg-surface',
  primary: 'bg-primary text-[#111318] font-bold hover:brightness-110',
  success: 'bg-accent text-[#111318] font-bold hover:brightness-110',
  warning: 'bg-amber text-[#111318] font-bold hover:brightness-110',
  danger: 'bg-danger text-[#111318] font-bold hover:brightness-110',
  outline: 'bg-bg text-ink hover:bg-surface-2',
};

const VARIANT_BORDER: Record<BitButtonVariant, string> = {
  default: 'bg-line-dim',
  primary: 'bg-ink',
  success: 'bg-ink',
  warning: 'bg-ink',
  danger: 'bg-ink',
  outline: 'bg-line',
};

const SIZE_CLASSES: Record<BitButtonSize, string> = {
  xs: 'px-2.5 py-1 text-[11px]',
  sm: 'px-3 py-1.5 text-xs',
  md: 'px-4 py-2 text-xs sm:text-sm',
  lg: 'px-5 py-2.5 text-sm',
};

function BitButtonFrame({ variant }: { variant: BitButtonVariant }) {
  const bColor = VARIANT_BORDER[variant];
  return (
    <span aria-hidden="true" className="pointer-events-none contents">
      {/* Top & bottom pixel bars */}
      <span className={cn('absolute -top-1 left-1 right-1 h-1', bColor)} />
      <span className={cn('absolute -bottom-1 left-1 right-1 h-1', bColor)} />
      {/* 4 corner notches */}
      <span className={cn('absolute top-0 left-0 size-1', bColor)} />
      <span className={cn('absolute top-0 right-0 size-1', bColor)} />
      <span className={cn('absolute bottom-0 left-0 size-1', bColor)} />
      <span className={cn('absolute bottom-0 right-0 size-1', bColor)} />
      {/* Left & right side bars */}
      <span className={cn('absolute top-1 bottom-1 -left-1 w-1', bColor)} />
      <span className={cn('absolute top-1 bottom-1 -right-1 w-1', bColor)} />
      {/* Top highlight & bottom bevel */}
      <span className="absolute top-0 left-1 right-1 h-[3px] bg-white/20" />
      <span className="absolute bottom-0 left-1 right-1 h-[3px] bg-black/30" />
    </span>
  );
}

export interface BitButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: BitButtonVariant;
  size?: BitButtonSize;
}

export function BitButton({
  variant = 'default',
  size = 'sm',
  className,
  children,
  type = 'button',
  disabled,
  ...props
}: BitButtonProps) {
  return (
    <button
      type={type}
      disabled={disabled}
      className={cn(
        'retro-pixel-font relative mx-1 inline-flex items-center justify-center gap-1.5 select-none cursor-pointer transition-transform active:translate-y-0.5 disabled:opacity-45 disabled:cursor-not-allowed',
        VARIANT_BODY[variant],
        SIZE_CLASSES[size],
        className,
      )}
      {...props}
    >
      <span className="relative z-[1] inline-flex items-center justify-center gap-1.5">
        {children}
      </span>
      <BitButtonFrame variant={variant} />
    </button>
  );
}

export interface BitLinkButtonProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
  href: string;
  variant?: BitButtonVariant;
  size?: BitButtonSize;
  children: ReactNode;
  external?: boolean;
}

export function BitLinkButton({
  href,
  variant = 'default',
  size = 'sm',
  className,
  children,
  external = false,
  ...props
}: BitLinkButtonProps) {
  const classes = cn(
    'retro-pixel-font relative mx-1 inline-flex items-center justify-center gap-1.5 select-none cursor-pointer transition-transform active:translate-y-0.5 no-underline',
    VARIANT_BODY[variant],
    SIZE_CLASSES[size],
    className,
  );

  if (external) {
    return (
      <a href={href} className={classes} {...props}>
        <span className="relative z-[1] inline-flex items-center justify-center gap-1.5">
          {children}
        </span>
        <BitButtonFrame variant={variant} />
      </a>
    );
  }

  return (
    <Link href={href} className={classes}>
      <span className="relative z-[1] inline-flex items-center justify-center gap-1.5">
        {children}
      </span>
      <BitButtonFrame variant={variant} />
    </Link>
  );
}
