import type { InputHTMLAttributes } from 'react';
import { cn } from './cn';

export interface BitInputProps extends InputHTMLAttributes<HTMLInputElement> {
  wrapperClassName?: string;
}

export function BitInput({
  className,
  wrapperClassName,
  ...props
}: BitInputProps) {
  return (
    <div
      className={cn(
        'relative mx-1 flex items-center border-y-4 border-line bg-bg transition-colors focus-within:border-accent',
        wrapperClassName,
      )}
    >
      <input
        {...props}
        className={cn(
          'retro-pixel-font relative z-[1] w-full bg-transparent px-3 py-2 text-sm text-ink placeholder:text-muted/65 focus:outline-none',
          className,
        )}
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -mx-1 border-x-4 border-inherit"
      />
    </div>
  );
}
