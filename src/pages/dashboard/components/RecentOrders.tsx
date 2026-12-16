import { orderStatusMeta, recentOrders, type Order } from '@/entities/order';
import {
  ArtTile,
  Button,
  DataTable,
  Panel,
  PanelHeader,
  StatusPill,
  type Column,
} from '@/shared/core-components';
import { formatRupees } from '@/shared/lib';

const columns: Column<Order>[] = [
  {
    header: 'Items',
    rowHeader: true,
    cell: (order) => (
      <div className="flex items-center gap-3">
        <ArtTile art={order.art} />
        <div>
          <div className="text-[15px] font-semibold">
            {order.item}
            {order.quantity > 1 && ` ×${order.quantity}`}
          </div>
          <div className="text-[13px] text-muted-foreground">{order.variant}</div>
        </div>
      </div>
    ),
  },
  { header: 'Order', cell: (order) => order.number },
  { header: 'Customer', cell: (order) => order.customer },
  {
    header: 'Status',
    cell: (order) => {
      const status = orderStatusMeta[order.status];
      return <StatusPill tone={status.pill} label={status.label} />;
    },
  },
  {
    header: 'Amount',
    numeric: true,
    className: 'font-semibold!',
    cell: (order) => formatRupees(order.amount),
  },
];

export function RecentOrders() {
  return (
    <Panel className="flex flex-[999_1_640px] flex-col gap-4">
      <PanelHeader title="Recent orders" icon="bag">
        <Button variant="surface" size="pill">
          View all orders
        </Button>
      </PanelHeader>

      <DataTable
        columns={columns}
        rows={recentOrders}
        getRowKey={(order) => order.number}
        className="min-w-[720px]"
      />
    </Panel>
  );
}
