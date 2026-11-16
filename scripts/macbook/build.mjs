// Fig: Dex Notch running on a MacBook Pro, drawn with the anatomy iso kit.
// run: node scripts/macbook/build.mjs  ->  components/dexnotch/macbook.svg
import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import * as k from "./kit/iso-kit.mjs";
import * as G from "./kit/lathe.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const OUT = join(HERE, "../../components/dexnotch/macbook.svg");

const WIDTH = 760;
const HEIGHT = 440;

// ---- world ---------------------------------------------------------------
const MAT = { x: -210, y: -138, w: 420, d: 278, r: 16 };
const MAT_H = 2.5;
const BASE = { x: -156, y: -110, w: 312, d: 221, r: 10 };
const FOOT_H = 1.2;
const DECK = 16; // top of the aluminium base
const HINGE = [0, -106, 15];
const OPEN = (108 * Math.PI) / 180; // lid angle from the base
const LID_T = 5;
const LID_H = 221;

const ev = [0, Math.cos(OPEN), Math.sin(OPEN)]; // up along the lid
const ex = [1, 0, 0];
const en = [0, Math.sin(OPEN), -Math.cos(OPEN)]; // out of the screen, toward the user
const facePt = (u, v, s = LID_T) => [HINGE[0] + ex[0] * u + ev[0] * v + en[0] * s, HINGE[1] + ev[1] * v + en[1] * s, HINGE[2] + ev[2] * v + en[2] * s];

const MUG = [182, 96];
const BRICK = { x: 176, y: 2, w: 26, d: 30, r: 5 };

const P = k.fitProjection(
  [
    ...k.boxCorners(MAT, -MAT_H, 0),
    facePt(-156, 0), facePt(156, 0), facePt(-156, LID_H), facePt(156, LID_H),
    [MUG[0], MUG[1], 42],
  ],
  WIDTH,
  HEIGHT,
  { pad: 6, azimuth: 58, elevation: 20 },
);

const at = (point) => k.iso(point, P);
const S = (paths, style) => k.solidSvg(paths, style);
const L = (d, style) => k.lineSvg(d, style);
const D = (points, style) => k.dotsSvg(points, style);
const depth = (x, y) => k.depthOf([x, y, 0], P);
const byDepth = (list, key = (p) => p) => [...list].sort((a, b) => depth(...key(a)) - depth(...key(b)));

// ---- desk ----------------------------------------------------------------
function desk() {
  const out = [`<path class="iso-halo" d="${k.haloOf(MAT, -MAT_H, MAT_H, P)}"/>`];
  out.push(S(k.slabOf(MAT, -MAT_H, MAT_H, P, 10, 0.8), { tone: "lo" }));
  out.push(L(k.planOutline(k.insetPlan(MAT, 6), 0, P, 10), { tone: "faint", dotted: true }));
  out.push(L(k.planOutline(k.insetPlan(MAT, 9), 0, P, 10), { tone: "faint" }));
  return out.join("");
}

// ---- laptop base ---------------------------------------------------------
const KEY_U = 19.4;
const KEY_GAP = 1.6;
const KEY_X0 = -14.5 * KEY_U / 2;
const KEY_Y0 = -100;
const KEY_H = 1.8;
const ROWS = [
  { d: 11, keys: [1.5, ...Array(12).fill(1), 1] },
  { d: 17.8, keys: [...Array(13).fill(1), 1.5] },
  { d: 17.8, keys: [1.5, ...Array(12).fill(1), 1] },
  { d: 17.8, keys: [1.75, ...Array(11).fill(1), 1.75] },
  { d: 17.8, keys: [2.25, ...Array(10).fill(1), 2.25] },
  { d: 17.8, keys: [1, 1, 1, 1.25, 5, 1.25, 1, "arrows"] },
];

