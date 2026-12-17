import { useId, type ReactNode } from 'react';
import { TOAST_LIFETIME_MS, cn } from '@/shared/lib';
import { Icon, type IconName } from './icon';

/** Shows its text on hover and keyboard focus of the child. */
export function Tooltip({ text, children }: { text: string; children: ReactNode }) {
  const id = useId();
  return (
    <span className="group relative inline-flex" aria-describedby={id}>
      {children}
      <span
        id={id}
        role="tooltip"
        className="invisible absolute bottom-full left-1/2 z-30 mb-2.5 -translate-x-1/2 rounded-xl bg-foreground px-3.5 py-2 text-sm whitespace-nowrap text-background group-focus-within:visible group-hover:visible"
      >
        {text}
      </span>
    </span>
  );
}

export function ProgressBar({ label, value }: { label: string; value: number }) {
  return (
    <div>
      <div className="mb-2 flex justify-between gap-3">
        <span>{label}</span>
        <strong className="font-semibold">{value}%</strong>
      </div>
      <div
        role="progressbar"
        aria-label={label}
        aria-valuenow={value}
        aria-valuemin={0}
        aria-valuemax={100}
        className="h-3 rounded-full bg-(--track)"
      >
        <div
          className="h-3 rounded-full bg-linear-to-r from-[#9d9cf0] to-[#5856da]"
          style={{ width: `${String(value)}%` }}
        />
      </div>
    </div>
  );
}

const alerts = {
  info: { icon: 'info', box: 'bg-accent', title: 'text-accent-foreground' },
  success: { icon: 'check', box: 'bg-[#3a927a]/13', title: 'text-[#17694a] dark:text-[#6fd3a8]' },
  warning: { icon: 'warning', box: 'bg-[#d39a2c]/15', title: 'text-(--warning-text)' },
  danger: { icon: 'warning', box: 'bg-[#cf5353]/13', title: 'text-(--danger-text)' },
} satisfies Record<string, { icon: IconName; box: string; title: string }>;

export function Alert({
  tone,
  title,
  children,
}: {
  tone: keyof typeof alerts;
  title: string;
  children: ReactNode;
}) {
  const style = alerts[tone];
  return (
    <div
      role={tone === 'danger' ? 'alert' : 'note'}
      className={cn('flex gap-3 rounded-[18px] px-4 py-3.5', style.box)}
    >
      <span className={style.title}>
        <Icon name={style.icon} />
      </span>
      <div>
        <div className={cn('font-semibold', style.title)}>{title}</div>
        <div className="text-sm">{children}</div>
      </div>
    </div>
  );
}

export interface ToastMessage {
  id: number;
  text: string;
}

export function ToastStack({
  messages,
  onDismiss,
}: {
  messages: ToastMessage[];
  onDismiss: (id: number) => void;
}) {
  return (
    <div aria-live="polite" className="flex flex-col gap-2.5">
      {messages.map((message) => (
        <div
          key={message.id}
          className="relative flex animate-toast-in items-center gap-3 overflow-hidden rounded-[18px] border border-[#3a927a]/40 bg-popover py-3 pr-4 pl-3.5 shadow-[0_18px_44px_rgba(30,34,70,.18)] motion-reduce:animate-none dark:shadow-[0_18px_44px_rgba(0,0,0,.6)]"
        >
          <span className="relative grid size-9 flex-none place-items-center">
            {/* A ring spreads out from the tick once, to catch the eye. */}
            <span
              aria-hidden
              className="absolute inset-0 animate-toast-ring rounded-xl bg-[#3a927a]/45 motion-reduce:hidden"
            />
            <span className="relative grid size-9 animate-toast-pop place-items-center rounded-xl bg-[#3a927a]/20 text-[#17694a] motion-reduce:animate-none dark:text-[#6fd3a8]">
              <Icon name="check" size={18} />
            </span>
          </span>
          <span className="flex-1 font-medium">{message.text}</span>
          <button
            type="button"
            aria-label="Dismiss message"
            onClick={() => {
              onDismiss(message.id);
            }}
            className="grid size-11 cursor-pointer place-items-center rounded-[14px] text-muted-foreground hover:bg-muted"
          >
            <Icon name="close" size={16} />
          </button>
          {/* Shows how long the message stays. */}
          <span
            aria-hidden
            style={{ animationDuration: `${String(TOAST_LIFETIME_MS)}ms` }}
            className="absolute inset-x-0 bottom-0 h-[3px] origin-left animate-toast-timer bg-[#3a927a]/70 motion-reduce:hidden"
          />
        </div>
      ))}
    </div>
  );
}
