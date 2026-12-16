import { Link, useLocation, useNavigate } from 'react-router';
import { Button, Icon, StatusScreen } from '@/shared/core-components';

export function NotFoundPage() {
  const navigate = useNavigate();
  const location = useLocation();
  // "default" means this is the first screen of the visit, so there is nothing to go back to.
  const canGoBack = location.key !== 'default';

  return (
    <StatusScreen
      icon="search"
      code="404"
      title="Page not found"
      description={`There is no page at ${location.pathname}. The link may be old or the address mistyped.`}
    >
      {canGoBack && (
        <Button
          variant="surface"
          size="pill"
          onClick={() => {
            void navigate(-1);
          }}
        >
          Go back
        </Button>
      )}
      <Button asChild variant="brand" size="pill">
        <Link to="/">
          <Icon name="home" size={18} />
          Back to dashboard
        </Link>
      </Button>
    </StatusScreen>
  );
}
