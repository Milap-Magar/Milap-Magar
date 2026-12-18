#!/usr/bin/env bun
/* Generates every SVG in assets/ that README.md embeds.

     bun scripts/build.mjs

   Edit the DATA block, run the script, commit. A workflow reruns it daily so the
   contribution chart stays current (.github/workflows/readme-assets.yml).

   Why the text is built this way:
   - Display text is drawn from glyph outlines in font.json, so it renders identically
     on every OS: Space Grotesk 500/700 for titles, Caveat 700 ("script") for the
     handwritten headings and Permanent Marker ("brush") for the name. Caveat and
     Space Grotesk are SIL OFL; Permanent Marker is Apache 2.0.
   - Small labels use the system monospace with an explicit textLength, so chip and
     typing widths are deterministic even though the font differs per machine.
   - Images in a README cannot load fonts, scripts or other files, so everything is
     inline and the motion is CSS keyframes or SMIL. */

import { join } from "node:path";

const HERE = import.meta.dir;
const OUT = join(HERE, "..", "assets");
const FONT = await Bun.file(join(HERE, "font.json")).json();
const BRAND = await Bun.file(join(HERE, "icons.json")).json();
const PORTRAIT = Buffer.from(await Bun.file(join(HERE, "portrait.jpg")).arrayBuffer()).toString("base64");

/* ───────────────────────────── DATA ───────────────────────────── */

const me = {
  name: "Milap Magar",
  role: "Software Engineer II",
  company: "Cedar Gate Technologies",
  location: "Kathmandu, Nepal",
  tz: "UTC+5:45",
  site: "milapmagar.com.np",
  github: "Milap-Magar",
};

/** Lines the hero types out, in order. Keep each under 50 characters. */
const typed = [
  "Backend and databases today. Data pipelines next.",
  "Java · Spring Boot · PostgreSQL · TypeScript",
  "Currently learning Python, Hadoop and Snowflake.",
];

const facts = [
  ["Based in", `${me.location} · ${me.tz}`],
  ["Focus", "Backend, databases, data pipelines"],
  ["Shipping", "Production software since 2023"],
];

const now = [
  "Software Engineer II at Cedar Gate Technologies, from January 5, 2027.",
  "Going deeper on SQL and data modeling, beyond transactional schemas.",
  "Learning Python, Hadoop and MapReduce, and Snowflake.",
];

/** One stop is `current`; stops after it are drawn as the road ahead. */
const journey = [
  { when: "2023", title: "Freelance", lines: ["Design and full-stack builds", "for small businesses"] },
  { when: "2025", title: "Chatblix", lines: ["Unified inbox: five platforms,", "one message model"] },
  { when: "JAN 2027", title: "Cedar Gate Technologies", lines: ["Software Engineer II"], current: true },
  { when: "NEXT", title: "Data engineering", lines: ["Pipelines, warehousing,", "data modeling"] },
];

/** `icon` is a simple-icons slug from icons.json or a glyph name from GLYPHS below. */
const stack = [
  {
    slug: "languages",
    title: "Languages",
    items: [["Java", "openjdk"], ["TypeScript", "typescript"], ["JavaScript", "javascript"], ["SQL", "database"]],
  },
  {
    slug: "frontend",
    title: "Frontend",
    items: [["React", "react"], ["Next.js", "nextdotjs"], ["Tailwind CSS", "tailwindcss"]],
  },
  {
    slug: "databases",
    title: "Databases",
    items: [["PostgreSQL", "postgresql"], ["MySQL", "mysql"], ["MongoDB", "mongodb"], ["Schema design", "layers"], ["Migrations", "steps"], ["Row-level security", "shield"]],
  },
  {
    slug: "backend",
    title: "Backend",
    items: [["Spring Boot", "springboot"], ["Node.js", "nodedotjs"], ["Fastify", "fastify"], ["Express", "express"], ["REST APIs", "braces"], ["JWT auth", "shield"], ["RBAC", "shield"]],
  },
  {
    slug: "tooling",
    title: "Tooling",
    items: [["Docker", "docker"], ["GitHub Actions", "githubactions"], ["Maven", "apachemaven"], ["Testcontainers", "box"], ["Git", "git"]],
  },
  {
    slug: "learning",
    title: "Learning now",
    learning: true,
    items: [["Python", "python"], ["Hadoop", "apachehadoop"], ["MapReduce", "split"], ["Snowflake", "snowflake"], ["Data modeling", "layers"]],
  },
];

const projects = [
  {
    slug: "book-api",
    title: "Book API",
    text: "Library catalogue REST API. JWT auth with rotating refresh tokens, paged search, and integration tests against a real PostgreSQL in Testcontainers.",
    tech: ["Java 25", "Spring Boot 4", "PostgreSQL", "GitHub Actions"],
  },
  {
    slug: "hajir",
    title: "Hajir",
    text: "Multi-school QR attendance backend. Every query is scoped to the caller's organization, and the schema evolves through versioned SQL migrations.",
    tech: ["TypeScript", "Fastify", "Drizzle ORM", "PostgreSQL", "Bun"],
  },
  {
    slug: "codenest",
    title: "CodeNest",
    text: "Code hosting with no custom server. Authorization lives in the database: PostgreSQL row-level security policies and PL/pgSQL triggers.",
    tech: ["PostgreSQL", "PL/pgSQL", "Supabase", "React", "TypeScript"],
  },
  {
    slug: "chatblix",
    title: "Chatblix",
    text: "One inbox for WhatsApp, Instagram, Messenger, Telegram and TikTok. Five webhook formats normalised into one idempotent message model.",
    tech: ["Next.js", "TypeScript", "Node.js", "PostgreSQL"],
  },
];

const headings = ["About", "Journey", "Stack", "Projects", "Activity", "Contact"];

