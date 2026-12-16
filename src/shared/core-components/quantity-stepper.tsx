import { Button } from './button';
import { Icon } from './icon';

export function QuantityStepper({
  label,
  value,
  onChange,
  min = 0,
}: {
  label: string;
  value: number;
  onChange: (value: number) => void;
  min?: number;
}) {
  return (
    <div className="inline-flex items-center gap-1 self-start rounded-full bg-muted p-1">
      <Button
        type="button"
        variant="surface"
        size="round"
        aria-label={`Decrease ${label}`}
        disabled={value <= min}
        onClick={() => {
          onChange(value - 1);
        }}
      >
        <Icon name="minus" size={18} />
      </Button>
      <output aria-label={label} className="min-w-13 text-center text-lg font-semibold">
        {value}
      </output>
      <Button
        type="button"
        variant="surface"
        size="round"
        aria-label={`Increase ${label}`}
        onClick={() => {
          onChange(value + 1);
        }}
      >
        <Icon name="plus" size={18} />
      </Button>
    </div>
  );
}