function keyPlans() {
  const plans = [];
  let y = KEY_Y0;
  for (const row of ROWS) {
    let cursor = 0;
    for (const w of row.keys) {
      if (w === "arrows") {
        const half = (row.d - 1) / 2;
        const x = KEY_X0 + cursor * KEY_U + KEY_GAP / 2;
        const wide = KEY_U - KEY_GAP;
        plans.push({ x, y: y + row.d - half, w: wide, d: half, r: 1.2 }); // left
        plans.push({ x: x + KEY_U, y, w: wide, d: half, r: 1.2 }); // up
        plans.push({ x: x + KEY_U, y: y + row.d - half, w: wide, d: half, r: 1.2 }); // down
        plans.push({ x: x + 2 * KEY_U, y: y + row.d - half, w: wide, d: half, r: 1.2 }); // right
        cursor += 3;
        continue;
      }
      plans.push({ x: KEY_X0 + cursor * KEY_U + KEY_GAP / 2, y, w: w * KEY_U - KEY_GAP, d: row.d, r: row.d < 12 ? 1.2 : 1.8 });
      cursor += w;
    }
    y += row.d + KEY_GAP;
  }
  return plans;
}
const KEYS = keyPlans();
const WELL = { x: -147, y: -104, w: 294, d: 119, r: 5 };
const PAD = { x: -80, y: 24, w: 160, d: 86, r: 6 };
const FRONT_Y = BASE.y + BASE.d;
const SIDE_X = BASE.x + BASE.w;

function base() {
  const out = [];
  for (const [x, y] of byDepth(k.corners(BASE, 22))) {
    out.push(S(k.cylinder(x, y, 7, 0, FOOT_H, P, 24), { tone: "lo", crease: "none" }));
  }
  out.push(S(k.slabOf(BASE, FOOT_H, DECK - FOOT_H, P, 9, 1.4), { tone: "mid", inner: L(k.sideSeam(BASE, 5.5, P, 9), { tone: "faint" }) }));
  out.push(L(k.planOutline(k.insetPlan(BASE, 3), DECK, P, 9), { tone: "faint" }));
  // keyboard well and the glow the display throws on the deck
  const glow = Array.from({ length: 48 }, (_, i) => {
    const a = (i / 48) * Math.PI * 2;
    return at([Math.cos(a) * 140, -60 + Math.sin(a) * 52, DECK + 0.05]);
  });
  out.push(`<path d="${k.pathOf(glow, true)}" fill="url(#dn-deck-glow)" stroke="none"/>`);
  out.push(L(k.planOutline(WELL, DECK, P, 5), { tone: "lo" }));
  out.push(L(k.lineOnTop([-138, -107.5], [138, -107.5], DECK, P), { tone: "lo" })); // hinge vent
  out.push(L(k.lineOnTop([-132, -106.2], [132, -106.2], DECK, P), { tone: "faint" }));
  // speaker grilles
  for (const sx of [-1, 1]) {
    out.push(D(k.dotGrid(sx * 150.6 - 3.6, -96, 3, 38, 2.9, DECK, P).map((p) => p), { size: 0.3, tone: "lo" }));
  }
  // keys, back to front
  const sorted = byDepth(KEYS, (p) => [p.x + p.w / 2, p.y + p.d / 2]);
  for (const key of sorted) out.push(S(k.slabOf(key, DECK, KEY_H, P, 2, 0.3), { tone: "mid", crease: "faint" }));
  out.push(L(sorted.map((key) => k.planOutline(k.insetPlan(key, 2.1), DECK + KEY_H, P, 2)).join(""), { tone: "faint" }));
  // touch id key: a ring on the last key of the top row
  const touch = KEYS[13];
  out.push(L(k.ring(touch.x + touch.w / 2, touch.y + touch.d / 2, 3.2, DECK + KEY_H, P, 20), { tone: "lo" }));
  // trackpad
  out.push(S(k.slabOf(PAD, DECK, 0.5, P, 7, 0.2), { tone: "mid", crease: "faint" }));
  out.push(L(k.planOutline(k.insetPlan(PAD, 2.6), DECK + 0.5, P, 7), { tone: "faint" }));
  // front lip finger notch
  out.push(L(k.lineOnTop([-22, FRONT_Y - 0.6], [22, FRONT_Y - 0.6], DECK, P), { tone: "lo" }));
  // right side ports
  const port = (y, half, z0, z1, r = 1) =>
    k.pathOf(k.roundedPlan({ x: y - half, y: z0, w: half * 2, d: z1 - z0, r }, 4).map(([yy, zz]) => at([SIDE_X, yy, zz])), true);
  out.push(L(port(-66, 13, 8.5, 10.8, 0.6), { tone: "lo" })); // SD slot
  out.push(L(port(-26, 7.4, 6.4, 11.4, 1), { tone: "lo" })); // HDMI
  out.push(L(port(24, 4.8, 7.2, 10.4, 1.4), { tone: "lo" })); // USB-C
  out.push(D([at([SIDE_X, 92, 9])], { size: 0.5 })); // status dot
  return out.join("");
}