const buttons = [
  { slug: "portfolio", label: "Portfolio", icon: "globe" },
  { slug: "linkedin", label: "LinkedIn", icon: "linkedin" },
  { slug: "email", label: "Email", icon: "mail" },
];

/* ──────────────────────────── TOKENS ──────────────────────────── */

/* Black and white only: `ink` is the main accent, `ash` the secondary one and `mist`
   marks what's in progress (learning, right now). */
const C = {
  bg: "#050505",
  raised: "#111111",
  line: "#1f1f1f",
  line2: "#333333",
  text: "#f2f2f2",
  text2: "#a3a3a3",
  text3: "#6b6b6b",
  ink: "#ffffff",
  ash: "#8c8c8c",
  mist: "#d4d4d4",
};

const MONO = "ui-monospace, SFMono-Regular, 'SF Mono', Menlo, Consolas, 'Liberation Mono', monospace";
const SANS = "-apple-system, BlinkMacSystemFont, 'Segoe UI', 'Noto Sans', Helvetica, Arial, sans-serif";

/* 24×24 line icons for things simple-icons has no mark for. */
const GLYPHS = {
  database: "M4 6c0-1.7 3.6-3 8-3s8 1.3 8 3-3.6 3-8 3-8-1.3-8-3zM4 6v6c0 1.7 3.6 3 8 3s8-1.3 8-3V6M4 12v6c0 1.7 3.6 3 8 3s8-1.3 8-3v-6",
  layers: "M12 3l9 5-9 5-9-5zM3 12.5l9 5 9-5M3 16.5l9 5 9-5",
  shield: "M12 3l7 3v5c0 4.5-3 8-7 10-4-2-7-5.5-7-10V6zM9 12l2.2 2.2L15 10",
  braces: "M8.5 4C6.5 4 6.5 6 6.5 8s0 3-2.5 4c2.5 1 2.5 2 2.5 4s0 4 2 4M15.5 4c2 0 2 2 2 4s0 3 2.5 4c-2.5 1-2.5 2-2.5 4s0 4-2 4",
  box: "M12 3l8 4.5v9L12 21l-8-4.5v-9zM4 7.5l8 4.5 8-4.5M12 12v9",
  globe: "M12 3a9 9 0 100 18 9 9 0 000-18zM3 12h18M12 3c2.5 2.5 3.8 5.5 3.8 9s-1.3 6.5-3.8 9c-2.5-2.5-3.8-5.5-3.8-9S9.5 5.5 12 3z",
  mail: "M3 6.5h18v11H3zM3.5 7l8.5 6.500L20.5 7",
  pin: "M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0113 0c0 5.4-6.5 11-6.5 11zM12 12.500a2.5 2.5 0 100-5 2.5 2.5 0 000 5z",
  clock: "M12 3a9 9 0 100 18 9 9 0 000-18zM12 7v5l3 2",
  repo: "M5 4h12a2 2 0 012 2v14H7a2 2 0 01-2-2zM5 18a2 2 0 012-2h12M9 8h6",
  arrow: "M7 17L17 7M9 7h8v8",
  steps: "M4 18h5v-5h5V8h6",
  split: "M4 12h5M9 12c4 0 3-6 7-6h4M9 12c4 0 3 6 7 6h4",
};

/* ─────────────────────────── PRIMITIVES ───────────────────────── */

const r = (n) => +n.toFixed(2);
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** Width in px of `text` set in the display font. */
function measure(text, size, weight = 700) {
  const f = FONT[weight];
  const chars = [...text];
  let units = 0;
  chars.forEach((ch, i) => {
    units += (f.g[ch] ?? f.g["?"]).a + (f.k[ch + (chars[i + 1] ?? "")] ?? 0);
  });
  return (units * size) / 1000;
}

/** Display-font text as outlines. `each(pathMarkup, index)` can wrap single glyphs (used for the hero name). */
function display(text, { x, y, size, weight = 700, fill = C.text, anchor = "start", each }) {
  const f = FONT[weight];
  const scale = size / 1000;
  const width = measure(text, size, weight);
  const left = anchor === "middle" ? x - width / 2 : anchor === "end" ? x - width : x;
  const chars = [...text];
  let pen = 0;
  const parts = [];
  chars.forEach((ch, i) => {
    const g = f.g[ch] ?? f.g["?"];
    if (g.d) {
      const path = `<path d="${g.d}" transform="translate(${r(left + pen * scale)} ${y}) scale(${scale})"/>`;
      parts.push(each ? each(path, i) : path);
    }
    pen += g.a + (f.k[ch + (chars[i + 1] ?? "")] ?? 0);
  });
  return `<g fill="${fill}">${parts.join("")}</g>`;
}

/** Width the system monospace is forced to: 0.6em per character plus tracking. */
const monoW = (text, size, ls = 0) => {
  const n = [...text].length;
  return r(n * size * 0.6 + Math.max(0, n - 1) * ls);
};

function mono(text, { x, y, size = 12, fill = C.text2, ls = 0, anchor = "start", weight = 400, cls = "", attrs = "" }) {
  return `<text class="m${cls ? " " + cls : ""}" x="${r(x)}" y="${r(y)}" font-size="${size}" font-weight="${weight}" fill="${fill}" text-anchor="${anchor}" textLength="${monoW(text, size, ls)}" lengthAdjust="spacing" ${attrs}>${esc(text)}</text>`;
}

function sans(text, { x, y, size = 13, fill = C.text2, anchor = "start", weight = 400 }) {
  return `<text class="s" x="${r(x)}" y="${r(y)}" font-size="${size}" font-weight="${weight}" fill="${fill}" text-anchor="${anchor}">${esc(text)}</text>`;
}

