import { createSeedData } from './seed';

export function createMockStore(now = Date.now()) {
  return { ...createSeedData(now), nextId: 1 };
}

export type MockStore = ReturnType<typeof createMockStore>;

export function resetMockStore(store: MockStore, now = Date.now()) {
  Object.assign(store, createMockStore(now));
}
