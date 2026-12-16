import type { ComponentProps, ReactNode } from 'react';
import { cn } from '@/shared/lib';

type ChoiceProps = Omit<ComponentProps<'input'>, 'type'> & { children?: ReactNode };

const row = 'flex min-h-11 cursor-pointer items-center gap-3 text-[15px]';
const control = 'size-5 flex-none cursor-pointer accent-primary';

/** Without children, give it an `aria-label`. */
export function Checkbox({ children, className, ...props }: ChoiceProps) {
  const input = <input type="checkbox" className={control} {...props} />;
  if (!children) return input;
  return (
    <label className={cn(row, className)}>
      {input}
      {children}
    </label>
  );
}

export function Radio({ children, className, ...props }: ChoiceProps) {
  return (
    <label className={cn(row, className)}>
      <input type="radio" className={control} {...props} />
      {children}
    </label>
  );
}
