import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { resolveTheme, themeScript, THEME_STORAGE_KEY } from './theme.mjs';

const at = hour => new Date(2026, 0, 1, hour, 30);

function runScript({ stored, hour }) {
  const attributes = {};
  const root = { style: {}, setAttribute: (name, value) => { attributes[name] = value; } };
  const RealDate = Date;
  const context = {
    JSON,
    document: { documentElement: root },
    localStorage: { getItem: key => (key === THEME_STORAGE_KEY ? stored ?? null : null) },
    Date: class extends RealDate { constructor() { super(2026, 0, 1, hour, 30); } },
  };
  vm.runInNewContext(themeScript, context);
  return { theme: attributes['data-theme'], colorScheme: root.style.colorScheme };
}

test('explicit choices win regardless of time', () => {
  assert.equal(resolveTheme('light', at(23)), 'light');
  assert.equal(resolveTheme('dark', at(12)), 'dark');
});

test('auto and unknown choices follow local time (dark 19:00–06:59)', () => {
  assert.equal(resolveTheme('auto', at(6)), 'dark');
  assert.equal(resolveTheme('auto', at(7)), 'light');
  assert.equal(resolveTheme('auto', at(18)), 'light');
  assert.equal(resolveTheme('auto', at(19)), 'dark');
  assert.equal(resolveTheme(undefined, at(12)), 'light');
  assert.equal(resolveTheme('purple', at(22)), 'dark');
});

test('pre-paint script applies the saved theme to <html>', () => {
  assert.deepEqual(runScript({ stored: '{"theme":"dark"}', hour: 12 }), { theme: 'dark', colorScheme: 'dark' });
  assert.deepEqual(runScript({ stored: '{"theme":"light"}', hour: 23 }), { theme: 'light', colorScheme: 'light' });
});

test('pre-paint script falls back to time of day without a valid saved choice', () => {
  assert.equal(runScript({ stored: null, hour: 22 }).theme, 'dark');
  assert.equal(runScript({ stored: 'not json', hour: 22 }).theme, 'dark');
  assert.equal(runScript({ stored: '{"theme":"auto"}', hour: 10 }).theme, 'light');
});
