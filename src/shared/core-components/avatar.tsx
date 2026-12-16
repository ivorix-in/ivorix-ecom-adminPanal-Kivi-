import { cn } from '@/shared/lib';

const tones = [
  'bg-[#e4e3fb] text-[#3a38a8]',
  'bg-[#fbe6d9] text-[#8a3d14]',
  'bg-[#dcefe8] text-[#17594a]',
];

const circle =
  'inline-grid size-11 flex-none place-items-center rounded-full border-2 border-card text-sm font-semibold';

function initials(name: string) {
  return name
    .split(' ')
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join('');
}

export function Avatar({ name }: { name: string }) {
  return (
    <span role="img" aria-label={name} className={cn(circle, tones[name.length % tones.length])}>
      {initials(name)}
    </span>
  );
}

export function AvatarStack({ names, max = 3 }: { names: string[]; max?: number }) {
  return (
    <span className="inline-flex *:-ml-2.5 *:first:ml-0">
      {names.slice(0, max).map((name) => (
        <Avatar key={name} name={name} />
      ))}
      {names.length > max && (
        <span className={cn(circle, 'bg-muted text-muted-foreground')}>+{names.length - max}</span>
      )}
    </span>
  );
}

const badgeTones = {
  primary: 'bg-primary text-white',
  danger: 'bg-[#b23333] text-white',
  neutral: 'bg-(--segment) text-muted-foreground',
  soft: 'bg-accent text-accent-foreground',
};

export function CountBadge({
  children,
  tone = 'primary',
}: {
  children: number | string;
  tone?: keyof typeof badgeTones;
}) {
  return (
    <span
      className={cn(
        'inline-block min-w-6 rounded-full px-2 text-center text-[13px] leading-6 font-semibold',
        badgeTones[tone],
      )}
    >
      {children}
    </span>
  );
}