function icon(name, { x, y, size = 14, color = C.text2 }) {
  const t = `transform="translate(${r(x)} ${r(y)}) scale(${r(size / 24)})"`;
  if (BRAND[name]) return `<path d="${BRAND[name]}" fill="${color}" ${t}/>`;
  if (GLYPHS[name]) return `<path d="${GLYPHS[name]}" fill="none" stroke="${color}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" ${t}/>`;
  throw new Error(`Unknown icon "${name}"`);
}

function wrap(text, max) {
  const lines = [];
  let line = "";
  for (const word of text.split(" ")) {
    if (line && (line + " " + word).length > max) {
      lines.push(line);
      line = word;
    } else line = line ? line + " " + word : word;
  }
  if (line) lines.push(line);
  return lines;
}

const BASE_CSS = `
.m{font-family:${MONO}}.s{font-family:${SANS}}
.fx{transform-box:fill-box;transform-origin:center}
@keyframes drift-a{to{transform:translate(-46px,22px)}}
@keyframes drift-b{to{transform:translate(38px,-18px)}}
@keyframes rise{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}
@keyframes fade{from{opacity:0}to{opacity:1}}
@keyframes ping{0%{transform:scale(1);opacity:.55}70%,100%{transform:scale(2.6);opacity:0}}
@keyframes breathe{0%,100%{opacity:1}50%{opacity:.45}}
@keyframes run{to{stroke-dashoffset:var(--run)}}
@keyframes blink{0%,49%{opacity:1}50%,100%{opacity:0}}
@keyframes scan{0%,10%,100%{opacity:0}5%{opacity:1}}
.rise{animation:rise .7s cubic-bezier(.2,.7,.2,1) both}
.fade{animation:fade .9s ease both}
.ping{animation:ping 2.4s cubic-bezier(0,0,.2,1) infinite}
.breathe{animation:breathe 2.4s ease-in-out infinite}
.static{display:none}
@media (prefers-reduced-motion:reduce){*{animation:none!important}.motion{display:none}.static{display:inline}}
`;

/**
 * The card every asset sits on: ink background, two soft aurora glows, a dot grid that
 * fades in from the right and a hairline border. `runner` sends a light around the border.
 */
function frame({ w, h, title, desc = "", body, defs = "", css = "", rx = 14, glow = "still", dots = true, runner = null }) {
  const perimeter = r(2 * (w - 1 + (h - 1)) - 8 * rx + 2 * Math.PI * rx);
  const big = Math.max(h, 150);
  const glowMarkup =
    glow === false
      ? ""
      : `<g class="${glow === "drift" ? "g-a" : ""}"><circle cx="${r(w - big * 0.25)}" cy="${r(-big * 0.1)}" r="${r(big * 0.95)}" fill="url(#gt)"/></g>
<g class="${glow === "drift" ? "g-b" : ""}"><circle cx="${r(big * 0.15)}" cy="${r(h + big * 0.15)}" r="${r(big * 0.85)}" fill="url(#gv)"/></g>`;
  const runnerMarkup = runner
    ? `<rect class="runner" x=".5" y=".5" width="${w - 1}" height="${h - 1}" rx="${rx}" fill="none" stroke="url(#rg)" stroke-width="1.5" stroke-linecap="round" stroke-dasharray="${runner.length ?? 110} ${r(perimeter - (runner.length ?? 110))}" style="--run:-${perimeter};animation:run ${runner.dur ?? 9}s linear ${runner.delay ?? 0}s infinite"/>`
    : "";
  return `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-labelledby="t${desc ? " d" : ""}">
<title id="t">${esc(title)}</title>${desc ? `<desc id="d">${esc(desc)}</desc>` : ""}
<style>${BASE_CSS}.g-a{animation:drift-a 13s ease-in-out infinite alternate}.g-b{animation:drift-b 17s ease-in-out infinite alternate}${css}</style>
<defs>
<clipPath id="card"><rect x=".5" y=".5" width="${w - 1}" height="${h - 1}" rx="${rx}"/></clipPath>
<radialGradient id="gt"><stop offset="0" stop-color="${C.ink}" stop-opacity=".07"/><stop offset="1" stop-color="${C.ink}" stop-opacity="0"/></radialGradient>
<radialGradient id="gv"><stop offset="0" stop-color="${C.ash}" stop-opacity=".09"/><stop offset="1" stop-color="${C.ash}" stop-opacity="0"/></radialGradient>
<linearGradient id="rg" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="${w}" y2="${h}"><stop offset="0" stop-color="${C.ink}"/><stop offset="1" stop-color="${C.ash}"/></linearGradient>
<linearGradient id="tv" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="${C.ink}"/><stop offset="1" stop-color="${C.ash}"/></linearGradient>
<pattern id="dots" width="18" height="18" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1" fill="#fff" fill-opacity=".09"/></pattern>
<linearGradient id="df" x1="0" x2="1" y1="0" y2="0"><stop offset=".25" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#fff"/></linearGradient>
<mask id="dm"><rect width="${w}" height="${h}" fill="url(#df)"/></mask>
${defs}
</defs>
<rect x=".5" y=".5" width="${w - 1}" height="${h - 1}" rx="${rx}" fill="${C.bg}"/>
<g clip-path="url(#card)">${glowMarkup}${dots ? `<rect width="${w}" height="${h}" fill="url(#dots)" mask="url(#dm)"/>` : ""}</g>
${body}
<rect x=".5" y=".5" width="${w - 1}" height="${h - 1}" rx="${rx}" fill="none" stroke="${C.line}"/>
${runnerMarkup}
</svg>
`;
}

/** A pulsing node: solid dot with a ring that expands and fades. */
const beacon = (x, y, color = C.ink, size = 4) =>
  `<circle class="fx ping" cx="${x}" cy="${y}" r="${size}" fill="${color}"/><circle cx="${x}" cy="${y}" r="${size}" fill="${color}"/>`;

