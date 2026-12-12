// Amer Karim Cathode Ray Oscilloscope - reading a trace: the period and frequency from the time base, the peak
// and peak-to-peak voltage from the Y gain, the rms of a sine, and the phase difference between two traces (no DOM)
(function (root) {
  'use strict';

  function num(v, name) {
    var n = Number(v);
    if (!isFinite(n)) throw new Error(name + ' لازم يكون رقم');
    return n;
  }
  function positive(v, name) {
    var n = num(v, name);
    if (n <= 0) throw new Error(name + ' لازم يكون أكبر من صفر');
    return n;
  }

  function frequencyFromPeriod(periodS) {
    return 1 / positive(periodS, 'الزمن الدوري');
  }

  function rmsFromPeak(peakV) {
    return positive(peakV, 'قيمة الذروة') / Math.sqrt(2);
  }

  // one full wave takes cycleDiv divisions across, and the peak stands peakDiv divisions from the centre line
  function measure(opts) {
    var o = opts || {};
    var timeBase = positive(o.timeBaseMsPerDiv, 'القاعدة الزمنية');
    var gain = positive(o.voltsPerDiv, 'مكسب المحور الرأسي');
    var cycleDiv = positive(o.cycleDiv, 'عدد التقسيمات لموجة كاملة');
    var peakDiv = positive(o.peakDiv, 'عدد التقسيمات من خط المنتصف للذروة');
    var periodMs = cycleDiv * timeBase;
    var peak = peakDiv * gain;
    return {
      timeBaseMsPerDiv: timeBase,
      voltsPerDiv: gain,
      cycleDiv: cycleDiv,
      peakDiv: peakDiv,
      periodMs: periodMs,
      periodS: periodMs / 1000,
      frequencyHz: 1 / (periodMs / 1000),
      peakV: peak,
      peakToPeakV: peak * 2,
      rmsV: peak / Math.sqrt(2)
    };
  }

  // two traces of the same frequency, one shifted sideways from the other
  function phaseDifference(opts) {
    var o = opts || {};
    var shift = num(o.shiftDiv, 'الإزاحة بين الرسمين');
    var cycle = positive(o.cycleDiv, 'عدد التقسيمات لموجة كاملة');
    if (Math.abs(shift) > cycle) throw new Error('الإزاحة أكبر من موجة كاملة: راجع التقسيمات');
    var deg = Math.abs(shift) / cycle * 360;
    return {
      shiftDiv: Math.abs(shift),
      cycleDiv: cycle,
      phaseDeg: deg,
      phaseRad: deg * Math.PI / 180,
      leads: shift > 0
    };
  }

  // the same reading written the other way round, for checking an answer
  function periodFromFrequency(frequencyHz) {
    return 1 / positive(frequencyHz, 'التردد');
  }

  var api = {
    measure: measure,
    phaseDifference: phaseDifference,
    rmsFromPeak: rmsFromPeak,
    frequencyFromPeriod: frequencyFromPeriod,
    periodFromFrequency: periodFromFrequency
  };

  if (typeof module === 'object' && module.exports) module.exports = api;
  root.Oscilloscope = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);