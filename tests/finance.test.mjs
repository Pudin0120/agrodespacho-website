import {test} from 'node:test';
import assert from 'node:assert/strict';
import {scenario} from '../public/assets/finance.js';

test('collection timing affects funding but does not change contribution', () => {
  for (const cost of [500000,1000000,1500000]) {
    for (const day of [15,30,45]) {
      const {events,margin,gap} = scenario(day,cost);
      assert.equal(margin,4000000-cost);
      assert.equal(gap,day===15 ? 0 : 1000000+cost);
      assert.equal(events.at(-1).balance,11000000-cost);
      assert.equal(events[1].day,Math.min(day,20));
    }
  }
});

test('invalid inputs never produce a plausible balance', () => {
  for (const v of [null, false, NaN, Infinity, -1, 0, 15.5, 20, 46, '15', '500000', [], {}]) {
    assert.throws(() => scenario(v, 500000), RangeError);
    assert.throws(() => scenario(15, v), RangeError);
  }
});

test('daily cash reconciles with each movement and the full shortfall interval', () => {
  for (const cost of [500000, 1000000, 1500000]) {
    for (const day of [15, 30, 45]) {
      const s = scenario(day, cost);
      const balances = Array.from({length:46}, (_, d) =>
        2000000 - cost + (d >= day ? 12000000 : 0) - (d >= 20 ? 3000000 : 0));
      assert.equal(s.minimum, Math.min(...balances));
      assert.equal(s.shortDays, balances.filter(b => b < 0).length);
      assert.deepEqual(s.events.map(e => e.balance), s.events.map(e => balances[e.day]));
      assert.equal(s.events.reduce((n,e) => n + e.amount, 10000000), balances[45]);
    }
  }
});
