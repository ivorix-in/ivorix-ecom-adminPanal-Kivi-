import { formatLakh, toneFill, toneSolid, type Tone } from '@/shared/lib';
import { BarChart, Legend, Panel, PanelHeader, StatCard } from '@/shared/core-components';
import summary from '../model/summary.json';

export function StockCoverPanel() {
  const bars = summary.coverBuckets.map((bucket) => ({
    label: bucket.label,
    value: bucket.count,
    display: String(bucket.count),
    fill: toneFill[bucket.tone as Tone],
  }));

  return (
    <Panel className="flex flex-col gap-5">
      <PanelHeader title="Stock cover across products" icon="layers">
        <Legend
          items={[
            { label: 'Low', color: toneSolid.red },
            { label: 'Watch', color: toneSolid.amber },
            { label: 'In target', color: toneSolid.violet },
            { label: 'Overstock', color: toneSolid.grey },
          ]}
        />
      </PanelHeader>

      <div className="flex flex-wrap gap-3.5">
        <StatCard
          icon="clock"
          tone="violet"
          label="Average cover"
          value={`${summary.averageCoverDays} days`}
          hint="Target is 14 to 30 days"
        />
        <StatCard
          icon="check"
          tone="green"
          label="In target"
          value={`${summary.inTargetPercent}%`}
          hint={`${summary.inTargetCount} of ${summary.totalProducts} products`}
        />
        <StatCard
          icon="rupee"
          tone="orange"
          label="Overstock value"
          value={formatLakh(summary.overstockValue)}
          hint={`Held in ${summary.overstockCount} products`}
        />
      </div>

      <BarChart
        label="Products by days of stock cover"
        bars={bars}
        ticks={[0, 8, 16, 24].map((value) => ({ value, label: String(value) }))}
        height={150}
        band={{ from: 2, span: 2, label: 'Target, 14 to 30 days' }}
      />
    </Panel>
  );
}
