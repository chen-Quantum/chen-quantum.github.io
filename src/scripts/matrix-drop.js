import { makeOrder, judge, transpose, shape } from "../lib/matrix-drop.mjs";

document.querySelectorAll("[data-matrix-drop]").forEach(initCanteen);

function initCanteen(game) {
  const t = (he, en) => (game.dataset.language === "he" ? he : en);
  const find = (key) => game.querySelector("[data-" + key + "]");
  const act = (key) => game.querySelector('[data-act="' + key + '"]');
  const board = find("board");
  const stations = find("stations");
  const kinds = {
    symmetric: t("סימטרית", "Symmetric"),
    skew: t("אנטי-סימטרית", "Skew-symmetric"),
    neither: t("אף אחת", "Neither"),
  };
  const notation = { symmetric: "Aᵀ = A", skew: "Aᵀ = −A", neither: "Aᵀ ≠ ±A" };
  const names = [
    t("טוסט השורות", "Row toast"),
    t("מרק העמודות", "Column soup"),
    t("פיתה עם ציר", "Pivot pita"),
    t("פסטה גאוס", "Gauss pasta"),
    t("סלט מינורים", "Minor salad"),
    t("בורקס קרנל", "Kernel knish"),
  ];
  const pace = find("pace");
  if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches)
    pace.value = "manual";
  let phase = "ready";
  let order,
    lane,
    flipped,
    timer,
    previousTime,
    progress,
    turn = 0;
  let served = 0,
    misses = 0,
    score = 0,
    streak = 0,
    spills = [0, 0, 0];
  let shift = find("kind").value,
    timed = false;
  // Keep matrix dimensions in reading order inside Hebrew sentences.
  const math = (expression) => "\u2066" + expression + "\u2069";
  const size = (pair) => math(pair.join(" × "));
  const currentMatrix = () =>
    flipped ? transpose(order.matrix) : order.matrix;
  const stationName = (n) =>
    order.kind === "product"
      ? "B: " + size(order.stations[n])
      : kinds[order.stations[n]];
  const stationAt = (n) => t("עמדה ", "Station ") + (n + 1);
  const say = (text) => {
    find("feedback").textContent = text;
  };
  function stopClock() {
    if (timer !== undefined) window.clearInterval(timer);
    timer = undefined;
  }
  function drawHeight() {
    const tray = find("tray");
    tray.style.top = progress * 100 + "%";
    tray.style.transform = "translate(-50%, -" + progress * 100 + "%)";
  }
  function startClock() {
    stopClock();
    if (!timed) return;
    const duration = Math.max(6200, 13500 - served * 850);
    previousTime = performance.now();
    timer = window.setInterval(() => {
      const now = performance.now();
      progress = Math.min(1, progress + (now - previousTime) / duration);
      previousTime = now;
      drawHeight();
      if (progress === 1) land();
    }, 80);
  }
  function drawPlate() {
    const matrix = currentMatrix();
    find("shape").textContent = size(shape(matrix));
    find("plate-name").textContent = flipped ? "Aᵀ" : "A";
    const cells = find("cells");
    cells.style.setProperty("--md-cols", matrix[0].length);
    cells.replaceChildren(
      ...matrix.flat().map((x) => {
        const cell = document.createElement("i");
        cell.textContent = x < 0 ? "−1" : String(x);
        return cell;
      }),
    );
    find("tray").style.left = ((lane + 0.5) * 100) / 3 + "%";
    drawHeight();
    const rowsForReading =
      order.kind === "mirror"
        ? " " +
          matrix
            .map(
              (row, i) => t("שורה ", "Row ") + (i + 1) + ": " + row.join(", "),
            )
            .join(". ") +
          "."
        : "";
    find("position").textContent =
      (flipped ? "Aᵀ" : "A") +
      " (" +
      size(shape(matrix)) +
      "). " +
      stationAt(lane) +
      ". " +
      stationName(lane) +
      "." +
      rowsForReading;
  }
  function drawStations() {
    stations.replaceChildren(
      ...order.stations.map((station, index) => {
        const button = document.createElement("button");
        button.type = "button";
        button.dataset.lane = String(index);
        button.dir = game.dir;
        const title = document.createElement("small");
        title.textContent = stationAt(index);
        const value = document.createElement("b");
        value.textContent = stationName(index);
        if (order.kind === "product") value.dir = "ltr";
        const detail = document.createElement("span");
        if (order.kind === "mirror") {
          detail.dir = "ltr";
          detail.textContent = notation[station];
        } else {
          detail.setAttribute("aria-hidden", "true");
          detail.textContent = spills[index] ? "🥣".repeat(spills[index]) : "▰";
        }
        button.append(title, value, detail);
        button.addEventListener("click", () => moveTo(index));
        return button;
      }),
    );
  }
  function drawControls() {
    const playing = phase === "playing";
    const paused = phase === "paused";
    board.dataset.phase = phase;
    find("served").textContent = served + " / 8";
    find("misses").textContent = misses + " / 3";
    find("score").textContent = String(score);
    act("serve").disabled = !playing;
    act("left").disabled = !playing || lane === 0;
    act("right").disabled = !playing || lane === 2;
    act("flip").hidden = order.kind !== "product";
    act("flip").disabled = !playing;
    act("pause").disabled = !playing && !paused;
    act("pause").textContent = paused
      ? t("המשך", "Resume")
      : t("השהיה", "Pause");
    act("next").hidden = phase !== "review";
    for (const station of stations.children) {
      station.disabled = !playing;
      station.setAttribute(
        "aria-pressed",
        String(Number(station.dataset.lane) === lane),
      );
    }
    find("start").textContent =
      phase === "ready"
        ? t("פותחים את המטבח", "Open the kitchen")
        : t("משמרת חדשה", "New shift");
  }
  function ruleText(kind) {
    return kind === "product"
      ? t(
          "לכל עמדה יש מטריצה B. הזיזו את A, שחלפו אם צריך, והגישו מכפלה בגודל שכתוב בפתק.",
          "Each station supplies a matrix B. Move A, transpose if needed, and serve a product with the size on the ticket.",
        )
      : t(
          "השף מצא מראה במקפיא. מיינו את המגש לפי היחס בין A לבין השחלוף שלה.",
          "The chef found a mirror in the freezer. Sort the tray by comparing A with its transpose.",
        );
  }
  function newDish(playing) {
    order = makeOrder(shift);
    lane = 1;
    flipped = false;
    progress = 0;
    phase = playing ? "playing" : "ready";
    const title = names[turn % names.length];
    find("ticket").textContent =
      order.kind === "product"
        ? title + " · " + t("מנה בגודל ", "serve size ") + size(order.goal)
        : title +
          " · " +
          t("לאיזו עמדה המגש שייך?", "Which station gets this tray?");
    find("instructions").textContent = ruleText(shift);
    drawStations();
    drawPlate();
    drawControls();
    if (playing) {
      say(find("ticket").textContent + ". " + find("position").textContent);
      startClock();
    } else
      say(
        t(
          "המטבח מוכן. בחרו משמרת וקצב והתחילו.",
          "Kitchen ready. Choose a shift and pace, then start.",
        ),
      );
  }
  function moveTo(index) {
    if (phase !== "playing" || index < 0 || index > 2) return;
    lane = index;
    drawPlate();
    drawControls();
    say(find("position").textContent);
  }
  function flip() {
    if (phase !== "playing" || order.kind !== "product") return;
    flipped = !flipped;
    drawPlate();
    say(find("position").textContent);
  }
  function explain(result) {
    if (order.kind === "mirror") {
      const [[a, b], [, d]] = order.matrix;
      if (result.category === "symmetric")
        return kinds.symmetric + ". " + math("A[1,2] = A[2,1] = " + b) + ".";
      if (result.category === "skew")
        return (
          kinds.skew +
          ". " +
          math("A[1,2] = −A[2,1] = " + b) +
          ". " +
          t("האלכסון אפס.", "Both diagonal entries are zero.")
        );
      return (
        t(
          "האיברים מחוץ לאלכסון שונים ולכן המטריצה אינה סימטרית. ",
          "The off-diagonal entries differ, so the matrix is not symmetric. ",
        ) +
        t("האיבר האלכסוני ", "The diagonal entry ") +
        (a !== 0 ? a : d) +
        t(
          " שונה מאפס ולכן היא גם אינה אנטי-סימטרית.",
          " is nonzero, so it is not skew-symmetric either.",
        )
      );
    }
    if (!result.compatible)
      return (
        t(
          "עמודות המגש ושורות העמדה צריכות להתאים. כאן ",
          "Tray columns must equal station rows. Here ",
        ) +
        math(result.left[1] + " ≠ " + result.right[0]) +
        "."
      );
    const formula =
      math(
        "(" +
          size(result.left) +
          ") × (" +
          size(result.right) +
          ") → " +
          size(result.result),
      ) + ".";
    return result.good
      ? formula
      : formula +
          " " +
          t("בהזמנה ביקשו ", "The order asked for ") +
          size(order.goal) +
          ".";
  }
  function rightRoute() {
    if (order.kind === "mirror") {
      const correct = order.stations.findIndex(
        (_, n) => judge(order, n, false).good,
      );
      return stationAt(correct) + ".";
    }
    for (const transposed of [false, true]) {
      const correct = order.stations.findIndex(
        (_, n) => judge(order, n, transposed).good,
      );
      if (correct !== -1)
        return (
          (transposed ? "Aᵀ" : "A") +
          " · " +
          stationAt(correct) +
          " (B: " +
          size(order.stations[correct]) +
          ")."
        );
    }
  }
  function land() {
    if (phase !== "playing") return;
    stopClock();
    progress = 1;
    drawHeight();
    const result = judge(order, lane, flipped);
    let reaction;
    if (result.good) {
      score += 100 + 25 * streak;
      streak++;
      served++;
      reaction =
        streak === 1
          ? t("בתיאבון!", "Order up!")
          : t(
              "השף מוחא כפיים עם כפפות תנור!",
              "The chef is clapping in oven mitts!",
            );
    } else {
      misses++;
      spills[lane]++;
      streak = 0;
      reaction = t(
        "אופס, אפילו הקומפוסט שאל אם הכפל מוגדר.",
        "Oops. Even the compost bin asked to see the dimensions.",
      );
      if (order.kind === "mirror")
        reaction = t(
          "המראה החזירה את המנה למטבח.",
          "The mirror sent that one back to the kitchen.",
        );
    }
    const over = served === 8 || misses === 3;
    phase = over ? "over" : "review";
    drawStations();
    drawControls();
    const ending = over
      ? served === 8
        ? t(
            " כל שמונה המנות הוגשו. ניצחון!",
            " All eight dishes served. You win!",
          )
        : t(
            " שלוש מנות בפח. המשמרת הסתיימה.",
            " Three scraps. The shift is over.",
          )
      : "";
    say(
      reaction +
        " " +
        explain(result) +
        (result.good
          ? ""
          : " " + t("המסלול המתאים: ", "Correct route: ") + rightRoute()) +
        ending,
    );
    if (over) find("start").focus({ preventScroll: true });
    else act("next").focus({ preventScroll: true });
  }
  function pause() {
    if (phase === "playing") {
      stopClock();
      phase = "paused";
      drawControls();
      say(
        t(
          "המטבח בהפסקה. לחצו על המשך כדי לחזור לאותה מנה.",
          "The kitchen is on break. Resume to return to this dish.",
        ),
      );
    } else if (phase === "paused") {
      phase = "playing";
      drawControls();
      say(find("ticket").textContent + ". " + find("position").textContent);
      board.focus({ preventScroll: true });
      startClock();
    }
  }
  function next() {
    if (phase !== "review") return;
    turn++;
    newDish(true);
    board.focus({ preventScroll: true });
  }
  find("setup").addEventListener("submit", (event) => {
    event.preventDefault();
    stopClock();
    served = misses = score = streak = 0;
    spills = [0, 0, 0];
    turn = Math.floor(Math.random() * names.length);
    shift = find("kind").value;
    timed = pace.value === "arcade";
    newDish(true);
    board.focus({ preventScroll: true });
  });
  find("kind").addEventListener("change", () => {
    if (phase === "ready") {
      shift = find("kind").value;
      newDish(false);
    }
  });
  act("left").onclick = () => moveTo(lane - 1);
  act("right").onclick = () => moveTo(lane + 1);
  act("flip").onclick = flip;
  act("serve").onclick = land;
  act("pause").onclick = pause;
  act("next").onclick = next;
  board.addEventListener("keydown", (event) => {
    if (
      event.target !== board ||
      event.altKey ||
      event.ctrlKey ||
      event.metaKey
    )
      return;
    const actions = {
      ArrowLeft: () => moveTo(lane - 1),
      ArrowRight: () => moveTo(lane + 1),
      ArrowUp: flip,
      " ": land,
      p: pause,
    };
    const action =
      actions[event.key.length === 1 ? event.key.toLowerCase() : event.key];
    if (action && ["playing", "paused"].includes(phase)) {
      event.preventDefault();
      if (!event.repeat) action();
    }
  });
  document.addEventListener("visibilitychange", () => {
    if (document.hidden && phase === "playing" && timed) pause();
  });
  newDish(false);
}
