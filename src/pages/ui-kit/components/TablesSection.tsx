import { useState } from 'react';
import {
  Breadcrumb,
  Button,
  Checkbox,
  DataTable,
  EmptyState,
  Icon,
  PageSizeSelect,
  Pagination,
  SkeletonRows,
  StatusPill,
  Steps,
  Tabs,
  TextField,
  type Column,
  type PillTone,
} from '@/shared/core-components';
import { Block, Group } from './Block';

const tones = {
  New: 'accent',
  Packed: 'warning',
  Shipped: 'neutral',
  Delivered: 'success',
  'Payment failed': 'danger',
} satisfies Record<string, PillTone>;

interface Order {
  id: number;
  customer: string;
  amount: number;
  status: keyof typeof tones;
}

const orders: Order[] = (
  [
    ['Anjali Menon', 3299, 'New'],
    ['Faisal Rahman', 2998, 'Packed'],
    ['Nikhil Das', 4499, 'Shipped'],
    ['Sara Thomas', 799, 'Delivered'],
    ['Rahul Krishnan', 2899, 'Payment failed'],
    ['Meera Nair', 1499, 'New'],
    ['Arjun Pillai', 599, 'Delivered'],
    ['Fathima Ali', 2199, 'Shipped'],
    ['Vivek Kumar', 5299, 'Delivered'],
    ['Diya Joseph', 898, 'Packed'],
    ['Imran Khan', 3499, 'Delivered'],
    ['Lakshmi Iyer', 1699, 'Delivered'],
  ] as const
).map(([customer, amount, status], index) => ({ id: 1084 - index, customer, amount, status }));

const PAGE_SIZES = [5, 10, 20];

type SortKey = 'id' | 'customer' | 'amount';

function OrdersTable() {
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState<{ key: SortKey; direction: 1 | -1 }>({
    key: 'id',
    direction: -1,
  });
  const [selected, setSelected] = useState<number[]>([1083, 1082]);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(PAGE_SIZES[0] ?? 5);

  const query = search.trim().toLowerCase();
  const matches = orders
    .filter((order) =>
      `#${String(order.id)} ${order.customer} ${order.status}`.toLowerCase().includes(query),
    )
    .sort((a, b) => (a[sort.key] < b[sort.key] ? -1 : 1) * sort.direction);
  const pageCount = Math.max(1, Math.ceil(matches.length / pageSize));
  const current = Math.min(page, pageCount);
  const rows = matches.slice((current - 1) * pageSize, current * pageSize);
  const allOn = rows.length > 0 && rows.every((row) => selected.includes(row.id));

  const sortable = (key: SortKey, header: string) => ({
    header,
    ariaSort:
      sort.key !== key
        ? ('none' as const)
        : sort.direction > 0
          ? ('ascending' as const)
          : ('descending' as const),
    headerContent: (
      <button
        type="button"
        className="inline-flex min-h-11 cursor-pointer items-center gap-1.5 font-medium"
        onClick={() => {
          setSort({ key, direction: sort.key === key && sort.direction === 1 ? -1 : 1 });
          setPage(1);
        }}
      >
        {header}
        <span aria-hidden="true" className="w-2.5 text-xs text-accent-foreground">
          {sort.key === key && (sort.direction > 0 ? '▲' : '▼')}
        </span>
      </button>
    ),
  });

  const columns: Column<Order>[] = [
    {
      header: 'Select',
      headerContent: (
        <Checkbox
          aria-label="Select all on this page"
          checked={allOn}
          onChange={() => {
            const ids = rows.map((row) => row.id);
            const others = selected.filter((id) => !ids.includes(id));
            setSelected(allOn ? others : [...others, ...ids]);
          }}
        />
      ),
      cell: (order) => (
        <Checkbox
          aria-label={`Select #${String(order.id)}`}
          checked={selected.includes(order.id)}
          onChange={() => {
            setSelected(
              selected.includes(order.id)
                ? selected.filter((id) => id !== order.id)
                : [...selected, order.id],
            );
          }}
        />
      ),
    },
    { ...sortable('id', 'Order'), rowHeader: true, cell: (order) => `#${String(order.id)}` },
    { ...sortable('customer', 'Customer'), cell: (order) => order.customer },
    {
      header: 'Status',
      // Hidden on phones; `hideBelow` takes a column away below 'sm', 'md' or 'lg'.
      hideBelow: 'sm',
      cell: (order) => <StatusPill tone={tones[order.status]} label={order.status} />,
    },
    {
      ...sortable('amount', 'Amount'),
      numeric: true,
      cell: (order) => `₹${order.amount.toLocaleString('en-IN')}`,
    },
  ];

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <TextField
          label="Search orders"
          type="search"
          prefix={<Icon name="search" size={18} />}
          placeholder="Order, customer or status"
          className="flex-[0_1_320px]"
          value={search}
          onChange={(event) => {
            setSearch(event.target.value);
            setPage(1);
          }}
        />
        {selected.length > 0 && (
          <div className="flex items-center gap-2 rounded-full bg-accent py-1 pr-1 pl-4">
            <span className="font-semibold text-accent-foreground">{selected.length} selected</span>
            <Button variant="surface" size="pill">
              <Icon name="download" />
              Export
            </Button>
            <Button
              variant="plain"
              size="pill"
              onClick={() => {
                setSelected([]);
              }}
            >
              Clear
            </Button>
          </div>
        )}
      </div>
      <DataTable
        className="w-full sm:min-w-[700px]"
        columns={columns}
        rows={rows}
        getRowKey={(order) => String(order.id)}
        isSelected={(order) => selected.includes(order.id)}
      />
      {rows.length === 0 && (
        <p className="p-6 text-center text-muted-foreground">No orders match that search.</p>
      )}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <span className="text-muted-foreground">
          Showing {rows.length} of {matches.length} orders
        </span>
        <div className="flex flex-wrap items-center gap-3">
          <PageSizeSelect
            sizes={PAGE_SIZES}
            value={pageSize}
            onChange={(size) => {
              setPageSize(size);
              setPage(1);
            }}
          />
          <Pagination page={current} pageCount={pageCount} onChange={setPage} />
        </div>
      </div>
    </>
  );
}

