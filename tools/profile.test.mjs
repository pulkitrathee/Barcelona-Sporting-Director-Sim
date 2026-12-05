import assert from 'node:assert/strict';
import test from 'node:test';
import { authManager } from '../lib/auth.js';

test('existing directors can sign in, upgrade their password, and retain their career', async (t) => {
  const career = { seasons: 3, bestPoints: 78, bestPosition: '2nd Place', trophies: {} };
  const previous = { id: 'dir_1', username: 'Director', email: '', password: 'legacy-pass', career };
  const store = new Map([['barcasim_users', JSON.stringify([previous])]]);
  const storage = {
    getItem: (key) => store.get(key) ?? null,
    setItem: (key, value) => store.set(key, value),
    removeItem: (key) => store.delete(key),
  };
  const original = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: storage });
  t.after(() => {
    if (original) Object.defineProperty(globalThis, 'localStorage', original);
    else delete globalThis.localStorage;
  });
  await assert.rejects(authManager.login('Director', 'wrong'), /Invalid director credentials/);
  await authManager.login('Director', 'legacy-pass');
  const upgraded = authManager.getCurrentUser();
  assert.equal(upgraded.id, previous.id);
  assert.deepEqual(upgraded.career, career);
  assert.equal(upgraded.password, undefined);
  assert.ok(upgraded.passwordHash);
  authManager.logout();
  await authManager.login('director', 'legacy-pass');
  authManager.recordSeason(67, '4th Place', []);
  assert.equal(authManager.getCurrentUser().career.seasons, 4);
});