/** Chips laid out left to right, wrapping at `maxW`. Returns the markup and how many rows it took. */
function chips(items, { x, y, maxW, size = 11.5, h = 26, gap = 7, padL = 9, padR = 11, accent = C.ink, maxRows = Infinity }) {
  let cx = x;
  let row = 0;
  let hidden = 0;
  const out = [];
  items.forEach(([label, ic], i) => {
    const lead = padL + (ic ? 18 : 0);
    const w = r(lead + monoW(label, size) + padR);
    if (cx > x && cx + w > x + maxW) {
      cx = x;
      row++;
    }
    if (row >= maxRows) {
      hidden++;
      return;
    }
    const cy = y + row * (h + gap);
    out.push(`<g class="rise" style="animation-delay:${r(0.15 + i * 0.07)}s">
<rect x="${cx}" y="${cy}" width="${w}" height="${h}" rx="${h / 2}" fill="${C.raised}" stroke="${C.line2}"/>
<rect x="${cx}" y="${cy}" width="${w}" height="${h}" rx="${h / 2}" fill="none" stroke="${accent}" style="animation:scan 7s ease-in-out ${r(1.2 + i * 0.4)}s infinite both"/>
${ic ? icon(ic, { x: cx + padL, y: cy + (h - 13) / 2, size: 13, color: C.text2 }) : ""}
${mono(label, { x: cx + lead, y: cy + h / 2 + size * 0.34, size, fill: C.text })}
</g>`);
    cx = r(cx + w + gap);
  });
  return { markup: out.join("\n"), rows: row + 1, hidden, end: cx };
}

/* ───────────────────────────── ASSETS ─────────────────────────── */

function hero() {
  const w = 840;
  const h = 300;
  const eyebrow = `${me.role} · ${me.company}`.toUpperCase();

  /* Typing: one discrete SMIL timeline. Every line owns a clip rect that widens a
     character at a time, holds, then shrinks; the caret follows the same steps. */
  const size = 15;
  const cw = size * 0.6;
  const tx = 64;
  const ty = 184;
  const steps = [];
  let t = 0;
  typed.forEach((line, i) => {
    const n = [...line].length;
    for (let k = 1; k <= n; k++) steps.push({ t: (t += 45), i, n: k });
    t += 2400;
    for (let k = n - 1; k >= 0; k--) steps.push({ t: (t += 16), i, n: k });
    t += 380;
  });
  const total = t;
  const kt = (ms) => (ms / total).toFixed(5);
  const dur = `${r(total / 1000)}s`;
  const lineMarkup = typed
    .map((line, i) => {
      const mine = steps.filter((s) => s.i === i);
      const values = [0, ...mine.map((s) => r(s.n * cw))].join(";");
      const times = [0, ...mine.map((s) => kt(s.t))].join(";");
      return `<clipPath id="ty${i}"><rect x="${tx}" y="${ty - size}" width="0" height="${size * 1.5}"><animate attributeName="width" calcMode="discrete" dur="${dur}" repeatCount="indefinite" values="${values}" keyTimes="${times}"/></rect></clipPath>
${mono(line, { x: tx, y: ty, size, fill: C.text, attrs: `clip-path="url(#ty${i})"` })}`;
    })
    .join("\n");
  const caret = `<g style="animation:blink 1s steps(1) infinite"><rect x="${tx}" y="${ty - size + 2}" width="8" height="${size + 2}" rx="1.5" fill="${C.ink}"><animate attributeName="x" calcMode="discrete" dur="${dur}" repeatCount="indefinite" values="${[tx + 2, ...steps.map((s) => r(tx + 2 + s.n * cw))].join(";")}" keyTimes="${[0, ...steps.map((s) => kt(s.t))].join(";")}"/></rect></g>`;

  /* Pipeline: three sources, two transforms, one sink. Each of the four routes gets
     a packet that travels stage one, then stage two, on a 4s loop. */
  const src = [
    { x: 592, y: 92, label: "api" },
    { x: 592, y: 150, label: "events" },
    { x: 592, y: 208, label: "db" },
  ];
  const mid = [
    { x: 694, y: 121, label: "clean" },
    { x: 694, y: 179, label: "model" },
  ];
  const sink = { x: 786, y: 150 };
  const curve = (a, b) => {
    const m = (a.x + b.x) / 2;
    return `M${a.x + 6} ${a.y}C${m} ${a.y} ${m} ${b.y} ${b.x - 6} ${b.y}`;
  };
  const routes = [
    [0, 0],
    [1, 0],
    [1, 1],
    [2, 1],
  ];
  const edges = [];
  const packets = [];
  routes.forEach(([s, m], i) => {
    edges.push(`<path id="a${i}" d="${curve(src[s], mid[m])}"/>`);
    const color = i % 2 ? C.ash : C.ink;
    const begin = `${i}s`;
    packets.push(`<circle r="3" fill="${color}" opacity="0"><animateMotion dur="4s" begin="${begin}" repeatCount="indefinite" calcMode="linear" keyPoints="0;1;1" keyTimes="0;.5;1"><mpath xlink:href="#a${i}"/></animateMotion><animate attributeName="opacity" dur="4s" begin="${begin}" repeatCount="indefinite" values="0;1;1;0;0" keyTimes="0;.06;.44;.5;1"/></circle>
<circle r="3" fill="${color}" opacity="0"><animateMotion dur="4s" begin="${begin}" repeatCount="indefinite" calcMode="linear" keyPoints="0;0;1" keyTimes="0;.5;1"><mpath xlink:href="#b${m}"/></animateMotion><animate attributeName="opacity" dur="4s" begin="${begin}" repeatCount="indefinite" values="0;0;1;1;0" keyTimes="0;.5;.56;.94;1"/></circle>`);
  });
  mid.forEach((m, i) => edges.push(`<path id="b${i}" d="${curve(m, { x: sink.x - 2, y: sink.y })}"/>`));

  const node = (p, stroke) =>
    `<circle cx="${p.x}" cy="${p.y}" r="5.5" fill="${C.bg}" stroke="${stroke}" stroke-width="1.5"/>${mono(p.label, { x: p.x, y: p.y - 13, size: 9.5, fill: C.text3, anchor: "middle" })}`;

  const meta = [
    ["pin", me.location],
    ["clock", me.tz],
    ["globe", me.site],
  ];
  let mx = 44;
  const metaMarkup = meta
    .map(([ic, label]) => {
      const out = `${icon(ic, { x: mx, y: 237, size: 14, color: C.text3 })}${mono(label, { x: mx + 20, y: 248.5, size: 12, fill: C.text2 })}`;
      mx += 20 + monoW(label, 12) + 26;
      return out;
    })
    .join("");

  const body = `
${beacon(48, 66)}
<g class="fade">${mono(eyebrow, { x: 64, y: 70.5, size: 12, ls: 2.2, fill: C.ink, weight: 600 })}</g>
${display(me.name, { x: 44, y: 142, size: 66, weight: "brush", each: (p, i) => `<g class="rise" style="animation-delay:${r(0.1 + i * 0.045)}s">${p}</g>` })}
<path d="M46 178l6 5-6 5" fill="none" stroke="${C.ink}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
<g class="motion">${lineMarkup}${caret}</g>
<g class="static">${mono(typed[0], { x: tx, y: ty, size, fill: C.text })}</g>
<rect x="44" y="214" width="470" height="1" fill="url(#rule)"/>
<g class="fade" style="animation-delay:.5s">${metaMarkup}</g>
<g fill="none" stroke="url(#edge)" stroke-width="1.5" stroke-linecap="round">${edges.join("")}</g>
<g class="motion">${packets.join("\n")}</g>
${src.map((p) => node(p, C.text3)).join("")}
${mid.map((p) => node(p, C.ink)).join("")}
<circle class="fx ping" cx="${sink.x}" cy="${sink.y}" r="7" fill="${C.ink}"/>
<circle class="fx ping" cx="${sink.x}" cy="${sink.y}" r="7" fill="${C.ink}" style="animation-delay:1.2s"/>
<circle cx="${sink.x}" cy="${sink.y}" r="7" fill="${C.ink}"/>
${mono("warehouse", { x: sink.x, y: sink.y + 28, size: 9.5, fill: C.text3, anchor: "middle" })}`;

  return frame({
    w,
    h,
    title: `${me.name} — ${me.role} at ${me.company}`,
    desc: `${typed[0]} Based in ${me.location}. Animated diagram of a data pipeline: three sources feed two transforms and one warehouse.`,
    glow: "drift",
    runner: { dur: 10, length: 140 },
    defs: `<linearGradient id="edge" gradientUnits="userSpaceOnUse" x1="592" x2="786" y1="0" y2="0"><stop offset="0" stop-color="${C.line2}"/><stop offset="1" stop-color="${C.ink}"/></linearGradient>
<linearGradient id="rule" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="${C.line2}"/><stop offset="1" stop-color="${C.line2}" stop-opacity="0"/></linearGradient>`,
    body,
  });
}