const productTabs = {
  details: 'Name, description and category.',
  variants: 'Sizes, colours and their prices.',
  photos: 'Images shown on the storefront.',
};

export function TablesSection() {
  const [filter, setFilter] = useState('all');
  const [section, setSection] = useState<keyof typeof productTabs>('details');
  const [setting, setSetting] = useState('store');
  const [step, setStep] = useState(1);

  return (
    <>
      <Block title="Tabs">
        <Group title="Pill tabs, for filters">
          <Tabs
            label="Stock filter"
            value={filter}
            onChange={setFilter}
            items={[
              { value: 'all', label: 'All', count: 64 },
              { value: 'reorder', label: 'Reorder', count: 10 },
              { value: 'healthy', label: 'Healthy', count: 36 },
            ]}
          />
        </Group>
        <div className="grid grid-cols-[repeat(auto-fit,minmax(280px,1fr))] items-start gap-8">
          <div className="flex flex-col gap-3">
            <h3 className="text-sm font-medium text-muted-foreground">Underline tabs, for pages</h3>
            <Tabs
              variant="underline"
              label="Product sections"
              value={section}
              onChange={setSection}
              items={[
                { value: 'details', label: 'Details' },
                { value: 'variants', label: 'Variants' },
                { value: 'photos', label: 'Photos' },
              ]}
            />
            <p className="text-muted-foreground">{productTabs[section]}</p>
          </div>
          <div className="flex flex-col gap-3">
            <h3 className="text-sm font-medium text-muted-foreground">Side tabs, for settings</h3>
            <Tabs
              variant="side"
              label="Settings"
              value={setting}
              onChange={setSetting}
              items={[
                { value: 'store', label: 'Store details' },
                { value: 'payments', label: 'Payments' },
                { value: 'delivery', label: 'Delivery' },
                { value: 'team', label: 'Team' },
              ]}
            />
          </div>
        </div>
      </Block>

      <Block title="Data table">
        <OrdersTable />
      </Block>

      <Block title="Breadcrumb" className="flex-[1_1_300px]">
        <Breadcrumb
          items={[
            { label: 'Products', to: '/products' },
            { label: 'Shirts', to: '/categories' },
            { label: 'Linen shirt' },
          ]}
        />
      </Block>

      <Block title="Steps" className="flex-[999_1_560px]">
        <Steps
          steps={['Details', 'Variants', 'Stock and price', 'Review']}
          current={step}
          onChange={setStep}
        />
      </Block>

      <Block title="Empty state" className="flex-[1_1_380px]">
        <EmptyState
          icon="box"
          title="No products yet"
          description="Add your first product to start selling."
        >
          <Button variant="brand" size="pill">
            <Icon name="plus" />
            Add product
          </Button>
        </EmptyState>
      </Block>

      <Block title="Loading rows" className="flex-[1_1_380px]">
        <SkeletonRows />
      </Block>
    </>
  );
}
