import { LogOut } from 'lucide-react';
import { Button } from '@/shared/core-components';
import { useLogout } from '../hooks/useLogout';

export function LogoutButton() {
  const logout = useLogout();
  return (
    <Button
      variant="ghost"
      size="sm"
      disabled={logout.isPending}
      onClick={() => {
        logout.mutate();
      }}
    >
      <LogOut aria-hidden />
      Sign out
    </Button>
  );
}
