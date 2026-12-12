# Amer Karim — Reading an Oscilloscope Trace

The numbers an oscilloscope screen gives you: the period and the frequency from the time base, the peak,
the peak-to-peak and the rms voltage from the Y gain, and the phase difference between two traces of the same
frequency from the distance one is shifted sideways. Written for Thanawiya Amma physics, where the trace
question is worth marks that are easy to lose to a division counted wrong.

Live page: <https://amerkarim996.github.io/Amer-Karim-Cathode-Ray-Oscilloscope/>

Repo: <https://github.com/amerkarim996/Amer-Karim-Cathode-Ray-Oscilloscope>

Every number on the page comes from `lib.js`, the same file the test suite runs, so the page and the tests
cannot drift apart.

## What it does

- **One wave on the screen.** The time base in milliseconds per division and the number of divisions one full
  wave takes give the period and the frequency. The Y gain and the height of the peak from the centre line give
  the peak voltage, twice that for peak to peak, and the peak over the square root of two for the rms.
- **Two traces.** The horizontal shift between two traces of the same frequency gives the phase difference in
  degrees and in radians, and says which trace is ahead. A negative shift is read as the second trace leading,
  which is the case a student gets backwards.
- **The check the other way round.** A known frequency gives its period, and a known peak gives its rms, so an
  answer worked in the exam can be checked rather than trusted.
- **The same numbers in divisions or in centimetres.** One square of the graticule is one division, so the
  fields work the same whether the question counts squares or centimetres, and the tests pin that down with the
  same wave read on two different settings.

## The relations, written down so the code can be checked against it

| Quantity | Relation |
| --- | --- |
| period | T = (divisions for one wave) × (time base) |
| frequency | f = 1 / T |
| peak voltage | V₀ = (divisions from the centre line) × (Y gain) |
| peak to peak | 2 V₀ |
| rms of a sine | V₀ / √2 |
| phase difference | φ = 360° × (shift ÷ divisions per wave) |

## A worked case the tests pin down

A time base of 2 ms per division with one wave taking five divisions is 10 ms, so 100 Hz. A Y gain of 0.5 V per
division with the peak three divisions from the centre line is 1.5 V peak, 3 V peak to peak, and 1.0607 V rms.
An eighth of a wave of shift is 45 degrees.

## Tests

```bash
npm test
```

Eight groups, no dependencies:

1. the period and the frequency from the time base
2. the peak, the peak to peak and the rms from the Y gain, including a mains peak
3. the phase difference between two traces, including the shift that goes the other way and no shift at all
4. the same reading written the other way round, and a full round trip through both
5. one wave read on two different settings, which must give the same period, peak and rms
6. a trace counted in centimetres rather than divisions
7. what the tool refuses instead of guessing: a zero or negative time base, gain or division count, a
   non-numeric entry, a shift larger than a whole wave, a zero peak
8. the library on its own in a bare context with no module around it, the page wired to the functions it
   actually calls, and a check that no unit is printed outside its number's span

CI runs the suite on Node 18, 20 and 22, syntax-checks the library, and checks that the page still loads
`lib.js` and still calls the library.

## Files

- `lib.js` — the trace reading, the phase difference and the two inverse checks. No DOM, usable from Node.
- `index.html` — the page. Arabic right to left, with every value and its unit inside one left-to-right span.
- `test/oscilloscope.test.mjs` — the suite.

## Licence

MIT, Amer Karim, 2026.