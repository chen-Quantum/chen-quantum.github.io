// A scalar (a + bi)/d. Integer coefficients keep the elimination trace exact.
function gcd(a, b) {
  while (b !== 0n) [a, b] = [b, a % b];
  return a < 0n ? -a : a;
}

export function field(name) {
  if (!["R", "C", "3", "5", "7", "11"].includes(name)) throw Error("field");
  const p = ["R", "C"].includes(name) ? 0n : BigInt(name);
  const mod = (x) => ((x % p) + p) % p;
  function scalar(a, b = 0n, d = 1n) {
    if (d === 0n) throw Error("zero-denominator");
    if (p) {
      if (mod(d) === 0n) throw Error("mod-denominator");
      let inverse = 1n;
      while (mod(inverse * d) !== 1n) inverse++;
      return [mod(a * inverse), 0n, 1n];
    }
    const divisor = gcd(gcd(a, b), d) * (d < 0n ? -1n : 1n);
    return [a / divisor, b / divisor, d / divisor];
  }
  const integer = (n) => scalar(BigInt(n));
  const zero = integer(0),
    one = integer(1);
  const equal = (x, y) => x.every((n, i) => n === y[i]);
  const neg = ([a, b, d]) => scalar(-a, -b, d);
  const add = ([a, b, d], [u, v, w]) =>
    scalar(a * w + u * d, b * w + v * d, d * w);
  const mul = ([a, b, d], [u, v, w]) =>
    scalar(a * u - b * v, a * v + b * u, d * w);
  function inv([a, b, d]) {
    if (a === 0n && b === 0n) throw Error("zero-denominator");
    return scalar(a * d, -b * d, a * a + b * b);
  }
  function coefficient(s) {
    if (/^[+-]?\d+\/\d+$/.test(s)) {
      const [a, d] = s.split("/").map(BigInt);
      return scalar(a, 0n, d);
    }
    if (!/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(s)) throw Error("syntax");
    const digits = (s.split(".")[1] || "").length;
    return scalar(BigInt(s.replace(".", "")), 0n, 10n ** BigInt(digits));
  }
  function parse(source) {
    const s = String(source)
      .trim()
      .replaceAll("−", "-")
      .replace(/\s*([+-])\s*/g, "$1")
      .toLowerCase();
    if (!s || s.length > 42) throw Error("syntax");
    if (!s.includes("i")) return coefficient(s);
    if (name !== "C") throw Error("complex-only");
    if (!s.endsWith("i")) throw Error("syntax");
    const body = s.slice(0, -1);
    const split = body.slice(1).search(/[+-]/);
    const re = split < 0 ? "0" : body.slice(0, split + 1);
    const im = split < 0 ? body : body.slice(split + 1);
    const real = coefficient(re);
    const imaginary = coefficient(
      im === "" || im === "+" ? "1" : im === "-" ? "-1" : im,
    );
    return add(real, mul(imaginary, scalar(0n, 1n)));
  }
  function format([a, b, d]) {
    const ratio = (n) => {
      const g = gcd(n, d);
      return g === d ? String(n / d) : String(n / g) + "/" + String(d / g);
    };
    if (!b) return ratio(a);
    const abs = b < 0n ? -b : b;
    return (
      (a ? ratio(a) : "") +
      (b < 0n ? "-" : a ? "+" : "") +
      (abs === d ? "" : ratio(abs)) +
      "i"
    );
  }
  return { name, zero, one, integer, parse, format, equal, neg, add, mul, inv };
}

export function identity(n, f) {
  return Array.from({ length: n }, (_, i) =>
    Array.from({ length: n }, (_, j) => (i === j ? f.one : f.zero)),
  );
}

export function reduceRows(matrix, f, pivotColumns = matrix[0].length) {
  const rows = matrix.map((row) => row.slice());
  const snapshot = () => rows.map((row) => row.slice());
  const steps = [],
    pivots = [];
  const save = (op) => steps.push({ ...op, after: snapshot() });
  for (let col = 0; col < pivotColumns && pivots.length < rows.length; col++) {
    const target = pivots.length;
    const source = rows.findIndex(
      (row, i) => i >= target && !f.equal(row[col], f.zero),
    );
    if (source < 0) {
      save({ kind: "skip", col, target });
      continue;
    }
    if (source !== target) {
      [rows[target], rows[source]] = [rows[source], rows[target]];
      save({ kind: "swap", target, source, col });
    }
    const pivot = rows[target][col];
    if (!f.equal(pivot, f.one)) {
      const factor = f.inv(pivot);
      rows[target] = rows[target].map((x) => f.mul(factor, x));
      save({ kind: "scale", target, factor, pivot, col });
    }
    for (let i = 0; i < rows.length; i++) {
      if (i === target || f.equal(rows[i][col], f.zero)) continue;
      const factor = f.neg(rows[i][col]);
      rows[i] = rows[i].map((x, j) => f.add(x, f.mul(factor, rows[target][j])));
      save({ kind: "add", target: i, source: target, factor, col });
    }
    pivots.push(col);
  }
  return { rows, steps, pivots };
}

export function multiply(a, b, f) {
  if (a[0].length !== b.length) throw Error("dimensions");
  return a.map((row) =>
    b[0].map((_, j) =>
      row.reduce((sum, x, k) => f.add(sum, f.mul(x, b[k][j])), f.zero),
    ),
  );
}

export function inverseMatrix(a, f) {
  if (a.length !== a[0].length) throw Error("square");
  const unit = identity(a.length, f);
  const augmented = a.map((row, i) => row.concat(unit[i]));
  const trace = reduceRows(augmented, f, a.length);
  const inverse =
    trace.pivots.length === a.length
      ? trace.rows.map((row) => row.slice(a.length))
      : null;
  return { augmented, inverse, ...trace };
}
