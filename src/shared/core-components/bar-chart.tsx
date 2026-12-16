export interface Bar {
  label: string;
  value: number;
  /** Text shown above the bar. */
  display: string;
  fill: string;
  /** Optional comparison value drawn as a thin grey bar beside the main one. */
  previous?: number;
}

const AXIS = 30;

/** Column chart with gridlines. The last tick is the top of the scale. */
export function BarChart({
  label,
  bars,
  ticks,
  height,
  band,
  highlightLast = false,
}: {
  label: string;
  bars: Bar[];
  ticks: { value: number; label: string }[];
  /** Pixel height between the zero line and the top tick. */
  height: number;
  /** Shaded range over whole columns, e.g. a target window. */
  band?: { from: number; span: number; label: string };
  highlightLast?: boolean;
}) {
  const max = ticks.at(-1)?.value ?? 1;
  const px = (value: number) => `${(value / max) * height}px`;
  const column = `(100% - 42px) / ${bars.length}`;

  return (
    <div role="group" aria-label={label} className="overflow-x-auto">
      <div className="relative min-w-[560px]" style={{ height: height + AXIS + 44 }}>
        {highlightLast && (
          <div
            className="absolute right-0 rounded-t-xl rounded-b-lg bg-accent"
            style={{ width: `calc(${column})`, bottom: AXIS, height: height + 14 }}
          />
        )}
        {ticks.map((tick) => (
          <div
            key={tick.value}
            className="absolute inset-x-0 flex h-0 items-center"
            style={{ bottom: AXIS + (tick.value / max) * height }}
          >
            <span className="w-[38px] text-[13px] text-muted-foreground">{tick.label}</span>
            <span className="h-px flex-1 bg-border" />
          </div>
        ))}
        {band && (
          <div
            className="absolute rounded-t-xl rounded-b-lg bg-accent px-3 py-2 text-[13px] font-semibold text-accent-foreground"
            style={{
              left: `calc(42px + ${column} * ${band.from})`,
              width: `calc(${column} * ${band.span})`,
              bottom: AXIS,
              height: height + 34,
            }}
          >
            {band.label}
          </div>
        )}
        <div className="absolute right-0 bottom-0 left-[42px] flex items-end">
          {bars.map((bar) => (
            <div key={bar.label} className="flex min-w-0 flex-1 flex-col">
              <div className="flex items-end justify-center gap-[5px]">
                {bar.previous !== undefined && (
                  <span
                    className="w-[24%] rounded-t-md"
                    style={{
                      height: px(bar.previous),
                      background: 'linear-gradient(180deg, var(--bar-grey), var(--bar-grey-end))',
                    }}
                  />
                )}
                <span
                  className="flex flex-col items-center"
                  style={{ width: bar.previous === undefined ? '62%' : '38%' }}
                >
                  <span className="text-sm font-semibold">{bar.display}</span>
                  <span
                    className="w-full rounded-t-md"
                    style={{ height: px(bar.value), background: bar.fill }}
                  />
                </span>
              </div>
              <span className="h-[30px] pt-2 text-center text-[13px] whitespace-nowrap text-muted-foreground">
                {bar.label}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/** Horizontal share bar with a label on the left and a value on the right. */
export function ShareBar({
  label,
  value,
  width,
  color,
}: {
  label: string;
  value: string;
  width: number;
  color: string;
}) {
  return (
    <div className="grid grid-cols-[104px_minmax(0,1fr)_44px] items-center gap-3 text-[15px]">
      <span className="truncate">{label}</span>
      <span className="h-3 rounded-full bg-(--track)">
        <span
          className="block h-3 rounded-full"
          style={{ width: `${width}%`, background: color }}
        />
      </span>
      <span className="text-right font-semibold">{value}</span>
    </div>
  );
}
