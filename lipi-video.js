const CONFIG = {
  name: "Rajshekhar Basu",
  link: "lipiproto.vercel.app",
  finding: "",
  testedWith: 0,
};

const DURATION = 68;
const CAPTURE = new URLSearchParams(location.search).has("capture");
if (CAPTURE) document.body.classList.add("capture");
const $ = (id) => document.getElementById(id);
const phoneEl = $("phone");
const phoneWrap = $("phoneWrap");
const capsEl = $("caps");
const varEl = $("variants");
const endEl = $("end");
const frame = $("frame");
const vp = $("viewport");

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a, b, k) => a + (b - a) * k;
const prog = (t, a, b) => clamp((t - a) / (b - a));
function bez(x) {
  let lo = 0;
  let hi = 1;
  let u = x;
  for (let i = 0; i < 24; i++) {
    u = (lo + hi) / 2;
    const bx = 3 * (1 - u) * (1 - u) * u * 0.2 + 3 * (1 - u) * u * u * 0.2 + u * u * u;
    if (bx < x) lo = u;
    else hi = u;
  }
  return 3 * (1 - u) * (1 - u) * u * 0.7 + 3 * (1 - u) * u * u + u * u * u;
}
const ease = (k) => bez(clamp(k));
const inout = (k) => {
  k = clamp(k);
  return k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
};
const fade = (t, a, b, inD = 0.4, outD = 0.4) => Math.min(ease(prog(t, a, a + inD)), 1 - ease(prog(t, b - outD, b)));
function rng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 4294967296;
  };
}
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const f3 = (n) => n.toFixed(3);

const SVG_BACK = '<svg width="20" height="20" viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7" fill="none" stroke="#111" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const SVG_INFO = '<svg width="22" height="22" viewBox="0 0 24 24"><circle cx="12" cy="12" r="8.5" fill="none" stroke="#5C5C5C" stroke-width="1.6"/><path d="M12 11v5" stroke="#5C5C5C" stroke-width="1.6" stroke-linecap="round"/><circle cx="12" cy="8" r="1" fill="#5C5C5C"/></svg>';
const SVG_SEND = '<svg width="20" height="20" viewBox="0 0 24 24"><path d="M5 12h13M13 6l6 6-6 6" fill="none" stroke="#FAFAF7" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';

const H = "Hindi";
const E = "English";
const K = "As typed";
const LEX = {
  yaar: [["यार", "buddy", H]],
  main: [["मैं", "I", H], ["मेन", "main (primary)", E]],
  kal: [["कल", "tomorrow / yesterday", H]],
  office: [["ऑफिस", "office", E]],
  nahi: [["नहीं", "not", H]],
  aa: [["आ", "come", H]],
  paunga: [["पाऊँगा", "will be able", H]],
  meeting: [["मीटिंग", "meeting", E]],
  "9:30am": [["9:30am", "kept as typed", K]],
  ko: [["को", "to / at", H]],
  shift: [["शिफ्ट", "shift", E]],
  kar: [["कर", "do", H], ["कार", "car", E]],
  do: [["दो", "give / two", H], ["डू", "do", E]],
  mujhe: [["मुझे", "to me", H]],
  to: [["तो", "so / then", H], ["टू", "to", E]],
  lagta: [["लगता", "seems", H]],
  hai: [["है", "is", H]],
  ki: [["कि", "that (conj.)", H], ["की", "of (fem.)", H]],
  ye: [["ये", "this", H]],
  plan: [["प्लान", "plan", E]],
  kaam: [["काम", "work", H]],
  karega: [["करेगा", "will do", H]],
  lekin: [["लेकिन", "but", H]],
  report: [["रिपोर्ट", "report", E]],
  monday: [["मंडे", "Monday", E]],
  tak: [["तक", "by / until", H]],
  bhej: [["भेज", "send", H]],
  de: [["दे", "give", H]],
  tum: [["तुम", "you", H]],
  the: [["थे", "were", H], ["द", "the", E]],
  kahan: [["कहाँ", "where", H]],
  hum: [["हम", "we", H]],
  sab: [["सब", "all", H]],
  wait: [["वेट", "wait", E]],
  rahe: [["रहे", "(-ing)", H]],
  sun: [["सुन", "listen", H], ["सन", "sun / son", E]],
  na: [["ना", "(softener)", H]],
  ek: [["एक", "one / a", H]],
  bat: [["बात", "talk / matter", H], ["बैट", "bat", E]],
  batani: [["बतानी", "to tell", H]],
};
const FLAG = { main: 1, ki: 1, the: 1, bat: 1 };

