import { setupServer } from 'msw/node';

/** Mock API for tests. Each test adds its own handlers with server.use(...). */
export const server = setupServer();