function heading(label) {
  const size = 27;
  const x0 = 36;
  const pipe = r(x0 + measure(label.toLowerCase(), size, "script") + 16);
  const len = 58;
  const w = Math.ceil(pipe + len + 24);
  const h = 38;
  return frame({
    w,
    h,
    rx: 10,
    title: label,
    glow: false,
    dots: false,
    css: `@keyframes hop{0%{transform:translateX(0);opacity:0}15%,80%{opacity:1}100%{transform:translateX(${len}px);opacity:0}}.hop{animation:hop 2.2s cubic-bezier(.5,0,.3,1) infinite}`,
    body: `${beacon(20, 19, C.ink, 3.5)}
${display(label.toLowerCase(), { x: x0, y: 27, size, weight: "script" })}
<path d="M${pipe} 19h${len}" stroke="${C.line2}" stroke-width="1.5" stroke-linecap="round"/>
<circle class="hop motion" cx="${pipe}" cy="19" r="2.6" fill="${C.ink}"/>
<circle cx="${pipe + len + 7}" cy="19" r="3.5" fill="${C.bg}" stroke="${C.ink}" stroke-width="1.5"/>`,
  });
}

function button({ label, icon: ic }, i) {
  const size = 15;
  const h = 40;
  const w = Math.ceil(44 + measure(label, size, 500) + 20);
  return frame({
    w,
    h,
    rx: 10,
    title: label,
    glow: false,
    dots: false,
    defs: `<linearGradient id="sh" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".16"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>`,
    css: `@keyframes sweep{0%{transform:translateX(-70px)}22%,100%{transform:translateX(${w + 40}px)}}.sweep{animation:sweep 5.5s ease-in-out ${r(1 + i * 0.5)}s infinite both}`,
    body: `<rect x=".5" y=".5" width="${w - 1}" height="${h - 1}" rx="10" fill="${C.raised}"/>
<g clip-path="url(#card)"><g class="sweep motion"><path d="M0 0h34l-14 ${h}h-34z" fill="url(#sh)"/></g></g>
${icon(ic, { x: 16, y: 12, size: 16, color: C.ink })}
${display(label, { x: 42, y: 25.5, size, weight: 500 })}`,
  });
}

const TILE_W = 408;