// ---- lid -----------------------------------------------------------------
function hinge() {
  const F = G.frameAlong([-88, HINGE[1] - 1, 14.4], [1, 0, 0]);
  return S(G.solidOf([[0, 4.2], [176, 4.2]], F, P), { tone: "lo" }) + [-40, 0, 40, 80, 120, 160].map((s) => L(G.arcOf(F, s + 8, 4.2, P), { tone: "faint" })).join("");
}

const LID_FRAME = G.frameOf(HINGE, en, ex, ev);
const LID_POLY = k.roundedPlan({ x: -156, y: 0, w: 312, d: LID_H, r: 10 }, 6);

// screen plane: local (lx, ly) with ly measured down from the top of the display
const SCREEN = { w: 300, h: 195, vTop: 207 };
const planePt = (lx, ly) => at(facePt(lx - SCREEN.w / 2, SCREEN.vTop - ly, LID_T + 0.04));
const [p00, p10, p01] = [planePt(0, 0), planePt(1, 0), planePt(0, 1)];
const MATRIX = `matrix(${[p10[0] - p00[0], p10[1] - p00[1], p01[0] - p00[0], p01[1] - p00[1], p00[0], p00[1]].map((n) => +n.toFixed(5)).join(" ")})`;

const T = 16; // seconds in one loop of the screen
const anim = (attr, steps, ease = true) => {
  const keyTimes = steps.map(([t]) => (t / T).toFixed(4)).join(";");
  const values = steps.map(([, v]) => v).join(";");
  const splines = steps.slice(1).map(() => (ease ? "0.32 0.72 0 1" : "0 0 1 1")).join(";");
  return `<animate attributeName="${attr}" dur="${T}s" repeatCount="indefinite" calcMode="spline" keyTimes="${keyTimes}" values="${values}" keySplines="${splines}"/>`;
};
// the notch pill grows from the hardware notch: idle -> ask -> answer -> idle -> mail -> idle
const STATES = { idle: [133, 34, 9], ask: [70, 160, 30], answer: [50, 200, 78], mail: [50, 200, 42] };
const timeline = (index) => {
  const s = STATES;
  return [
    [0, s.idle[index]], [1.2, s.idle[index]], [1.9, s.ask[index]], [5.2, s.ask[index]], [5.9, s.answer[index]], [10, s.answer[index]],
    [10.7, s.idle[index]], [11.6, s.idle[index]], [12.3, s.mail[index]], [14.4, s.mail[index]], [15.1, s.idle[index]], [T, s.idle[index]],
  ];
};
const fade = (...pairs) => anim("opacity", [[0, 0], ...pairs.flatMap(([a, b]) => [[a, 0], [b, 1]]), [T, 0]], false);
const show = (from, to, fadeIn = 0.25, fadeOut = 0.3) =>
  anim("opacity", [[0, 0], [from, 0], [from + fadeIn, 1], [to, 1], [to + fadeOut, 0], [T, 0]], false);

