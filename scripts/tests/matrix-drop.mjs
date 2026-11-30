import test from "node:test";
import assert from "node:assert/strict";
import {
  makeOrder,
  judge,
  transpose,
  symmetry,
  shape,
} from "../../src/lib/matrix-drop.mjs";

function seeded(seed) {
  return () => {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return seed / 2 ** 32;
  };
}

test("every product order has one valid lane and orientation", () => {
  const rng = seeded(29),
    seen = new Set();
  for (let n = 0; n < 1000; n++) {
    const order = makeOrder("product", rng);
    const valid = [];
    for (const flipped of [false, true]) {
      const matrix = flipped ? transpose(order.matrix) : order.matrix;
      const [r, c] = shape(matrix);
      order.stations.forEach(([u, v], lane) => {
        const expected = c === u && r === order.goal[0] && v === order.goal[1];
        const result = judge(order, lane, flipped);
        assert.equal(result.good, expected);
        if (expected) {
          valid.push([lane, flipped]);
          seen.add(lane + ":" + flipped);
        }
      });
    }
    assert.equal(valid.length, 1);
    assert.deepEqual(transpose(transpose(order.matrix)), order.matrix);
  }
  assert.equal(seen.size, 6);
});

test("symmetry stations are distinct and correct in each workshop characteristic", () => {
  const rng = seeded(102),
    seen = new Set();
  for (let n = 0; n < 600; n++) {
    const order = makeOrder("mirror", rng);
    const category = symmetry(order.matrix);
    seen.add(category);
    for (const p of [0, 3, 5, 7, 11]) {
      const zero = (n) => (p === 0 ? n === 0 : n % p === 0);
      const trans = transpose(order.matrix);
      const sym = order.matrix.every((row, i) =>
        row.every((x, j) => zero(x - trans[i][j])),
      );
      const skew = order.matrix.every((row, i) =>
        row.every((x, j) => zero(x + trans[i][j])),
      );
      assert.equal(sym && skew, false);
      assert.equal(category, sym ? "symmetric" : skew ? "skew" : "neither");
      assert.equal(
        order.stations.filter((s, lane) => judge(order, lane, false).good)
          .length,
        1,
      );
    }
  }
  assert.equal(seen.size, 3);
  assert.equal(
    symmetry([
      [0, 0],
      [0, 0],
    ]),
    "both",
  );
});
