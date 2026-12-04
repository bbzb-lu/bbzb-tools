/* Die sechs Paare. Begriff, Erklärung und Skizze lassen sich hier anpassen. */
const PAIRS = [
  {
    id: "zapfen",
    name: "Zapfen",
    text: "Ein Zapfen greift in ein Zapfenloch. Typisch, wenn ein Pfosten auf einer Schwelle steht.",
    svg: `<rect class="a" x="10" y="56" width="100" height="24"/>
          <rect class="b" x="45" y="6" width="30" height="50"/>
          <rect class="h" x="45" y="56" width="30" height="16" style="fill:rgba(207,159,99,.55)"/>
          <line class="g" x1="14" y1="64" x2="106" y2="64"/><line class="g" x1="14" y1="72" x2="106" y2="72"/>`
  },
  {
    id: "schwalbe",
    name: "Schwalben&shy;schwanz",
    text: "Der Balken wird schräg ausgeklinkt und sitzt in einer passenden Aussparung, meist etwa zwei Drittel der Balkenhöhe tief. So kann er nicht mehr herausgezogen werden.",
    svg: `<rect class="a" x="84" y="6" width="34" height="78"/>
          <path class="t" d="M84,37 L112,30 V60 L84,53 Z"/>
          <path class="b" d="M4,30 H52 V37 L80,30 V60 L52,53 V60 H4 Z"/>
          <line class="g" x1="8" y1="40" x2="48" y2="40"/><line class="g" x1="8" y1="50" x2="48" y2="50"/>`
  },
  {
    id: "blatt",
    name: "Überblattung",
    text: "Beide Hölzer werden auf halbe Höhe ausgeschnitten und übereinandergelegt.",
    svg: `<path class="a" d="M6,30 H76 V45 H48 V62 H6 Z"/>
          <path class="b" d="M48,45 H76 V30 H114 V62 H48 Z"/>
          <line class="g" x1="10" y1="38" x2="70" y2="38"/><line class="g" x1="54" y1="54" x2="110" y2="54"/>`
  },
  {
    id: "versatz",
    name: "Versatz",
    text: "Die Strebe drückt mit ihrer Stirnfläche in eine Kerbe im Balken und überträgt so die Druckkraft.",
    svg: `<path class="a" d="M5,56 H40 L66,66 L74,56 H115 V84 H5 Z"/>
          <path class="b" d="M-20,6 L40,56 L66,66 L74,56 L7,0 Z"/>
          <line class="g" x1="9" y1="76" x2="111" y2="76"/>`
  },
  {
    id: "kerve",
    name: "Kerve",
    text: "Der Sparren wird an der Unterseite ausgeklinkt. Mit dieser Kerbe sitzt er sauber auf der Pfette.",
    svg: `<rect class="a" x="48" y="54" width="28" height="28"/>
          <path class="b" d="M0,79 L48,55 V44 H70 L120,19 V-1 L0,59 Z"/>`
  },
  {
    id: "gehrung",
    name: "Gehrung",
    text: "Zwei Hölzer werden im gleichen Winkel geschnitten, meist 45°, und stossen sauber aneinander.",
    svg: `<path class="a" d="M10,18 H102 L80,40 H10 Z"/>
          <path class="b" d="M102,18 V86 H80 V40 Z"/>
          <line class="g" x1="14" y1="29" x2="88" y2="29"/><line class="g" x1="91" y1="40" x2="91" y2="82"/>`
  }
];

const grid = document.getElementById("grid");
const info = document.getElementById("info");
const movesEl = document.getElementById("moves");
const pairsEl = document.getElementById("pairs");

let open = [], lock = false, moves = 0, found = 0;

