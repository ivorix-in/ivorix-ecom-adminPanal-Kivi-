import { cn } from '@/shared/lib';
import { Icon, type IconName } from './icon';

const statTones = {
  violet:
    'from-[#ebeafd] to-[#dedcfb] text-[#4a48cc] dark:from-[#2b2c5c] dark:to-[#232450] dark:text-[#b9b8ff]',
  green:
    'from-[#e2f5ee] to-[#cdebe0] text-[#17694a] dark:from-[#17402f] dark:to-[#123427] dark:text-[#6fd3a8]',
  orange:
    'from-[#fdeadd] to-[#fbdac6] text-[#b5501b] dark:from-[#46291a] dark:to-[#3b2216] dark:text-[#ffab74]',
  grey: 'from-[#eff0f5] to-[#e2e4ec] text-[#565d73] dark:from-[#2c3044] dark:to-[#252839] dark:text-[#b4bbd0]',
};

export function StatCard({
  icon,
  tone,
  label,
  value,
  hint,
}: {
  icon: IconName;
  tone: keyof typeof statTones;
  label: string;
  value: string;
  hint?: string;
}) {
  return (
    <div className="flex flex-[1_1_180px] gap-3.5 rounded-[18px] bg-muted px-5 py-4">
      <span
        className={cn(
          'grid size-10 flex-none place-items-center rounded-xl bg-linear-to-b',
          statTones[tone],
        )}
      >
        <Icon name={icon} />
      </span>
      <div className="min-w-0">
        <div className="text-muted-foreground">{label}</div>
        <div className="text-[27px] leading-9 tracking-tight">{value}</div>
        {hint && <div className="text-[13px] text-muted-foreground">{hint}</div>}
      </div>
    </div>
  );
}

const pillTones = {
  accent: 'bg-accent text-accent-foreground',
  success: 'bg-[#e6f5ee] text-[#17694a] dark:bg-[#143528] dark:text-[#6fd3a8]',
  warning: 'bg-[#fdf3d9] text-[#7d5600] dark:bg-[#3a2f12] dark:text-[#f0c463]',
  danger: 'bg-[#fdeaea] text-[#a93232] dark:bg-[#3d1c22] dark:text-[#ff9b9b]',
  neutral: 'bg-[#eef0f5] text-[#535b70] dark:bg-[#262a3c] dark:text-[#b4bbd0]',
};

export type PillTone = keyof typeof pillTones;

export function StatusPill({
  tone,
  label,
  dot = true,
}: {
  tone: PillTone;
  label: string;
  /** The small dot before the label. */
  dot?: boolean;
}) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-2 rounded-full px-3 py-1 text-[13px] font-medium whitespace-nowrap',
        pillTones[tone],
      )}
    >
      {dot && <span className="size-1.5 rounded-full bg-current" />}
      {label}
    </span>
  );
}

export function Legend({ items }: { items: { label: string; color: string }[] }) {
  return (
    <ul className="flex flex-wrap gap-4">
      {items.map((item) => (
        <li key={item.label} className="flex items-center gap-2 text-[13px] text-muted-foreground">
          <span className="size-2.5 rounded-full" style={{ background: item.color }} />
          {item.label}
        </li>
      ))}
    </ul>
  );
}
