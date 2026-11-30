import assert from "node:assert/strict";
import { test } from "node:test";
import {
  field,
  identity,
  inverseMatrix,
  multiply,
  reduceRows,
} from "../../src/lib/matrixField.mjs";
import { challenge } from "../../src/lib/matrixGames.mjs";

const matrix = (rows, f) =>
  rows.map((row) => row.map((x) => f.parse(String(x))));
const display = (rows, f) => rows.map((row) => row.map(f.format));
const modes = ["R", "C", "3", "5", "7", "11"];

test("scalar parser normalises rational, decimal, modular and complex values", () => {
  const r = field("R"),
    c = field("C");
  for (const [input, expected] of [
    ["-1/2 + 0.25i", "-1/2+1/4i"],
    ["-i", "-i"],
    ["+.50", "1/2"],
    ["1-i", "1-i"],
    ["i", "i"],
    ["17/4+1/2i", "17/4+1/2i"],
  ]) {
    assert.equal(c.format(c.parse(input)), expected);
  }
  for (const invalid of [
    "1/0",
    "1 2",
    "ii",
    "1+i2",
    "Infinity",
    "1+-2i",
    "",
    "--2",
    "1//2",
  ])
    assert.throws(() => c.parse(invalid));
  assert.throws(() => r.parse("2i"));
  assert.equal(r.format(r.parse("9007199254740993.5")), "18014398509481987/2");
  for (const p of modes.slice(2)) {
    const f = field(p);
    assert.throws(() => f.parse(p + "/" + p));
    assert.equal(f.format(f.parse("-1")), String(Number(p) - 1));
    for (let d = 1; d < Number(p); d++)
      assert.deepEqual(f.mul(f.parse("1/" + d), f.integer(d)), f.one);
  }
});

test("pivot swaps, skipped columns, singular cases and field-dependent rank", () => {
  const r = field("R");
  const a = matrix(
    [
      [0, 0, 2],
      [0, 4, 4],
      [0, 0, 0],
    ],
    r,
  );
  const result = reduceRows(a, r);
  assert.deepEqual(result.pivots, [1, 2]);
  assert.deepEqual(display(result.rows, r), [
    ["0", "1", "0"],
    ["0", "0", "1"],
    ["0", "0", "0"],
  ]);
  assert.deepEqual(display(a, r), [
    ["0", "0", "2"],
    ["0", "4", "4"],
    ["0", "0", "0"],
  ]);
  assert.ok(result.steps.some((step) => step.kind === "skip"));
  assert.ok(result.steps.some((step) => step.kind === "swap"));
  assert.deepEqual(reduceRows(matrix([[0], [0]], r), r).pivots, []);
  for (const name of modes) {
    const f = field(name);
    const m = matrix(
      [
        [1, 1],
        [1, 4],
      ],
      f,
    );
    const inverse = inverseMatrix(m, f).inverse;
    if (name === "3") assert.equal(inverse, null);
    else {
      assert.deepEqual(multiply(m, inverse, f), identity(2, f));
      assert.deepEqual(multiply(inverse, m, f), identity(2, f));
    }
    assert.equal(inverseMatrix(matrix([[0]], f), f).inverse, null);
    assert.throws(() => inverseMatrix(matrix([[1, 0]], f), f));
    assert.throws(() => multiply(matrix([[1, 0]], f), matrix([[1]], f), f));
  }
  const c = field("C");
  assert.deepEqual(
    display(multiply(matrix([["i", 1]], c), matrix([["i"], [1]], c), c), c),
    [["0"]],
  );
});

test("every generated puzzle has the advertised solution in its own field", () => {
  let seed = 581;
  const random = () => {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  for (const name of modes) {
    const f = field(name);
    for (let n = 0; n < 40; n++) {
      const pivot = challenge("pivot", f, random);
      assert.deepEqual(
        f.add(pivot.a[1][0], f.mul(pivot.answer, pivot.a[0][0])),
        f.zero,
      );
      const prod = challenge("product", f, random);
      assert.deepEqual(
        prod.answer,
        multiply(prod.a, prod.b, f)[prod.row][prod.col],
      );
      const inv = challenge("inverse", f, random);
      assert.deepEqual(inv.answer, inverseMatrix(inv.a, f).inverse[0][1]);
    }
  }
});
