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
