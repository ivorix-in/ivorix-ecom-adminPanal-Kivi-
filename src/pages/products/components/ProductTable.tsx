import { getStockSummary, stockStatusMeta, type Product } from '@/entities/product';
import { ArtTile, DataTable, StatusPill, type Column } from '@/shared/core-components';
import { formatRupees } from '@/shared/lib';

/** Position of a marker on the 0 to 60 day cover track. */
const trackPosition = (days: number) => `${Math.min(94, (days / 60) * 100)}%`;

function StockCover({ product }: { product: Product }) {
  const stock = getStockSummary(product);
  const meta = stockStatusMeta[stock.status];

  return (
    <div className="flex items-center gap-3">
      <span aria-hidden="true" className="relative h-2.5 w-16 rounded-full bg-(--track)">
        <span className="absolute left-[23%] h-2.5 w-[27%] rounded-sm bg-[#c9c9f6] dark:bg-[#45468f]" />
        <span
          className="absolute -top-0.5 h-3.5 w-[5px] rounded-sm"
          style={{ left: trackPosition(stock.coverDays), background: meta.marker }}
        />
      </span>
      <span className="text-[15px] font-semibold whitespace-nowrap" style={{ color: meta.text }}>
        {stock.coverDays} d
      </span>
    </div>
  );
}

export function ProductTable({
  products,
  selectedSku,
  onSelect,
}: {
  products: Product[];
  selectedSku: string;
  onSelect: (sku: string) => void;
}) {
  const columns: Column<Product>[] = [
    {
      header: 'Product',
      rowHeader: true,
      cell: (product) => (
        <button
          type="button"
          aria-pressed={product.sku === selectedSku}
          onClick={() => {
            onSelect(product.sku);
          }}
          className="flex min-h-12 w-full cursor-pointer items-center gap-3 text-left"
        >
          <ArtTile art={product.art} />
          <span>
            <span className="block text-[15px] font-semibold whitespace-nowrap">
              {product.name}
            </span>
            <span className="block text-[13px] text-muted-foreground">{product.sku}</span>
          </span>
        </button>
      ),
    },
    { header: 'Stock cover', hideBelow: 'md', cell: (product) => <StockCover product={product} /> },
    {
      header: 'On hand',
      numeric: true,
      hideBelow: 'sm',
      cell: (product) => getStockSummary(product).onHand,
    },
    {
      header: 'Price',
      numeric: true,
      cell: (product) => formatRupees(getStockSummary(product).fromPrice),
    },
    {
      header: 'Margin',
      numeric: true,
      hideBelow: 'md',
      cell: (product) => `${product.marginPercent}%`,
    },
    {
      header: 'Next step',
      hideBelow: 'lg',
      cell: (product) => (
        <StatusPill
          tone={stockStatusMeta[getStockSummary(product).status].pill}
          label={product.action || 'Healthy'}
        />
      ),
    },
  ];

  return (
    <DataTable
      columns={columns}
      rows={products}
      getRowKey={(product) => product.sku}
      isSelected={(product) => product.sku === selectedSku}
      className="data-table-dense sm:min-w-[440px] md:min-w-[680px]"
    />
  );
}
