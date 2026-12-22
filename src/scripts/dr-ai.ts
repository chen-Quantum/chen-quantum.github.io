const root = document.querySelector<HTMLElement>("#dr-ai")!;
const all = <T extends HTMLElement = HTMLElement>(selector: string, from: HTMLElement = root) =>
  Array.from(from.querySelectorAll<T>(selector));
const one = <T extends HTMLElement = HTMLElement>(selector: string, from: HTMLElement = root) =>
  from.querySelector<T>(selector)!;
const panels = all("[data-film]");
const choices = all<HTMLAnchorElement>("[data-select]");
const notes = all("[data-notes]");

function selectFilm(id: string) {
  const index = panels.findIndex(panel => panel.dataset.film === id);
  if (index < 0) return;
  panels.forEach((panel, i) => {
    if (i !== index) one<HTMLVideoElement>("video", panel).pause();
    panel.hidden = notes[i].hidden = i !== index;
    if (i === index) choices[i].setAttribute("aria-current", "true");
    else choices[i].removeAttribute("aria-current");
  });
}

function restoreEpisode() {
  const hash = location.hash.slice(1);
  const episode = hash.replace(/^text-/, "");
  if (!hash) return selectFilm(panels[0].dataset.film!);
  if (!panels.some(p => p.dataset.film === episode)) return;
  selectFilm(episode);
  if (hash.startsWith("text-")) one<HTMLDetailsElement>("#" + hash).open = true;
  const target = one(hash === episode ? "#screen" : "#" + hash);
  const scroll = () => target.scrollIntoView({behavior:"instant"});
  if (document.readyState === "complete") scroll();
  else window.addEventListener("load", () => requestAnimationFrame(scroll), { once: true });
}

panels.forEach((panel, i) => {
  const video = one<HTMLVideoElement>("video", panel);
  const play = one<HTMLButtonElement>(".dr-play", panel);
  const error = one(".dr-error", panel);
  const transcript = one<HTMLDetailsElement>("details", notes[i]);
  function nativePlayer() {
    play.hidden = true;
    video.controls = true;
  }
  function reportError() {
    nativePlayer();
    error.hidden = false;
  }
  function start(at?: number) {
    nativePlayer();
    if (at !== undefined) video.currentTime = at;
    if (video.error) reportError();
    else video.play().catch(() => { if (video.error) reportError(); });
    video.focus({ preventScroll: true });
    const rect = video.getBoundingClientRect();
    if (rect.top < 84 || rect.bottom > window.innerHeight)
      video.scrollIntoView({ block: "start" });
  }
  video.controls = false;
  play.hidden = false;
  video.addEventListener("play", nativePlayer);
  video.addEventListener("error", reportError);
  if (video.error) reportError();
  play.addEventListener("click", () => start());
  choices[i].addEventListener("click", event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    if (location.hash !== choices[i].hash) history.pushState(null, "", choices[i].hash);
    selectFilm(panel.dataset.film!);
    start(0);
  });
  one("[data-transcript]", panel).addEventListener("click", () => {transcript.open = true;});
  all("[data-jump]", transcript).forEach(btn =>
    btn.addEventListener("click", () => start(Number(btn.dataset.jump))));
  const question = one(".dr-practice", notes[i]);
  const options = all("[data-option]", question);
  const retry = one("[data-retry]", question);
  const feedback = one("[data-explanation]", question);
  one("[data-reveal]", question).addEventListener("click", () => {
    one("strong", feedback).textContent = "";
    feedback.hidden = false;
    retry.hidden = true;
  });
  options.forEach(btn => btn.addEventListener("click", () => {
    options.forEach(other => other.setAttribute("aria-pressed", String(other === btn)));
    const ok = question.dataset.correct === btn.dataset.option;
    question.dataset.result = ok ? "right" : "wrong";
    one("strong", feedback).textContent = ok ? "נכון." : "";
    retry.hidden = ok;
    feedback.hidden = !ok;
  }));
});
window.addEventListener("hashchange", restoreEpisode);
restoreEpisode();

const topic = one<HTMLInputElement>("#dr-topic");
const attempt = one<HTMLTextAreaElement>("#dr-try");
const scope = one<HTMLInputElement>("#dr-scope");
const kinds = all<HTMLInputElement>('[name="need"]');
const result = one("#dr-result");
function update() {
  const kind = kinds.find(k => k.checked) || kinds[0];
  topic.placeholder = kind.dataset.placeholder || "";
  attempt.placeholder = kind.dataset.example || "";
  one('label[for="dr-try"]').textContent = ({
    quiz: "באיזה סוג של שאלות אתם מסתבכים?",
    plan: "כמה זמן נשאר ומה קשה לכם?",
    check: "איזו תשובה קיבלתם ומה נראה לכם חשוד?",
    sources: "מה אתם רוצים לוודא?",
    explain: "איך הייתם מנסחים את ההגדרה?",
  } as Record<string, string>)[kind.value] || "עד איפה הגעתם?";
  const subject = topic.value.trim();
  const work = attempt.value.trim();
  const tools = scope.value.trim();
  const example = all("[data-fill]").find(link =>
    kind.value === link.dataset.type && subject === link.dataset.topic && work === link.dataset.attempt);
  result.textContent = [
    subject,
    work,
    tools && tools + (/[.!?]$/.test(tools) ? "" : ".") + " תשתמש רק במה שלמדנו. אם חסרה לך הנחה, תשאל אותי.",
    !subject && !work ? kind.dataset.request : !work ? kind.dataset.detail : "",
    example?.dataset.example || kind.dataset.body,
  ].filter(Boolean).join("\n");
  one("#dr-tip-text").textContent = kind.dataset.tip || "";
  one(".dr-output [role=status]").textContent = "";
}
one(".dr-fields").addEventListener("input", update);
one("#dr-reset").addEventListener("click", () => {
  topic.value = attempt.value = scope.value = "";
  kinds[0].checked = true;
  update();
  topic.focus({preventScroll:true});
});
all("[data-fill]").forEach(link => link.addEventListener("click", () => {
  const matching = kinds.find(k => k.value === link.dataset.type);
  if (matching) matching.checked = true;
  const isExample = all("[data-fill]").some(other =>
    topic.value === other.dataset.topic && attempt.value === other.dataset.attempt);
  if (isExample || (!topic.value.trim() && !attempt.value.trim())) {
    topic.value = link.dataset.topic || "";
    attempt.value = link.dataset.attempt || "";
  }
  update();
  if (window.matchMedia("(min-width: 851px)").matches) topic.focus({preventScroll:true});
}));
update();
all("[data-copy]").forEach(btn => {
  const section = btn.closest<HTMLElement>(".dr-sample, .dr-output")!;
  const source = one("[data-copy-source]", section);
  const status = one("[role=status]", section);
  btn.addEventListener("click", async () => {
    const text = source.textContent!.replace(/[\u2066\u2069]/g, "");
    try {
      await navigator.clipboard.writeText(text);
      status.textContent = "הועתק. אפשר להדביק בצ׳אט.";
    } catch {
      const range = document.createRange();
      range.selectNodeContents(source);
      const selection = window.getSelection();
      selection?.removeAllRanges();
      selection?.addRange(range);
      status.textContent = "הטקסט מסומן. בחרו בהעתקה ידנית.";
    }
  });
});
