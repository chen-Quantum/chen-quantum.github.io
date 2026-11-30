import {
  field,
  inverseMatrix,
  multiply,
  reduceRows,
} from "../lib/matrixField.mjs";
import { challenge } from "../lib/matrixGames.mjs";

const root = document.getElementById("matrix-workshop");
if (root) initWorkshop(root);

function initWorkshop(root) {
  const t = (he, en) => (root.lang === "he" ? he : en);
  const byId = (suffix) => root.querySelector("#mw-" + suffix);
  const make = (tag, text, cls) => {
    const node = document.createElement(tag);
    if (text !== undefined) node.textContent = text;
    if (cls) node.className = cls;
    return node;
  };
  const equation = (s) => make("div", s, "mw-eq");
  let f = field("R");
  let mode = "reduce";
  const states = {};
  const fmt = (x) => f.format(x);
  const val = (x) => {
    const s = fmt(x);
    return /^[0-9]+$/.test(s) || s === "i" ? s : "(" + s + ")";
  };
  const fieldTitle = () =>
    ({ R: "ℝ", C: "ℂ", 3: "ℤ₃", 5: "ℤ₅", 7: "ℤ₇", 11: "ℤ₁₁" })[f.name];
  const finite = () => !["R", "C"].includes(f.name);
  const fieldSuffix = () => (finite() ? "  (mod " + f.name + ")" : "");
  const status = byId("status"),
    results = byId("results");
  const errors = {
    syntax: t(
      "יש להזין מספר בצורה המוצגת בדוגמאות.",
      "Enter a number using one of the example formats.",
    ),
    "zero-denominator": t(
      "המכנה חייב להיות שונה מאפס.",
      "The denominator must be nonzero.",
    ),
    "mod-denominator": t(
      "המכנה מתאפס בשדה הזה. יש לבחור מכנה הפיך.",
      "The denominator is zero in this field. Use an invertible denominator.",
    ),
    "complex-only": t(
      "איבר עם i דורש בחירה בשדה המרוכבים.",
      "Select the complex field for entries containing i.",
    ),
  };
  function matrixTable(rows, caption, { divider = -1, mark } = {}) {
    const wrap = make("div", undefined, "mw-scroll");
    wrap.dir = "ltr";
    const table = make("table", undefined, "mw-matrix");
    table.setAttribute("aria-label", caption);
    const body = table.createTBody();
    rows.forEach((row, i) => {
      const tr = body.insertRow();
      row.forEach((x, j) => {
        const cell = tr.insertCell();
        cell.textContent = fmt(x);
        if (j === divider) cell.classList.add("mw-divider");
        if (mark && mark[0] === i && mark[1] === j)
          cell.classList.add("mw-mark");
      });
    });
    wrap.append(table);
    return wrap;
  }
  function example() {
    let a,
      b = [
        ["1", "2"],
        ["0", "1"],
        ["2", "-1"],
      ];
    if (mode === "product")
      a = [
        ["1", "2", "-1"],
        ["0", "1", "2"],
      ];
    else if (mode === "inverse")
      a = [
        ["1", "2"],
        ["1", "1"],
      ];
    else
      a = [
        ["0", "1", "2"],
        ["1", "2", "1"],
        ["1", "3", "3"],
      ];
    if (f.name === "C") {
      if (mode === "reduce")
        a = [
          ["0", "1", "i"],
          ["i", "1", "0"],
          ["1", "0", "1"],
        ];
      if (mode === "product") a[0][0] = "1+i";
      if (mode === "inverse")
        a = [
          ["i", "1"],
          ["1", "0"],
        ];
    }
    return { a, b };
  }
  function values(key) {
    return [...byId("input-" + key).querySelectorAll("[data-row]")].map((row) =>
      [...row.querySelectorAll("input")].map((input) => input.value),
    );
  }
  function number(key) {
    return Number(byId(key).value);
  }
  function inputGrid(id, rows, cols, previous) {
    const grid = make("div", undefined, "mw-grid");
    grid.style.setProperty("--cols", cols);
    for (let i = 0; i < rows; i++) {
      const row = make("div");
      row.dataset.row = i;
      row.style.display = "contents";
      for (let j = 0; j < cols; j++) {
        const input = make("input");
        input.type = "text";
        input.value = previous[i]?.[j] ?? "0";
        input.maxLength = 42;
        input.autocomplete = "off";
        input.spellcheck = false;
        input.dir = "ltr";
        input.setAttribute("aria-label", cellName(id, i, j));
        input.setAttribute("aria-describedby", "mw-help");
        row.append(input);
      }
      grid.append(row);
    }
    byId("input-" + id).replaceChildren(grid);
  }
  function cellName(id, i, j) {
    return (
      id.toUpperCase() +
      ", " +
      t("שורה", "row") +
      " " +
      (i + 1) +
      ", " +
      t("עמודה", "column") +
      " " +
      (j + 1)
    );
  }
  function clearResults() {
    status.textContent = "";
    results.hidden = true;
    results.replaceChildren();
  }
  function renderInputs(a, b) {
    clearResults();
    byId("cols-wrap").hidden = mode === "inverse";
    byId("bcols-wrap").hidden = byId("b-wrap").hidden = mode !== "product";
    byId("label-rows").textContent =
      mode === "inverse"
        ? t("סדר המטריצה", "Matrix order")
        : mode === "product"
          ? t("שורות ב-A", "Rows in A")
          : t("שורות", "Rows");
    byId("label-cols").textContent =
      mode === "product"
        ? t("עמודות ב-A / שורות ב-B", "Columns in A / rows in B")
        : t("עמודות", "Columns");
    inputGrid(
      "a",
      number("rows"),
      mode === "inverse" ? number("rows") : number("cols"),
      a,
    );
    if (mode === "product") inputGrid("b", number("cols"), number("bcols"), b);
    byId("help").textContent =
      f.name === "C"
        ? t(
            "אפשר להקליד למשל i, ‎-i, ‎1/2+3/4i או ‎2.5-i. החישוב מדויק עבור רכיבים רציונליים.",
            "Enter i, -i, 1/2+3/4i or 2.5-i. Rational real and imaginary parts are calculated exactly.",
          )
        : finite()
          ? t(
              "אפשר להזין שלמים או שברים. כל תוצאה מצומצמת מודולו " +
                f.name +
                " והמכנה חייב להיות שונה מאפס בשדה.",
              "Enter integers or fractions. Results are reduced modulo " +
                f.name +
                " and denominators must be nonzero in the field.",
            )
          : t(
              "אפשר להזין שלמים, שברים ועשרוניים סופיים, למשל ‎-2, 1/3, 0.25. החישוב נעשה בשברים מדויקים.",
              "Enter integers, fractions or terminating decimals, e.g. -2, 1/3, 0.25. Calculations use exact fractions.",
            );
  }
  function loadInputs({ a, b }) {
    byId("rows").value = a.length;
    byId("cols").value = a[0].length;
    byId("bcols").value = b[0]?.length || 2;
    renderInputs(a, b);
  }
  function read(id) {
    return [...byId("input-" + id).querySelectorAll("[data-row]")].map(
      (row, i) =>
        [...row.querySelectorAll("input")].map((input, j) => {
          try {
            return f.parse(input.value);
          } catch (err) {
            input.setAttribute("aria-invalid", "true");
            input.focus();
            throw Error(
              cellName(id, i, j) +
                ". " +
                (errors[err.message] || errors.syntax),
            );
          }
        }),
    );
  }
  const rowName = (i) => "R" + (i + 1);
  function rowExplanation(step) {
    const col = step.col + 1;
    if (step.kind === "skip")
      return t(
        "בעמודה " +
          col +
          " אין איבר מוביל חדש. כל האיברים בה מהשורה הנוכחית ומטה הם אפס.",
        "Column " +
          col +
          " has no new pivot. All entries at or below the current row are zero.",
      );
    if (step.kind === "swap")
      return t(
        "מחליפים שורות כדי להביא איבר שונה מאפס לעמודה " + col + ".",
        "Swap rows to place a nonzero pivot in column " + col + ".",
      );
    if (step.kind === "scale")
      return t(
        "כופלים בהופכי של האיבר המוביל כדי לקבל 1 בעמודה " + col + ".",
        "Multiply by the reciprocal of the pivot to get 1 in column " +
          col +
          ".",
      );
    return t(
      "מאפסים את האיבר בשורה " + (step.target + 1) + " ובעמודה " + col + ".",
      "Clear the entry in row " + (step.target + 1) + ", column " + col + ".",
    );
  }
  function operation(step) {
    const target = rowName(step.target);
    if (step.kind === "swap") return target + " ↔ " + rowName(step.source);
    if (step.kind === "scale")
      return target + " ← " + val(step.factor) + " × " + target;
    return (
      target +
      " ← " +
      target +
      " + " +
      val(step.factor) +
      " × " +
      rowName(step.source)
    );
  }
  function trace(start, steps, divider) {
    results.append(
      make("h3", t("הדירוג, צעד אחר צעד", "Row reduction, step by step")),
    );
    results.append(
      make(
        "p",
        divider < 0
          ? t("מתחילים מהמטריצה שהוזנה.", "Start with the input matrix.")
          : t(
              "מצרפים מימין את מטריצת היחידה. כל פעולה חלה על שני האגפים.",
              "Append the identity on the right. Each row operation applies to both blocks.",
            ),
      ),
    );
    results.append(
      matrixTable(start, t("מטריצת התחלה", "Starting matrix"), { divider }),
    );
    if (!steps.length)
      results.append(
        make(
          "p",
          t(
            "המטריצה כבר בצורה הקנונית. אין צורך בפעולות שורה.",
            "The matrix is already in reduced row echelon form. No row operations are needed.",
          ),
        ),
      );
    const list = make("ol", undefined, "mw-trace");
    let before = start;
    for (const step of steps) {
      const item = make("li");
      item.append(make("p", rowExplanation(step)));
      if (step.kind === "scale") {
        item.append(
          equation(
            val(step.pivot) + " × " + val(step.factor) + " = 1" + fieldSuffix(),
          ),
        );
      }
      if (step.kind !== "skip") {
        item.append(
          equation(operation(step)),
          matrixTable(step.after, t("אחרי הפעולה", "After the operation"), {
            divider,
            mark: [step.target, step.col],
          }),
        );
        if (step.kind !== "swap") {
          const detail = make("details");
          detail.append(
            make(
              "summary",
              t(
                "החישוב בכל תא בשורה",
                "Arithmetic for every entry in this row",
              ),
            ),
          );
          before[step.target].forEach((x, j) => {
            const term =
              step.kind === "scale"
                ? val(step.factor) + " × " + val(x)
                : val(x) +
                  " + " +
                  val(step.factor) +
                  " × " +
                  val(before[step.source][j]);
            detail.append(
              equation(
                "(" +
                  (step.target + 1) +
                  "," +
                  (j + 1) +
                  "): " +
                  term +
                  " = " +
                  fmt(step.after[step.target][j]) +
                  fieldSuffix(),
              ),
            );
          });
          item.append(detail);
        }
      }
      list.append(item);
      before = step.after;
    }
    results.append(list);
  }
  function productLine(a, b, row, col, result) {
    const factors = a[row].map((x, k) => val(x) + " × " + val(b[k][col]));
    const terms = a[row].map((x, k) => val(f.mul(x, b[k][col])));
    return (
      "(AB)[" +
      (row + 1) +
      "," +
      (col + 1) +
      "] = " +
      factors.join(" + ") +
      " = " +
      terms.join(" + ") +
      " = " +
      fmt(result) +
      fieldSuffix()
    );
  }
  function calculate(moveFocus) {
    clearResults();
    try {
      const a = read("a");
      const head = make("div", undefined, "mw-result-head");
      head.append(make("h3", t("תוצאה", "Result") + " · " + fieldTitle()));
      results.append(head);
      if (mode === "product") {
        const b = read("b"),
          c = multiply(a, b, f);
        head.append(matrixTable(c, "AB"));
        results.append(
          make(
            "p",
            t(
              "לכל תא כופלים איברים מתאימים משורה של A ומעמודה של B ומחברים, ללא הצמדה מרוכבת.",
              "For each entry, multiply matching entries of a row of A and a column of B, then add. Matrix multiplication uses no complex conjugation.",
            ),
          ),
        );
        const list = make("ol", undefined, "mw-trace");
        c.forEach((row, i) =>
          row.forEach((x, j) => {
            const li = make("li");
            li.append(equation(productLine(a, b, i, j, x)));
            list.append(li);
          }),
        );
        results.append(list);
      } else {
        const inverse = mode === "inverse";
        const data = inverse ? inverseMatrix(a, f) : reduceRows(a, f);
        const rank = data.pivots.length;
        head.append(
          make(
            "p",
            t("דרגת המטריצה", "Matrix rank") +
              " = " +
              rank +
              ". " +
              t("עמודות ציר", "Pivot columns") +
              " (" +
              (data.pivots.map((c) => c + 1).join(", ") || t("אין", "none")) +
              ").",
          ),
        );
        if (!inverse)
          head.append(equation("RREF(A) ="), matrixTable(data.rows, "RREF(A)"));
        else if (!data.inverse)
          head.append(
            make(
              "p",
              t(
                "אין הופכית בשדה הנבחר. הדרגה קטנה מסדר המטריצה, ולכן האגף השמאלי לא יכול להפוך למטריצת היחידה.",
                "No inverse exists in this field. The rank is smaller than the matrix order, so the left block cannot become the identity.",
              ),
            ),
          );
        else {
          head.append(equation("A⁻¹ ="), matrixTable(data.inverse, "A⁻¹"));
          const check = make("details");
          check.append(
            make("summary", t("בדיקת התוצאה בכפל", "Check by multiplication")),
            equation("A × A⁻¹ ="),
            matrixTable(multiply(a, data.inverse, f), "A × A⁻¹"),
          );
          head.append(check);
        }
        trace(
          inverse ? data.augmented : a,
          data.steps,
          inverse ? a.length : -1,
        );
      }
      results.hidden = false;
      status.textContent = t("החישוב מוכן.", "Calculation ready.");
      if (moveFocus) results.focus();
    } catch (err) {
      status.textContent = err.message;
      results.replaceChildren();
    }
  }
  for (const btn of root.querySelectorAll("[data-mode]"))
    btn.addEventListener("click", () => {
      if (btn.dataset.mode === mode) return;
      states[mode] = { a: values("a"), b: values("b") };
      mode = btn.dataset.mode;
      for (const other of root.querySelectorAll("[data-mode]"))
        other.setAttribute("aria-pressed", String(other === btn));
      loadInputs(states[mode] ?? example());
    });
  byId("example").addEventListener("click", () => {
    loadInputs(example());
    calculate(false);
  });
  for (const id of ["rows", "cols", "bcols"])
    byId(id).addEventListener("change", () =>
      renderInputs(values("a"), values("b")),
    );
  byId("calcform").addEventListener("input", (event) => {
    if (event.target.tagName === "INPUT") {
      clearResults();
      event.target.removeAttribute("aria-invalid");
    }
  });
  byId("calcform").addEventListener("submit", (e) => {
    e.preventDefault();
    calculate(true);
  });

  let gameMode = "pivot",
    round = 1,
    score = 0,
    usedHelp = false,
    finished = false,
    puzzle;
  const game = byId("round");
  function nextPuzzle() {
    usedHelp = false;
    finished = false;
    puzzle = challenge(gameMode, f);
    const badge = make(
      "p",
      t("סיבוב", "Round") +
        " " +
        round +
        " / 5 · " +
        t("ניקוד", "Score") +
        " " +
        score,
      "mw-round-meta",
    );
    const title = make(
      "h3",
      gameMode === "pivot"
        ? t(
            "איזה k יאפס את האיבר הראשון בשורה השנייה?",
            "Which k will clear the first entry of row two?",
          )
        : gameMode === "product"
          ? t(
              "מהו האיבר המבוקש במכפלה?",
              "What is the requested entry of the product?",
            )
          : t(
              "מהו האיבר הימני העליון במטריצה ההופכית?",
              "What is the top-right entry of the inverse?",
            ),
    );
    const pair = make("div", undefined, "mw-matrix-pair");
    pair.dir = "ltr";
    function figure(rows, name) {
      const fig = make("figure");
      fig.append(make("figcaption", name), matrixTable(rows, name));
      return fig;
    }
    pair.append(figure(puzzle.a, "A"));
    if (puzzle.b) pair.append(figure(puzzle.b, "B"));
    const prompt =
      gameMode === "pivot"
        ? "R₂ ← R₂ + kR₁"
        : gameMode === "product"
          ? "(AB)[" + (puzzle.row + 1) + "," + (puzzle.col + 1) + "] = ?"
          : "AX = I,   X[1,2] = ?";
    const form = make("form");
    const inputLabel = make("label", t("התשובה שלכם", "Your answer"));
    inputLabel.htmlFor = "mw-answer";
    const actions = make("div", undefined, "mw-actions"),
      input = make("input");
    input.id = "mw-answer";
    input.dir = "ltr";
    input.maxLength = 42;
    input.autocomplete = "off";
    input.spellcheck = false;
    const check = make(
      "button",
      t("בדיקת תשובה", "Check answer"),
      "mw-primary",
    );
    check.type = "submit";
    const hint = make("button", t("רמז", "Hint"), "mw-outline");
    hint.type = "button";
    const reveal = make(
      "button",
      t("הצגת פתרון", "Reveal solution"),
      "mw-outline",
    );
    reveal.type = "button";
    const feedback = make("p");
    feedback.id = "mw-feedback";
    feedback.setAttribute("role", "status");
    const solution = make("div", undefined, "mw-solution");
    solution.hidden = true;
    const advance = make(
      "button",
      round === 5
        ? t("סיום המשחק", "Finish game")
        : t("לסיבוב הבא", "Next round"),
      "mw-primary",
    );
    advance.type = "button";
    advance.hidden = true;
    actions.append(input, check, hint, reveal);
    form.append(inputLabel, actions);
    game.replaceChildren(
      badge,
      title,
      equation(prompt),
      pair,
      form,
      feedback,
      solution,
      advance,
    );
    function hintText() {
      if (gameMode === "pivot")
        return t(
          "פתרו את המשוואה שבה האיבר הישן ועוד k כפול הציר שווה לאפס.",
          "Set the old entry plus k times the pivot equal to zero and solve for k.",
        );
      if (gameMode === "product")
        return t(
          "קחו את שורה " +
            (puzzle.row + 1) +
            " של A ואת עמודה " +
            (puzzle.col + 1) +
            " של B.",
          "Use row " +
            (puzzle.row + 1) +
            " of A and column " +
            (puzzle.col + 1) +
            " of B.",
        );
      return t(
        "העמודה השנייה של X פותרת את המערכת Ax=(0,1). מתחילים במשוואה התחתונה.",
        "Column two of X solves Ax=(0,1). Solve the lower equation first.",
      );
    }
    function finish(correct) {
      finished = true;
      if (correct && !usedHelp) score++;
      badge.textContent =
        t("סיבוב", "Round") +
        " " +
        round +
        " / 5 · " +
        t("ניקוד", "Score") +
        " " +
        score;
      feedback.textContent = correct
        ? t("ניצחון! התשובה נכונה.", "Correct!")
        : t("הפתרון לסיבוב", "Solution for this round");
      solution.hidden = false;
      solution.append(make("p", hintText()));
      const a = puzzle.a,
        answer = fmt(puzzle.answer);
      if (gameMode === "pivot")
        solution.append(
          equation(val(a[1][0]) + " + k × " + val(a[0][0]) + " = 0"),
          equation(
            "k = -(" +
              fmt(a[1][0]) +
              ") / " +
              val(a[0][0]) +
              " = " +
              answer +
              fieldSuffix(),
          ),
        );
      else if (gameMode === "product")
        solution.append(
          equation(
            productLine(a, puzzle.b, puzzle.row, puzzle.col, puzzle.answer),
          ),
        );
      else {
        const last = f.inv(a[1][1]);
        solution.append(
          equation(
            "x₂₂ = 1 / " + val(a[1][1]) + " = " + fmt(last) + fieldSuffix(),
          ),
          equation(
            "x₁₂ = -(" +
              fmt(a[0][1]) +
              ") × " +
              val(last) +
              " / " +
              val(a[0][0]) +
              " = " +
              answer +
              fieldSuffix(),
          ),
        );
      }
      input.disabled = check.disabled = hint.disabled = reveal.disabled = true;
      advance.hidden = false;
      advance.focus();
    }
    hint.onclick = () => {
      usedHelp = true;
      feedback.textContent = hintText();
    };
    reveal.onclick = () => finish(false);
    form.onsubmit = (e) => {
      e.preventDefault();
      if (finished) return;
      try {
        const answer = f.parse(input.value);
        if (f.equal(answer, puzzle.answer)) finish(true);
        else {
          usedHelp = true;
          feedback.textContent = t(
            "עוד ניסיון? הציבו את התשובה במשוואה שבשאלה.",
            "Try again. Substitute your answer into the question.",
          );
          input.focus();
        }
      } catch (err) {
        feedback.textContent = errors[err.message] || errors.syntax;
        input.focus();
      }
    };
    advance.onclick = () => {
      if (round < 5) {
        round++;
        nextPuzzle();
        game.focus();
        return;
      }
      const replay = make("button", t("משחק חדש", "Play again"), "mw-primary");
      replay.onclick = () => {
        startGame();
        game.focus();
      };
      game.replaceChildren(
        make("h3", t("המשחק הסתיים", "Game complete")),
        make(
          "p",
          t(
            "עניתם נכון בניסיון הראשון וללא רמז ב-" +
              score +
              " מתוך 5 סיבובים.",
            "You solved " +
              score +
              " of 5 rounds on the first try without a hint.",
          ),
        ),
        replay,
      );
      game.focus();
    };
  }
  function startGame() {
    round = 1;
    score = 0;
    byId("game-field").textContent = fieldTitle();
    nextPuzzle();
  }
  for (const btn of root.querySelectorAll("[data-game]"))
    btn.addEventListener("click", () => {
      if (btn.dataset.game === gameMode) return;
      gameMode = btn.dataset.game;
      for (const other of root.querySelectorAll("[data-game]"))
        other.setAttribute("aria-pressed", String(other === btn));
      startGame();
    });
  byId("field").addEventListener("change", () => {
    f = field(byId("field").value);
    // Keep the student's entries to compare the same matrix in different fields.
    renderInputs(values("a"), values("b"));
    startGame();
  });
  loadInputs(example());
  startGame();
}
