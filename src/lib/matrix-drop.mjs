const sizes = [2, 3, 4];
const pick = (items, rng) => items[Math.floor(rng() * items.length)];
const otherSize = (n, rng) =>
  pick(
    sizes.filter((size) => size !== n),
    rng,
  );

function shuffle(list, rng) {
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list;
}

export const transpose = (matrix) =>
  matrix[0].map((_, j) => matrix.map((row) => row[j]));
export const shape = (matrix) => [matrix.length, matrix[0].length];

export function makeOrder(kind, rng = Math.random) {
  if (kind === "mirror") {
    // Exclude zero and make each category unambiguous over the six workshop fields.
    const type = pick(["symmetric", "skew", "neither"], rng);
    const sign = pick([-1, 1], rng);
    const matrix =
      type === "symmetric"
        ? [
            [pick([0, 1, -1], rng), sign],
            [sign, pick([1, -1], rng)],
          ]
        : type === "skew"
          ? [
              [0, sign],
              [-sign, 0],
            ]
          : [
              [pick([1, -1], rng), sign],
              [pick([0, -sign], rng), 0],
            ];
    return { kind, matrix, stations: ["symmetric", "skew", "neither"] };
  }
  const rows = pick(sizes, rng);
  const cols = otherSize(rows, rng);
  const flip = rng() < 0.5;
  const goal = [flip ? cols : rows, pick(sizes, rng)];
  const inner = flip ? rows : cols;
  const stations = shuffle(
    [
      [inner, goal[1]],
      [otherSize(inner, rng), goal[1]],
      [inner, otherSize(goal[1], rng)],
    ],
    rng,
  );
  const matrix = Array.from({ length: rows }, () =>
    Array.from({ length: cols }, () => pick([0, -1, 1], rng)),
  );
  return { kind: "product", matrix, goal, stations };
}

export function symmetry(matrix) {
  const symmetric = matrix.every((row, i) =>
    row.every((x, j) => x === matrix[j][i]),
  );
  const skew = matrix.every((row, i) =>
    row.every((x, j) => x === -matrix[j][i]),
  );
  return symmetric && skew
    ? "both"
    : symmetric
      ? "symmetric"
      : skew
        ? "skew"
        : "neither";
}

export function judge(order, lane, flipped) {
  if (order.kind === "mirror") {
    const category = symmetry(order.matrix);
    return { good: order.stations[lane] === category, category };
  }
  const [r, c] = shape(flipped ? transpose(order.matrix) : order.matrix);
  const [u, v] = order.stations[lane];
  const compatible = c === u;
  return {
    good: compatible && r === order.goal[0] && v === order.goal[1],
    compatible,
    left: [r, c],
    right: [u, v],
    result: compatible ? [r, v] : null,
  };
}