function makeMsg(id, text, start, end, seed, opts = {}) {
  const r = rng(seed);
  const weights = [...text].map((c) => 0.6 + r() * 0.8 + (c === " " ? 0.6 : 0) + (/[,.?!]/.test(c) ? 0.8 : 0));
  const total = weights.reduce((a, b) => a + b, 0);
  let acc = 0;
  const ct = weights.map((w) => {
    acc += w;
    return start + ((end - start) * acc) / total;
  });
  const msg = { id, text, start, end, ct, words: [] };
  const re = /\S+/g;
  let m;
  let idx = 0;
  while ((m = re.exec(text))) {
    const raw = m[0];
    const s = m.index;
    const e = s + raw.length;
    const match = raw.match(/^(.*?)([,.?!]*)$/);
    const core = match[1];
    const p = match[2];
    const key = core.toLowerCase();
    const complete = e < text.length ? ct[e] : end + 0.35;
    const lat = opts.remembered ? 0.3 : 0.25 + r() * 0.3;
    const flagged = !opts.remembered && FLAG[key] !== undefined;
    msg.words.push({
      id: id + idx,
      t: core,
      p,
      key,
      s,
      r: LEX[key] || [[core, "kept as typed", K]],
      firstChar: ct[s],
      complete,
      settle: complete + lat,
      f: flagged,
      g: flagged ? FLAG[key] : 0,
    });
    idx++;
  }
  return msg;
}

const TEXT_M = "main kal office nahi aa paunga, meeting 9:30am ko shift kar do";
const TEXT_L = "yaar main kal office nahi aa paunga, meeting 9:30am ko shift kar do. mujhe to lagta hai ki ye plan kaam karega, lekin report monday tak bhej de. tum the kahan? hum sab wait kar rahe the. sun na, mujhe ek bat batani hai.";
const M = makeMsg("M", TEXT_M, 0.6, 6.2, 7);
const L = makeMsg("L", TEXT_L, 31.4, 36.6, 11);
const R = makeMsg("R", "main ", 42.6, 42.95, 3, { remembered: true });

const T = { openM: 14.55, chooseM: 22.05, sendM: 27.45, chipL: 37.3, nextL: 38.5, openL: 38.65, chooseL: 39.95, sendL: 41.35 };
const CHOICES = { M0: { k: 0, at: T.chooseM }, L1: { k: 0, at: T.chooseL } };
const CAPS = [
  { a: 0.3, b: 6.9, eye: "Lipi · a design prototype", head: "Typing Hinglish?<br>The model is guessing.", sub: "Every word typed in English letters has to be read as Hindi or English." },
  { a: 7.1, b: 13.9, eye: "The problem", head: '“main”: <span class="d">मैं</span> (I)<br>or <span class="d">मेन</span> (main)?', sub: "It picks one, silently. One wrong guess changes the meaning." },
  { a: 14.2, b: 21.8, eye: "What Lipi does", head: "Shows its reading under every word.", sub: "Each option carries its meaning in English, so anyone can check it." },
  { a: 22.0, b: 27.4, eye: "One tap", head: "Fix the guess in one tap.", sub: "Only that word changes. Everything else stays quiet." },
  { a: 27.6, b: 30.9, eye: "Result", head: "Sent the way you meant it.", sub: "Clean native-script text, ready for a person, an assistant or a voice." },
  { a: 31.1, b: 41.7, eye: "Long messages", head: "Only what’s unclear asks for attention.", sub: "Finished sentences fold away. “Next” walks you through the words to check." },
  { a: 42.0, b: 47.2, eye: "Memory", head: "Fix a word twice.<br>Lipi remembers.", sub: "The next time you type it, it’s already right." },
];
const TAPS = [14.4, 21.9, 27.3, 38.5, 39.8, 41.2];
const CUR_VIS = [[13.6, 28.2], [37.4, 41.9]];

