import { useBrandOptionsQuery } from '@/entities/brand';
import { useCategoryTreeQuery } from '@/entities/category';
import { useCan } from '@/entities/session';
import { problemText } from '@/shared/api';
import { Alert, Button, MultiSelect, Skeleton, type Option } from '@/shared/core-components';

interface TargetProps {
  values: string[];
  onChange: (values: string[]) => void;
  error?: string | undefined;
}

function Choices({
  label,
  options,
  values,
  onChange,
  error,
}: TargetProps & { label: string; options: Option[] }) {
  // Keep existing selections visible even when a referenced catalog record has since been deleted.
  const knownIds = new Set(options.map((option) => option.value));
  const missing = values
    .filter((id) => !knownIds.has(id))
    .map((id) => ({ value: id, label: `Unavailable (${id})` }));
  return (
    <div className="flex flex-col gap-1.5">
      <MultiSelect
        label={label}
        options={[...options, ...missing]}
        values={values}
        onChange={onChange}
      />
      {error && <p className="text-[13px] text-(--danger-text)">{error}</p>}
    </div>
  );
}

function LoadingTargets() {
  return <Skeleton className="h-[46px] rounded-[14px]" />;
}

function TargetProblem({ error, retry }: { error: Error; retry: () => void }) {
  return (
    <div className="flex flex-wrap items-start gap-2">
      <Alert title="Could not load coupon targets" tone="danger">
        {problemText(error)}
      </Alert>
      <Button type="button" variant="surface" size="pill-sm" onClick={retry}>
        Try again
      </Button>
    </div>
  );
}

function BrandsField(props: TargetProps) {
  const brands = useBrandOptionsQuery();
  if (brands.isPending) return <LoadingTargets />;
  if (brands.isError)
    return (
      <TargetProblem
        error={brands.error}
        retry={() => {
          void brands.refetch();
        }}
      />
    );
  return (
    <Choices
      {...props}
      label="Brands"
      options={brands.data.map((brand) => ({ value: brand.id, label: brand.name }))}
    />
  );
}

function CategoriesField(props: TargetProps) {
  const categories = useCategoryTreeQuery();
  if (categories.isPending) return <LoadingTargets />;
  if (categories.isError)
    return (
      <TargetProblem
        error={categories.error}
        retry={() => {
          void categories.refetch();
        }}
      />
    );
  return (
    <Choices
      {...props}
      label="Categories"
      options={categories.data.map((category) => ({ value: category.id, label: category.path }))}
    />
  );
}

export function CouponTargetsField({
  scope,
  ...props
}: TargetProps & { scope: 'CATEGORIES' | 'BRANDS' }) {
  const canReadBrands = useCan('brands:read');
  const canReadCategories = useCan('categories:read');
  if ((scope === 'BRANDS' && !canReadBrands) || (scope === 'CATEGORIES' && !canReadCategories)) {
    return (
      <p className="text-sm text-muted-foreground">
        {props.values.length} selected. Your role needs catalog read access to change these targets.
      </p>
    );
  }
  return scope === 'BRANDS' ? <BrandsField {...props} /> : <CategoriesField {...props} />;
}
