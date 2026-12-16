import { useId } from 'react';

export function LineChart({
  label,
  values,
  captions,
}: {
  label: string;
  values: number[];
  /** Texts spread under the axis, e.g. first, middle and last date. */
  captions: string[];
}) {
  const fill = useId();
  const max = Math.max(...values, 1);
  const x = (index: number) => (index / Math.max(values.length - 1, 1)) * 100;
  const y = (value: number) => 95 - (value / max) * 90;
  const line = values.map((value, index) => `${String(x(index))},${String(y(value))}`).join(' ');

  return (
    <div role="img" aria-label={label}>
      <svg
        aria-hidden="true"
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        className="h-44 w-full overflow-visible"
      >
        <defs>
          <linearGradient id={fill} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#5856da" stopOpacity=".25" />
            <stop offset="1" stopColor="#5856da" stopOpacity="0" />
          </linearGradient>
        </defs>
        <polygon points={`0,100 ${line} 100,100`} fill={`url(#${fill})`} />
        <polyline
          points={line}
          fill="none"
          stroke="#5856da"
          strokeWidth="2.5"
          strokeLinejoin="round"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
      <div className="mt-2 flex justify-between text-[13px] text-muted-foreground">
        {captions.map((caption) => (
          <span key={caption}>{caption}</span>
        ))}
      </div>
    </div>
  );
}
