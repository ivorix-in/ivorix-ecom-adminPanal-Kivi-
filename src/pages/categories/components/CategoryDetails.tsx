import { countProducts, type Category } from '@/entities/category';
import { cn } from '@/shared/lib';
import { Button, Icon, artBackdrop, Illustration, surface, Switch } from '@/shared/core-components';

const plural = (count: number, one: string, many: string) => `${count} ${count === 1 ? one : many}`;

export function CategoryDetails({
  category,
  selectedId,
  pricePerVariant,
  onTogglePrice,
}: {
  category: Category;
  selectedId: string;
  pricePerVariant: boolean;
  onTogglePrice: () => void;
}) {
  const sub = category.subcategories.find((item) => item.id === selectedId);
  const note = sub
    ? `Uses the options and fields from ${category.name}`
    : `${plural(countProducts(category), 'product', 'products')} in ${plural(category.subcategories.length, 'subcategory', 'subcategories')}`;

  return (
    <aside
      aria-label="Selected category"
      className={cn(surface, 'flex min-w-0 flex-[1_1_380px] flex-col gap-5 p-6')}
    >
      <div className="flex items-center gap-4">
        <span className={`grid size-28 flex-none place-items-center rounded-[20px] ${artBackdrop}`}>
          <Illustration art={category.art} size={88} />
        </span>
        <div className="min-w-0">
          <h2 className="text-xl font-semibold tracking-tight">{sub?.name ?? category.name}</h2>
          <div className="text-muted-foreground">{note}</div>
        </div>
      </div>

      <div className="flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <h3 className="text-[15px] font-semibold">Variant options</h3>
          <Button variant="surface" size="pill">
            <Icon name="plus" size={18} />
            Add option
          </Button>
        </div>
        {category.options.map((option) => (
          <div key={option.name} className="rounded-2xl bg-muted px-4 py-3.5">
            <div className="mb-2 font-semibold">{option.name}</div>
            <div className="flex flex-wrap gap-2">
              {option.values.map((value) => (
                <span key={value} className="rounded-full border border-input bg-card px-3 py-1">
                  {value}
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>

      <div className="flex items-center justify-between gap-3.5 rounded-2xl bg-accent py-3 pr-3 pl-4">
        <div>
          <div className="font-semibold">Price each variant separately</div>
          <div className="text-[13px] text-muted-foreground">
            {pricePerVariant
              ? 'Every variant can have its own price'
              : 'All variants share the product price'}
          </div>
        </div>
        <Switch
          label="Price each variant separately"
          checked={pricePerVariant}
          onToggle={onTogglePrice}
        />
      </div>

      <div>
        <div className="mb-2.5 flex items-center justify-between">
          <h3 className="text-[15px] font-semibold">Product fields</h3>
          <Button variant="surface" size="pill">
            <Icon name="plus" size={18} />
            Add field
          </Button>
        </div>
        {category.fields.map((field) => (
          <div
            key={field.name}
            className="grid min-h-12 grid-cols-[minmax(0,1fr)_112px_66px] items-center gap-2 border-t"
          >
            <span className="font-medium">{field.name}</span>
            <span className="text-[13px] text-muted-foreground">{field.type}</span>
            <span className="text-right text-[13px] text-muted-foreground">
              {field.required ? 'Required' : 'Optional'}
            </span>
          </div>
        ))}
      </div>

      <Button variant="brand" size="pill">
        <Icon name="pencil" size={17} />
        Edit category
      </Button>
    </aside>
  );
}