const FULL_LIMIT = 14;
function countTyped(ct, t) {
  let lo = 0;
  let hi = ct.length;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (ct[mid] <= t) lo = mid + 1;
    else hi = mid;
  }
  return lo;
}
function wstate(w, t) {
  if (t < w.firstChar) return "hidden";
  if (t < w.complete) return "typing";
  if (t < w.settle) return "pending";
  return "settled";
}
function choice(w, t) {
  const c = CHOICES[w.id];
  return c && t >= c.at ? c : null;
}
function reading(w, t) {
  const ch = choice(w, t);
  const r = w.r[ch ? ch.k : w.g] || w.r[0];
  return { text: r[0], lat: r[2] === K, amb: w.f && !ch, ts: ch ? ch.at : w.settle, ch };
}
function typedCore(msg, w, t) {
  return w.t.slice(0, clamp(countTyped(msg.ct, t) - w.s, 0, w.t.length));
}
const inkOpacity = (d) => (d < 1.05 ? 1 : 1 - clamp((d - 1.05) / 0.45));
const composed = (msg, at) => msg.words.map((w) => esc(reading(w, at).text) + esc(w.p)).join(" ");

function colHTML(msg, w, t, o = {}) {
  const st = wstate(w, t);
  const label = `<span class="lab">${esc(st === "typing" ? typedCore(msg, w, t) : w.t)}</span>`;
  if (st === "typing" || st === "pending") {
    return `<span class="col" data-w="${w.id}">${label}<span class="slot"><span class="nat" style="visibility:hidden">क</span>${st === "pending" ? '<span class="pend"></span>' : ""}</span></span>` + (st === "pending" && w.p ? `<span class="pu">${esc(w.p)}</span>` : "");
  }
  const rd = reading(w, t);
  const d = t - rd.ts;
  const pr = ease(d / 0.22);
  const th = 1 - clamp(d / 0.48);
  const ink = rd.ch && t < rd.ch.at + 1.5 ? `<span class="ink" style="opacity:${f3(inkOpacity(t - rd.ch.at))}"></span>` : "";
  return `<span class="col${o.sel === w.id ? " sel" : ""}" data-w="${w.id}">${label}<span class="slot">${th > 0 ? `<span class="thr" style="opacity:${f3(th)}"></span>` : ""}<span class="nat${rd.lat ? " lat" : ""}" style="opacity:${f3(pr)};transform:translateY(${(8 * (1 - pr)).toFixed(2)}px)">${esc(rd.text)}</span>${rd.amb && o.amb !== false ? '<span class="ul dots"></span>' : ""}${ink}</span></span>` + (w.p ? `<span class="pu">${esc(w.p)}</span>` : "");
}
function pwHTML(msg, w, t, o = {}) {
  const st = wstate(w, t);
  if (st !== "settled") return `<span class="pw raw" data-w="${w.id}">${esc(st === "typing" ? typedCore(msg, w, t) : w.t)}</span>${st === "pending" ? esc(w.p) : ""}`;
  const rd = reading(w, t);
  const pr = ease((t - rd.ts) / 0.22);
  const ink = rd.ch && t < rd.ch.at + 1.5 ? `<span class="ink" style="opacity:${f3(inkOpacity(t - rd.ch.at))}"></span>` : "";
  return `<span class="pw${rd.lat ? " lat" : ""}" data-w="${w.id}" style="opacity:${f3(pr)};transform:translateY(${(8 * (1 - pr)).toFixed(2)}px)">${esc(rd.text)}${rd.amb && o.amb !== false ? '<span class="ul dots"></span>' : ""}${ink}</span>${esc(w.p)}`;
}
function segmentsOf(ws, t) {
  const segs = [];
  let cur = [];
  const close = () => {
    if (cur.length) {
      segs.push(cur);
      cur = [];
    }
  };
  ws.forEach((w, i) => {
    cur.push(i);
    const p = wstate(w, t) === "typing" ? "" : w.p;
    if (/[.?!]/.test(p)) close();
    else if (cur.length >= 10) close();
    else if (cur.length >= 5 && p.includes(",")) close();
  });
  close();
  return segs;
}
function ilHTML(msg, t, o = {}) {
  const vis = msg.words.filter((w) => t >= w.firstChar);
  if (!vis.length) return "";
  let html = o.rem > 0 ? `<span class="rem" style="opacity:${f3(o.rem)}">Remembered from earlier</span>` : "";
  if (vis.length <= FULL_LIMIT) return html + `<div class="line">${vis.map((w) => colHTML(msg, w, t, o)).join("")}</div>`;
  const segs = segmentsOf(vis, t);
  const active = o.manual != null ? o.manual : segs.length - 1;
  let buf = [];
  const flush = () => {
    if (buf.length) {
      html += `<p class="prose">${buf.join(" ")}</p>`;
      buf = [];
    }
  };
  segs.forEach((seg, si) => {
    if (si === active) {
      flush();
      html += `<div class="act">${seg.map((i) => colHTML(msg, vis[i], t, o)).join("")}</div>`;
    } else seg.forEach((i) => buf.push(pwHTML(msg, vis[i], t, o)));
  });
  flush();
  return html;
}
function calloutHTML(w, t, openAt, closeAt, o = {}) {
  const a = t >= openAt && t < closeAt ? ease(prog(t, openAt, openAt + 0.12)) : 0;
  const ch = choice(w, t);
  const sel = ch ? ch.k : w.g;
  const hl = o.hl ? fade(t, o.hl[0], o.hl[1]) : 0;
  const press = o.press != null && t >= o.press && t < o.press + 0.18;
  const rows = w.r
    .map(
      (r, k) =>
        `<div class="crow${press && k === 0 ? " press" : ""}" data-row="${k}"><span class="dot${k === sel ? " on" : ""}"></span><span class="cn">${esc(r[0])}</span><span class="cg" style="background:rgba(242,118,46,${(0.16 * hl).toFixed(3)})">${esc(r[1])}${k === w.g ? " · Lipi’s guess" : ""}</span></div>`,
    )
    .join("");
  return `<div class="callout" id="callout" data-for="${w.id}" style="opacity:${f3(a)};transform:scale(${(0.97 + 0.03 * a).toFixed(4)})"><p class="ctitle">Which did you mean?</p>${rows}<div class="ckeep">Keep as typed</div></div>`;
}
function chipHTML(count, t) {
  const a = ease(prog(t, T.chipL, T.chipL + 0.3));
  const press = t >= T.nextL && t < T.nextL + 0.18;
  return `<div class="chk" id="chk" style="opacity:${f3(a)}"><span class="mk dots"></span><span class="lbl">${count === 1 ? "1 word to check" : count + " words to check"}</span><span class="nx${press ? " press" : ""}">Next</span></div>`;
}
function sheetHTML(w) {
  const rows = w.r
    .map(
      (r, k) =>
        `<div class="crow"><span class="radio${k === w.g ? " on" : ""}"></span><span class="cn">${esc(r[0])}</span><span class="cg">${esc(r[1])}${k === w.g ? " · Lipi’s guess" : ""}</span></div>`,
    )
    .join("");
  return `<div class="bk"></div><div class="sheet"><h3>1 word could be read differently</h3><div class="grp">main</div>${rows}<div class="crow"><span class="radio"></span><span class="cg" style="color:var(--ink)">Keep as typed</span></div><div class="sbtn">Send</div></div>`;
}
function shellHTML({ thread = "", il = "", chip = "", composer, overlay = "", tools = "" }) {
  return `<div class="hd">${SVG_BACK}<span class="name">Priya · Manager</span>${SVG_INFO}</div>
<div class="th"><div class="bb in" lang="hi">कल की मीटिंग का टाइम कन्फर्म करो?</div>${thread}</div>
${il ? `<div class="il" id="il">${il}</div>` : ""}${chip}
<div class="cp"><div class="tx"><div>${composer}</div></div><div class="snd" id="snd">${SVG_SEND}</div></div>
<div class="vs"><span class="vb on d" lang="hi">हिन्दी</span><span class="vb">Roman</span><span class="vb">Spoken</span></div>${overlay}${tools}`;
}

