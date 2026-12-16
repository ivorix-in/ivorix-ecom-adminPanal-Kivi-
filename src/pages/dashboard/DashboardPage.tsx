import { Link } from 'react-router';
import { ordersToPack } from '@/entities/order';
import { Button, Icon, PageHeader } from '@/shared/core-components';
import data from './model/dashboard.json';
import { AlertsPanel } from './components/AlertsPanel';
import { CategorySales } from './components/CategorySales';
import { RecentOrders } from './components/RecentOrders';
import { SalesPanel } from './components/SalesPanel';

export function DashboardPage() {
  return (
    <>
      <PageHeader
        title="Dashboard"
        description={`${data.date}. ${ordersToPack} orders are waiting to be packed.`}
      >
        <Button variant="surface" size="pill">
          <Icon name="calendar" size={18} />
          This week
        </Button>
        <Button asChild variant="brand" size="pill">
          <Link to="/products">
            <Icon name="plus" size={18} />
            Add product
          </Link>
        </Button>
      </PageHeader>

      <div className="flex flex-wrap items-stretch gap-5">
        <SalesPanel />
        <AlertsPanel />
      </div>
      <div className="flex flex-wrap items-stretch gap-5">
        <RecentOrders />
        <CategorySales />
      </div>
    </>
  );
}
