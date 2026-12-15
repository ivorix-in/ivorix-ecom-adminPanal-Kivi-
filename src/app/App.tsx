import { Button, Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/shared/ui';

/** Temporary shell so Step 1 can be seen running; replaced by the router in Step 2. */
export function App() {
  return (
    <main className="grid min-h-screen place-items-center p-6">
      <Card className="w-full max-w-sm">
        <CardHeader>
          <CardTitle>Ivorix Admin</CardTitle>
          <CardDescription>Project set up. Screens come next.</CardDescription>
        </CardHeader>
        <CardContent>
          <Button>Get started</Button>
        </CardContent>
      </Card>
    </main>
  );
}
