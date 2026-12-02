import { setupServer } from 'msw/node';
import { createHandlers } from './handlers';
import { createMockStore } from './store';

export function createMockServer(store = createMockStore()) {
  return setupServer(...createHandlers(store));
}