function profile() {
  const h = 216;
  const cx = 68;
  const cy = 72;
  const rows = facts
    .map(([k, v], i) => {
      const y = 158 + i * 22;
      return `${mono(k.toUpperCase(), { x: 24, y, size: 10, ls: 1.2, fill: C.text3 })}${sans(v, { x: 118, y, size: 13, fill: C.text })}`;
    })
    .join("");
  return frame({
    w: TILE_W,
    h,
    title: `${me.name}, ${me.role} at ${me.company}`,
    desc: facts.map(([k, v]) => `${k}: ${v}.`).join(" "),
    defs: `<clipPath id="face"><circle cx="${cx}" cy="${cy}" r="40"/></clipPath><filter id="mono"><feColorMatrix type="saturate" values="0"/></filter>`,
    css: `@keyframes spin{to{transform:rotate(360deg)}}.spin{animation:spin 26s linear infinite}`,
    body: `<image xlink:href="data:image/jpeg;base64,${PORTRAIT}" x="${cx - 40}" y="${cy - 40}" width="80" height="80" preserveAspectRatio="xMidYMid slice" clip-path="url(#face)" filter="url(#mono)"/>
<circle cx="${cx}" cy="${cy}" r="40" fill="none" stroke="${C.bg}" stroke-opacity=".5" stroke-width="2"/>
<g class="fx spin"><circle cx="${cx}" cy="${cy}" r="47" fill="none" stroke="url(#tv)" stroke-width="1.5" stroke-dasharray="4 6" stroke-linecap="round"/></g>
${display(me.name, { x: 134, y: 62, size: 22 })}
${sans(me.role, { x: 134, y: 84, size: 13.5, fill: C.text })}
${mono(`@ ${me.company}`, { x: 134, y: 104, size: 11.5, fill: C.ink })}
<path d="M24 134h${TILE_W - 48}" stroke="${C.line}"/>
${rows}`,
  });
}

function nowCard() {
  let y = 72;
  const items = now
    .map((text, i) => {
      const lines = wrap(text, 46);
      const top = y;
      const out = `<g class="rise" style="animation-delay:${r(0.2 + i * 0.15)}s"><path d="M26 ${top - 8}l5 4-5 4" fill="none" stroke="${C.ink}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>${lines
        .map((line, j) => sans(line, { x: 42, y: top + j * 18, size: 13, fill: i === 0 ? C.text : C.text2 }))
        .join("")}</g>`;
      y += lines.length * 18 + 11;
      return out;
    })
    .join("");
  return frame({
    w: TILE_W,
    h: 216,
    title: "Right now",
    desc: now.join(" "),
    body: `${beacon(29, 36, C.mist, 3.5)}
${display("Right now", { x: 44, y: 41.5, size: 16 })}
${items}`,
  });
}

function journeyCard() {
  const w = 840;
  const h = 196;
  const y = 88;
  const xs = journey.map((_, i) => 120 + (i * 600) / (journey.length - 1));
  const cur = journey.findIndex((s) => s.current);
  const xc = xs[cur];
  const xl = xs[xs.length - 1];
  const stops = journey
    .map((s, i) => {
      const x = xs[i];
      const future = i > cur;
      const dot = s.current
        ? `<circle class="fx ping" cx="${x}" cy="${y}" r="7" fill="${C.ink}"/><circle cx="${x}" cy="${y}" r="7" fill="${C.ink}"/><circle cx="${x}" cy="${y}" r="2.6" fill="${C.bg}"/>`
        : `<circle cx="${x}" cy="${y}" r="5.5" fill="${C.bg}" stroke="${future ? C.ash : C.ink}" stroke-width="1.5" ${future ? 'stroke-dasharray="2.5 2.5"' : ""}/>`;
      return `<g class="rise" style="animation-delay:${r(0.2 + i * 0.35)}s">
${mono(s.when, { x, y: y - 26, size: 11, ls: 1.4, fill: s.current ? C.text : future ? C.ash : C.ink, anchor: "middle", weight: 600 })}
${display(s.title, { x, y: y + 38, size: 15, anchor: "middle", fill: future ? C.text2 : C.text })}
${s.lines.map((line, j) => sans(line, { x, y: y + 58 + j * 16, size: 12, fill: s.current ? C.ink : C.text2, anchor: "middle" })).join("")}
</g>${dot}`;
    })
    .join("\n");
  return frame({
    w,
    h,
    title: "Journey",
    desc: journey.map((s) => `${s.when}: ${s.title} — ${s.lines.join(" ")}.`).join(" "),
    glow: "drift",
    defs: `<linearGradient id="road-g" gradientUnits="userSpaceOnUse" x1="${xs[0]}" x2="${xc}" y1="0" y2="0"><stop offset="0" stop-color="${C.ash}"/><stop offset="1" stop-color="${C.ink}"/></linearGradient>`,
    css: `@keyframes draw{from{stroke-dashoffset:1}to{stroke-dashoffset:0}}.draw{stroke-dasharray:1 1;animation:draw 2.2s cubic-bezier(.4,0,.2,1) .2s both}
@keyframes march{to{stroke-dashoffset:-18}}.march{animation:march 1.1s linear infinite}`,
    body: `<path d="M${xs[0]} ${y}H${xl}" stroke="${C.line2}" stroke-width="2" stroke-linecap="round"/>
<path id="road" class="draw" pathLength="1" d="M${xs[0]} ${y}H${xc}" stroke="url(#road-g)" stroke-width="2" stroke-linecap="round"/>
<path class="march" d="M${xc + 12} ${y}H${xl - 10}" stroke="${C.ash}" stroke-width="2" stroke-dasharray="3 6" stroke-linecap="round"/>
<g class="motion"><circle r="3" fill="${C.text}" opacity="0"><animateMotion dur="5s" begin="2.4s" repeatCount="indefinite" calcMode="spline" keyPoints="0;1;1" keyTimes="0;.6;1" keySplines=".4 0 .2 1;0 0 1 1"><mpath xlink:href="#road"/></animateMotion><animate attributeName="opacity" dur="5s" begin="2.4s" repeatCount="indefinite" values="0;1;1;0;0" keyTimes="0;.06;.52;.6;1"/></circle></g>
${stops}`,
  });
}