function screen() {
  const stars = Array.from({ length: 26 }, (_, i) => {
    const x = ((i * 97) % 293) + 3;
    const y = ((i * 53) % 130) + 12;
    return `<circle cx="${x}" cy="${y}" r="${i % 5 === 0 ? 0.7 : 0.4}" fill="#fff" opacity="${0.25 + (i % 4) * 0.12}"/>`;
  }).join("");
  const dock = Array.from({ length: 8 }, (_, i) => `<rect x="${89 + i * 14.6}" y="178.4" width="10.4" height="10.4" rx="2.6" fill="${i === 3 ? "#ffb059" : "#fff"}" opacity="${i === 3 ? 0.95 : 0.16 + (i % 3) * 0.05}"/>`).join("");
  const menu = ["Finder", "File", "Edit", "View", "Go", "Window"]
    .map((label, i) => `<text x="${17 + [0, 25, 38, 50, 63, 73][i]}" y="7.1" font-size="4.3" fill="#fff" opacity="${i ? 0.6 : 0.95}" font-weight="${i ? 400 : 700}">${label}</text>`)
    .join("");
  const [x0, w0, h0] = [133, 34, 9];
  return `
<g transform="${MATRIX}" font-family="-apple-system,'SF Pro Text','Helvetica Neue',Arial,sans-serif">
  <defs>
    <linearGradient id="dn-wp" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#090b17"/><stop offset=".6" stop-color="#1d1733"/><stop offset="1" stop-color="#4a2a3a"/></linearGradient>
    <radialGradient id="dn-horizon" cx=".5" cy="1" r=".75"><stop offset="0" stop-color="#ffb059" stop-opacity=".5"/><stop offset=".55" stop-color="#ffb059" stop-opacity=".08"/><stop offset="1" stop-color="#ffb059" stop-opacity="0"/></radialGradient>
    <clipPath id="dn-display"><rect x="0" y="0" width="${SCREEN.w}" height="${SCREEN.h}" rx="2.4"/></clipPath>
    <clipPath id="dn-type"><rect x="62" y="15" height="12" width="0">${anim("width", [[0, 0], [2.5, 0], [4.9, 130], [10, 130], [10.7, 0], [T, 0]], false)}</rect></clipPath>
  </defs>
  <rect x="-2.4" y="-3.4" width="${SCREEN.w + 4.8}" height="${SCREEN.h + 6.2}" rx="5" fill="#050506"/>
  <g clip-path="url(#dn-display)">
    <rect width="${SCREEN.w}" height="${SCREEN.h}" fill="url(#dn-wp)"/>
    <rect width="${SCREEN.w}" height="${SCREEN.h}" fill="url(#dn-horizon)"/>
    ${stars}
    <rect width="${SCREEN.w}" height="10" fill="#000" opacity=".38"/>
    ${menu}
    <circle cx="283" cy="5" r="1.3" fill="#fff" opacity=".55"/><rect x="287" y="3.6" width="8" height="2.8" rx="1" fill="#fff" opacity=".55"/>
    <rect x="84" y="176.2" width="132" height="14.8" rx="5" fill="#fff" opacity=".1" stroke="#fff" stroke-opacity=".12" stroke-width=".4"/>
    ${dock}
    <!-- hardware notch -->
    <path d="M${x0} -1 H${x0 + w0} V${h0 - 4} Q${x0 + w0} ${h0} ${x0 + w0 - 4} ${h0} H${x0 + 4} Q${x0} ${h0} ${x0} ${h0 - 4} Z" fill="#000"/>
    <circle cx="150" cy="3.3" r="1.1" fill="#16161a"/><circle cx="150" cy="3.3" r=".45" fill="#2b3a52"/>
    <!-- dex notch -->
    <rect y="-14" rx="10" fill="#000" stroke="#fff" stroke-opacity=".14" stroke-width=".4" x="${x0}" width="${w0}" height="${h0 + 14}">
      ${anim("x", timeline(0))}${anim("width", timeline(1))}${anim("height", timeline(2).map(([t, v]) => [t, v + 14]))}
    </rect>
    <g opacity="0">${show(1.9, 9.6, 0.35, 0.3)}
      <circle cx="64" cy="9.2" r="2" fill="#ffb059"/><text x="70" y="11" font-size="5.2" fill="#fff" opacity=".6">claude · subscription</text>
      <text x="236" y="11" font-size="4.6" fill="#fff" opacity=".38" text-anchor="end">⇥ model   esc close</text>
    </g>
    <g opacity="0">${show(1.9, 2.6, 0.2, 0.2)}<text x="62" y="23.8" font-size="8" fill="#fff" opacity=".4">Ask claude…</text></g>
    <g opacity="0">${show(2.3, 9.6, 0.2, 0.3)}
      <g clip-path="url(#dn-type)"><text x="62" y="23.8" font-size="8" fill="#fff">What did I decide about auth?</text></g>
      <rect x="60.6" y="16.4" width="1" height="9" fill="#ffb059" opacity="0">${anim("opacity", [[0, 0], [2.3, 1], [4.9, 1], [5.2, 0], [T, 0]], false)}</rect>
    </g>
    <g opacity="0">${show(6.0, 9.6, 0.35, 0.3)}<text x="62" y="43" font-size="7.8" fill="#fff">OAuth 2.1 with PKCE, decided Nov 12.</text></g>
    <g opacity="0">${show(6.5, 9.6, 0.35, 0.3)}<text x="62" y="54" font-size="5.6" fill="#fff" opacity=".62">From 3 notes: claude-code, codex, chatgpt</text></g>
    <g opacity="0">${show(7.0, 9.6, 0.35, 0.3)}<text x="62" y="68" font-size="5.2" fill="#ffb059">↩ open note      ⌘↩ summarize</text></g>
    <g opacity="0">${show(12.3, 14.1, 0.35, 0.3)}
      <rect x="62" y="8.2" width="9" height="6.6" rx="1.2" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width=".6"/><path d="M62.5 9 L66.5 12.2 L70.5 9" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width=".6"/>
      <text x="76" y="13.8" font-size="5.4" fill="#fff" opacity=".62">Gmail · Priya Rao</text>
      <text x="62" y="26.4" font-size="7.4" fill="#fff">Interview moved to Thursday 3:00 PM</text>
      <text x="62" y="36.4" font-size="5.2" fill="#ffb059">Open ⌥↩      Reply      Not important</text>
    </g>
  </g>
</g>`;
}

