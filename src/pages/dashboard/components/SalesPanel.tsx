import { ordersToPack } from '@/entities/order';
import { formatRupees, toneSolid } from '@/shared/lib';
import { BarChart, Legend, Panel, PanelHeader, StatCard } from '@/shared/core-components';
import data from '../model/dashboard.json';

const thousands = (minor: number) => minor / 100 / 1000;

export function SalesPanel() {
  const { week } = data;
  const bars = week.days.map((day) => ({
    label: day.label,
    value: thousands(day.revenue),
    previous: thousands(day.previousRevenue),
    display: `${thousands(day.revenue)}k`,
    fill: 'linear-gradient(180deg, #5856da, var(--bar-violet-end))',
  }));

  return (
    <Panel className="flex flex-[999_1_640px] flex-col gap-5">
      <PanelHeader title="Sales this week" icon="report">
        <Legend
          items={[
            { label: 'This week', color: toneSolid.violet },
            { label: 'Last week', color: toneSolid.grey },
          ]}
        />
      </PanelHeader>

      <div className="flex flex-wrap gap-3.5">
        <StatCard
          icon="rupee"
          tone="violet"
          label="Revenue"
          value={formatRupees(week.revenue)}
          hint={`${week.revenueChangePercent}% more than last week`}
        />
        <StatCard
          icon="bag"
          tone="orange"
          label="Orders"
          value={String(week.orders)}
          hint={`${ordersToPack} waiting to be packed`}
        />
        <StatCard
          icon="check"
          tone="green"
          label="Average order"
          value={formatRupees(week.averageOrder)}
          hint={`Across ${week.orders} orders`}
        />
      </div>

      <BarChart
        label="Daily revenue in thousand rupees"
        bars={bars}
        ticks={[0, 20, 40, 60, 80].map((value) => ({
          value,
          label: value ? `${value}k` : '0',
        }))}
        height={200}
        highlightLast
      />
    </Panel>
  );
}
