import { Slot } from '@radix-ui/react-slot';
import { cva, type VariantProps } from 'class-variance-authority';
import type * as React from 'react';
import { cn } from '@/shared/lib';
import { Spinner } from './spinner';

const buttonVariants = cva(
  "inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-md text-sm font-medium whitespace-nowrap transition-all outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default: 'bg-primary text-primary-foreground shadow-xs hover:bg-primary/90',
        destructive: 'bg-destructive text-white shadow-xs hover:bg-destructive/90',
        outline: 'border bg-background shadow-xs hover:bg-accent hover:text-accent-foreground',
        secondary: 'bg-secondary text-secondary-foreground shadow-xs hover:bg-secondary/80',
        ghost: 'hover:bg-accent hover:text-accent-foreground',
        link: 'text-primary underline-offset-4 hover:underline',
        brand:
          'rounded-full bg-linear-to-b from-[#5654d8] to-[#4341c4] font-semibold text-white shadow-sm hover:brightness-110',
        surface: 'rounded-full border border-input bg-card font-semibold shadow-xs hover:bg-muted',
        soft: 'rounded-full bg-accent font-semibold text-accent-foreground hover:brightness-95',
        plain: 'rounded-full font-semibold text-accent-foreground hover:bg-accent',
        danger:
          'rounded-full bg-linear-to-b from-[#cf4b4b] to-[#b23333] font-semibold text-white shadow-sm hover:brightness-110',
        // Soft status colours for actions that switch something off or on.
        warning:
          'rounded-full bg-(--bar-amber-end) font-semibold text-(--warning-text) hover:brightness-95',
        success:
          'rounded-full bg-(--bar-green-end) font-semibold text-(--success-text) hover:brightness-95',
      },
      size: {
        default: 'h-9 px-4 py-2',
        sm: 'h-8 gap-1.5 rounded-md px-3',
        lg: 'h-10 rounded-md px-6',
        icon: 'size-9',
        pill: 'h-11 rounded-full px-4',
        'pill-sm': 'h-9 rounded-full px-3.5',
        'pill-lg': 'h-[52px] rounded-full px-6 text-base',
        round: 'size-11 rounded-full',
      },
    },
    defaultVariants: { variant: 'default', size: 'default' },
  },
);

type ButtonProps = React.ComponentProps<'button'> &
  VariantProps<typeof buttonVariants> & { asChild?: boolean; loading?: boolean };

function Button({
  className,
  variant,
  size,
  asChild = false,
  loading = false,
  disabled,
  children,
  ...props
}: ButtonProps) {
  const classes = cn(buttonVariants({ variant, size, className }));
  if (asChild) {
    return (
      <Slot className={classes} {...props}>
        {children}
      </Slot>
    );
  }
  return (
    <button
      className={classes}
      disabled={disabled === true || loading}
      aria-busy={loading || undefined}
      {...props}
    >
      {loading && <Spinner />}
      {children}
    </button>
  );
}

export { Button, buttonVariants };