function pos(el) {
  let x = 0;
  let y = 0;
  let e = el;
  while (e && e !== phoneEl) {
    x += e.offsetLeft;
    y += e.offsetTop;
    const p = e.offsetParent;
    if (p && p !== phoneEl) {
      x -= p.scrollLeft;
      y -= p.scrollTop;
    }
    e = p;
  }
  return { x, y, w: el.offsetWidth, h: el.offsetHeight };
}
function center(sel) {
  const el = phoneEl.querySelector(sel);
  if (!el) return null;
  const p = pos(el);
  return { x: p.x + p.w / 2, y: p.y + p.h / 2 };
}
const offP = (f, dx, dy) => () => {
  const p = f();
  return p && { x: p.x + dx, y: p.y + dy };
};
const cM0 = () => center('[data-w="M0"]');
const cRow = () => center('#callout [data-row="0"]');
const cSend = () => center("#snd");
const cNext = () => center("#chk .nx");
const CUR = [
  { t: 13.6, p: offP(cM0, 46, 60) },
  { t: 14.3, p: cM0 },
  { t: 20.6, p: cM0 },
  { t: 21.6, p: cRow },
  { t: 22.15, p: cRow },
  { t: 22.8, p: offP(cM0, 46, 60) },
  { t: 26.0, p: offP(cM0, 46, 60) },
  { t: 27.0, p: cSend },
  { t: 28.2, p: cSend },
  { t: 37.4, p: () => ({ x: 250, y: 700 }) },
  { t: 38.2, p: cNext },
  { t: 38.9, p: cNext },
  { t: 39.6, p: cRow },
  { t: 40.3, p: cRow },
  { t: 41.0, p: cSend },
  { t: 41.9, p: cSend },
];
function cursorAt(t) {
  const win = CUR_VIS.find(([a, b]) => t >= a && t <= b);
  if (!win) return null;
  const ks = CUR.filter((k) => k.t >= win[0] - 1e-6 && k.t <= win[1] + 1e-6);
  let i = 0;
  while (i < ks.length - 1 && t > ks[i + 1].t) i++;
  const k0 = ks[i];
  const k1 = ks[Math.min(i + 1, ks.length - 1)];
  const p0 = k0.p();
  const p1 = k1.p();
  if (!p0 || !p1) return null;
  const u = k1 === k0 ? 1 : inout(prog(t, k0.t, k1.t));
  return { x: lerp(p0.x, p1.x, u), y: lerp(p0.y, p1.y, u), o: fade(t, win[0], win[1], 0.25, 0.4) };
}

