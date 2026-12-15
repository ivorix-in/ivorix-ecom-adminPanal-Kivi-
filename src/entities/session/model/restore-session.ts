import { postAdminAuthRefresh } from '@/shared/api';
import { endSession, startSession } from './session.store';

/** Run once at startup: signs the admin back in if the refresh cookie is still valid. */
export async function restoreSession(): Promise<void> {
  try {
    startSession(await postAdminAuthRefresh());
  } catch {
    endSession();
  }
}
