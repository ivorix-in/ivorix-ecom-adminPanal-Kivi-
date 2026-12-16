import { categories, countProducts } from '@/entities/category';
import { toneFill, toneSolid } from '@/shared/lib';
import { BarChart, Legend, Panel, PanelHeader, StatCard } from '@/shared/core-components';

const subcategories = categories.flatMap((category) =>
  category.subcategories.map((sub) => ({ ...sub, tone: category.tone, parent: category.name })),
);

export function SubcategoryPanel() {
  const total = categories.reduce((sum, category) => sum + countProducts(category), 0);
  const largest = [...categories].sort((a, b) => countProducts(b) - countProducts(a))[0];
  const top = [...subcategories].sort((a, b) => b.productCount - a.productCount)[0];
  const hidden = subcategories.filter((sub) => !sub.visible);

  return (
    <Panel className="flex flex-col gap-5">
      <PanelHeader title="Products by subcategory" icon="grid">
        <Legend items={categories.map((c) => ({ label: c.name, color: toneSolid[c.tone] }))} />
      </PanelHeader>

      <div className="flex flex-wrap gap-3.5">
        {largest && (
          <StatCard
            icon="grid"
            tone="violet"
            label="Largest category"
            value={largest.name}
            hint={`${countProducts(largest)} of ${total} products`}
          />
        )}
        {top && (
          <StatCard
            icon="star"
            tone="green"
            label="Top subcategory"
            value={top.name}
            hint={`${top.productCount} products`}
          />
        )}
        <StatCard
          icon="eye"
          tone="orange"
          label="Hidden from store"
          value={String(hidden.length)}
          {...(hidden[0] && { hint: `${hidden[0].name}, under ${hidden[0].parent}` })}
        />
      </div>

      <BarChart
        label="Products in each subcategory"
        bars={subcategories.map((sub) => ({
          label: sub.name,
          value: sub.productCount,
          display: String(sub.productCount),
          fill: toneFill[sub.tone],
        }))}
        ticks={[0, 4, 8, 12].map((value) => ({ value, label: String(value) }))}
        height={140}
      />
    </Panel>
  );
}