const REST = { s: 1.12, x: 1190, y: (1080 - 844 * 1.12) / 2 };
const FOCUS_AT = { x: 1390, y: 520 };
function camera(t) {
  let S = REST.s;
  let F = null;
  let k = 0;
  if (t >= 7 && t < 25.6) {
    k = Math.min(inout(prog(t, 7, 8)), 1 - inout(prog(t, 24.6, 25.6)));
    S = 2.1;
    const m = cM0();
    const c = center("#callout");
    F = m;
    if (m && c) {
      const j = inout(prog(t, 14.7, 15.5)) * (1 - inout(prog(t, 22.0, 22.8)));
      F = { x: lerp(m.x, c.x, j), y: lerp(m.y, c.y, j) };
    }
  } else if (t >= 37.4 && t < 41.1) {
    k = Math.min(inout(prog(t, 37.4, 38.2)), 1 - inout(prog(t, 40.3, 41.1)));
    S = 1.5;
    F = center("#il");
  } else if (t >= 42.9 && t < 46.8) {
    k = Math.min(inout(prog(t, 42.9, 43.6)), 1 - inout(prog(t, 46.0, 46.8)));
    S = 2.0;
    F = center('[data-w="R0"]');
  }
  if (!F) {
    F = { x: 0, y: 0 };
    k = 0;
  }
  const s = lerp(REST.s, S, k);
  const sx = lerp(REST.x + REST.s * F.x, FOCUS_AT.x, k);
  const sy = lerp(REST.y + REST.s * F.y, FOCUS_AT.y, k);
  return { s, tx: sx - s * F.x, ty: sy - s * F.y };
}

