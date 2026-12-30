import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { auditDeclaration, auditHour, auditTheme, boundsOf } from './audit.mjs';

const whole = () => ({
  theme: { is: 'dark', boundary: 0.4 },
  clock: { at: '2026-12-10T13:00:00+00:00', zone: 'Europe/London', openShare: 0.5 },
});

test('slab.json itself is a whole declaration', () => {
  const slab = JSON.parse(readFileSync(new URL('slab.json', import.meta.url), 'utf8'));
  assert.deepEqual(auditDeclaration(slab), []);
});

test('each field a declaration can get wrong is named', () => {
  assert.deepEqual(auditDeclaration(whole()), []);
  for (const [block, field, bad] of [
    ['theme', 'is', 'drak'],
    ['theme', 'boundary', 40],
    ['clock', 'at', '2026-12-10T13:00'], // no offset: this machine's hour, not London's
    ['clock', 'at', '2026-13-40T13:00:00Z'],
    ['clock', 'zone', ''],
    ['clock', 'openShare', 0],
  ]) {
    const slab = whole();
    slab[block][field] = bad;
    const wrong = auditDeclaration(slab);
    assert.equal(wrong.length, 1, `${block}.${field}`);
    assert.match(wrong[0], new RegExp(`^${block}\\.${field}`));
  }
  assert.equal(auditDeclaration({}).length, 5);
});

test('a dark map under a dark theme passes, and so does light under light', () => {
  assert.deepEqual(auditTheme({ is: 'dark', boundary: 0.4 }, { named: 'dark', lightness: 0.18 }), []);
  assert.deepEqual(auditTheme({ is: 'light', boundary: 0.4 }, { named: 'light', lightness: 0.9 }), []);
});

test('an app that ignored the theme is caught', () => {
  assert.equal(auditTheme({ is: 'dark', boundary: 0.4 }, { named: 'light', lightness: 0.9 }).length, 2);
  assert.equal(auditTheme({ is: 'dark', boundary: 0.4 }, { named: undefined, lightness: 0.18 }).length, 1);
});

test('a light map is caught even when the app says it is dark', () => {
  const wrong = auditTheme({ is: 'dark', boundary: 0.4 }, { named: 'dark', lightness: 0.9 });
  assert.equal(wrong.length, 1);
  assert.match(wrong[0], /drawn light/);
});

test('a lightness nobody could read is not a pass', () => {
  assert.equal(auditTheme({ is: 'light', boundary: 0.4 }, { named: 'light', lightness: NaN }).length, 1);
});

test('the bounds are the window at that camera', () => {
  // At zoom 0 the world is 512px, so a 512px window is all of it.
  const world = boundsOf({ zoom: 0, lat: 0, lon: 0 }, { width: 512, height: 512 });
  assert.ok(Math.abs(world.east - 180) < 1e-9 && Math.abs(world.west + 180) < 1e-9);
  assert.ok(Math.abs(world.north - 85.0511) < 1e-3);
  // One zoom in halves what is seen across, and the centre stays inside.
  const near = boundsOf({ zoom: 14, lat: 51.5, lon: -0.1 }, { width: 393, height: 852 });
  const far = boundsOf({ zoom: 13, lat: 51.5, lon: -0.1 }, { width: 393, height: 852 });
  assert.ok(Math.abs((far.east - far.west) / (near.east - near.west) - 2) < 1e-9);
  assert.ok(near.south < 51.5 && 51.5 < near.north);
});

test('an hour when most places are open passes, and one when they are shut does not', () => {
  const clock = { at: '2026-12-10T13:00:00+00:00', openShare: 0.5 };
  assert.deepEqual(auditHour(clock, { open: 80, shut: 20, unknown: 300, gone: 90 }), []);
  assert.match(auditHour(clock, { open: 3, shut: 90, late: 7 })[0], /only 3 of the 100/);
});

test('a dataset with no opening hours in it is a refusal and not a pass', () => {
  const clock = { at: '2026-12-10T13:00:00+00:00', openShare: 0.5 };
  assert.match(auditHour(clock, { unknown: 200 })[0], /dataset is missing them/);
  assert.match(auditHour(clock, {})[0], /dataset is missing them/);
});
