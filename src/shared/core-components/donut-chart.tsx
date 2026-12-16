export function DonutChart({
  label,
  segments,
}: {
  label: string;
  /** Values are percentages that add up to 100. */
  segments: { label: string; value: number; color: string }[];
}) {
  return (
    <div className="flex flex-wrap items-center gap-6">
      <svg role="img" aria-label={label} viewBox="0 0 42 42" className="size-40 -rotate-90">
        {segments.map((segment, index) => (
          <circle
            key={segment.label}
            cx="21"
            cy="21"
            r="16"
            fill="none"
            stroke={segment.color}
            strokeWidth="6"
            pathLength="100"
            strokeDasharray={`${String(Math.max(segment.value - 0.8, 0))} 100`}
            strokeDashoffset={-segments.slice(0, index).reduce((sum, part) => sum + part.value, 0)}
          />
        ))}
      </svg>
      <ul className="flex flex-[1_1_160px] flex-col gap-3">
        {segments.map((segment) => (
          <li key={segment.label} className="flex items-center gap-2.5">
            <span className="size-2.5 rounded-full" style={{ background: segment.color }} />
            <span className="flex-1">{segment.label}</span>
            <strong className="font-semibold">{segment.value}%</strong>
          </li>
        ))}
      </ul>
    </div>
  );
}