function renderPhone(t) {
  let thread = "";
  const bubble = (msg, at) => {
    const a = ease(prog(t, at, at + 0.3));
    thread += `<div class="bb out" lang="hi" style="opacity:${f3(a)};transform:translateY(${((1 - a) * 10).toFixed(2)}px)">${composed(msg, at)}</div>`;
  };
  if (t >= T.sendM) bubble(M, T.sendM);
  if (t >= T.sendL) bubble(L, T.sendL);

  let msg = null;
  if (t < T.sendM) msg = M;
  else if (t >= L.start && t < T.sendL) msg = L;
  else if (t >= R.start) msg = R;

  let il = "";
  let chip = "";
  let composer = '<span class="ph">Type the way you text…</span>';
  let overlay = "";
  if (msg) {
    const n = countTyped(msg.ct, t);
    if (n > 0) {
      const sel = msg === M && t >= T.openM && t < T.chooseM ? "M0" : msg === L && t >= T.openL && t < T.chooseL ? "L1" : null;
      const manual = msg === L && t >= T.nextL ? 0 : null;
      const rem = msg === R ? fade(t, R.words[0].settle, R.words[0].settle + 2.5, 0.25, 0.3) : 0;
      il = ilHTML(msg, t, { sel, manual, rem });
      const lastKey = msg.ct[n - 1];
      const caretOn = t - lastKey < 0.5 || Math.floor((t - lastKey) / 0.53) % 2 === 1;
      composer = esc(msg.text.slice(0, n)) + (caretOn ? '<span class="caret"></span>' : "");
      if (msg === L && t >= T.chipL) {
        const count = L.words.filter((w) => wstate(w, t) === "settled" && reading(w, t).amb).length;
        if (count > 0 && L.words.filter((w) => t >= w.firstChar).length > FULL_LIMIT) chip = chipHTML(count, t);
      }
      if (msg === M && t >= 7) overlay = calloutHTML(M.words[0], t, T.openM, T.chooseM, { hl: [16.4, 20.6], press: 21.9 });
      if (msg === L && t >= T.nextL) overlay = calloutHTML(L.words[1], t, T.openL, T.chooseL, { press: 39.8 });
    }
  }
  phoneEl.innerHTML = shellHTML({
    thread,
    il,
    chip,
    composer,
    overlay,
    tools: '<div class="ripple" id="ripple"></div><div class="cursor" id="cursor"></div>',
  });

  const ilEl = phoneEl.querySelector("#il");
  if (ilEl && msg === L) {
    const act = ilEl.querySelector(".act");
    ilEl.scrollTop = t >= T.nextL && act ? Math.max(0, act.offsetTop - 8) : ilEl.scrollHeight;
  }
  const co = phoneEl.querySelector("#callout");
  if (co) {
    const anchor = phoneEl.querySelector(`[data-w="${co.dataset.for}"]`);
    if (anchor) {
      const a = pos(anchor);
      co.style.left = clamp(a.x - 10, 10, 390 - co.offsetWidth - 10) + "px";
      co.style.top = a.y - co.offsetHeight - 12 + "px";
    }
  }
  const cp = cursorAt(t);
  if (cp) {
    const cur = phoneEl.querySelector("#cursor");
    const rip = phoneEl.querySelector("#ripple");
    const tap = TAPS.find((x) => t >= x && t < x + 0.45);
    cur.style.display = "block";
    cur.style.left = cp.x + "px";
    cur.style.top = cp.y + "px";
    cur.style.opacity = f3(cp.o);
    cur.style.transform = `scale(${tap !== undefined && t - tap < 0.18 ? 0.82 : 1})`;
    if (tap !== undefined) {
      const k = (t - tap) / 0.45;
      rip.style.display = "block";
      rip.style.left = cp.x + "px";
      rip.style.top = cp.y + "px";
      rip.style.opacity = f3(0.6 * (1 - k));
      rip.style.transform = `scale(${(1 + 1.2 * k).toFixed(3)})`;
    }
  }
  const cam = camera(t);
  phoneWrap.style.transform = `translate(${cam.tx.toFixed(2)}px, ${cam.ty.toFixed(2)}px) scale(${cam.s.toFixed(4)})`;
  phoneWrap.style.opacity = f3(1 - ease(prog(t, 47.2, 47.8)));
}

