import assert from 'node:assert/strict';
import test from 'node:test';
import { cases, summarize, report, copyReport } from '../apps/asset-lab/measurements.js';

test('the seven passes compare the same valley route at two resolutions', () => {
  assert.equal(cases.length, 7);
  const a = cases.at(-2),
    b = cases.at(-1);
  assert.equal(a.id, 'valley');
  assert.equal(a.id, b.id);
  assert.equal(a.arc, b.arc);
  assert.equal(cases.filter((c) => c.device).length, 1);
  assert.equal(b.device, true);
});
test('frame rate is count divided by total time, with nearest-rank percentiles and peaks', () => {
  const samples = Array.from({ length: 20 }, (_, i) => ({
    interval: i === 19 ? 120 : 20,
    update: 1,
    submit: 2,
    cpu: 3,
    calls: 2,
    triangles: i + 1,
  }));
  const result = summarize(samples);
  assert.equal(result.fps, 40);
  assert.equal(result.p50, 20);
  assert.equal(result.p95, 20);
  assert.equal(result.p99, 120);
  assert.equal(result.slow, 1);
  assert.equal(result.triangles, 20);
  assert.equal(result.frames, 20);
  assert.equal(result.elapsed, 500);
  const text = report(
    'iPad · Safari',
    [{ ...result, label: 'Oak', memory: 32, width: 1280, height: 720, load: 180 }],
    'complete',
  );
  assert.match(text, /iPad · Safari/);
  assert.match(text, /Oak 1280x720 \| 40.0 FPS/);
  assert.doesNotMatch(text, /undefined|NaN/);
  assert.throws(() => summarize([]));
});
test('successful clipboard writes preserve every character in the report', async () => {
  const textarea = { value: 'Zborov · test\nČerešňa vtáčia · 60 FPS\n' },
    details = { open: false };
  let copied;
  assert.equal(
    await copyReport(textarea, details, {
      async writeText(text) {
        copied = text;
      },
    }),
    true,
  );
  assert.equal(copied, textarea.value);
  assert.equal(details.open, false);
});
test('clipboard rejection or absence selects the same complete report', async () => {
  for (const clipboard of [
    undefined,
    {
      async writeText() {
        throw Error('denied');
      },
    },
  ]) {
    const details = { open: false },
      events = [];
    const textarea = {
      value: 'Sample · 10\n11',
      focus() {
        events.push('focus');
      },
      select() {
        events.push('select');
      },
      setSelectionRange(start, end) {
        events.push([start, end]);
      },
    };
    assert.equal(await copyReport(textarea, details, clipboard), false);
    assert.equal(details.open, true);
    assert.deepEqual(events, ['focus', 'select', [0, textarea.value.length]]);
  }
});
