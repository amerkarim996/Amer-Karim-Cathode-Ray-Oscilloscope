import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import O from '../lib.js';

const page = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const libSource = readFileSync(new URL('../lib.js', import.meta.url), 'utf8');

function close(actual, expected, tolerance, what) {
  assert.ok(Math.abs(actual - expected) <= Math.abs(expected) * tolerance,
    `${what}: expected about ${expected}, got ${actual}`);
}

test('the period and the frequency from the time base', () => {
  const m = O.measure({ timeBaseMsPerDiv: 2, voltsPerDiv: 0.5, cycleDiv: 5, peakDiv: 3 });
  close(m.periodMs, 10, 1e-9, 'ten milliseconds');
  close(m.periodS, 0.01, 1e-9, 'in seconds');
  close(m.frequencyHz, 100, 1e-9, 'a hundred hertz');
  const slow = O.measure({ timeBaseMsPerDiv: 5, voltsPerDiv: 2, cycleDiv: 4, peakDiv: 1 });
  close(slow.periodMs, 20, 1e-9, 'twenty milliseconds');
  close(slow.frequencyHz, 50, 1e-9, 'fifty hertz');
});

test('the peak, the peak to peak and the rms from the Y gain', () => {
  const m = O.measure({ timeBaseMsPerDiv: 2, voltsPerDiv: 0.5, cycleDiv: 5, peakDiv: 3 });
  close(m.peakV, 1.5, 1e-9, 'one and a half volts');
  close(m.peakToPeakV, 3, 1e-9, 'three volts from peak to peak');
  close(m.rmsV, 1.0607, 1e-3, 'the rms of a sine');
  close(O.rmsFromPeak(12), 8.4853, 1e-3, 'twelve volts peak');
  close(O.rmsFromPeak(230), 162.63, 1e-4, 'a mains peak of 230 volts');
});

test('the phase difference between two traces', () => {
  const p = O.phaseDifference({ shiftDiv: 1, cycleDiv: 8 });
  close(p.phaseDeg, 45, 1e-9, 'an eighth of a wave');
  close(p.phaseRad, Math.PI / 4, 1e-9, 'in radians');
  assert.equal(p.leads, true);
  const other = O.phaseDifference({ shiftDiv: -2, cycleDiv: 8 });
  close(other.phaseDeg, 90, 1e-9, 'a quarter of a wave, the other way');
  assert.equal(other.leads, false);
  const none = O.phaseDifference({ shiftDiv: 0, cycleDiv: 4 });
  assert.equal(none.phaseDeg, 0, 'no shift means no phase difference');
});

test('the same reading written the other way round', () => {
  close(O.periodFromFrequency(50), 0.02, 1e-12, 'fifty hertz');
  close(O.periodFromFrequency(100), 0.01, 1e-12, 'a hundred hertz');
  close(O.frequencyFromPeriod(0.02), 50, 1e-9, 'and back again');
  close(O.frequencyFromPeriod(O.periodFromFrequency(440)), 440, 1e-9, 'a full round trip');
});

test('the reading holds together across two settings', () => {
  const a = O.measure({ timeBaseMsPerDiv: 1, voltsPerDiv: 1, cycleDiv: 10, peakDiv: 2 });
  const b = O.measure({ timeBaseMsPerDiv: 2, voltsPerDiv: 2, cycleDiv: 5, peakDiv: 1 });
  close(a.periodMs, b.periodMs, 1e-9, 'the same wave on two time bases');
  close(a.peakV, b.peakV, 1e-9, 'the same peak on two gains');
  close(a.rmsV, b.rmsV, 1e-12, 'so the same rms');
});

test('a trace read in centimetres rather than divisions', () => {
  // one centimetre is one division on a graticule, so the same numbers work either way
  const m = O.measure({ timeBaseMsPerDiv: 0.5, voltsPerDiv: 0.2, cycleDiv: 4, peakDiv: 2.5 });
  close(m.periodMs, 2, 1e-9, 'two milliseconds');
  close(m.frequencyHz, 500, 1e-9, 'five hundred hertz');
  close(m.peakV, 0.5, 1e-9, 'half a volt');
  close(m.rmsV, 0.35355, 1e-4, 'its rms');
});

test('what the tool refuses instead of guessing', () => {
  assert.throws(() => O.measure({ timeBaseMsPerDiv: 0, voltsPerDiv: 1, cycleDiv: 5, peakDiv: 2 }), /أكبر من صفر/);
  assert.throws(() => O.measure({ timeBaseMsPerDiv: 1, voltsPerDiv: -1, cycleDiv: 5, peakDiv: 2 }), /أكبر من صفر/);
  assert.throws(() => O.measure({ timeBaseMsPerDiv: 1, voltsPerDiv: 1, cycleDiv: 0, peakDiv: 2 }), /أكبر من صفر/);
  assert.throws(() => O.measure({ timeBaseMsPerDiv: 1, voltsPerDiv: 1, cycleDiv: 5, peakDiv: 'abc' }), /لازم يكون رقم/);
  assert.throws(() => O.phaseDifference({ shiftDiv: 1, cycleDiv: 0 }), /أكبر من صفر/);
  assert.throws(() => O.phaseDifference({ shiftDiv: 9, cycleDiv: 8 }), /أكبر من موجة كاملة/);
  assert.throws(() => O.rmsFromPeak(0), /أكبر من صفر/);
  assert.throws(() => O.periodFromFrequency(0), /أكبر من صفر/);
});

test('the library on its own with no module around it, and the page wired to it', () => {
  const sandbox = {};
  vm.runInNewContext(libSource, sandbox);
  assert.ok(sandbox.Oscilloscope, 'the global was not defined in a bare context');
  const bare = sandbox.Oscilloscope;
  close(bare.measure({ timeBaseMsPerDiv: 2, voltsPerDiv: 0.5, cycleDiv: 5, peakDiv: 3 }).frequencyHz, 100, 1e-9, 'the same answer either way');
  close(bare.phaseDifference({ shiftDiv: 1, cycleDiv: 8 }).phaseDeg, 45, 1e-9, 'and the same phase');

  assert.match(page, /src="lib\.js"/);
  assert.match(page, /Amer Karim/);
  assert.match(page, /window\.Oscilloscope/);
  assert.match(page, /class="ltr"/);
  assert.match(page, /unicode-bidi/);
  assert.match(page, /dir="rtl"/);
  const used = new Set();
  for (const m of page.matchAll(/\bO\.([A-Za-z]+)\(/g)) used.add(m[1]);
  assert.ok(used.size >= 3, 'the page barely calls the library');
  for (const name of used) {
    assert.equal(typeof O[name], 'function', `the page calls O.${name} and the library has no such function`);
  }
  for (const id of ['measureout', 'phaseout', 'backout']) {
    assert.match(page, new RegExp('id="' + id + '"'), `the page has no ${id} box`);
  }
  const cells = [...page.matchAll(/ltr\([^;\n]*\)/g)].map((m) => m[0]);
  assert.ok(cells.length >= 3, 'the page prints too few values');
  for (const cell of cells) {
    assert.doesNotMatch(cell, /ltr\(f\([^)]*\)\)\s*\+ '/, `a unit sits outside its span: ${cell}`);
  }
});