let varParts = null;
function miniHTML(kind) {
  const msg = makeMsg(kind, TEXT_M, 0, 1, 5);
  const t = 99;
  if (kind === "C") {
    const b = msg.words
      .map((w) => {
        const rd = reading(w, t);
        return (rd.amb ? `<span class="pw">${esc(rd.text)}<span class="ul dots"></span></span>` : esc(rd.text)) + esc(w.p);
      })
      .join(" ");
    return shellHTML({ thread: `<div class="bb out" lang="hi">${b}</div>`, composer: '<span class="ph">Type the way you text…</span>' });
  }
  return shellHTML({ il: ilHTML(msg, t, { amb: kind === "A" }), composer: esc(TEXT_M), overlay: kind === "B" ? sheetHTML(msg.words[0]) : "" });
}
function buildVariants() {
  const sub = CONFIG.testedWith > 0 ? `I built all three and tested them with ${CONFIG.testedWith} people.` : "I built all three to find out.";
  const XS = [408, 808, 1208];
  const defs = [
    ["A", "While you type", "Underlines appear as you write"],
    ["B", "When you send", "Review only the unclear words"],
    ["C", "After sending", "Fix it in the sent message"],
  ];
  varEl.innerHTML =
    `<div class="vhead"><h2>When should it ask?</h2><p>${esc(sub)}</p></div>` +
    defs.map(([k, a, b], i) => `<div class="mini"><div class="phone">${miniHTML(k)}</div></div><div class="mlab" style="left:${XS[i]}px"><b>${k} · ${a}</b><span>${b}</span></div>`).join("");
  varParts = { head: varEl.querySelector(".vhead"), minis: [...varEl.querySelectorAll(".mini")], labs: [...varEl.querySelectorAll(".mlab")], XS };
}
function renderVariants(t) {
  const on = t >= 47.6 && t < 58;
  varEl.style.display = on ? "block" : "none";
  if (!on) return;
  const out = 1 - ease(prog(t, 57.2, 57.8));
  const h = ease(prog(t, 47.9, 48.4));
  varParts.head.style.opacity = f3(Math.min(h, out));
  varParts.head.style.transform = `translateY(${((1 - h) * 16).toFixed(2)}px)`;
  varParts.minis.forEach((m, i) => {
    const a = ease(prog(t, 48.3 + i * 0.4, 48.85 + i * 0.4));
    m.style.opacity = f3(Math.min(a, out));
    m.style.transform = `translate(${varParts.XS[i]}px, ${(224 + (1 - a) * 28).toFixed(2)}px) scale(0.78)`;
    varParts.labs[i].style.opacity = f3(Math.min(a, out));
  });
}

function buildEnd() {
  endEl.innerHTML =
    `<div class="wm">Lipi<span class="u"></span></div><div class="wmd" lang="hi">लिपि · script</div>` +
    `<p class="tag">See how the model read your Hinglish.<br>Fix it in one tap.</p>` +
    (CONFIG.finding ? `<p class="find">${esc(CONFIG.finding)}</p>` : "") +
    `<p class="link">${esc(CONFIG.link)}</p>` +
    `<p class="fine">A design prototype by ${esc(CONFIG.name)}. Scripted responses, no live model calls.</p>`;
}
function renderEnd(t) {
  const on = t >= 57.8;
  endEl.style.display = on ? "flex" : "none";
  if (!on) return;
  [...endEl.children].forEach((el, i) => {
    const a = ease(prog(t, 57.8 + i * 0.25, 58.35 + i * 0.25));
    el.style.opacity = f3(a);
    el.style.transform = `translateY(${((1 - a) * 16).toFixed(2)}px)`;
  });
}

