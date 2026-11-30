// Each challenge is generated in its selected field. Solutions are unique.
export function challenge(mode, f, random = Math.random) {
  const draw = (n) => Math.floor(random() * n);
  function sample(nonzero = false) {
    if (f.name === "C") {
      const imag = draw(3) + 1;
      return f.parse(String(draw(7) - 3) + (draw(2) ? "+" : "-") + imag + "i");
    }
    if (f.name !== "R")
      return f.integer(
        nonzero ? 1 + draw(Number(f.name) - 1) : draw(Number(f.name)),
      );
    const n = 1 + draw(5);
    return f.integer(nonzero ? (draw(2) ? n : -n) : draw(9) - 4);
  }
  if (mode === "pivot") {
    const a = [
      [sample(true), sample()],
      [sample(true), sample()],
    ];
    const answer = f.mul(f.neg(a[1][0]), f.inv(a[0][0]));
    return { a, answer };
  }
  if (mode === "product") {
    const matrix = () => Array.from({ length: 2 }, () => [sample(), sample()]);
    const a = matrix(),
      b = matrix(),
      row = draw(2),
      col = draw(2);
    const answer = f.add(
      f.mul(a[row][0], b[0][col]),
      f.mul(a[row][1], b[1][col]),
    );
    return { a, b, row, col, answer };
  }
  const a = [
    [sample(true), sample(true)],
    [f.zero, sample(true)],
  ];
  // Column two of AX=I gives a22*x22=1 and a11*x12+a12*x22=0.
  const answer = f.mul(f.neg(a[0][1]), f.inv(f.mul(a[0][0], a[1][1])));
  return { a, answer };
}