function shuffle(a) {
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function setInfo(html, win) {
  info.innerHTML = html;
  info.classList.toggle("win", !!win);
}

function build() {
  open = []; lock = false; moves = 0; found = 0;
  movesEl.textContent = 0; pairsEl.textContent = 0;
  setInfo("");
  grid.innerHTML = "";
  grid.classList.remove("fertig");

  const cards = [];
  PAIRS.forEach(p => {
    cards.push({ id: p.id, kind: "word", label: p.name.replace("&shy;", "") });
    cards.push({ id: p.id, kind: "pic", label: "Skizze" });
  });

  shuffle(cards).forEach(c => {
    const p = PAIRS.find(x => x.id === c.id);
    const btn = document.createElement("button");
    btn.className = "card";
    btn.type = "button";
    btn.dataset.id = c.id;
    btn.setAttribute("aria-label", "Verdeckte Karte");
    btn.innerHTML = `
      <div class="inner">
        <div class="face back"><span>BBZB</span></div>
        ${c.kind === "word"
          ? `<div class="face front word">${p.name}</div>`
          : `<div class="face front"><svg viewBox="0 0 120 90" aria-hidden="true">${p.svg}</svg></div>`}
      </div>`;
    btn.addEventListener("click", () => flip(btn, c, p));
    grid.appendChild(btn);
  });
}

function flip(btn, c, p) {
  // nach dem Sieg zeigt ein Klick auf eine Karte nochmals die Erklärung
  if (btn.classList.contains("done") && found === PAIRS.length) return setInfo(`<b>${p.name.replace("&shy;", "")}</b>${p.text}`);
  if (lock || btn.classList.contains("open") || btn.classList.contains("done")) return;
  btn.classList.add("open");
  btn.setAttribute("aria-label", c.kind === "word" ? c.label : "Skizze einer Holzverbindung");
  open.push(btn);
  if (open.length < 2) return;

  moves++; movesEl.textContent = moves;
  const [a, b] = open;

  if (a.dataset.id === b.dataset.id) {
    a.classList.replace("open", "done");
    b.classList.replace("open", "done");
    open = [];
    found++; pairsEl.textContent = found;
    // gleiche Nummer auf beiden Karten, damit man die Paare auch nach dem Sieg erkennt
    for (const k of [a, b]) {
      k.querySelector(".front").insertAdjacentHTML("beforeend", `<span class="nr" aria-hidden="true">${found}</span>`);
      k.setAttribute("aria-label", `${k.getAttribute("aria-label")}, Paar ${found}`);
    }
    grid.classList.toggle("fertig", found === PAIRS.length);
    for (const k of [a, b]) { k.classList.add("treffer"); konfetti(k, 14); }
    if (found === PAIRS.length) setTimeout(() => grid.querySelectorAll(".card").forEach(k => konfetti(k, 10)), 500);
    if (found === PAIRS.length) {
      setInfo(`<b>Geschafft in ${moves} Zügen!</b>Alle sechs Holzverbindungen gefunden. Im Unterricht bauen die Lernenden solche Verbindungen auch selbst nach. Tipp auf eine Karte, um die Erklärung nochmals zu lesen.`, true);
    } else {
      setInfo(`<b>${p.name.replace("&shy;", "")}</b>${p.text}`);
    }
  } else {
    lock = true;
    setTimeout(() => {
      a.classList.remove("open"); b.classList.remove("open");
      a.setAttribute("aria-label", "Verdeckte Karte"); b.setAttribute("aria-label", "Verdeckte Karte");
      open = []; lock = false;
    }, 1000);
  }
}

/* Konfetti wie beim Glücksrad (Gewinnerkarte): Stücke fliegen aus der Kartenmitte, nur transform und opacity. */
const ruhig = matchMedia("(prefers-reduced-motion: reduce)");
function konfetti(karte, n) {
  if (ruhig.matches) return;
  const r = karte.getBoundingClientRect(), weit = Math.max(r.width, 60);
  const box = document.createElement("div");
  box.className = "konfetti";
  box.setAttribute("aria-hidden", "true");
  box.style.left = r.left + r.width / 2 + "px";
  box.style.top = r.top + r.height / 2 + "px";
  for (let i = 0; i < n; i++) {
    const w = (i / n) * 2 * Math.PI + (Math.random() - .5) * .6, d = weit * (.5 + Math.random() * .5);
    const s = document.createElement("span");
    s.className = "stueck f" + (i % 4);
    s.style.cssText = `--x:${Math.round(Math.sin(w) * d)}px;--y:${Math.round(-Math.cos(w) * d * .8)}px;--r:${Math.round((Math.random() - .5) * 720)}deg`;
    box.appendChild(s);
  }
  document.body.appendChild(box);
  setTimeout(() => box.remove(), 1600);
}

/* Wählt die Spaltenzahl, bei der die 4:3-Karten am grössten werden und trotzdem ganz ins Feld passen. */
const feld = document.getElementById("feld");
function layout() {
  const W = feld.clientWidth, H = feld.clientHeight;
  const g = parseFloat(getComputedStyle(grid).columnGap) || 0;
  let best = { c: 4, w: 0 };
  for (const c of [6, 4, 3, 2]) {
    const r = 12 / c;
    const w = Math.floor(Math.min((W - (c - 1) * g) / c, (H - (r - 1) * g) / r * 4 / 3));
    if (w > best.w) best = { c, w };
  }
  grid.style.setProperty("--cols", best.c);
  grid.style.setProperty("--card", Math.max(best.w, 40) + "px");
}
new ResizeObserver(layout).observe(feld);

document.getElementById("reset").addEventListener("click", build);
build();
layout();