let capEls = [];
let built = false;
function buildStatic() {
  capEls = CAPS.map((c) => {
    const d = document.createElement("div");
    d.className = "cap";
    d.innerHTML = `<p class="eyebrow">${c.eye}</p><div class="head">${c.head}</div><p class="sub">${c.sub}</p>`;
    capsEl.appendChild(d);
    return d;
  });
  buildVariants();
  buildEnd();
  built = true;
}
const blooms = [
  ["bloom-green", -180, -160, 0.16],
  ["bloom-coral", 1460, -80, -0.12],
  ["bloom-peach", 1280, 560, 0.1],
];
function renderBlooms(t) {
  blooms.forEach(([id, x, y, spin]) => {
    const el = document.getElementById(id);
    if (!el) return;
    const drift = Math.sin(t * 0.35) * 18;
    el.style.transform = `translate(${x}px, ${y + drift}px) rotate(${(t * spin).toFixed(3)}deg)`;
  });
}
function render(t) {
  if (!built) return;
  t = clamp(t, 0, DURATION);
  renderBlooms(t);
  capEls.forEach((el, i) => {
    const c = CAPS[i];
    const o = fade(t, c.a, c.b, 0.45, 0.35);
    const rise = 1 - ease(prog(t, c.a, c.a + 0.45));
    el.style.visibility = o > 0.001 ? "visible" : "hidden";
    el.style.opacity = f3(o);
    el.style.transform = `translateY(${(rise * 16).toFixed(2)}px)`;
  });
  const phoneOn = t < 47.8;
  phoneWrap.style.display = phoneOn ? "block" : "none";
  if (phoneOn) renderPhone(t);
  renderVariants(t);
  renderEnd(t);
}
window.render = render;
window.DURATION = DURATION;

function fit() {
  if (CAPTURE) {
    frame.style.width = "1920px";
    frame.style.height = "1080px";
    vp.style.transform = "none";
    return;
  }
  const s = Math.min((innerWidth - 48) / 1920, (innerHeight - 110) / 1080, 1);
  frame.style.width = 1920 * s + "px";
  frame.style.height = 1080 * s + "px";
  vp.style.transform = `scale(${s})`;
}
fit();
addEventListener("resize", fit);

window.ready = (async () => {
  await document.fonts.ready;
  const deva = "मैं मेन कल ऑफिस नहीं पाऊँगा मीटिंग शिफ्ट कर दो की द बैट लिपि";
  await Promise.all([
    document.fonts.load('400 16px "SF Pro Text"', "Lipi main"),
    document.fonts.load('500 16px "SF Pro Text"', "Lipi main"),
    document.fonts.load('600 72px "SF Pro Display"', "Lipi main"),
    document.fonts.load('500 20px "Anek Devanagari"', deva),
    document.fonts.load('400 17px "Anek Devanagari"', deva),
  ]);
  await document.fonts.ready;
  buildStatic();
  render(0);
  return true;
})();

if (!CAPTURE) {
  const play = $("play");
  const scrub = $("scrub");
  const tc = $("tc");
  const jumps = $("jumps");
  let playing = false;
  let origin = 0;
  let now = 0;
  const show = (t) => {
    now = t;
    scrub.value = t;
    tc.textContent = t.toFixed(2) + "s";
    render(t);
  };
  scrub.addEventListener("input", () => {
    playing = false;
    play.textContent = "Play";
    show(+scrub.value);
  });
  play.addEventListener("click", () => {
    playing = !playing;
    play.textContent = playing ? "Pause" : "Play";
    if (now >= DURATION) now = 0;
    origin = performance.now() - now * 1000;
  });
  const loop = () => {
    if (playing) {
      const t = (performance.now() - origin) / 1000;
      if (t >= DURATION) {
        playing = false;
        play.textContent = "Play";
        show(DURATION);
      } else show(t);
    }
    requestAnimationFrame(loop);
  };
  [["Intro", 0], ["Problem", 7], ["Callout", 14], ["Fix", 22], ["Send", 27.3], ["Long", 31], ["Memory", 42], ["A·B·C", 47.6], ["End", 57.8]].forEach(([label, t]) => {
    const b = document.createElement("button");
    b.type = "button";
    b.textContent = label;
    b.onclick = () => show(t);
    jumps.appendChild(b);
  });
  addEventListener("keydown", (e) => {
    if (e.code === "Space") {
      e.preventDefault();
      play.click();
    }
    if (e.key === "ArrowRight") show(Math.min(DURATION, now + 1 / 30));
    if (e.key === "ArrowLeft") show(Math.max(0, now - 1 / 30));
  });
  window.ready.then(() => {
    show(0);
    requestAnimationFrame(loop);
  });
}
