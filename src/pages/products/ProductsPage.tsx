import { cn } from '@/shared/lib';
import { Button, Icon, PageHeader, Panel } from '@/shared/core-components';
import { useProductList, type Tab } from './hooks/useProductList';
import summary from './model/summary.json';
import { ProductDetails } from './components/ProductDetails';
import { ProductTable } from './components/ProductTable';
import { StockCoverPanel } from './components/StockCoverPanel';

const tabs = Object.keys(summary.tabCounts) as Tab[];

export function ProductsPage() {
  const { tab, setTab, visible, selected, selectedSku, setSelectedSku } = useProductList();

  return (
    <>
      <PageHeader
        title="Products"
        description={`${summary.totalProducts} products in ${summary.categoryCount} categories. ${summary.reorderSoon} need a reorder soon.`}
      >
        <Button variant="surface" size="pill">
          <Icon name="download" size={18} />
          Import
        </Button>
        <Button variant="brand" size="pill">
          <Icon name="plus" size={18} />
          Add product
        </Button>
      </PageHeader>

      <div className="flex flex-wrap items-start gap-5">
        <div className="flex min-w-0 flex-[999_1_640px] flex-col gap-5">
          <StockCoverPanel />

          <Panel>
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-lg font-semibold tracking-tight">All products</h2>
              <div className="flex flex-wrap gap-0.5 rounded-2xl bg-(--segment) p-1">
                {tabs.map((name) => (
                  <button
                    key={name}
                    type="button"
                    aria-pressed={tab === name}
                    onClick={() => {
                      setTab(name);
                    }}
                    className={cn(
                      'min-h-11 cursor-pointer rounded-[13px] px-4 text-[15px] font-medium',
                      tab === name ? 'bg-card shadow' : 'text-muted-foreground',
                    )}
                  >
                    {name}{' '}
                    <span className="ml-1 text-sm font-normal text-muted-foreground">
                      {summary.tabCounts[name]}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <ProductTable products={visible} selectedSku={selectedSku} onSelect={setSelectedSku} />

            {visible.length === 0 && (
              <p className="py-9 text-center text-muted-foreground">
                No products match. Try another name, SKU or filter.
              </p>
            )}
            <div className="mt-3 flex items-center justify-between gap-3 text-muted-foreground">
              <span>
                Showing {visible.length} of {summary.tabCounts[tab]} products
              </span>
              <Button variant="surface" size="pill" className="text-foreground">
                View all products
              </Button>
            </div>
          </Panel>
        </div>

        {selected && <ProductDetails product={selected} />}
      </div>
    </>
  );
}