function stackCards() {
  const pad = 20;
  const top = 52;
  const laid = stack.map((group) => {
    const accent = group.learning ? C.mist : C.ink;
    return { group, accent, ...chips(group.items, { x: pad, y: top, maxW: TILE_W - pad * 2, accent }) };
  });
  return laid.map(({ group, accent, markup, rows }, i) => {
    /* tiles sit two to a row on desktop, so each pair shares the taller height */
    const partner = laid[i % 2 ? i - 1 : i + 1];
    const h = top + Math.max(rows, partner?.rows ?? 0) * 33 - 7 + pad;
    const svg = frame({
      w: TILE_W,
      h,
      title: `${group.title}: ${group.items.map(([label]) => label).join(", ")}`,
      body: `${mono(group.title.toUpperCase(), { x: pad, y: 33, size: 11, ls: 1.8, fill: accent, weight: 600 })}
${group.learning ? beacon(TILE_W - pad - 4, 29, C.mist, 3) : mono(String(group.items.length).padStart(2, "0"), { x: TILE_W - pad, y: 33, size: 10.5, fill: C.text3, anchor: "end" })}
${markup}`,
    });
    return [`stack-${group.slug}.svg`, svg];
  });
}

const PROJECT_WRAP = 53;
const projectLines = Math.max(...projects.map((p) => wrap(p.text, PROJECT_WRAP).length));

function projectCard(p, i) {
  const pad = 22;
  const lines = wrap(p.text, PROJECT_WRAP);
  const chipY = 68 + (projectLines - 1) * 18.5 + 22;
  const h = chipY + 22 + pad;
  const { markup, hidden, end } = chips(
    p.tech.map((label) => [label]),
    { x: pad, y: chipY, maxW: TILE_W - pad * 2, size: 10, h: 22, gap: 6, padL: 8, padR: 9, maxRows: 1 },
  );
  return frame({
    w: TILE_W,
    h,
    title: p.title,
    desc: `${p.text} Built with ${p.tech.join(", ")}.`,
    runner: { dur: 7, delay: i * 1.3, length: 70 },
    css: `@keyframes nudge{0%,100%{transform:none}50%{transform:translate(2px,-2px)}}.nudge{animation:nudge 2.4s ease-in-out ${r(i * 0.3)}s infinite}`,
    body: `${icon("repo", { x: pad, y: 22, size: 17, color: C.ink })}
${display(p.title, { x: pad + 26, y: 36.5, size: 18 })}
<g class="nudge">${icon("arrow", { x: TILE_W - pad - 16, y: 22, size: 16, color: C.text3 })}</g>
${lines.map((line, j) => sans(line, { x: pad, y: 68 + j * 18.5, size: 13 })).join("")}
${markup}
${hidden ? mono(`+${hidden}`, { x: end + 4, y: chipY + 14.5, size: 10, fill: C.text3 }) : ""}`,
  });
}

/** Monotone cubic through the points, so the curve never dips below a zero week. */
function smooth(pts) {
  const n = pts.length;
  const slope = [];
  const tan = [];
  for (let i = 0; i < n - 1; i++) slope[i] = (pts[i + 1][1] - pts[i][1]) / (pts[i + 1][0] - pts[i][0]);
  tan[0] = slope[0];
  tan[n - 1] = slope[n - 2];
  for (let i = 1; i < n - 1; i++) tan[i] = slope[i - 1] * slope[i] <= 0 ? 0 : (slope[i - 1] + slope[i]) / 2;
  for (let i = 0; i < n - 1; i++) {
    if (slope[i] === 0) {
      tan[i] = tan[i + 1] = 0;
      continue;
    }
    const a = tan[i] / slope[i];
    const b = tan[i + 1] / slope[i];
    const s = a * a + b * b;
    if (s > 9) {
      const k = 3 / Math.sqrt(s);
      tan[i] = k * a * slope[i];
      tan[i + 1] = k * b * slope[i];
    }
  }
  let d = `M${r(pts[0][0])} ${r(pts[0][1])}`;
  for (let i = 0; i < n - 1; i++) {
    const dx = (pts[i + 1][0] - pts[i][0]) / 3;
    d += `C${r(pts[i][0] + dx)} ${r(pts[i][1] + tan[i] * dx)} ${r(pts[i + 1][0] - dx)} ${r(pts[i + 1][1] - tan[i + 1] * dx)} ${r(pts[i + 1][0])} ${r(pts[i + 1][1])}`;
  }
  return d;
}

