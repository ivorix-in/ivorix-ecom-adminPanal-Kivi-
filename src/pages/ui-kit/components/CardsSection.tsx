import {
  BarChart,
  DonutChart,
  Icon,
  LineChart,
  MediaCard,
  RangeBar,
  ShareBar,
  StatCard,
  StatusPill,
  type PillTone,
} from '@/shared/core-components';
import { toneFill, toneSolid, type Tone } from '@/shared/lib';
import { Block } from './Block';

const cover: [string, number, Tone][] = [
  ['0 to 7 days', 4, 'red'],
  ['7 to 14', 6, 'amber'],
  ['14 to 21', 15, 'violet'],
  ['21 to 30', 21, 'violet'],
  ['30 to 45', 11, 'grey'],
  ['45 to 60', 5, 'grey'],
  ['60 days +', 2, 'grey'],
];

const bars = cover.map(([label, value, tone]) => ({
  label,
  value,
  display: String(value),
  fill: toneFill[tone],
}));

const products: [string, string, PillTone, string][] = [
  ['Linen shirt', '₹1,499', 'success', 'Healthy'],
  ['Canvas backpack', '₹2,199', 'danger', '5 days left'],
  ['Field watch', '₹4,499', 'accent', '10% off'],
  ['Merino sweater', '₹2,899', 'accent', 'New'],
];

export function CardsSection() {
  return (
    <>
      <Block title="Stat tiles">
        <div className="flex flex-wrap gap-3.5">
          <StatCard
            icon="rupee"
            tone="violet"
            label="Revenue"
            value="₹3,68,000"
            hint="15% more than last week"
          />
          <StatCard
            icon="check"
            tone="green"
            label="In target"
            value="56%"
            hint="36 of 64 products"
          />
          <StatCard
            icon="layers"
            tone="orange"
            label="Overstock value"
            value="₹2.4 lakh"
            hint="Held in 18 products"
          />
          <StatCard
            icon="clock"
            tone="grey"
            label="Average cover"
            value="26 days"
            hint="Target is 14 to 30 days"
          />
        </div>
      </Block>

      <Block title="Bar chart with target" className="flex-[999_1_560px]">
        <BarChart
          label="Products by days of stock"
          bars={bars}
          ticks={[0, 8, 16, 24].map((value) => ({ value, label: String(value) }))}
          height={220}
          band={{ from: 2, span: 2, label: 'Target' }}
        />
      </Block>

      <Block title="Share chart" className="flex-[1_1_360px]">
        <DonutChart
          label="Sales by category"
          segments={[
            { label: 'Apparel', value: 38, color: toneSolid.violet },
            { label: 'Footwear', value: 24, color: toneSolid.green },
            { label: 'Bags', value: 16, color: toneSolid.orange },
            { label: 'Other', value: 22, color: toneSolid.grey },
          ]}
        />
      </Block>

      <Block title="Line chart" className="flex-[1_1_450px]">
        <LineChart
          label="Daily revenue, last two weeks"
          values={[21, 26, 24, 33, 30, 38, 35, 41, 37, 46, 44, 49, 47, 55]}
          captions={['3 Dec', '10 Dec', 'Today, ₹55k']}
        />
      </Block>

      <div className="flex flex-[1_1_450px] flex-col gap-5">
        <Block title="Horizontal bars" className="flex-none">
          <div className="flex flex-col gap-3.5">
            <ShareBar label="Apparel" value="38%" width={90} color={toneFill.violet} />
            <ShareBar label="Footwear" value="24%" width={57} color={toneFill.green} />
            <ShareBar label="Bags" value="16%" width={38} color={toneSolid.orange} />
          </div>
        </Block>
        <Block title="Stock cover bars" className="flex-none">
          <div className="flex flex-col gap-3.5">
            <RangeBar
              label="Low"
              value="5 d"
              band={{ from: 23, width: 27 }}
              marker={8}
              color={toneSolid.red}
            />
            <RangeBar
              label="In target"
              value="24 d"
              band={{ from: 23, width: 27 }}
              marker={40}
              color={toneSolid.violet}
            />
            <RangeBar
              label="Overstock"
              value="44 d"
              band={{ from: 23, width: 27 }}
              marker={73}
              color={toneSolid.grey}
            />
          </div>
        </Block>
      </div>

      <Block title="Product cards">
        <div className="flex flex-wrap gap-4">
          {products.map(([title, price, tone, label]) => (
            <MediaCard
              key={title}
              media={<Icon name="box" size={64} />}
              title={title}
              subtitle={price}
              badge={<StatusPill tone={tone} label={label} />}
            />
          ))}
        </div>
      </Block>
    </>
  );
}
