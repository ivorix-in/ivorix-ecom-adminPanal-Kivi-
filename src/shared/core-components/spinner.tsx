import { cn } from '@/shared/lib';

export function Spinner({ className }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        'inline-block size-[18px] flex-none animate-spin rounded-full border-[2.5px] border-current border-r-transparent',
        className,
      )}
    />
  );
}
