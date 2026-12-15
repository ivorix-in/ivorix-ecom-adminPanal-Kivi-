import { useHealthQuery } from '@/entities/system';
import {
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Skeleton,
} from '@/shared/ui';

export function DashboardPage() {
  const health = useHealthQuery();

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-semibold">Dashboard</h1>

      <Card className="max-w-md">
        <CardHeader>
          <CardTitle>API status</CardTitle>
          <CardDescription>Live check of the Ivorix backend</CardDescription>
        </CardHeader>
        <CardContent>
          {health.isPending && (
            <div className="flex flex-col gap-2" aria-label="Loading API status">
              <Skeleton className="h-5 w-24" />
              <Skeleton className="h-4 w-40" />
            </div>
          )}

          {health.isError && (
            <div role="alert" className="flex flex-col items-start gap-3">
              <p className="text-sm text-destructive">
                Cannot reach the API. {health.error.message}
              </p>
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  void health.refetch();
                }}
              >
                Retry
              </Button>
            </div>
          )}

          {health.isSuccess && (
            <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-sm">
              <dt className="text-muted-foreground">Status</dt>
              <dd className="font-medium">{health.data.status}</dd>
              <dt className="text-muted-foreground">Version</dt>
              <dd>{health.data.version}</dd>
              <dt className="text-muted-foreground">Uptime</dt>
              <dd>{Math.round(health.data.uptimeSeconds)} s</dd>
            </dl>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
