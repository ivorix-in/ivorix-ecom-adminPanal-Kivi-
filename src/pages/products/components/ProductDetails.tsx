import { getStockSummary, stockStatusMeta, type Product } from '@/entities/product';
import { cn, formatRupees } from '@/shared/lib';
import {
  Button,
  Icon,
  artBackdrop,
  Illustration,
  ShareBar,
  StatCard,
  StatusPill,
  surface,
} from '@/shared/core-components';

const barColors = [
  'linear-gradient(90deg, #9d9cf0, #5856da)',
  'linear-gradient(90deg, #7cc4b2, #3a927a)',
  '#d9703a',
  '#bd5598',
];

function getTip(product: Product) {
  const { status, coverDays } = getStockSummary(product);
  if (status === 'ok') return 'Stock is in target. Nothing to do this week.';
  if (status === 'over') return `${product.action} to bring stock back into target.`;
  return `${product.action} units in the next ${coverDays} days to stay in stock.`;
}

export function ProductDetails({ product }: { product: Product }) {
  const stock = getStockSummary(product);
  const meta = stockStatusMeta[stock.status];

  return (
    <aside
      aria-label="Selected product"
      className={cn(surface, 'flex min-w-0 flex-[1_1_360px] flex-col gap-5 p-6')}
    >
      <div
        className={`mx-auto grid aspect-square w-full max-w-[360px] flex-none place-items-center rounded-[20px] ${artBackdrop}`}
      >
        <Illustration art={product.art} size={214} />
      </div>

      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold tracking-tight">{product.name}</h2>
          <div className="text-muted-foreground">
            {product.sku} in {product.category}
          </div>
        </div>
        <StatusPill tone={meta.pill} label={`${stock.coverDays} days left`} />
      </div>

      <div className="flex flex-wrap gap-3">
        <StatCard icon="rupee" tone="violet" label="Price" value={formatRupees(stock.fromPrice)} />
        <StatCard icon="percent" tone="green" label="Margin" value={`${product.marginPercent}%`} />
        <StatCard icon="bag" tone="orange" label="Sold, 30 days" value={String(stock.sold)} />
        <StatCard icon="warehouse" tone="grey" label="On hand" value={String(stock.onHand)} />
      </div>

      <div className="flex flex-col gap-3.5">
        <h3 className="text-base font-semibold">Sales by variant, 30 days</h3>
        {product.variants.map((variant, index) => {
          const share = stock.sold ? Math.round((variant.sold30Days / stock.sold) * 100) : 0;
          return (
            <ShareBar
              key={variant.label}
              label={variant.label}
              value={`${share}%`}
              width={share}
              color={barColors[index % barColors.length] ?? ''}
            />
          );
        })}
      </div>

      <div>
        <h3 className="mb-2 text-base font-semibold">Stock and price</h3>
        {product.variants.map((variant) => (
          <div
            key={variant.label}
            className="grid min-h-[46px] grid-cols-[minmax(0,1fr)_84px_70px] items-center gap-2 border-t text-[15px]"
          >
            <span>{variant.label}</span>
            <span className="text-right text-muted-foreground">{variant.onHand} left</span>
            <span className="text-right font-semibold">{formatRupees(variant.price)}</span>
          </div>
        ))}
      </div>

      <div className="flex items-center justify-between gap-3.5 rounded-[18px] bg-muted px-4 py-3.5">
        <span className="flex items-center gap-3">
          <Icon name="star" className="text-primary" />
          <span>{getTip(product)}</span>
        </span>
        <Button variant="brand" size="pill">
          {stock.status === 'ok' ? 'Edit' : 'Review'}
        </Button>
      </div>
    </aside>
  );
}