function lid() {
  const paths = G.prismOf(LID_FRAME, LID_POLY, 0, LID_T, P);
  const out = [`<path class="iso-halo" d="${k.haloOf(BASE, FOOT_H, 0.1, P)}" style="opacity:0"/>`];
  out.push(S(paths, { tone: "mid" }));
  // inner bezel line and the screen
  const ring = (inset) => k.pathOf(k.roundedPlan({ x: -156 + inset, y: inset, w: 312 - 2 * inset, d: LID_H - 2 * inset, r: Math.max(2, 10 - inset) }, 6).map(([u, v]) => at(facePt(u, v, LID_T + 0.02))), true);
  out.push(L(ring(2.2), { tone: "faint" }));
  out.push(screen());
  // thin highlight on the lid's top edge
  out.push(L(k.pathOf([at(facePt(-148, LID_H - 0.5, LID_T + 0.03)), at(facePt(148, LID_H - 0.5, LID_T + 0.03))]), { tone: "lo" }));
  // glass glint across the screen
  const glint = [[18, 6], [64, 6], [30, 190], [-16, 190]].map(([a, b]) => planePt(a, b));
  out.push(`<path d="${k.pathOf(glint, true)}" fill="#fff" opacity=".035" stroke="none"/>`);
  return out.join("");
}

