import { useId, type ComponentProps, type ReactNode } from 'react';
import { cn } from '@/shared/lib';
import { Icon } from './icon';

const box =
  'rounded-[14px] border border-input bg-card transition-[border-color,box-shadow] focus-within:border-ring focus-within:ring-4 focus-within:ring-accent';

function Message({
  id,
  hint,
  error,
}: {
  id: string;
  hint: string | undefined;
  error: string | undefined;
}) {
  if (error) {
    return (
      <span id={id} className="flex items-center gap-1.5 text-[13px] text-(--danger-text)">
        <Icon name="info" size={14} />
        {error}
      </span>
    );
  }
  if (!hint) return null;
  return (
    <span id={id} className="text-[13px] text-muted-foreground">
      {hint}
    </span>
  );
}

type TextFieldProps = Omit<ComponentProps<'input'>, 'prefix'> & {
  label: string;
  hint?: string | undefined;
  error?: string | undefined;
  /** Icon or symbol inside the box, before the text. */
  prefix?: ReactNode;
  /** Icon button inside the box, after the text. */
  suffix?: ReactNode;
};

export function TextField({
  label,
  hint,
  error,
  prefix,
  suffix,
  className,
  disabled,
  ...props
}: TextFieldProps) {
  const id = useId();
  return (
    <div className={cn('flex min-w-0 flex-col gap-1.5', className)}>
      <label htmlFor={id} className="text-sm font-semibold">
        {label}
      </label>
      <div
        className={cn(
          box,
          'flex h-[46px] items-center gap-2.5 px-4',
          error && 'border-destructive ring-4 ring-destructive/15',
          disabled && 'bg-muted',
        )}
      >
        {prefix && <span className="flex text-muted-foreground">{prefix}</span>}
        <input
          id={id}
          disabled={disabled}
          aria-invalid={error ? true : undefined}
          aria-describedby={hint || error ? `${id}-note` : undefined}
          className="h-full min-w-0 flex-1 bg-transparent text-[15px] outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed"
          {...props}
        />
        {suffix && <span className="-mr-3 flex text-muted-foreground">{suffix}</span>}
      </div>
      <Message id={`${id}-note`} hint={hint} error={error} />
    </div>
  );
}

/** Multi-line text with a character counter. */
export function TextArea({
  label,
  value,
  maxLength,
  onChange,
  ...props
}: Omit<ComponentProps<'textarea'>, 'value' | 'onChange'> & {
  label: string;
  value: string;
  maxLength: number;
  onChange: (value: string) => void;
}) {
  const id = useId();
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-semibold">
        {label}
      </label>
      <div className={box}>
        <textarea
          id={id}
          rows={4}
          value={value}
          maxLength={maxLength}
          onChange={(event) => {
            onChange(event.target.value);
          }}
          className="block w-full resize-none bg-transparent px-4 py-3 text-[15px] leading-6 outline-none placeholder:text-muted-foreground"
          {...props}
        />
      </div>
      <span className="text-right text-[13px] text-muted-foreground">
        {value.length} of {maxLength}
      </span>
    </div>
  );
}
