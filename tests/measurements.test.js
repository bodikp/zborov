import assert from 'node:assert/strict';
import test from 'node:test';
import {
  cases,
  replays,
  liveSummary,
  summarize,
  report,
  copyReport,
} from '../apps/asset-lab/measurements.js';
import { transitionTracker } from '../apps/asset-lab/transitions.js';

test('rolling FPS recovers but live max and totals retain an isolated switch', () => {
  const hitch = {
    interval: 1089,
    changes: { levels: 1, views: 2, large: 1 },
    blades: 300,
    grassUpdate: true,
    grassBands: 7,
  };
  const samples = [hitch];
  assert.ok(liveSummary(samples).recentFPS < 1);
  samples.push(...Array.from({ length: 26 }, () => ({ interval: 20, blades: 280 })));
  assert.deepEqual(liveSummary(samples), {
    recentFPS: 50,
    worst: 1089,
    levels: 1,
    views: 2,
    large: 1,
    peakLarge: 1,
    grassUpdates: 1,
    grassBands: 7,
    peakBladeDelta: 20,
  });
});
test('switches exclude culling, prefer a tier change to a simultaneous view change and count size', () => {
  const t = transitionTracker(3);
  t.begin();
  t.tree(2, 0, 1, 0.13);
  t.tree(1, 0, 0, 0.1);
  t.tree(0, 0, 0, 0.5);
  assert.deepEqual(t.result(), { levels: 0, views: 0, large: 0 });
  t.begin();
  t.tree(1, 1, 1, 0.1);
  t.tree(2, 0, 0, 0.04);
  assert.deepEqual(t.result(), { levels: 1, views: 1, large: 1 });
  t.begin();
  t.tree(0, 2, 1, 0.6);
  t.tree(2, 0, 0, 0.04);
  assert.deepEqual(t.result(), { levels: 0, views: 0, large: 0 });
});
test('orchard runs share the same camera and independent controls', () => {
  assert.deepEqual(
    replays.map((s) => s.lock),
    ['auto', 'levels', 'views', 'grass'],
  );
  assert.ok(replays.every((s) => s.id === 'orchard' && s.arc === cases[3].arc));
  const row = summarize([
    {
      interval: 17,
      update: 1,
      submit: 1,
      cpu: 2,
      blades: 45,
      visible: 2,
      changes: { levels: 0, views: 1, large: 1 },
    },
  ]);
  const text = report(
    'iPad',
    [{ ...row, label: replays[1].label, width: 1280, height: 720, reused: true, memory: 80 }],
    'complete',
    true,
  );
  assert.match(text, /orchard LOD comparison/);
  assert.match(text, /level\/view 0\/1/);
  assert.match(text, /grass updates\/band switches 0\/0/);
  assert.doesNotMatch(text, /27%|undefined|NaN/);
});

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
test('slow preparation is flagged without penalizing the deliberately locked control', () => {
  const stream = { mode: 'worker', pending: 'pear-large-c', buildMs: 0, installMs: 0, uploadMs: 0 };
  const frames = [{ interval: 20, update: 1, submit: 1, cpu: 2, stream, waiting: true }];
  assert.equal(summarize(frames, replays[1]).missedMesh, false);
  assert.equal(summarize(frames, cases[5]).missedMesh, false);
  for (const task of [cases[3], cases[4], replays[0], replays[2], replays[3]]) {
    const incomplete = summarize(frames, task);
    assert.equal(incomplete.missedMesh, true);
    const msg = report(
      'test',
      [{ ...incomplete, label: task.label, width: 1280, height: 720, load: 80, memory: 80 }],
      'complete',
    );
    assert.match(msg, /MISSED 3D TREE/);
    assert.match(msg, /pending pear-large-c/);
    assert.doesNotMatch(msg, /prepared pear-large-c/);
    const ready = summarize(
      [...frames, { ...frames[0], interval: 80, mesh: 1, waiting: false }],
      task,
    );
    assert.equal(ready.missedMesh, false);
    assert.equal(ready.firstMeshMs, 20);
    assert.equal(ready.worstAt, 20);
  }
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

test('one hitch survives an otherwise flat p95, along with the swap and waiting time', () => {
  const stream = { mode: 'worker', form: 'pear-large-c', buildMs: 650, installMs: 3, uploadMs: 1 };
  const frames = Array.from({ length: 206 }, (_, i) => ({
    interval: i === 200 ? 1089 : 17,
    update: i === 200 ? 1043 : 1,
    submit: 1,
    cpu: i === 200 ? 1044 : 2,
    mesh: i >= 200 ? 1 : 0,
    promoted: i === 200 ? stream.form : null,
    waiting: i === 199,
    stream,
  }));
  const summary = summarize(frames);
  assert.equal(summary.p95, 17);
  assert.equal(summary.worst, 1089);
  assert.equal(summary.slow, 1);
  assert.equal(summary.worstUpdate, 1043);
  assert.equal(summary.waiting, 1);
  assert.equal(summary.meshFrames, 6);
  const text = report(
    'iPad',
    [{ ...summary, label: 'Orchard', width: 1280, height: 720, load: 100, memory: 124 }],
    'complete',
  );
  assert.match(text, /promoted pear-large-c/);
  assert.match(text, /worst-frame CPU update\/draw 1043.0\/1.0/);
});
