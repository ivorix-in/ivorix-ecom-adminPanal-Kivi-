import { isRouteErrorResponse, useRouteError } from 'react-router';
import { Button, StatusScreen } from '@/shared/core-components';
import { cn } from '@/shared/lib';

const describeError = (error: unknown) => {
  if (isRouteErrorResponse(error)) return `${error.status} ${error.statusText}`;
  return error instanceof Error ? error.message : String(error);
};

/** Shown when a screen crashes or fails to load. `fullScreen` is for errors outside the app shell. */
export function ErrorPage({ fullScreen = false }: { fullScreen?: boolean }) {
  const error = useRouteError();

  return (
    <div className={cn(fullScreen && 'admin-theme min-h-screen bg-background p-5')}>
      <div role="alert">
        <StatusScreen
          icon="warning"
          title="Something went wrong"
          description="This screen could not be shown. Reloading usually fixes it."
        >
          {/* A full page load, not a router link, so broken modules are fetched again. */}
          <Button asChild variant="surface" size="pill">
            <a href="/">Back to dashboard</a>
          </Button>
          <Button
            variant="brand"
            size="pill"
            onClick={() => {
              window.location.reload();
            }}
          >
            Reload page
          </Button>
          {import.meta.env.DEV && (
            <details className="mt-3 w-full max-w-xl text-left">
              <summary className="cursor-pointer text-center text-muted-foreground">
                Technical details (development only)
              </summary>
              <pre className="mt-2 overflow-x-auto rounded-xl bg-muted p-4 text-[13px] whitespace-pre-wrap">
                {describeError(error)}
              </pre>
            </details>
          )}
        </StatusScreen>
      </div>
    </div>
  );
}