// ---- things on the desk ---------------------------------------------------
function brickAndCable() {
  const out = [];
  out.push(`<path class="iso-halo" d="${k.haloOf(BRICK, 0, 0.1, P)}" style="filter:blur(3px)"/>`);
  out.push(S(k.slabOf(BRICK, 0, 13, P, 4, 0.8), { tone: "mid" }));
  out.push(L(k.planOutline(k.insetPlan(BRICK, 3.5), 13, P, 4), { tone: "faint" }));
  out.push(D([at([BRICK.x + 7, BRICK.y + 7, 13]), at([BRICK.x + BRICK.w - 7, BRICK.y + 7, 13])], { size: 0.45 }));
  out.push(S(k.slabOf({ x: SIDE_X - 1, y: 18.4, w: 11, d: 11.2, r: 2.4 }, 3.4, 9.2, P, 3, 0.4), { tone: "lo" })); // plug on the USB-C port
  const route = [[SIDE_X + 10, 24, 8.6], [SIDE_X + 12, 24, 6], [SIDE_X + 13, 26.5, 1.8], [BRICK.x - 6, 27.5, 1.8]];
  out.push(k.wireSvg(at(route[0]), at(route[route.length - 1]), { via: route.slice(1, -1).map(at), tone: "mid", ends: "none" }));
  out.push(S(k.slabOf({ x: BRICK.x - 6, y: 22.5, w: 6, d: 10, r: 1.6 }, 0.6, 6, P, 2, 0.3), { tone: "lo" }));
  return out.join("");
}

function mug() {
  const [x, y] = MUG;
  const out = [`<path class="iso-halo" d="${k.haloOf({ x: x - 26, y: y - 26, w: 52, d: 52, r: 26 }, 0, 0.1, P)}" style="filter:blur(3px)"/>`];
  out.push(S(k.slabOf({ x: x + 19, y: y - 3.4, w: 13, d: 6.8, r: 2 }, 24, 4, P, 3), { tone: "mid", crease: "none" }));
  out.push(S(k.slabOf({ x: x + 19, y: y - 3.4, w: 13, d: 6.8, r: 2 }, 7, 4, P, 3), { tone: "mid", crease: "none" }));
  out.push(S(k.slabOf({ x: x + 28.6, y: y - 3.4, w: 4.4, d: 6.8, r: 1.6 }, 7, 21, P, 3), { tone: "mid", crease: "none" }));
  out.push(S(k.cylinder(x, y, 22, 0, 36, P, 48, 1), { tone: "hi", crease: "lo" }));
  out.push(L(k.ring(x, y, 19.4, 36, P, 48), { tone: "lo" }));
  out.push(`<path d="${k.ring(x, y, 17.6, 33.6, P, 40)}" fill="#ffb059" opacity=".16" stroke="none"/>`);
  out.push(L(k.sideArc(x, y, 22, 28, P, 24) + k.sideArc(x, y, 22, 6, P, 24), { tone: "faint" }));
  return out.join("");
}

// ---- assemble ---------------------------------------------------------------
const defs = `<defs><radialGradient id="dn-deck-glow"><stop offset="0" stop-color="#ffb059" stop-opacity=".16"/><stop offset="1" stop-color="#ffb059" stop-opacity="0"/></radialGradient></defs>`;
const svg = k.figureSvg({
  width: WIDTH,
  height: HEIGHT,
  label:
    "A MacBook Pro open on a desk mat beside a charger and a mug. On its screen the notch widens into the Dex Notch panel: a question typed into it, an answer that cites three saved notes, and later a short email alert, before folding back into the notch.",
  body: [defs, desk(), base(), hinge(), lid(), brickAndCable(), mug()],
});

writeFileSync(OUT, svg);
writeFileSync(OUT.replace(/\.svg$/, "-svg.ts"), `// generated by scripts/macbook/build.mjs; do not edit\nexport const MAC_SVG = ${JSON.stringify(svg)}\n`);
console.log("wrote", OUT, (svg.length / 1024).toFixed(0) + " KB");
