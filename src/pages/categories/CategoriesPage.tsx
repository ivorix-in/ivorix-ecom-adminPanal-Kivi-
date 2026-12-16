import { categories } from '@/entities/category';
import { Button, Icon, PageHeader, Panel } from '@/shared/core-components';
import { CategoryDetails } from './components/CategoryDetails';
import { CategoryTree } from './components/CategoryTree';
import { SubcategoryPanel } from './components/SubcategoryPanel';
import { useCategoryList } from './hooks/useCategoryList';

const subcategoryCount = categories.reduce((sum, c) => sum + c.subcategories.length, 0);
export function CategoriesPage() {
  const {
    rows,
    open,
    hidden,
    allOpen,
    selected,
    selectedId,
    setSelectedId,
    pricePerVariant,
    toggleAll,
    toggleOpen,
    toggleVisible,
    togglePrice,
  } = useCategoryList();

  return (
    <>
      <PageHeader
        title="Categories"
        description={`${categories.length} categories and ${subcategoryCount} subcategories. Each one sets the options and fields its products use.`}
      >
        <Button variant="brand" size="pill">
          <Icon name="plus" size={18} />
          Add category
        </Button>
      </PageHeader>

      <div className="flex flex-wrap items-start gap-5">
        <div className="flex min-w-0 flex-[999_1_620px] flex-col gap-5">
          <SubcategoryPanel />

          <Panel>
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-lg font-semibold tracking-tight">Category tree</h2>
              <Button variant="surface" size="pill" onClick={toggleAll}>
                {allOpen ? 'Collapse all' : 'Expand all'}
              </Button>
            </div>
            <CategoryTree
              rows={rows}
              open={open}
              hidden={hidden}
              selectedId={selectedId}
              onSelect={setSelectedId}
              onToggleOpen={toggleOpen}
              onToggleVisible={toggleVisible}
            />
            {rows.length === 0 && (
              <p className="py-9 text-center text-muted-foreground">
                No category matches that name.
              </p>
            )}
          </Panel>
        </div>

        {selected && (
          <CategoryDetails
            category={selected}
            selectedId={selectedId}
            pricePerVariant={pricePerVariant}
            onTogglePrice={togglePrice}
          />
        )}
      </div>
    </>
  );
}
