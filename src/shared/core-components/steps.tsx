import { cn } from '@/shared/lib';

export function Steps({
  steps,
  current,
  onChange,
}: {
  steps: string[];
  /** Index of the step being worked on. */
  current: number;
  onChange: (index: number) => void;
}) {
  return (
    <ol className="flex flex-wrap gap-x-3.5 gap-y-2.5">
      {steps.map((step, index) => (
        <li key={step} className="flex-[1_1_150px]">
          <button
            type="button"
            aria-current={index === current ? 'step' : undefined}
            onClick={() => {
              onChange(index);
            }}
            className={cn(
              'block min-h-14 w-full cursor-pointer text-left font-semibold',
              index === current && 'text-accent-foreground',
              index > current && 'text-muted-foreground',
            )}
          >
            <span
              className={cn(
                'mb-2.5 block h-1.5 rounded-full',
                index <= current ? 'bg-primary' : 'bg-(--track)',
              )}
            />
            {index + 1}. {step}
          </button>
        </li>
      ))}
    </ol>
  );
}