function activity(days) {
  const w = 840;
  const h = 236;
  const weeks = [];
  for (let i = 0; i < days.length; i += 7) {
    const slice = days.slice(i, i + 7);
    weeks.push({ date: slice[0].date, count: slice.reduce((s, d) => s + d.count, 0) });
  }
  const total = days.reduce((s, d) => s + d.count, 0);
  const active = days.filter((d) => d.count > 0).length;
  let longest = 0;
  let streak = 0;
  for (const d of days) {
    streak = d.count ? streak + 1 : 0;
    longest = Math.max(longest, streak);
  }
  const peak = weeks.reduce((best, wk) => (wk.count > best.count ? wk : best), weeks[0]);

  const x0 = 300;
  const x1 = 806;
  const yTop = 52;
  const yBase = 182;
  const max = Math.max(peak.count, 1);
  const pts = weeks.map((wk, i) => [x0 + (i * (x1 - x0)) / (weeks.length - 1), yBase - (wk.count / max) * (yBase - yTop)]);
  const line = smooth(pts);
  const area = `${line}L${x1} ${yBase}L${x0} ${yBase}Z`;
  const [px, py] = pts[weeks.indexOf(peak)];

  const months = [];
  weeks.forEach((wk, i) => {
    const m = wk.date.slice(0, 7);
    if (i > 0 && m !== weeks[i - 1].date.slice(0, 7))
      months.push(mono(new Date(`${wk.date}T00:00:00Z`).toLocaleString("en-US", { month: "short", timeZone: "UTC" }).toUpperCase(), { x: pts[i][0], y: 206, size: 9.5, fill: C.text3, anchor: "middle" }));
  });
  const grid = [0, 0.5, 1].map((f) => `<path d="M${x0} ${r(yBase - f * (yBase - yTop))}H${x1}" stroke="${C.line}" stroke-dasharray="${f ? "2 5" : "0"}"/>`).join("");

  const stat = (value, label, x, y, size) => `${display(value, { x, y, size })}${mono(label, { x: x + 1, y: y + 18, size: 9.5, ls: 1.3, fill: C.text3 })}`;
  const peakLabelX = Math.min(Math.max(px, x0 + 30), x1 - 30);

  return frame({
    w,
    h,
    title: `GitHub activity: ${total.toLocaleString("en-US")} contributions in the last 12 months`,
    desc: `${active} active days, longest streak ${longest} days, busiest week ${peak.count} contributions. Weekly contribution chart.`,
    glow: "drift",
    defs: `<linearGradient id="fill" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="${C.ink}" stop-opacity=".18"/><stop offset="1" stop-color="${C.ink}" stop-opacity="0"/></linearGradient>`,
    css: `@keyframes draw{from{stroke-dashoffset:1}to{stroke-dashoffset:0}}.draw{stroke-dasharray:1 1;animation:draw 2.6s cubic-bezier(.4,0,.2,1) .2s both}`,
    body: `<g class="rise">${stat(total.toLocaleString("en-US"), "CONTRIBUTIONS · LAST 12 MONTHS", 36, 86, 40)}</g>
<g class="rise" style="animation-delay:.15s">${stat(String(active), "ACTIVE DAYS", 36, 160, 26)}</g>
<g class="rise" style="animation-delay:.3s">${stat(String(longest), "BEST STREAK · DAYS", 146, 160, 26)}</g>
${grid}
<path class="fade" style="animation-delay:1.2s;animation-duration:1.6s" d="${area}" fill="url(#fill)"/>
<path id="line" class="draw" pathLength="1" d="${line}" fill="none" stroke="url(#tv)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
<g class="fade" style="animation-delay:2.4s"><circle class="fx ping" cx="${r(px)}" cy="${r(py)}" r="4" fill="${C.ash}"/><circle cx="${r(px)}" cy="${r(py)}" r="4" fill="${C.ash}" stroke="${C.bg}" stroke-width="1.5"/>
${mono(`PEAK ${peak.count}/WK`, { x: peakLabelX, y: py - 12, size: 9.5, ls: 0.8, fill: C.text2, anchor: "middle" })}</g>
<g class="motion"><circle r="3.2" fill="${C.text}" opacity="0"><animateMotion dur="9s" begin="3s" repeatCount="indefinite" calcMode="linear"><mpath xlink:href="#line"/></animateMotion><animate attributeName="opacity" dur="9s" begin="3s" repeatCount="indefinite" values="0;1;1;0" keyTimes="0;.04;.96;1"/></circle></g>
${months.join("")}`,
  });
}

function footer() {
  const w = 840;
  const h = 64;
  const period = 210;
  const wave = (y, amp) => {
    let d = `M${-period} ${y}q${period / 4} ${-amp} ${period / 2} 0`;
    for (let x = -period / 2; x < w + period; x += period / 2) d += `t${period / 2} 0`;
    return d;
  };
  return frame({
    w,
    h,
    title: "Thanks for stopping by",
    glow: false,
    dots: false,
    css: `@keyframes flow{to{transform:translateX(${period}px)}}@keyframes ebb{to{transform:translateX(-${period}px)}}
.flow{animation:flow 9s linear infinite}.ebb{animation:ebb 13s linear infinite}`,
    body: `<g clip-path="url(#card)" fill="none" stroke-width="1.5" stroke-linecap="round">
<g class="flow"><path d="${wave(34, 16)}" stroke="${C.ink}" stroke-opacity=".55"/></g>
<g class="ebb"><path d="${wave(34, -11)}" stroke="${C.ash}" stroke-opacity=".5"/></g>
</g>
<rect x="${w / 2 - 118}" y="15" width="236" height="34" rx="17" fill="${C.bg}" stroke="${C.line2}"/>
${display("thanks for stopping by", { x: w / 2, y: 40, size: 24, weight: "script", fill: C.text, anchor: "middle" })}`,
  });
}

/* ───────────────────────────── BUILD ──────────────────────────── */

async function contributions() {
  try {
    const res = await fetch(`https://github-contributions-api.jogruber.de/v4/${me.github}?y=last`, { signal: AbortSignal.timeout(20_000) });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const days = (await res.json()).contributions;
    if (!Array.isArray(days) || days.length < 60) throw new Error("unexpected payload");
    return days;
  } catch (err) {
    console.warn(`! contributions unavailable (${err.message}); keeping the existing activity.svg`);
    return null;
  }
}

const files = [
  ["hero.svg", hero()],
  ...headings.map((label) => [`h-${label.toLowerCase()}.svg`, heading(label)]),
  ...buttons.map((b, i) => [`btn-${b.slug}.svg`, button(b, i)]),
  ["profile.svg", profile()],
  ["now.svg", nowCard()],
  ["journey.svg", journeyCard()],
  ...stackCards(),
  ...projects.map((p, i) => [`project-${p.slug}.svg`, projectCard(p, i)]),
  ["footer.svg", footer()],
];
const days = await contributions();
if (days) files.push(["activity.svg", activity(days)]);

for (const [name, svg] of files) {
  await Bun.write(join(OUT, name), svg);
  console.log(`${name.padEnd(26)} ${(svg.length / 1024).toFixed(1)} kB`);
}
