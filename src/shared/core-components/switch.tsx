import { cn } from '@/shared/lib';

export function Switch({
  checked,
  label,
  onToggle,
}: {
  checked: boolean;
  label: string;
  onToggle: () => void;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={onToggle}
      className="inline-flex h-11 w-[52px] cursor-pointer items-center px-1"
    >
      <span
        className={cn(
          'flex h-[26px] w-11 rounded-full p-[3px] shadow-inner',
          checked ? 'justify-end bg-primary' : 'justify-start bg-[#8f96aa]',
        )}
      >
        <span className="size-5 rounded-full bg-white shadow" />
      </span>
    </button>
  );
}
