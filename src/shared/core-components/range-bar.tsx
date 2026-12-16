/** A value marker on a track with a shaded target band. Positions are percentages. */
export function RangeBar({
  label,
  value,
  band,
  marker,
  color,
}: {
  label: string;
  value: string;
  band: { from: number; width: number };
  marker: number;
  color: string;
}) {
  const percent = (number: number) => `${String(number)}%`;
  return (
    <div className="grid grid-cols-[104px_minmax(0,1fr)_56px] items-center gap-3">
      <span className="truncate">{label}</span>
      <span className="relative h-2.5 rounded-full bg-(--track)">
        <span
          className="absolute h-2.5 rounded-sm bg-primary/25"
          style={{ left: percent(band.from), width: percent(band.width) }}
        />
        <span
          className="absolute -top-0.5 h-3.5 w-[5px] rounded-sm"
          style={{ left: percent(marker), background: color }}
        />
      </span>
      <strong className="text-right font-semibold whitespace-nowrap">{value}</strong>
    </div>
  );
}
