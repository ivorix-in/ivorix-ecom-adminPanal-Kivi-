import { Link } from 'react-router';
import { formatRupees, toneSolid, type Tone } from '@/shared/lib';
import { artBackdrop, Illustration, Panel, PanelHeader, ShareBar } from '@/shared/core-components';
import data from '../model/dashboard.json';

const barFill: Partial<Record<Tone, string>> = {
  violet: 'linear-gradient(90deg, #9d9cf0, #5856da)',
  green: 'linear-gradient(90deg, #7cc4b2, #3a927a)',
  grey: '#8b93a8',
};

export function CategorySales() {
  const { bestSeller } = data;

  return (
    <Panel className="flex flex-[1_1_360px] flex-col gap-6">
      <PanelHeader title="Sales by category" icon="grid">
        <Link to="/categories" className="font-semibold text-accent-foreground">
          View all
        </Link>
      </PanelHeader>

      {data.categorySales.map((category) => (
        <ShareBar
          key={category.name}
          label={category.name}
          value={`${category.percent}%`}
          width={category.barPercent}
          color={barFill[category.tone as Tone] ?? toneSolid[category.tone as Tone]}
        />
      ))}

      <div className="mt-auto flex items-center gap-3.5 border-t pt-5">
        <span className={`grid size-[76px] flex-none place-items-center rounded-xl ${artBackdrop}`}>
          <Illustration art={bestSeller.art} size={58} />
        </span>
        <div>
          <div className="text-[13px] text-muted-foreground">Best seller, 30 days</div>
          <div className="text-base font-semibold">{bestSeller.name}</div>
          <div className="text-muted-foreground">
            {bestSeller.sold} sold at {formatRupees(bestSeller.price)}
          </div>
        </div>
      </div>
    </Panel>
  );
}
