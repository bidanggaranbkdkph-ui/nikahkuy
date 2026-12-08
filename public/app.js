/* nikahkuy — bundel klien Cloudflare Workers + D1 SQLite (44 tema) */
(function () {
'use strict';
var __mods = {}, __cache = {}, __busy = {};
function __def(id, f) { __mods[id] = f; }
function __req(id) {
  if (__cache[id]) return __cache[id];
  if (__busy[id]) throw new Error('Impor melingkar: ' + id);
  var f = __mods[id]; if (!f) throw new Error('Modul tidak ditemukan: ' + id);
  __busy[id] = true; var exp = f(__req); __busy[id] = false;
  __cache[id] = exp; return exp;
}
window.__ikrar = { req: __req };
__def('backdrop', function (__req) {
// Ilustrasi latar aplikasi: dekorasi pelaminan (gapura bunga, tirai, lampu gantung, kursi pengantin)
// dengan karpet merah di depannya. Digambar sebagai SVG prosedural (tanpa file gambar), lalu ditampilkan
// samar-samar di belakang halaman lewat CSS (.app-bg). Hasilnya deterministik (seed tetap).

const C = {
  gold: '#c9a35a', gold2: '#e6c98f', goldD: '#9a7434',
  ivory: '#f8f0e3', cream: '#efe0c6',
  drape: '#f6e6e8', drapeD: '#d9b9c2',
  leaf: '#6f9168', leafD: '#4c6c48',
  red: '#a3122d', redL: '#c9213f', redD: '#6c0a1d',
};
const ROSES = [
  ['#f2b8c6', '#fad6de', '#b9566f'], // blush
  ['#d9728f', '#eea0b5', '#8f3552'], // rose
  ['#fff7f2', '#ffffff', '#d8c2b7'], // putih
  ['#f4c9aa', '#f9dfcb', '#bf8a62'], // peach
  ['#f7ecd9', '#fffaf1', '#cbb189'], // gading
];

function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const f1 = (n) => Math.round(n * 10) / 10;

function pelaminanSVG() {
  const R = rng(20261208);
  const pick = (arr) => arr[Math.floor(R() * arr.length)];
  const out = [];

  const rose = (x, y, r, col = pick(ROSES)) => {
    const [b, l, d] = col;
    out.push(`<g transform="translate(${f1(x)} ${f1(y)})"><circle r="${f1(r)}" fill="${b}"/><circle cx="${f1(-r * 0.12)}" cy="${f1(-r * 0.12)}" r="${f1(r * 0.66)}" fill="${l}"/>`
      + `<path d="M${f1(-r * 0.38)} ${f1(r * 0.08)}a${f1(r * 0.4)} ${f1(r * 0.4)} 0 1 1 ${f1(r * 0.58)} ${f1(r * 0.26)}M${f1(-r * 0.14)} ${f1(-r * 0.06)}a${f1(r * 0.2)} ${f1(r * 0.2)} 0 1 1 ${f1(r * 0.24)} ${f1(r * 0.12)}" fill="none" stroke="${d}" stroke-width="${f1(Math.max(0.8, r * 0.11))}" stroke-linecap="round"/></g>`);
  };
  const leaf = (x, y, len, ang, col = R() < 0.5 ? C.leaf : C.leafD) => {
    out.push(`<path d="M0 0Q${f1(len * 0.5)} ${f1(-len * 0.34)} ${f1(len)} 0Q${f1(len * 0.5)} ${f1(len * 0.34)} 0 0Z" fill="${col}" transform="translate(${f1(x)} ${f1(y)}) rotate(${f1(ang)})"/>`);
  };
  // Rangkaian bunga berbentuk elips: daun di tepi, bunga di tengah, bunga kecil (baby's breath) di sela.
  const cluster = (cx, cy, rx, ry, n, s = 1) => {
    for (let i = 0; i < Math.round(n * 0.9); i++) {
      const a = R() * Math.PI * 2;
      leaf(cx + Math.cos(a) * rx * 0.75, cy + Math.sin(a) * ry * 0.75, (14 + R() * 12) * s, (a * 180) / Math.PI + (R() - 0.5) * 30);
    }
    const fl = [];
    for (let i = 0; i < n; i++) {
      const a = R() * Math.PI * 2, d = Math.sqrt(R());
      fl.push([cx + Math.cos(a) * rx * d, cy + Math.sin(a) * ry * d, (8 + R() * 9) * s]);
    }
    fl.sort((p, q) => p[1] - q[1]).forEach(([x, y, r]) => rose(x, y, r));
    for (let i = 0; i < n * 0.6; i++) {
      const a = R() * Math.PI * 2, d = 0.4 + R() * 0.7;
      out.push(`<circle cx="${f1(cx + Math.cos(a) * rx * d)}" cy="${f1(cy + Math.sin(a) * ry * d)}" r="${f1((1.6 + R() * 1.6) * s)}" fill="#fffdf8"/>`);
    }
  };
  // Lampu gantung kristal.
  const chandelier = (x, top, s) => {
    const y = top + 70 * s;
    out.push(`<path d="M${x} ${top}V${f1(y - 34 * s)}" stroke="${C.goldD}" stroke-width="${f1(2 * s)}"/>`);
    out.push(`<ellipse cx="${x}" cy="${f1(y)}" rx="${f1(64 * s)}" ry="${f1(12 * s)}" fill="none" stroke="${C.gold}" stroke-width="${f1(3 * s)}"/>`);
    out.push(`<ellipse cx="${x}" cy="${f1(y - 22 * s)}" rx="${f1(36 * s)}" ry="${f1(8 * s)}" fill="none" stroke="${C.gold}" stroke-width="${f1(2.4 * s)}"/>`);
    out.push(`<path d="M${f1(x - 64 * s)} ${f1(y)}Q${x} ${f1(y + 46 * s)} ${f1(x + 64 * s)} ${f1(y)}" fill="none" stroke="${C.gold}" stroke-width="${f1(2 * s)}"/>`);
    for (let i = 0; i <= 8; i++) {
      const px = x - 60 * s + (120 * s * i) / 8;
      const py = y + Math.sin((i / 8) * Math.PI) * 20 * s;
      const len = (16 + Math.sin((i / 8) * Math.PI) * 20) * s;
      out.push(`<path d="M${f1(px)} ${f1(py)}v${f1(len)}" stroke="#fffaf0" stroke-width="${f1(1.4 * s)}"/><circle cx="${f1(px)}" cy="${f1(py + len + 3 * s)}" r="${f1(3.2 * s)}" fill="#fffaf0"/>`);
    }
    [-64, -36, 0, 36, 64].forEach((dx, k) => {
      const cy = (k % 2 ? y - 22 * s : y) - 12 * s;
      out.push(`<circle cx="${f1(x + dx * s)}" cy="${f1(cy)}" r="${f1(18 * s)}" fill="url(#lamp)"/><rect x="${f1(x + dx * s - 2.5 * s)}" y="${f1(cy)}" width="${f1(5 * s)}" height="${f1(10 * s)}" fill="#fffaf0"/>`);
    });
  };
  // Kursi berukir (dipakai untuk kursi pengantin dan kursi orang tua).
  const seat = (cx, base, w, h, s = 1) => {
    const x0 = cx - w / 2, x1 = cx + w / 2, top = base - h;
    const back = `M${f1(x0 + 10 * s)} ${f1(base - 40 * s)}C${f1(x0 - 4 * s)} ${f1(top + 70 * s)} ${f1(x0 + 40 * s)} ${f1(top + 28 * s)} ${f1(cx - w * 0.22)} ${f1(top + 28 * s)}`
      + `C${f1(cx - w * 0.14)} ${f1(top - 6 * s)} ${f1(cx + w * 0.14)} ${f1(top - 6 * s)} ${f1(cx + w * 0.22)} ${f1(top + 28 * s)}`
      + `C${f1(x1 - 40 * s)} ${f1(top + 28 * s)} ${f1(x1 + 4 * s)} ${f1(top + 70 * s)} ${f1(x1 - 10 * s)} ${f1(base - 40 * s)}Z`;
    out.push(`<path d="${back}" fill="url(#cushion)" stroke="${C.gold}" stroke-width="${f1(6 * s)}"/>`);
    out.push(`<path d="${back}" fill="none" stroke="${C.gold2}" stroke-width="${f1(1.6 * s)}" transform="translate(${f1(cx)} ${f1(base - 40 * s)}) scale(.86) translate(${f1(-cx)} ${f1(-(base - 40 * s))})"/>`);
    for (let r = 0; r < 3; r++) {
      for (let c = -2; c <= 2; c++) {
        out.push(`<circle cx="${f1(cx + c * w * 0.13 + (r % 2 ? w * 0.065 : 0))}" cy="${f1(top + 52 * s + r * 22 * s)}" r="${f1(2.2 * s)}" fill="${C.gold}"/>`);
      }
    }
    out.push(`<path d="M${f1(cx - 14 * s)} ${f1(top + 4 * s)}q${f1(14 * s)} ${f1(-26 * s)} ${f1(28 * s)} 0q${f1(-14 * s)} ${f1(-8 * s)} ${f1(-28 * s)} 0z" fill="${C.gold}"/>`);
    out.push(`<rect x="${f1(x0 + 4 * s)}" y="${f1(base - 46 * s)}" width="${f1(w - 8 * s)}" height="${f1(30 * s)}" rx="${f1(12 * s)}" fill="${C.ivory}" stroke="${C.gold}" stroke-width="${f1(3 * s)}"/>`);
    out.push(`<rect x="${f1(x0 + 10 * s)}" y="${f1(base - 18 * s)}" width="${f1(w - 20 * s)}" height="${f1(10 * s)}" fill="${C.gold}"/>`);
    [x0 - 2 * s, x1 + 2 * s].forEach((ax) => out.push(`<circle cx="${f1(ax)}" cy="${f1(base - 48 * s)}" r="${f1(17 * s)}" fill="${C.cream}" stroke="${C.gold}" stroke-width="${f1(4 * s)}"/><circle cx="${f1(ax)}" cy="${f1(base - 48 * s)}" r="${f1(6 * s)}" fill="${C.gold}"/>`));
    [x0 + 16 * s, x1 - 16 * s].forEach((lx) => out.push(`<path d="M${f1(lx)} ${f1(base - 8 * s)}q${f1((lx < cx ? -6 : 6) * s)} ${f1(10 * s)} 0 ${f1(16 * s)}" fill="none" stroke="${C.goldD}" stroke-width="${f1(4 * s)}" stroke-linecap="round"/>`));
  };
  // Tiang bunga (standing flower) dengan vas emas.
  const stand = (x, base, h, s) => {
    out.push(`<path d="M${f1(x - 16 * s)} ${f1(base)}h${f1(32 * s)}l${f1(-8 * s)} ${f1(-12 * s)}h${f1(-16 * s)}z" fill="${C.goldD}"/>`);
    out.push(`<rect x="${f1(x - 5 * s)}" y="${f1(base - h)}" width="${f1(10 * s)}" height="${f1(h - 10 * s)}" fill="${C.gold}"/>`);
    out.push(`<path d="M${f1(x - 22 * s)} ${f1(base - h)}q${f1(22 * s)} ${f1(30 * s)} ${f1(44 * s)} 0z" fill="${C.gold}"/>`);
    cluster(x, base - h - 30 * s, 62 * s, 46 * s, 22, s);
  };
  // Lentera lilin di sisi karpet.
  const lantern = (x, base, s) => {
    out.push(`<circle cx="${f1(x)}" cy="${f1(base - 46 * s)}" r="${f1(34 * s)}" fill="url(#lamp)"/>`);
    out.push(`<rect x="${f1(x - 2 * s)}" y="${f1(base - 30 * s)}" width="${f1(4 * s)}" height="${f1(30 * s)}" fill="${C.goldD}"/>`);
    out.push(`<rect x="${f1(x - 12 * s)}" y="${f1(base - 66 * s)}" width="${f1(24 * s)}" height="${f1(36 * s)}" rx="${f1(3 * s)}" fill="rgba(255,248,235,.55)" stroke="${C.gold}" stroke-width="${f1(2.5 * s)}"/>`);
    out.push(`<path d="M${f1(x - 15 * s)} ${f1(base - 66 * s)}l${f1(15 * s)} ${f1(-14 * s)}l${f1(15 * s)} ${f1(14 * s)}z" fill="${C.gold}"/>`);
    out.push(`<ellipse cx="${f1(x)}" cy="${f1(base - 44 * s)}" rx="${f1(3.5 * s)}" ry="${f1(6 * s)}" fill="#ffd27a"/>`);
    cluster(x + (x < 800 ? -18 : 18) * s, base - 8 * s, 22 * s, 12 * s, 6, s * 0.8);
  };

  // ------------------------------------------------------------- latar & cahaya
  out.push(`<ellipse cx="800" cy="390" rx="720" ry="420" fill="url(#glow)"/>`);

  // ------------------------------------------------------------- panel gapura (gebyok)
  const arch = (x0, x1, top, base) => {
    const r = (x1 - x0) / 2;
    return `M${x0} ${base}V${top + r}A${r} ${r} 0 0 1 ${x1} ${top + r}V${base}Z`;
  };
  const panels = [[250, 420, 300], [1180, 1350, 300], [430, 560, 220], [1040, 1170, 220]];
  panels.forEach(([a, b, t]) => {
    out.push(`<path d="${arch(a, b, t, 650)}" fill="url(#panel)" stroke="${C.gold}" stroke-width="5"/>`);
    out.push(`<path d="${arch(a + 16, b - 16, t + 16, 636)}" fill="url(#lattice)" stroke="${C.gold2}" stroke-width="2"/>`);
  });
  out.push(`<path d="${arch(570, 1030, 130, 650)}" fill="url(#panel)" stroke="${C.gold}" stroke-width="7"/>`);
  out.push(`<path d="${arch(598, 1002, 158, 636)}" fill="url(#lattice)" stroke="${C.gold2}" stroke-width="2.5"/>`);
  out.push(`<path d="${arch(636, 964, 196, 636)}" fill="url(#silk)"/>`);

  // ------------------------------------------------------------- tirai atas & samping
  [[-60, 560], [520, 1080], [1040, 1660]].forEach(([a, b]) => {
    const m = (a + b) / 2;
    out.push(`<path d="M${a} -10H${b}V28Q${m} 190 ${a} 28Z" fill="url(#drapeH)"/>`);
    [70, 110, 150].forEach((sag) => out.push(`<path d="M${a + 20} 24Q${m} ${sag} ${b - 20} 24" fill="none" stroke="${C.drapeD}" stroke-width="2.5" opacity=".7"/>`));
    out.push(`<path d="M${a} 26Q${m} 192 ${b} 26" fill="none" stroke="${C.gold}" stroke-width="3"/>`);
  });
  const curtain = (side) => {
    const k = side === 'L' ? 1 : -1, X = side === 'L' ? 0 : 1600;
    const p = (x) => f1(X + k * x);
    out.push(`<path d="M${p(-20)} -10H${p(250)}C${p(230)} 160 ${p(140)} 330 ${p(150)} 440C${p(160)} 560 ${p(270)} 640 ${p(290)} 760H${p(-20)}Z" fill="url(#drapeV)"/>`);
    [40, 85, 125].forEach((x, i) => out.push(`<path d="M${p(x + 40)} 0C${p(x + 30)} 160 ${p(x - 10 + i * 6)} 330 ${p(x + 20)} 440S${p(x + 70 + i * 20)} 650 ${p(x + 90 + i * 25)} 760" fill="none" stroke="${C.drapeD}" stroke-width="3" opacity=".75"/>`));
    out.push(`<ellipse cx="${p(150)}" cy="440" rx="26" ry="12" fill="${C.gold}"/>`);
    cluster(X + k * 160, 432, 38, 30, 12, 0.9);
  };
  curtain('L'); curtain('R');

  // ------------------------------------------------------------- lampu tali & lampu gantung
  [[90, 560, 210], [560, 1040, 250], [1040, 1510, 210]].forEach(([a, b, sag]) => {
    const n = 16;
    out.push(`<path d="M${a} 150Q${(a + b) / 2} ${sag + 40} ${b} 150" fill="none" stroke="${C.goldD}" stroke-width="1.4" opacity=".7"/>`);
    for (let i = 1; i < n; i++) {
      const t = i / n, x = a + (b - a) * t, y = (1 - t) * (1 - t) * 150 + 2 * (1 - t) * t * (sag + 40) + t * t * 150;
      out.push(`<circle cx="${f1(x)}" cy="${f1(y)}" r="9" fill="url(#lamp)"/><circle cx="${f1(x)}" cy="${f1(y)}" r="2.4" fill="#fff6dc"/>`);
    }
  });
  chandelier(470, 0, 1.05);
  chandelier(1130, 0, 1.05);

  // ------------------------------------------------------------- gapura bunga mengikuti lengkung utama
  const cx0 = 800, cy0 = 360, ra = 232;
  for (let deg = 180; deg <= 360; deg += 7) {
    const a = (deg * Math.PI) / 180;
    const x = cx0 + Math.cos(a) * ra, y = cy0 + Math.sin(a) * ra;
    leaf(x, y, 24, deg + 90 + (R() - 0.5) * 50);
    leaf(x, y, 20, deg - 90 + (R() - 0.5) * 50);
  }
  for (let deg = 180; deg <= 360; deg += 5.5) {
    const a = (deg * Math.PI) / 180;
    rose(cx0 + Math.cos(a) * ra + (R() - 0.5) * 10, cy0 + Math.sin(a) * ra + (R() - 0.5) * 10, 11 + R() * 8);
  }
  for (let y = 380; y <= 560; y += 18) {
    const sz = 1 - (y - 380) / 300;
    [568, 1032].forEach((x) => { leaf(x, y, 22 * sz + 8, x < 800 ? 160 : 20); rose(x + (R() - 0.5) * 12, y, (10 + R() * 7) * sz + 3); });
  }
  cluster(800, 126, 92, 44, 30, 1.15);
  cluster(568, 600, 60, 46, 22, 1);
  cluster(1032, 600, 60, 46, 22, 1);
  panels.forEach(([a, b, t]) => cluster((a + b) / 2, t + 6, (b - a) * 0.38, 26, 12, 0.85));

  // ------------------------------------------------------------- panggung, rok panggung, tangga
  out.push(`<path d="M200 640H1400L1450 690H150Z" fill="url(#stage)"/>`);
  out.push(`<rect x="150" y="690" width="1300" height="44" fill="${C.ivory}"/>`);
  let sk = 'M150 694';
  for (let x = 150; x < 1450; x += 52) sk += `Q${x + 26} 742 ${x + 52} 694`;
  out.push(`<path d="${sk}V690H150Z" fill="${C.drape}" stroke="${C.drapeD}" stroke-width="2"/>`);
  out.push(`<path d="M150 690H1450" stroke="${C.gold}" stroke-width="5"/>`);
  out.push(`<path d="M150 734H1450" stroke="${C.gold}" stroke-width="3"/>`);
  out.push(`<path d="M590 734H1010L1030 760H570Z" fill="${C.ivory}" stroke="${C.gold}" stroke-width="2"/>`);
  out.push(`<path d="M570 760H1030V772H570Z" fill="${C.cream}"/>`);
  out.push(`<path d="M560 772H1040L1060 796H540Z" fill="${C.ivory}" stroke="${C.gold}" stroke-width="2"/>`);
  out.push(`<path d="M540 796H1060V808H540Z" fill="${C.cream}"/>`);

  // ------------------------------------------------------------- tiang bunga & rangkaian depan panggung
  stand(270, 690, 210, 1.05);
  stand(1330, 690, 210, 1.05);
  for (let x = 190; x <= 560; x += 46) cluster(x, 684, 30, 16, 6, 0.8);
  for (let x = 1040; x <= 1410; x += 46) cluster(x, 684, 30, 16, 6, 0.8);

  // ------------------------------------------------------------- kursi orang tua & kursi pengantin
  seat(470, 676, 110, 150, 0.62);
  seat(1130, 676, 110, 150, 0.62);
  seat(800, 678, 300, 220, 1);
  cluster(800, 446, 46, 18, 10, 0.75);

  // ------------------------------------------------------------- karpet merah
  const carpet = 'M735 672H865L912 690L936 808L1230 1010H370L664 808L688 690Z';
  out.push(`<path d="${carpet}" fill="url(#carpet)"/>`);
  out.push(`<path d="M735 672L688 690L664 808L370 1010M865 672L912 690L936 808L1230 1010" fill="none" stroke="${C.gold}" stroke-width="5"/>`);
  out.push(`<path d="M748 676L704 692L682 808L420 1010M852 676L896 692L918 808L1180 1010" fill="none" stroke="${C.gold2}" stroke-width="1.6" opacity=".8"/>`);
  [[690, 912], [734, 924], [760, 928], [772, 930], [796, 934]].forEach(([y]) => {
    const w = 116 + (y - 690) * 0.42;
    out.push(`<path d="M${f1(800 - w)} ${y}H${f1(800 + w)}" stroke="${C.redD}" stroke-width="3" opacity=".55"/>`);
  });
  for (let i = 0; i < 6; i++) {
    const y = 840 + i * 30, w = 136 + (y - 808) * 1.35;
    out.push(`<path d="M${f1(800 - w * 0.55)} ${y}H${f1(800 + w * 0.55)}" stroke="${C.redL}" stroke-width="${f1(1 + i * 0.3)}" opacity=".35"/>`);
  }
  for (let i = 0; i < 70; i++) {
    const t = Math.pow(R(), 0.7), y = 700 + t * 300;
    const half = y < 808 ? 120 : 136 + (y - 808) * 1.35;
    const x = 800 + (R() * 2 - 1) * half * 0.9, s = 0.6 + t * 1.8;
    const col = pick(['#f2b8c6', '#fff3ee', '#e98aa3', '#f7d1da']);
    out.push(`<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="${f1(4.2 * s)}" ry="${f1(2.4 * s)}" fill="${col}" transform="rotate(${f1(R() * 180)} ${f1(x)} ${f1(y)})" opacity=".9"/>`);
  }

  // ------------------------------------------------------------- lentera & buket di sisi karpet
  [[840, 0.8], [905, 1.05], [985, 1.35]].forEach(([y, s]) => {
    const lx = 664 - (y - 808) * (294 / 202) - 46 * s, rx = 1600 - lx;
    lantern(lx, y, s);
    lantern(rx, y, s);
  });

  const defs = `<defs>
    <radialGradient id="glow" cx=".5" cy=".45" r=".5"><stop offset="0" stop-color="#ffe9c2" stop-opacity=".9"/><stop offset=".55" stop-color="#f6d6b8" stop-opacity=".35"/><stop offset="1" stop-color="#f6d6b8" stop-opacity="0"/></radialGradient>
    <radialGradient id="lamp"><stop offset="0" stop-color="#fff3cf" stop-opacity=".95"/><stop offset=".4" stop-color="#ffd98a" stop-opacity=".45"/><stop offset="1" stop-color="#ffd98a" stop-opacity="0"/></radialGradient>
    <linearGradient id="panel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${C.ivory}"/><stop offset="1" stop-color="${C.cream}"/></linearGradient>
    <linearGradient id="silk" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#f3d7dd"/><stop offset=".5" stop-color="#fbeef0"/><stop offset="1" stop-color="#f3d7dd"/></linearGradient>
    <linearGradient id="drapeH" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fbf1f2"/><stop offset="1" stop-color="${C.drape}"/></linearGradient>
    <linearGradient id="drapeV" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${C.drapeD}"/><stop offset=".45" stop-color="#fbeff1"/><stop offset="1" stop-color="${C.drape}"/></linearGradient>
    <linearGradient id="cushion" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fbf3e6"/><stop offset="1" stop-color="#ead7b8"/></linearGradient>
    <linearGradient id="stage" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ecdcc2"/><stop offset="1" stop-color="#f8efe1"/></linearGradient>
    <linearGradient id="carpet" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${C.redD}"/><stop offset=".25" stop-color="${C.red}"/><stop offset="1" stop-color="${C.redL}"/></linearGradient>
    <pattern id="lattice" width="28" height="28" patternUnits="userSpaceOnUse"><rect width="28" height="28" fill="#f4e7d2"/><path d="M14 2 26 14 14 26 2 14Z" fill="none" stroke="${C.gold2}" stroke-width="1.4"/><circle cx="14" cy="14" r="3" fill="none" stroke="${C.gold}" stroke-width="1.2"/><circle cx="0" cy="0" r="2" fill="${C.gold2}"/><circle cx="28" cy="0" r="2" fill="${C.gold2}"/><circle cx="0" cy="28" r="2" fill="${C.gold2}"/><circle cx="28" cy="28" r="2" fill="${C.gold2}"/></pattern>
  </defs>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMax slice">${defs}${out.join('')}</svg>`;
}
return { pelaminanSVG };
});
__def('builder', function (__req) {
// Studio / builder: formulir di kiri, live preview 9:16 di kanan.
// Data undangan (JSON) terpisah dari tema: mengganti tema hanya mengubah `themeId`, isi tetap.
const { APP, PLANS, MUSIC_LIBRARY, TEXT_PRESETS, WA_TEMPLATE, FEATURE_ROWS } = __req('config');
const { store, entitlements, media, mediaIdsOf, quota } = __req('gas/store');
const { THEMES, CATEGORIES, getTheme, resolveTheme, themeThumbHTML, thumbFontHref, loadFontLink, ensureFrameCSS, COVER_STYLES, FRAMES, PARTICLES } = __req('themes');
const { coupleNames } = __req('render');
const { MusicPlayer } = __req('music');
const { compressImage, openCropper, isImageFile, IMAGE_PRESETS } = __req('media');
const { openUpgrade } = __req('gas/upgrade');
const { platform } = __req('gas/platform');
const { IC } = __req('icons');
const { confirmBox, infoModal, pickFiles } = __req('ui');
const { appChrome, brandHTML, themeToggleHTML } = __req('chrome');
const { $, esc, getPath, setPath, debounce, uid, formatBytes, fmtShortDate, fmtLongDate, daysLeft, copyText, toast, downloadText, csvCell } = __req('util');

const qs = platform.query();
const topbar = $('#topbar'), tabsEl = $('#tabs'), panel = $('#panel'), stage = $('#stage');
const frame = $('#frame'), phone = $('#phone'), phoneWrap = $('#phoneWrap'), tools = $('#stageTools'), stageGuest = $('#stageGuest');

let account = store.getAccount();
let inv = null, ent = null;
let tab = 'tema', cat = 'Semua';
let tryTheme = null; // tema premium yang sedang "dicoba" (hanya di pratinjau, tidak disimpan)
let showCover = false, previewGuest = '';
let frameReady = false, dead = false;
const audition = new MusicPlayer();
let auditionKey = null, tosOk = false;

const emptyStyle = () => ({ accent: '', bg: '', text: '', cover: '', frame: '', particle: '' });

// ---------------------------------------------------------------- data
function refreshEnt() { account = store.getAccount(); ent = entitlements(inv, account); }

// Versi server (store.remote): status "Tersimpan" baru tampil setelah server menerima perubahan.
const persist = debounce(() => { if (!dead) { store.saveInvitation(inv); if (!store.remote) setSave(false); } }, 400);
const pushPreview = debounce(() => sendRender(), 120);
function changed({ panel: re = false } = {}) {
  setSave(true);
  persist();
  pushPreview();
  renderTop();
  if (re) renderPanel();
}
window.addEventListener('pagehide', () => { if (!dead && inv) store.saveInvitation(inv); });

const guestLink = (name) => platform.inviteUrl(inv.slug, name);
const prodLink = (name) => (platform.prodUrl ? platform.prodUrl(inv.slug, name) : '');
const waText = (name) => (inv.waTemplate || WA_TEMPLATE)
  .replaceAll('{nama}', name).replaceAll('{link}', guestLink(name)).replaceAll('{mempelai}', coupleNames(inv).join(' & '));

// ---------------------------------------------------------------- preview iframe
function post(msg) { if (frameReady) frame.contentWindow.postMessage(msg, platform.msgTarget()); }
function sendRender(animate = false) {
  post({
    type: 'ikrar:render', invitation: inv, ent, wishes: store.listRsvp(inv.id),
    showCover, animate, themeOverride: tryTheme, guest: previewGuest || 'Nama Tamu',
  });
}
window.addEventListener('message', (e) => {
  if (e.source !== frame.contentWindow || !e.data) return;
  if (e.data.type === 'ikrar:ready') { frameReady = true; sendRender(true); scrollPreview(); }
  else if (e.data.type === 'ikrar:opened') { showCover = false; stopAudition(); renderTools(); }
});

const TABS = [
  ['tema', 'Tema', IC.palette, 'top'],
  ['mempelai', 'Mempelai', IC.couple, 'sec-couple'],
  ['acara', 'Acara', IC.calendar, 'sec-events'],
  ['teks', 'Teks & Kisah', IC.text, 'sec-quote'],
  ['galeri', 'Galeri', IC.image, 'sec-gallery'],
  ['musik', 'Musik', IC.music, null],
  ['hadiah', 'Amplop', IC.gift, 'sec-gift'],
  ['tamu', 'Tamu', IC.send, 'top'],
  ['atur', 'Pengaturan', IC.sliders, 'sec-rsvp'],
  ['paket', 'Paket', IC.crown, null],
];
function scrollPreview() {
  const t = TABS.find((x) => x[0] === tab);
  if (t && t[3] && !showCover) post({ type: 'ikrar:scroll', target: t[3] });
}

// Skala ponsel mengikuti ruang yang tersedia.
const PW = 384, PH = 664;
function fit() {
  const r = stage.getBoundingClientRect();
  if (!r.width || !r.height) return;
  const s = Math.max(0.35, Math.min(1, (r.width - 36) / PW, (r.height - 130) / PH));
  phone.style.transform = `scale(${s})`;
  phoneWrap.style.width = Math.round(PW * s) + 'px';
  phoneWrap.style.height = Math.round(PH * s) + 'px';
}
new ResizeObserver(fit).observe(stage);

// ---------------------------------------------------------------- topbar & tools
function planInfo() {
  if (ent.vendor) return { cls: 'brand', text: `${ent.plan.name} · vendor` };
  if (ent.expired) return { cls: 'err', text: `${ent.plan.name} · kedaluwarsa` };
  if (!ent.expiresAt) return { cls: 'warn', text: `${ent.plan.name} · aktif 3 hari setelah terbit` };
  const d = daysLeft(ent.expiresAt);
  return { cls: ent.planId === 'free' ? 'warn' : 'gold', text: `${ent.plan.name} · sisa ${d} hari` };
}
let topKey = '';
function renderTop(force = false) {
  const names = coupleNames(inv).join(' & ');
  const pi = planInfo();
  const key = [names, inv.slug, inv.status, pi.text].join('|');
  if (key === topKey && !force) return;
  topKey = key;
  const saving = $('#saveState') && $('#saveState').classList.contains('saving');
  topbar.innerHTML = `<a class="logo" href="index.html">${brandHTML()}</a>
    <div class="tb-title"><b>${esc(names)}</b><small>${esc(platform.slugPrefix())}${esc(inv.slug)}</small></div>
    <div class="tb-meta"><button type="button" class="badge ${pi.cls}" data-act="goto" data-tab="paket" style="border:0;cursor:pointer">${ent.planId === 'free' && !ent.vendor ? '' : IC.crown}${esc(pi.text)}</button>
      <span class="save-state${saving ? ' saving' : ''}" id="saveState">${saving ? 'Menyimpan…' : 'Tersimpan'}</span></div>
    <div class="tb-actions">${themeToggleHTML('sm')}
      <a class="b b-sm b-ghost" href="dashboard.html" title="Dashboard">${IC.grid}<span class="b-label">Dashboard</span></a>
      <a class="b b-sm b-ghost" href="${esc(guestLink(''))}" target="_blank" rel="noopener" title="Buka undangan">${IC.external}<span class="b-label">Lihat</span></a>
      ${inv.status === 'published'
        ? `<button type="button" class="b b-sm b-soft" data-act="share">${IC.send}<span class="b-label">Bagikan</span></button>`
        : `<button type="button" class="b b-sm" data-act="publish">${IC.zap}<span class="b-label">Publikasikan</span></button>`}
    </div>`;
}
function setSave(saving) {
  const el = $('#saveState');
  if (!el) return;
  el.classList.toggle('saving', saving);
  el.textContent = saving ? 'Menyimpan…' : 'Tersimpan';
}
function renderTools() {
  tools.innerHTML = `<button type="button" class="b b-sm b-ghost${showCover ? ' on' : ''}" data-act="cover" aria-pressed="${showCover}">${IC.eye}Cover</button>
    <button type="button" class="b b-sm b-ghost" data-act="replay" title="Putar ulang animasi">${IC.refresh}Animasi</button>
    <a class="b b-sm b-ghost" href="${esc(guestLink(previewGuest))}" target="_blank" rel="noopener">${IC.external}Tab baru</a>`;
  stageGuest.innerHTML = previewGuest
    ? `Pratinjau sebagai <b>${esc(previewGuest)}</b> · <button type="button" class="b b-sm b-ghost" data-act="g-clear" style="min-height:24px">reset</button>`
    : 'Data tersimpan otomatis di perangkat ini';
}
function renderTabs() {
  tabsEl.innerHTML = TABS.map(([k, l, ic]) =>
    `<button type="button" class="tab${k === tab ? ' on' : ''}" data-act="goto" data-tab="${k}" aria-current="${k === tab ? 'page' : 'false'}">${ic}<span>${l}</span></button>`).join('');
}

// ---------------------------------------------------------------- field helpers
const val = (p) => getPath(inv, p) ?? '';
const head = (t, sub) => `<div class="panel-head"><h2>${t}</h2>${sub ? `<p>${sub}</p>` : ''}</div>`;
const group = (title, body, extra = '') => `<section class="group">${title ? `<div class="group-title"><span>${title}</span>${extra}</div>` : ''}${body}</section>`;
const row = (...a) => `<div class="row">${a.join('')}</div>`;
const F = {
  text: (path, label, { ph = '', type = 'text', max = 120, hint = '', list = '' } = {}) =>
    `<label class="fl"><span>${label}</span><input class="inp" type="${type}" data-path="${path}" value="${esc(val(path))}" placeholder="${esc(ph)}" maxlength="${max}"${list ? ` list="${list}"` : ''}>${hint ? `<small class="hint">${hint}</small>` : ''}</label>`,
  area: (path, label, { ph = '', rows = 3, max = 1200 } = {}) =>
    `<label class="fl"><span>${label}</span><textarea data-path="${path}" rows="${rows}" maxlength="${max}" placeholder="${esc(ph)}">${esc(val(path))}</textarea></label>`,
  select: (path, label, options, { rerender = false } = {}) =>
    `<label class="fl"><span>${label}</span><select data-path="${path}"${rerender ? ' data-rerender' : ''}>${options.map(([v, l]) => `<option value="${esc(v)}"${String(val(path)) === String(v) ? ' selected' : ''}>${esc(l)}</option>`).join('')}</select></label>`,
  sw: (path, label, sub = '', { def = true, rerender = false, disabled = false } = {}) => {
    const v = getPath(inv, path);
    const on = v === undefined ? def : !!v;
    return `<label class="sw"><span>${label}${sub ? `<small>${sub}</small>` : ''}</span><input type="checkbox" data-path="${path}"${on ? ' checked' : ''}${rerender ? ' data-rerender' : ''}${disabled ? ' disabled' : ''}></label>`;
  },
};
const lockCard = (title, text, reason) =>
  `<div class="lock-card">${IC.lock}<div><b>${title}</b>${text}</div><button type="button" class="b b-sm b-gold" data-act="upgrade" data-reason="${esc(reason)}">Upgrade</button></div>`;

function photoField(path, label, sub, cls = '') {
  const u = media.url(getPath(inv, path));
  return `<div class="fl"><span>${label}</span><div class="photo-f"><div class="photo-thumb ${cls}">${u ? `<img src="${u}" alt="">` : IC.image}</div>
    <div><small>${sub}</small><div style="display:flex;gap:6px;flex-wrap:wrap">
    <button type="button" class="b b-sm b-soft" data-act="photo" data-p="${path}">${IC.upload}${u ? 'Ganti' : 'Unggah'}</button>
    ${u ? `<button type="button" class="b b-sm b-ghost" data-act="photo-del" data-p="${path}">${IC.trash}Hapus</button>` : ''}</div></div></div></div>`;
}
function listTools(list, i, n) {
  return `<button type="button" class="b b-icon" data-act="li-up" data-list="${list}" data-i="${i}" title="Naikkan"${i === 0 ? ' disabled' : ''}>${IC.up}</button>
    <button type="button" class="b b-icon" data-act="li-down" data-list="${list}" data-i="${i}" title="Turunkan"${i === n - 1 ? ' disabled' : ''}>${IC.down}</button>
    <button type="button" class="b b-icon danger" data-act="li-del" data-list="${list}" data-i="${i}" title="Hapus">${IC.trash}</button>`;
}
const LIST_MAX = { events: 4, story: 8, gifts: 4 };
const LIST_NEW = {
  events: () => ({ id: uid('ev'), title: 'Acara', date: (inv.events[0] || {}).date || '', start: '19:00', end: '21:00', tz: (inv.events[0] || {}).tz || 'WIB', venue: '', address: '', mapsUrl: '' }),
  story: () => ({ id: uid('s'), year: String(new Date().getFullYear()), title: '', text: '' }),
  gifts: () => ({ id: uid('g'), bank: '', number: '', holder: '' }),
};

// ---------------------------------------------------------------- panels
function expiredNotice() {
  if (!ent.expired) return '';
  return `<div class="notice err">${IC.lock}<div><b>Masa aktif paket berakhir</b>Tamu tidak bisa membuka undangan. Perpanjang untuk mengaktifkan kembali.
    <div class="notice-actions"><button type="button" class="b b-sm" data-act="upgrade" data-reason="Perpanjang masa aktif undangan">Perpanjang</button></div></div></div>`;
}

function pTema() {
  const allowed = ent.features.premiumThemes;
  const names = coupleNames(inv).join(' & ');
  const ev0 = (inv.events || []).find((e) => e.date);
  const date = ev0 ? fmtShortDate(ev0.date) : '';
  loadFontLink('thumb-fonts', thumbFontHref(`The Wedding of ${names} ${date} 0123456789 .`));
  const list = THEMES.filter((t) => cat === 'Semua' || t.category === cat);
  const tried = tryTheme ? getTheme(tryTheme) : null;
  const base = getTheme(inv.themeId);
  const st = inv.style || emptyStyle();
  const colorF = (k, label) => {
    const custom = !!st[k];
    const v = st[k] || base.colors[k];
    return `<label class="color-f${custom ? ' custom' : ''}">${label}<span class="cw"><input type="color" data-color="${k}" value="${esc(v)}"><code>${esc(v)}</code>${custom ? `<button type="button" class="b b-icon" data-act="color-reset" data-k="${k}" title="Kembalikan warna tema">${IC.refresh}</button>` : ''}</span></label>`;
  };
  return head('Pilih tema', `${THEMES.length} tema siap pakai. Isi undangan tetap sama saat berganti tema.`) +
    (tried ? `<div class="notice warn">${IC.eye}<div><b>Mencoba tema premium “${esc(tried.name)}”</b>Tema ini hanya tampil di pratinjau. Upgrade ke Silver atau Gold untuk memakainya.
      <div class="notice-actions"><button type="button" class="b b-sm b-gold" data-act="upgrade" data-reason="Pakai tema premium ${esc(tried.name)}">${IC.crown}Upgrade & pakai</button>
      <button type="button" class="b b-sm b-ghost" data-act="try-exit">Kembali ke tema saya</button></div></div></div>` : '') +
    `<div class="chips">${CATEGORIES.map((c) => `<button type="button" class="chip${c === cat ? ' on' : ''}" data-act="cat" data-cat="${esc(c)}">${esc(c)}</button>`).join('')}</div>` +
    `<div class="theme-grid">${list.map((t) => {
      const used = t.id === inv.themeId, trying = t.id === tryTheme, locked = t.tier === 'premium' && !allowed;
      const tv = used ? resolveTheme(inv) : t;
      return `<button type="button" class="th-card${used ? ' on' : ''}${trying ? ' trying' : ''}" data-act="theme" data-id="${t.id}" aria-pressed="${used}" title="${esc(t.desc)}">
        ${t.tier === 'premium' ? `<span class="th-tier badge gold">${IC.crown}Premium</span>` : ''}
        ${used ? `<span class="th-flag used">${IC.check}</span>` : locked ? `<span class="th-flag">${IC.lock}</span>` : ''}
        ${themeThumbHTML(tv, { names, date })}
        <span class="th-meta"><b>${esc(t.name)}</b><small>${esc(t.category)}${locked ? ' · coba di pratinjau' : ''}</small></span></button>`;
    }).join('')}</div>` +
    `<div style="height:16px"></div>` +
    group(`Sesuaikan “${esc(base.name)}”`,
      `<div class="colors">${colorF('accent', 'Aksen')}${colorF('bg', 'Latar')}${colorF('text', 'Teks')}</div><div style="height:12px"></div>` +
      F.select('style.cover', 'Gaya cover', [['', `Bawaan tema — ${COVER_STYLES[base.cover]}`], ...Object.entries(COVER_STYLES)]) +
      row(
        F.select('style.frame', 'Bingkai foto', [['', `Bawaan — ${FRAMES[base.frame].label}`], ...Object.entries(FRAMES).map(([k, f]) => [k, f.label])]),
        F.select('style.particle', 'Partikel', [['', `Bawaan — ${PARTICLES[base.particle].label}`], ...Object.entries(PARTICLES).filter(([k]) => k !== 'none').map(([k, p]) => [k, p.label])]),
      ) +
      F.sw('sections.particles', 'Efek partikel', 'Kelopak, kilau, kupu-kupu — ringan, hanya CSS') +
      F.sw('sections.animation', 'Animasi saat menggulir', 'Elemen muncul halus ketika tamu scroll'),
      `<button type="button" class="b b-sm b-ghost" data-act="style-reset">${IC.refresh}Reset</button>`);
}

function person(k, title) {
  const p = `couple.${k}`;
  const g = k === 'groom';
  return group(title,
    row(F.text(`${p}.nickname`, 'Nama panggilan', { ph: g ? 'Andi' : 'Siti', max: 24 }), F.text(`${p}.childOrder`, g ? 'Putra ke-' : 'Putri ke-', { ph: g ? 'Putra pertama' : 'Putri kedua', max: 40 })) +
    F.text(`${p}.name`, 'Nama lengkap & gelar', { ph: g ? 'Andi Pratama, S.Kom.' : 'Siti Rahmawati, S.Pd.' }) +
    row(F.text(`${p}.father`, 'Nama ayah', { ph: 'Bapak …' }), F.text(`${p}.mother`, 'Nama ibu', { ph: 'Ibu …' })) +
    F.text(`${p}.instagram`, 'Instagram <small>(opsional, tanpa @)</small>', { max: 40 }) +
    photoField(`${p}.photo`, 'Foto', 'Dipotong sesuai bingkai tema, lalu dikompres ke WebP.'));
}
function pMempelai() {
  return head('Mempelai', 'Data kedua mempelai & foto. Foto otomatis dikompres agar undangan cepat dibuka di sinyal lemah.') +
    group('Sampul', F.select('couple.order', 'Nama ditulis lebih dulu', [['groom', 'Mempelai pria'], ['bride', 'Mempelai wanita']]) +
      photoField('coverPhoto', 'Foto sampul', 'Tampil di cover & bagian atas undangan.', 'wide')) +
    person('groom', 'Mempelai Pria') + person('bride', 'Mempelai Wanita');
}

function pAcara() {
  const evs = inv.events || [];
  const items = evs.map((ev, i) => `<div class="li"><div class="li-head"><b><span class="li-num">${i + 1}</span>${esc(ev.title || 'Acara')}</b>${listTools('events', i, evs.length)}</div>
    ${F.text(`events.${i}.title`, 'Nama acara', { ph: 'Akad Nikah / Resepsi', max: 40 })}
    ${row(F.text(`events.${i}.date`, 'Tanggal', { type: 'date' }), F.select(`events.${i}.tz`, 'Zona waktu', [['WIB', 'WIB'], ['WITA', 'WITA'], ['WIT', 'WIT']]))}
    ${row(F.text(`events.${i}.start`, 'Mulai', { type: 'time' }), F.text(`events.${i}.end`, 'Selesai <small>(kosong = selesai)</small>', { type: 'time' }))}
    ${F.text(`events.${i}.venue`, 'Tempat', { ph: 'Gedung / masjid / rumah', max: 80 })}
    ${F.area(`events.${i}.address`, 'Alamat lengkap', { rows: 2, max: 240 })}
    ${F.text(`events.${i}.mapsUrl`, 'Link Google Maps <small>(opsional)</small>', { ph: 'https://maps.app.goo.gl/…', max: 400, hint: 'Kosongkan: tombol “Petunjuk Arah” otomatis mencari alamat di Google Maps.' })}
    ${ev.date ? `<small class="hint" style="margin:0">${esc(fmtLongDate(ev.date))}</small>` : ''}</div>`).join('');
  return head('Acara', 'Akad, pemberkatan, resepsi, ngunduh mantu — maksimal 4 acara. Tamu bisa menyimpan ke Google Calendar.') +
    group('Rangkaian acara', items + (evs.length < LIST_MAX.events ? `<button type="button" class="add-btn" data-act="li-add" data-list="events">${IC.plus}Tambah acara</button>` : ''), `<small>${evs.length}/${LIST_MAX.events}</small>`) +
    group('Lainnya', F.text('hashtag', 'Hashtag', { ph: '#AndiSitiSelamanya', max: 40 }) + F.sw('sections.countdown', 'Hitung mundur', 'Menuju tanggal acara pertama'));
}

function pTeks() {
  const story = inv.story || [];
  const canStory = ent.features.loveStory;
  const items = story.map((s, i) => `<div class="li"><div class="li-head"><b><span class="li-num">${i + 1}</span>${esc(s.title || 'Momen')}</b>${listTools('story', i, story.length)}</div>
    ${row(F.text(`story.${i}.year`, 'Tahun / tanggal', { ph: '2019', max: 20 }), F.text(`story.${i}.title`, 'Judul', { ph: 'Pertama bertemu', max: 50 }))}
    ${F.area(`story.${i}.text`, 'Cerita', { rows: 3, max: 500 })}</div>`).join('');
  return head('Teks & kisah', 'Pilih template sesuai adat/agama, lalu sesuaikan kata-katanya.') +
    group('Template teks', `<div class="chips">${Object.entries(TEXT_PRESETS).map(([k, p]) => `<button type="button" class="chip${inv.preset === k ? ' on' : ''}" data-act="preset" data-k="${k}">${esc(p.label)}</button>`).join('')}</div>
      <p class="hint" style="margin-bottom:0">Mengganti salam pembuka, kalimat pengantar, kutipan & penutup.</p>`) +
    group('Pembuka', F.sw('opening.bismillah', 'Tampilkan Bismillah', 'Kaligrafi Arab di atas kutipan', { def: false }) +
      F.text('opening.greeting', 'Salam pembuka', { max: 80 }) + F.area('opening.intro', 'Kalimat pengantar', { rows: 4, max: 600 })) +
    group('Kutipan', F.sw('sections.quote', 'Tampilkan kutipan') + F.area('quote.text', 'Isi kutipan / ayat', { rows: 4, max: 600 }) + F.text('quote.source', 'Sumber', { ph: 'QS. Ar-Rum: 21', max: 80 })) +
    group('Penutup', F.area('closing.text', 'Kalimat penutup', { rows: 3, max: 600 }) + F.text('closing.greeting', 'Salam penutup', { max: 80 })) +
    group('Kisah cinta', canStory
      ? F.sw('sections.story', 'Tampilkan timeline kisah') + '<div style="height:10px"></div>' + items +
        (story.length < LIST_MAX.story ? `<button type="button" class="add-btn" data-act="li-add" data-list="story">${IC.plus}Tambah momen</button>` : '')
      : lockCard('Timeline kisah cinta', 'Ceritakan perjalanan kalian dari pertama bertemu hingga lamaran.', 'Fitur kisah cinta (timeline)'),
    canStory ? `<small>${story.length}/${LIST_MAX.story}</small>` : `<span class="badge gold">${IC.crown}Silver+</span>`);
}

function pGaleri() {
  const max = ent.features.maxGallery, n = (inv.gallery || []).length;
  const preset = ent.features.hdGallery ? IMAGE_PRESETS.hd : IMAGE_PRESETS.standard;
  const grid = (inv.gallery || []).map((id, i) => `<div class="gal-item">${media.url(id) ? `<img src="${media.url(id)}" alt="Foto ${i + 1}">` : ''}<span class="gal-idx">${i + 1}</span>
    <div class="gal-tools"><span style="display:flex;gap:4px"><button type="button" data-act="gal-move" data-i="${i}" data-d="-1" aria-label="Geser kiri"${i === 0 ? ' disabled' : ''}>${IC.left}</button><button type="button" data-act="gal-move" data-i="${i}" data-d="1" aria-label="Geser kanan"${i === n - 1 ? ' disabled' : ''}>${IC.right}</button></span>
    <button type="button" data-act="gal-del" data-i="${i}" aria-label="Hapus foto">${IC.trash}</button></div></div>`).join('');
  return head('Galeri', `Unggah foto prewedding. Dikompres otomatis ke WebP ≤ ${formatBytes(preset.maxBytes)} (${preset.maxSide}px).`) +
    group('Galeri foto',
      F.sw('sections.gallery', 'Tampilkan galeri') +
      `<div class="meter" title="${n} dari ${max} foto"><i style="width:${Math.min(100, (n / max) * 100)}%"></i></div>
      <p class="hint">${n} dari ${max} foto${ent.features.hdGallery ? ' · kualitas HD' : ''}</p>
      ${n < max ? `<div class="dropzone"><button type="button" class="b b-sm" data-act="gal-add">${IC.upload}Pilih foto</button><div>atau tarik & lepas beberapa foto ke sini</div></div>` : ''}
      <p class="progress-line" id="galProg" hidden></p>
      ${n ? `<div class="gal-grid">${grid}</div>` : '<p class="hint">Belum ada foto — pratinjau menampilkan ilustrasi contoh.</p>'}`,
      `<small>${n}/${max}</small>`) +
    (!ent.features.hdGallery ? lockCard(max < 40 ? `Butuh lebih dari ${max} foto?` : 'Galeri HD', `Silver hingga 15 foto, Gold hingga 40 foto kualitas HD (1920px).`, 'Galeri lebih banyak & HD') : '');
}

function pMusik() {
  const m = inv.music || {};
  const can = ent.features.customMusic;
  const playBtn = (k) => `<button type="button" class="play-btn${auditionKey === k && audition.playing ? ' on' : ''}" data-act="audition" data-k="${k}" aria-label="Dengarkan">${auditionKey === k && audition.playing ? IC.pause : IC.play}</button>`;
  const track = (value, title, sub, on, extra = '') => `<label class="track${on ? ' on' : ''}"><input type="radio" name="music" value="${value}"${on ? ' checked' : ''}><div><b>${esc(title)}</b><small>${esc(sub)}</small></div>${extra}</label>`;
  const lib = MUSIC_LIBRARY.map((t) => track('lib:' + t.id, t.title, `${t.mood} · ${t.desc}`, m.source === 'library' && m.trackId === t.id, playBtn(t.id))).join('');
  const custom = m.customId
    ? track('custom', m.customName || 'Lagu saya.mp3', 'Unggahan Anda', m.source === 'custom', playBtn('custom') + `<button type="button" class="b b-icon danger" data-act="mp3-del" title="Hapus lagu">${IC.trash}</button>`)
    : '';
  return head('Musik latar', 'Musik mulai diputar saat tamu menekan “Buka Undangan” — sesuai aturan autoplay browser.') +
    group('Pustaka bebas royalti', `<div class="tracks">${lib}${track('none', 'Tanpa musik', 'Undangan tanpa audio', m.source === 'none')}</div>
      <p class="hint" style="margin-bottom:0">Semua lagu pustaka adalah komposisi orisinal ${esc(APP.name)}, aman dari klaim hak cipta.</p>`) +
    group('Musik sendiri (MP3)', can
      ? `${custom ? `<div class="tracks">${custom}</div>` : ''}
        <label class="check-line"><input type="checkbox" id="tos"${tosOk ? " checked" : ""}>Saya memiliki hak atau izin untuk memakai lagu ini. ${esc(APP.name)} dapat menurunkan lagu yang melanggar hak cipta.</label>
        <button type="button" class="b b-sm b-soft" id="mp3Btn" data-act="mp3"${tosOk ? "" : " disabled"}>${IC.upload}${custom ? 'Ganti lagu' : 'Unggah MP3'}</button>
        <p class="hint" style="margin-bottom:0">Maks. 5 MB. Disarankan 96–128 kbps agar cepat dimuat di HP.</p>`
      : lockCard('Unggah lagu sendiri', 'Pakai lagu kenangan kalian (MP3, maks. 5 MB).', 'Unggah musik sendiri'),
    can ? '' : `<span class="badge gold">${IC.crown}Silver+</span>`);
}

function pHadiah() {
  const gifts = inv.gifts || [];
  const items = gifts.map((g, i) => `<div class="li"><div class="li-head"><b><span class="li-num">${i + 1}</span>${esc(g.bank || 'Rekening')}</b>${listTools('gifts', i, gifts.length)}</div>
    ${row(F.text(`gifts.${i}.bank`, 'Bank / e-wallet', { ph: 'BCA', max: 30, list: 'banks' }), F.text(`gifts.${i}.number`, 'Nomor', { ph: '1234567890', max: 30 }))}
    ${F.text(`gifts.${i}.holder`, 'Atas nama', { max: 60 })}</div>`).join('');
  return head('Amplop digital', 'Tamu dapat menyalin nomor rekening atau memindai QRIS dengan sekali ketuk.') +
    group('', F.sw('sections.gift', 'Tampilkan amplop digital', 'Bagian “Tanda Kasih” di undangan')) +
    group('Rekening & e-wallet', items + (gifts.length < LIST_MAX.gifts ? `<button type="button" class="add-btn" data-act="li-add" data-list="gifts">${IC.plus}Tambah rekening</button>` : '') +
      `<datalist id="banks">${['BCA', 'BNI', 'BRI', 'Mandiri', 'BSI', 'CIMB Niaga', 'Permata', 'BTN', 'Jago', 'SeaBank', 'GoPay', 'OVO', 'DANA', 'ShopeePay'].map((b) => `<option value="${b}">`).join('')}</datalist>`,
      `<small>${gifts.length}/${LIST_MAX.gifts}</small>`) +
    group('QRIS', photoField('qris', 'Gambar QRIS', 'Unggah tangkapan layar QRIS dari aplikasi bank/e-wallet.', 'sq')) +
    group('Kirim kado', F.area('giftAddress', 'Alamat pengiriman kado <small>(opsional)</small>', { rows: 2, max: 300 }));
}

function guestListHTML() {
  const guests = inv.guests || [];
  const max = ent.features.maxGuests;
  if (!guests.length) return `<div class="empty">${IC.users}Tulis nama tamu di atas untuk membuat link pribadi.</div>`;
  const over = guests.length - max;
  return (over > 0 ? `<div class="notice warn" style="margin:10px 0 0">${IC.lock}<div><b>${over} tamu melebihi batas paket (${max})</b>Tamu tersebut tidak mendapat link pribadi.
      <div class="notice-actions"><button type="button" class="b b-sm b-gold" data-act="upgrade" data-reason="Tambah kuota link nama tamu">Upgrade</button></div></div></div>` : '') +
    `<div class="guest-list">${guests.map((g, i) => {
      const off = i >= max;
      const dis = off ? ' disabled' : '';
      return `<div class="guest${off ? ' over' : ''}"><div><b>${esc(g)}</b><small>${off ? 'melebihi batas paket' : esc(guestLink(g))}</small></div>
        <button type="button" class="b b-icon" data-act="g-prev" data-i="${i}" title="Pratinjau sebagai ${esc(g)}"${dis}>${IC.eye}</button>
        <button type="button" class="b b-icon" data-act="g-copy" data-i="${i}" title="Salin link"${dis}>${IC.copy}</button>
        <button type="button" class="b b-icon wa" data-act="g-wa" data-i="${i}" title="Kirim via WhatsApp"${dis}>${IC.wa}</button></div>`;
    }).join('')}</div>`;
}
function pTamu() {
  const guests = inv.guests || [];
  const max = ent.features.maxGuests;
  return head('Tamu & link pribadi', 'Setiap tamu mendapat link dengan namanya sendiri — tampil di cover sebagai “Kepada Yth.”') +
    (inv.status !== 'published' ? `<div class="notice warn">${IC.zap}<div><b>Undangan masih draf</b>Link sudah bisa dicek, tetapi tamu akan melihat pita “Draf”.
      <div class="notice-actions"><button type="button" class="b b-sm" data-act="publish">Publikasikan sekarang</button></div></div></div>` : '') +
    group('Daftar nama tamu', `<label class="fl"><span>Satu nama per baris</span><textarea id="guestsInp" rows="6" placeholder="Budi Santoso&#10;Keluarga Bapak Rudi&#10;Rina &amp; Pasangan">${esc(guests.join('\n'))}</textarea></label>
      <p class="hint" style="margin-bottom:0">Contoh link: <code>${esc(prodLink('Budi Santoso'))}</code></p>`,
      `<small id="gCount">${guests.length}/${max === Infinity ? '∞' : max}</small>`) +
    group('Kirim undangan', `<div id="guestList">${guestListHTML()}</div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px"><button type="button" class="b b-sm b-ghost" data-act="g-copy-all">${IC.copy}Salin semua link</button>
      <button type="button" class="b b-sm b-ghost" data-act="g-csv">${IC.download}Unduh CSV</button></div>`) +
    group('Template pesan WhatsApp', `<label class="fl"><span>Isi pesan</span><textarea id="waInp" data-path="waTemplate" rows="9" maxlength="2000">${esc(inv.waTemplate || WA_TEMPLATE)}</textarea></label>
      <div class="ph-chips">${['{nama}', '{link}', '{mempelai}'].map((p) => `<button type="button" data-act="wa-ins" data-k="${p}">${p}</button>`).join('')}
      <button type="button" data-act="wa-reset" style="color:var(--mute)">reset</button></div>`);
}

function slugMsg(v) {
  if (v === inv.slug && store.isSlugAvailable(v, inv.id)) return ['ok', 'Alamat aktif'];
  if (!/^[a-z0-9](?:[a-z0-9-]{1,38}[a-z0-9])$/.test(v)) return ['err', '3–40 karakter: huruf kecil, angka, tanda “-”, tidak diawali/diakhiri “-”.'];
  if (APP.reservedSlugs.includes(v)) return ['err', 'Alamat ini dipakai sistem, pilih yang lain.'];
  if (!store.isSlugAvailable(v, inv.id)) return ['err', 'Sudah dipakai undangan lain.'];
  return ['ok', 'Tersedia'];
}
function pAtur() {
  const pub = inv.status === 'published';
  const [k, msg] = slugMsg(inv.slug);
  return head('Pengaturan', 'Alamat undangan, status terbit & bagian yang ditampilkan.') +
    group('Alamat undangan', `<label class="fl"><span>Link utama</span><div class="inp-pre"><span>${esc(platform.slugPrefix())}</span><input class="inp" id="slugInp" value="${esc(inv.slug)}" maxlength="40" autocomplete="off" spellcheck="false"></div>
      <small class="hint" id="slugMsg" style="color:var(--${k === 'ok' ? 'ok' : 'err'})">${esc(msg)}</small></label>`) +
    group('Status', `<div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap"><span class="badge ${pub ? 'ok' : 'warn'}">${pub ? 'Terbit' : 'Draf'}</span>
      <span class="muted" style="flex:1;font-size:13px">${pub ? 'Undangan bisa dibuka tamu.' : 'Belum dipublikasikan.'}${!ent.vendor && ent.planId === 'free' ? ' Paket Gratis aktif 3 hari sejak terbit.' : ''}</span>
      ${pub ? '<button type="button" class="b b-sm b-ghost" data-act="unpublish">Jadikan draf</button>' : '<button type="button" class="b b-sm" data-act="publish">Publikasikan</button>'}</div>`) +
    group('Tampilkan bagian', [
      ['sections.quote', 'Kutipan / ayat'], ['sections.countdown', 'Hitung mundur'], ['sections.story', 'Kisah cinta'],
      ['sections.gallery', 'Galeri foto'], ['sections.rsvp', 'Konfirmasi kehadiran (RSVP)'], ['sections.wishes', 'Ucapan & doa (buku tamu)'],
      ['sections.gift', 'Amplop digital'], ['sections.particles', 'Efek partikel'], ['sections.animation', 'Animasi scroll'],
    ].map(([p, l]) => F.sw(p, l)).join('')) +
    group('Zona berbahaya', `<p class="hint" style="margin-top:0">Menghapus undangan beserta foto, musik, RSVP & ucapan. Tidak bisa dibatalkan.</p>
      <button type="button" class="b b-sm b-danger" data-act="delete">${IC.trash}Hapus undangan</button>`);
}

function pPaket() {
  const pi = planInfo();
  const f = ent.features;
  const exp = ent.expiresAt ? new Date(ent.expiresAt).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }) : null;
  const payText = store.remote
    ? 'Bayar sekali per undangan via QRIS atau GoPay — aktif setelah diverifikasi admin.'
    : 'Bayar sekali per undangan via QRIS, Virtual Account, atau e-wallet — aktif otomatis.';
  const sellable = Object.values(PLANS).filter((p) => p.target === 'b2c' && p.price > 0 && p.active !== false).map((p) => p.id);
  return head('Paket & masa aktif', payText) +
    group('', `<div class="plan-now"><div class="plan-ico">${IC.crown}</div><div><h3>${esc(ent.plan.name)}</h3>
      <p>${ent.vendor ? `Dikelola langganan vendor${ent.brand ? ` · ${esc(ent.brand)}` : ''}` : ''}${!ent.vendor && exp ? `${ent.expired ? 'Berakhir' : 'Aktif hingga'} ${exp}` : ''}${!ent.vendor && !exp ? 'Masa aktif dimulai saat dipublikasikan' : ''}</p></div>
      <span class="badge ${pi.cls}" style="margin-left:auto">${esc(pi.text.split(' · ')[1] || '')}</span></div>
      <ul class="feat-list">${FEATURE_ROWS.map(([l, fn]) => { const v = fn(f); return `<li class="${v === false ? 'off' : ''}">${v === false ? IC.x : IC.check}<span>${esc(l)}${typeof v === 'string' ? `: <b>${esc(v)}</b>` : ''}</span></li>`; }).join('')}</ul>`) +
    (ent.vendor ? '' : sellable.map((id) => {
      const p = PLANS[id];
      const cur = ent.planId === id;
      return group(`${esc(p.name)} <span class="muted" style="font-weight:500">· ${esc(p.period)}</span>`,
        `<p class="hint" style="margin-top:0">${esc(p.blurb)}</p><button type="button" class="b b-sm${id === 'gold' ? ' b-gold' : ''}" data-act="upgrade" data-plan="${id}">${cur ? 'Perpanjang' : 'Pilih'} — Rp ${p.price.toLocaleString('id-ID')}</button>`,
        p.badge ? `<span class="badge gold">${esc(p.badge)}</span>` : '');
    }).join('') +
    group('Vendor, WO & reseller?', `<p class="hint" style="margin-top:0">Langganan bulanan untuk banyak undangan sekaligus, termasuk white-label dengan merek Anda.</p>
      <a class="b b-sm b-ghost" href="dashboard.html#vendor">${IC.store}Lihat paket vendor</a>`));
}

const PANELS = { tema: pTema, mempelai: pMempelai, acara: pAcara, teks: pTeks, galeri: pGaleri, musik: pMusik, hadiah: pHadiah, tamu: pTamu, atur: pAtur, paket: pPaket };
function renderPanel() {
  const y = panel.scrollTop;
  panel.innerHTML = expiredNotice() + PANELS[tab]();
  panel.scrollTop = y;
}
function goto(k) {
  if (!PANELS[k]) return;
  tab = k;
  stopAudition();
  renderTabs();
  renderPanel();
  panel.scrollTop = 0;
  window.scrollTo(0, 0);
  scrollPreview();
}

// ---------------------------------------------------------------- actions
function upgrade(reason = '', preselect = null) {
  if (ent.vendor) return toast('Akun memakai langganan vendor — semua fitur premium sudah aktif.');
  openUpgrade({
    target: 'b2c', reason, preselect, invitationId: inv.id,
    onPaid: (planId) => {
      const p = PLANS[planId];
      // Versi server: paket sudah diaktifkan admin & disinkronkan oleh store; prototipe menghitung sendiri.
      if (!store.remote) {
        const now = Date.now();
        const base = inv.plan !== 'free' && inv.planExpiresAt > now ? inv.planExpiresAt : now;
        inv.plan = planId;
        inv.planExpiresAt = base + p.durationDays * 864e5;
      }
      refreshEnt();
      if (tryTheme && ent.features.premiumThemes) { inv.themeId = tryTheme; inv.style = emptyStyle(); tryTheme = null; }
      store.saveInvitation(inv);
      renderTop(true);
      changed({ panel: true });
      toast(`Paket ${p.name} aktif hingga ${new Date(inv.planExpiresAt).toLocaleDateString('id-ID')}`, 'ok', 4000);
    },
  });
}

async function uploadPhoto(path) {
  const [f] = await pickFiles({ accept: 'image/*' });
  if (!f) return;
  if (!isImageFile(f)) return toast('Format tidak didukung. Pakai JPG, PNG, atau WebP.', 'err');
  let crop = null;
  if (path !== 'qris') {
    const th = resolveTheme(inv, tryTheme);
    const [aw, ah] = FRAMES[th.frame].ar.split('/').map(Number);
    const aspects = path === 'coverPhoto'
      ? [[3 / 4, 'Potret 3:4'], [9 / 16, 'Layar HP 9:16'], [1, 'Persegi'], [4 / 3, 'Lanskap 4:3']]
      : [[aw / ah, `Bingkai ${FRAMES[th.frame].label}`], [3 / 4, '3:4'], [1, '1:1']];
    crop = await openCropper(f, { aspects, title: path === 'coverPhoto' ? 'Atur foto sampul' : 'Atur foto mempelai' });
    if (crop === null) return;
    if (crop === 'skip') crop = null;
  }
  toast('Mengompres foto…');
  try {
    const opts = path === 'qris' ? { maxSide: 1000, maxBytes: 300 * 1024 } : IMAGE_PRESETS.standard;
    const r = await compressImage(f, { ...opts, crop });
    const id = await media.put(r.blob, { name: f.name });
    const old = getPath(inv, path);
    setPath(inv, path, id);
    if (media.isId(old)) media.del(old);
    changed({ panel: true });
    toast(`Foto ${formatBytes(r.originalSize)} → ${formatBytes(r.size)} (${r.type === 'image/webp' ? 'WebP' : 'JPEG'}, ${r.width}×${r.height})`, 'ok', 4200);
  } catch (err) {
    console.error(err);
    toast('Foto gagal diproses. Coba file lain.', 'err');
  }
}

let galBusy = false;
async function addGallery(files) {
  if (galBusy) return;
  const max = ent.features.maxGallery;
  const room = max - (inv.gallery || []).length;
  const imgs = files.filter(isImageFile);
  if (!imgs.length) return toast('Pilih file gambar (JPG, PNG, WebP).', 'err');
  if (room <= 0) return upgrade(`Galeri penuh (${max} foto)`);
  const take = imgs.slice(0, room);
  const preset = ent.features.hdGallery ? IMAGE_PRESETS.hd : IMAGE_PRESETS.standard;
  galBusy = true;
  let before = 0, after = 0, ok = 0;
  inv.gallery = inv.gallery || [];
  for (let i = 0; i < take.length; i++) {
    const prog = $('#galProg');
    if (prog) { prog.hidden = false; prog.textContent = `Mengompres foto ${i + 1} dari ${take.length}…`; }
    try {
      const r = await compressImage(take[i], preset);
      inv.gallery.push(await media.put(r.blob, { name: take[i].name }));
      before += r.originalSize; after += r.size; ok++;
    } catch (err) { console.error(err); }
  }
  galBusy = false;
  changed({ panel: true });
  if (ok) toast(`${ok} foto ditambahkan: ${formatBytes(before)} → ${formatBytes(after)}`, 'ok', 4200);
  if (ok < take.length) toast(`${take.length - ok} foto gagal diproses`, 'err');
  if (imgs.length > room) toast(`${imgs.length - room} foto dilewati — batas paket ${max} foto`, 'err', 4200);
}

function stopAudition() { audition.pause(); auditionKey = null; }
function auditionSpec(k) {
  if (k === 'custom') {
    const id = inv.music.customId;
    return media.url(id) ? { kind: 'file', src: media.url(id), key: id } : null;
  }
  const t = MUSIC_LIBRARY.find((x) => x.id === k);
  if (!t) return null;
  return t.src ? { kind: 'file', src: t.src, key: t.id } : { kind: 'synth', trackId: t.id, key: t.id };
}
audition.on(() => { if (tab === 'musik') renderPanel(); });

async function uploadMp3() {
  if (!$('#tos') || !$('#tos').checked) return toast('Centang pernyataan hak lagu terlebih dahulu.', 'err');
  const [f] = await pickFiles({ accept: 'audio/mpeg,.mp3' });
  if (!f) return;
  if (!/\.mp3$/i.test(f.name) && !/^audio\/(mpeg|mp3)$/.test(f.type)) return toast('Format harus MP3.', 'err');
  if (f.size > 5 * 1048576) return toast(`Ukuran ${formatBytes(f.size)} melebihi batas 5 MB.`, 'err');
  stopAudition();
  const id = await media.put(f, { name: f.name });
  const old = inv.music.customId;
  inv.music = { ...inv.music, source: 'custom', customId: id, customName: f.name };
  if (media.isId(old)) media.del(old);
  changed({ panel: true });
  toast(`Lagu “${f.name}” (${formatBytes(f.size)}) dipilih`, 'ok');
}

function shareModal(first = false) {
  const link = guestLink('');
  const freeNote = first && !ent.vendor && ent.planId === 'free' && ent.expiresAt
    ? `<div class="notice warn">${IC.zap}<div><b>Paket Gratis aktif 3 hari</b>Hingga ${new Date(ent.expiresAt).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}. Upgrade agar undangan aktif sampai hari-H.</div></div>` : '';
  infoModal(first ? 'Undangan sudah terbit' : 'Bagikan undangan', `${freeNote}
    <p class="modal-text" style="margin-bottom:8px">Link utama undangan:</p>
    <div class="link-box"><code>${esc(link)}</code><button type="button" class="b b-sm" data-act="copy" data-text="${esc(link)}">${IC.copy}Salin</button></div>
    ${prodLink('') ? `<p class="hint">Di produksi: <code>${esc(prodLink('Nama Tamu'))}</code></p>` : `<p class="hint">Link pribadi per tamu (…&amp;to=Nama) dibuat otomatis di tab Tamu.</p>`}
    <div class="modal-actions"><button type="button" class="b b-ghost" data-close>Tutup</button><button type="button" class="b" data-act="goto" data-tab="tamu" data-close>${IC.send}Kirim ke tamu</button></div>`);
}

function publish() {
  if (ent.expired) return upgrade('Masa aktif habis. Perpanjang untuk menerbitkan kembali.');
  if (!store.isSlugAvailable(inv.slug, inv.id)) { goto('atur'); return toast('Alamat undangan belum valid.', 'err'); }
  if (tryTheme) { tryTheme = null; toast('Tema percobaan dilepas — undangan terbit dengan tema Anda.'); }
  if (!ent.vendor && inv.plan === 'free' && !inv.planExpiresAt) inv.planExpiresAt = Date.now() + PLANS.free.durationDays * 864e5;
  inv.status = 'published';
  store.saveInvitation(inv);
  refreshEnt();
  renderTop(true);
  changed({ panel: true });
  shareModal(true);
}

function moveItem(arr, i, d) {
  const j = i + d;
  if (j < 0 || j >= arr.length) return;
  [arr[i], arr[j]] = [arr[j], arr[i]];
}

document.addEventListener('click', async (e) => {
  const el = e.target.closest('[data-act]');
  if (!el || el.disabled) return;
  const a = el.dataset.act;
  const i = +el.dataset.i;
  switch (a) {
    case 'goto': goto(el.dataset.tab); if (document.body.classList.contains('show-preview')) document.body.classList.remove('show-preview'); break;
    case 'cat': cat = el.dataset.cat; renderPanel(); break;
    case 'theme': {
      const t = getTheme(el.dataset.id);
      if (t.tier === 'premium' && !ent.features.premiumThemes) {
        tryTheme = tryTheme === t.id ? null : t.id;
        sendRender(true);
        renderPanel();
        if (tryTheme) toast(`Mencoba “${t.name}” di pratinjau`);
        break;
      }
      tryTheme = null;
      if (inv.themeId !== t.id) {
        const had = Object.values(inv.style || {}).some(Boolean);
        inv.themeId = t.id;
        inv.style = emptyStyle();
        changed({ panel: true });
        if (had) toast('Kustomisasi warna & gaya dikembalikan ke bawaan tema baru');
      } else { renderPanel(); sendRender(); }
      break;
    }
    case 'try-exit': tryTheme = null; sendRender(true); renderPanel(); break;
    case 'color-reset': inv.style[el.dataset.k] = ''; changed({ panel: true }); break;
    case 'style-reset': inv.style = emptyStyle(); changed({ panel: true }); break;
    case 'upgrade': upgrade(el.dataset.reason || '', el.dataset.plan || null); break;
    case 'photo': uploadPhoto(el.dataset.p); break;
    case 'photo-del': {
      const old = getPath(inv, el.dataset.p);
      setPath(inv, el.dataset.p, '');
      if (media.isId(old)) media.del(old);
      changed({ panel: true });
      break;
    }
    case 'li-add': {
      const k = el.dataset.list;
      inv[k] = inv[k] || [];
      if (inv[k].length >= LIST_MAX[k]) break;
      inv[k].push(LIST_NEW[k]());
      changed({ panel: true });
      requestAnimationFrame(() => { const items = panel.querySelectorAll('.li'); const last = items[items.length - 1]; if (last) { last.scrollIntoView({ behavior: 'smooth', block: 'center' }); const f = last.querySelector('input'); if (f) f.focus({ preventScroll: true }); } });
      break;
    }
    case 'li-up': moveItem(inv[el.dataset.list], i, -1); changed({ panel: true }); break;
    case 'li-down': moveItem(inv[el.dataset.list], i, 1); changed({ panel: true }); break;
    case 'li-del': {
      const k = el.dataset.list;
      const item = inv[k][i];
      const label = item.title || item.bank || 'item ini';
      if (await confirmBox({ title: `Hapus “${label}”?`, ok: 'Hapus', danger: true })) { inv[k].splice(i, 1); changed({ panel: true }); }
      break;
    }
    case 'preset': {
      const p = TEXT_PRESETS[el.dataset.k];
      if (!p) break;
      if (!(await confirmBox({ title: `Pakai template ${p.label}?`, text: 'Salam, kalimat pengantar, kutipan, dan penutup akan diganti dengan template ini.', ok: 'Pakai template' }))) break;
      inv.preset = el.dataset.k;
      inv.opening = { greeting: p.greeting, intro: p.intro, bismillah: p.bismillah };
      inv.quote = { ...p.quote };
      inv.closing = { text: p.closing, greeting: p.closingGreeting };
      changed({ panel: true });
      break;
    }
    case 'gal-add': addGallery(await pickFiles({ accept: 'image/*', multiple: true })); break;
    case 'gal-move': moveItem(inv.gallery, i, +el.dataset.d); changed({ panel: true }); break;
    case 'gal-del': { const [id] = inv.gallery.splice(i, 1); media.del(id); changed({ panel: true }); break; }
    case 'audition': {
      e.preventDefault();
      const k = el.dataset.k;
      if (auditionKey === k && audition.playing) { stopAudition(); renderPanel(); break; }
      const spec = auditionSpec(k);
      if (!spec) break;
      post({ type: 'ikrar:music-stop' });
      audition.set(spec);
      audition.play();
      auditionKey = k;
      renderPanel();
      break;
    }
    case 'mp3': uploadMp3(); break;
    case 'mp3-del': {
      e.preventDefault();
      stopAudition();
      const old = inv.music.customId;
      inv.music = { ...inv.music, source: inv.music.source === 'custom' ? 'library' : inv.music.source, customId: '', customName: '' };
      if (media.isId(old)) media.del(old);
      changed({ panel: true });
      break;
    }
    case 'g-prev': previewGuest = inv.guests[i]; showCover = true; sendRender(true); renderTools(); document.body.classList.add('show-preview'); fit(); break;
    case 'g-clear': previewGuest = ''; sendRender(); renderTools(); break;
    case 'g-copy': if (await copyText(guestLink(inv.guests[i]))) toast(`Link untuk ${inv.guests[i]} disalin`, 'ok'); break;
    case 'g-wa': window.open('https://wa.me/?text=' + encodeURIComponent(waText(inv.guests[i])), '_blank', 'noopener'); break;
    case 'g-copy-all': {
      const g = (inv.guests || []).slice(0, ent.features.maxGuests);
      if (!g.length) break;
      if (await copyText(g.map((n) => `${n}: ${guestLink(n)}`).join('\n'))) toast(`${g.length} link disalin`, 'ok');
      break;
    }
    case 'g-csv': {
      const g = (inv.guests || []).slice(0, ent.features.maxGuests);
      const rows = [['Nama', 'Link', 'Pesan WhatsApp'], ...g.map((n) => [n, guestLink(n), waText(n)])];
      downloadText(`tamu-${inv.slug}.csv`, '﻿' + rows.map((r) => r.map(csvCell).join(',')).join('\n'), 'text/csv;charset=utf-8');
      break;
    }
    case 'wa-ins': {
      const ta = $('#waInp');
      const s = ta.selectionStart ?? ta.value.length;
      ta.setRangeText(el.dataset.k, s, ta.selectionEnd ?? s, 'end');
      ta.focus();
      inv.waTemplate = ta.value;
      changed();
      break;
    }
    case 'wa-reset': inv.waTemplate = WA_TEMPLATE; changed({ panel: true }); break;
    case 'copy': if (await copyText(el.dataset.text)) toast('Link disalin', 'ok'); break;
    case 'publish': publish(); break;
    case 'share': shareModal(false); break;
    case 'unpublish': inv.status = 'draft'; renderTop(true); changed({ panel: true }); toast('Undangan dijadikan draf'); break;
    case 'delete': {
      if (!(await confirmBox({ title: 'Hapus undangan ini?', text: `Undangan ${coupleNames(inv).join(' & ')} beserta foto, musik, RSVP & ucapan akan dihapus permanen${store.remote ? '' : ' dari perangkat ini'}.`, ok: 'Hapus permanen', danger: true }))) break;
      stopAudition();
      try {
        // Server ikut menghapus file Drive milik undangan; prototipe menghapus media lokal satu per satu.
        if (!store.remote) await Promise.all(mediaIdsOf(inv).map((id) => media.del(id)));
        dead = true;
        await store.deleteInvitation(inv.id);
      } catch (err) { dead = false; toast(err.message || 'Gagal menghapus', 'err'); break; }
      platform.go('dashboard');
      break;
    }
    case 'cover': showCover = !showCover; stopAudition(); sendRender(true); renderTools(); break;
    case 'replay': sendRender(true); break;
    default: break;
  }
});

// Input teks/textarea/select dengan data-path -> simpan ke JSON.
panel.addEventListener('input', (e) => {
  const el = e.target;
  if (el.id === 'guestsInp') {
    const seen = new Set();
    inv.guests = el.value.split('\n').map((s) => s.trim().slice(0, 80)).filter((s) => s && !seen.has(s.toLowerCase()) && seen.add(s.toLowerCase()));
    const max = ent.features.maxGuests;
    $('#gCount').textContent = `${inv.guests.length}/${max === Infinity ? '∞' : max}`;
    $('#guestList').innerHTML = guestListHTML();
    changed();
    return;
  }
  if (el.id === 'slugInp') {
    const v = el.value.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '').replace(/-{2,}/g, '-');
    if (v !== el.value) el.value = v;
    const [k, msg] = slugMsg(v);
    const m = $('#slugMsg');
    m.textContent = msg;
    m.style.color = `var(--${k === 'ok' ? 'ok' : 'err'})`;
    el.classList.toggle('bad', k !== 'ok');
    if (k !== 'ok' || v === inv.slug) return;
    if (!store.checkSlug) { inv.slug = v; changed(); renderTools(); return; }
    // Versi server: pastikan alamat belum dipakai pengguna lain sebelum disimpan.
    m.textContent = 'Memeriksa ketersediaan…';
    m.style.color = 'var(--mute)';
    store.checkSlug(v, inv.id).then((free) => {
      if (el.value !== v || dead) return;
      m.textContent = free ? 'Tersedia' : 'Sudah dipakai undangan lain.';
      m.style.color = `var(--${free ? 'ok' : 'err'})`;
      el.classList.toggle('bad', !free);
      if (free && v !== inv.slug) { inv.slug = v; changed(); renderTools(); }
    });
    return;
  }
  if (el.dataset.color) {
    inv.style = inv.style || emptyStyle();
    inv.style[el.dataset.color] = el.value;
    const code = el.parentElement.querySelector('code');
    if (code) code.textContent = el.value;
    el.closest('.color-f').classList.add('custom');
    changed();
    return;
  }
  if (el.dataset.path && el.type !== 'checkbox' && el.type !== 'radio') {
    setPath(inv, el.dataset.path, el.value);
    changed();
    // Judul kartu daftar ikut berubah tanpa render ulang panel.
    const m = el.dataset.path.match(/^(events|story|gifts)\.(\d+)\.(title|bank)$/);
    if (m) { const b = el.closest('.li') && el.closest('.li').querySelector('.li-head b'); if (b) b.lastChild.textContent = el.value || (m[1] === 'gifts' ? 'Rekening' : 'Acara'); }
  }
});
panel.addEventListener('change', (e) => {
  const el = e.target;
  if (el.dataset.color) { renderPanel(); return; } // tampilkan tombol reset
  if (el.id === 'tos') { tosOk = el.checked; const b = $('#mp3Btn'); if (b) b.disabled = !tosOk; return; }
  if (el.name === 'music') {
    const v = el.value;
    inv.music = inv.music || {};
    if (v === 'none') inv.music.source = 'none';
    else if (v === 'custom') inv.music.source = 'custom';
    else { inv.music.source = 'library'; inv.music.trackId = v.slice(4); }
    changed({ panel: true });
    return;
  }
  if (el.dataset.path && el.type === 'checkbox') { setPath(inv, el.dataset.path, el.checked); changed({ panel: el.hasAttribute('data-rerender') }); return; }
  if (el.dataset.path && el.tagName === 'SELECT') { setPath(inv, el.dataset.path, el.value); changed({ panel: true }); }
});
// Tarik & lepas foto ke galeri.
panel.addEventListener('dragover', (e) => { const dz = e.target.closest('.dropzone'); if (dz) { e.preventDefault(); dz.classList.add('over'); } });
panel.addEventListener('dragleave', (e) => { const dz = e.target.closest('.dropzone'); if (dz && !dz.contains(e.relatedTarget)) dz.classList.remove('over'); });
panel.addEventListener('drop', (e) => {
  const dz = e.target.closest('.dropzone');
  if (!dz) return;
  e.preventDefault();
  dz.classList.remove('over');
  addGallery([...e.dataTransfer.files]);
});

// Perubahan dari tab lain: RSVP baru -> perbarui pratinjau; langganan vendor -> hitung ulang hak fitur.
// Versi server juga mengirim: hasil simpan ('invitation:<id>') dan penolakan ('save-error').
store.onExternalChange((key, detail) => {
  if (dead || !inv) return;
  if (key === 'rsvp:' + inv.id) sendRender();
  if (key === 'account') { refreshEnt(); renderTop(true); renderPanel(); sendRender(); }
  if (key === 'invitations' && !store.getInvitation(inv.id)) { dead = true; platform.go('dashboard'); }
  if (key === 'invitation:' + inv.id) {
    refreshEnt();
    renderTop(true);
    if (detail && detail.saved) return;
    const typing = document.activeElement && panel.contains(document.activeElement) && /INPUT|TEXTAREA/.test(document.activeElement.tagName);
    if (!typing) renderPanel();
    sendRender();
  }
  if (key === 'save-error' && detail && detail.error) toast(detail.error.message, 'err', 5000);
});
if (store.onSaveState) {
  store.onSaveState((st, msg) => {
    const el = $('#saveState');
    if (!el) return;
    el.classList.toggle('saving', st === 'saving');
    el.classList.toggle('err', st === 'error');
    el.textContent = st === 'saving' ? 'Menyimpan…' : st === 'error' ? 'Belum tersimpan' : 'Tersimpan';
    el.title = msg || '';
  });
}

// ---------------------------------------------------------------- start
async function start() {
  ensureFrameCSS();
  appChrome();
  let id = qs.get('id') || store.getActiveId();
  inv = (id && store.getInvitation(id)) || store.listInvitations()[0] || null;
  if (qs.has('new') || !inv) {
    const q = quota();
    if (inv && q.used >= q.max) toast(q.vendor ? `Kuota ${q.plan.name} (${q.max} undangan) penuh` : `Akun pribadi hanya bisa punya ${q.max} undangan Gratis. Upgrade undangan yang ada atau berlangganan vendor.`, 'err', 5000);
    else {
      try {
        if (store.remote) panel.innerHTML = '<div class="empty"><p>Menyiapkan undangan baru…</p></div>';
        inv = await store.createInvitation({});
      } catch (err) {
        if (!inv) {
          panel.innerHTML = `<div class="notice err" style="margin:20px">${IC.x}<div><b>Undangan belum bisa dibuat</b>${esc(err.message)}<div class="notice-actions"><a class="b b-sm" href="dashboard.html">Ke Dashboard</a></div></div></div>`;
          return;
        }
        toast(err.message, 'err', 5000);
      }
    }
  }
  store.setActiveId(inv.id);
  // Lengkapi field yang mungkin belum ada pada data lama.
  inv.style = { ...emptyStyle(), ...(inv.style || {}) };
  inv.sections = inv.sections || {};
  inv.music = inv.music || { source: 'library', trackId: 'music-box', customId: '', customName: '' };
  inv.guests = inv.guests || [];
  refreshEnt();
  const t = qs.get('theme');
  if (t && THEMES.some((x) => x.id === t)) {
    if (getTheme(t).tier !== 'premium' || ent.features.premiumThemes) {
      if (inv.themeId !== t) { inv.themeId = t; inv.style = emptyStyle(); store.saveInvitation(inv); }
    } else tryTheme = t;
  }
  if (qs.has('tab') && PANELS[qs.get('tab')]) tab = qs.get('tab');
  platform.replaceUrl('builder', { id: inv.id, tab: tab !== 'tema' ? tab : '' });
  await media.preload(mediaIdsOf(inv));

  $('#stageClose').innerHTML = IC.x;
  $('#fab').innerHTML = `${IC.phone}Pratinjau`;
  $('#fab').addEventListener('click', () => { document.body.classList.add('show-preview'); requestAnimationFrame(fit); });
  $('#stageClose').addEventListener('click', () => document.body.classList.remove('show-preview'));
  renderTop(true);
  renderTabs();
  renderPanel();
  renderTools();
  fit();
  platform.loadFrame(frame, { preview: 1 });
  if (tryTheme) toast(`Mencoba tema premium “${getTheme(tryTheme).name}” di pratinjau`);
}
start();
return {  };
});
__def('chrome', function (__req) {
// Bingkai aplikasi yang dipakai semua halaman UI (bukan halaman undangan tamu):
// tema gelap/terang, latar pelaminan samar, logo beranimasi, dan footer hak cipta + kontak admin.
const { APP } = __req('config');
const { IC } = __req('icons');
const { LOGO } = __req('ui');
const { esc } = __req('util');
const { pelaminanSVG } = __req('backdrop');

// ---------------------------------------------------------------- tema gelap / terang
const KEY = 'nk:theme';
const root = document.documentElement;
const mq = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;
const stored = () => { try { const t = localStorage.getItem(KEY); return t === 'dark' || t === 'light' ? t : ''; } catch { return ''; } };
const currentTheme = () => stored() || (mq && mq.matches ? 'dark' : 'light');

const toggleLabel = (t) => (t === 'dark' ? 'Ganti ke tema terang' : 'Ganti ke tema gelap');
// Tombol ganti tema: ikon matahari saat gelap, bulan saat terang.
const themeToggleHTML = (cls = '') => {
  const t = currentTheme();
  return `<button type="button" class="theme-tg${cls ? ' ' + cls : ''}" data-theme-toggle title="${toggleLabel(t)}" aria-label="${toggleLabel(t)}">${t === 'dark' ? IC.sun : IC.moon}</button>`;
};

function applyTheme() {
  const t = stored();
  if (t) root.setAttribute('data-theme', t); else root.removeAttribute('data-theme');
  const now = currentTheme();
  document.querySelectorAll('[data-theme-toggle]').forEach((b) => {
    b.innerHTML = now === 'dark' ? IC.sun : IC.moon;
    b.title = toggleLabel(now);
    b.setAttribute('aria-label', toggleLabel(now));
  });
}
function setTheme(t) {
  try { localStorage.setItem(KEY, t); } catch { /* mode privat: berlaku sampai halaman ditutup */ }
  root.classList.add('theme-anim');
  applyTheme();
  setTimeout(() => root.classList.remove('theme-anim'), 500);
}

// ---------------------------------------------------------------- latar pelaminan
function mountBackdrop() {
  if (document.getElementById('appBg')) return;
  const d = document.createElement('div');
  d.id = 'appBg';
  d.className = 'app-bg';
  d.setAttribute('aria-hidden', 'true');
  const img = new Image();
  img.alt = '';
  img.decoding = 'async';
  img.src = '/bg-pelaminan.webp';
  img.onerror = () => { img.onerror = null; img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(pelaminanSVG()); };
  d.appendChild(img);
  document.body.appendChild(d);
}

let inited = false;
// Dipanggil setiap halaman UI: memasang latar dan mengaktifkan tombol tema (aman dipanggil berulang).
function appChrome() {
  mountBackdrop();
  applyTheme();
  if (inited) return;
  inited = true;
  document.addEventListener('click', (e) => {
    const b = e.target.closest && e.target.closest('[data-theme-toggle]');
    if (!b) return;
    e.preventDefault();
    setTheme(currentTheme() === 'dark' ? 'light' : 'dark');
  });
  if (mq) {
    const on = () => { if (!stored()) applyTheme(); };
    if (mq.addEventListener) mq.addEventListener('change', on); else if (mq.addListener) mq.addListener(on);
  }
}

// ---------------------------------------------------------------- logo
// Huruf nama aplikasi dipisah agar bisa bergelombang & berwarna saat kursor di atas logo.
function brandHTML(name = APP.name) {
  const letters = [...String(name)].map((ch, i) => `<i style="--i:${i}">${ch === ' ' ? '&nbsp;' : esc(ch)}</i>`).join('');
  return `${LOGO}<span class="sr">${esc(name)}</span><span class="brand-word" aria-hidden="true">${letters}</span>`;
}

// ---------------------------------------------------------------- footer
const waLink = (n) => {
  let d = String(n || '').replace(/\D/g, '');
  if (d.startsWith('0')) d = '62' + d.slice(1);
  return d ? 'https://wa.me/' + d : '';
};
const waShow = (n) => String(n || '').replace(/\D/g, '').replace(/^(\d{4})(\d{4})(\d+)$/, '$1-$2-$3');

function contactItems(c) {
  return [
    c.name ? `<li>${IC.user}<span>${esc(c.name)}</span></li>` : '',
    c.whatsapp ? `<li>${IC.wa}<a href="${esc(waLink(c.whatsapp))}" target="_blank" rel="noopener">WhatsApp ${esc(waShow(c.whatsapp))}</a></li>` : '',
    c.email ? `<li>${IC.mail}<a href="mailto:${esc(c.email)}" target="_blank" rel="noopener">${esc(c.email)}</a></li>` : '',
  ].join('');
}
function copyright(c) {
  return `© ${new Date().getFullYear()} ${esc(APP.name)}${c.name ? ` · ${esc(c.name)}` : ''}. ${esc(c.note || 'Hak cipta dilindungi undang-undang.')}`;
}

// full: footer lengkap (beranda). compact: satu baris untuk dashboard, admin, dan halaman masuk.
function footerHTML({ full = false, note = '', links = [] } = {}) {
  const c = APP.contact || {};
  if (!full) {
    return `<footer class="site-foot compact" data-mounted><div class="wrap sf-in">
      <span class="sf-copy">${copyright(c)}</span><ul class="sf-contact">${contactItems(c)}</ul></div></footer>`;
  }
  return `<footer class="site-foot" data-mounted><div class="wrap sf-grid">
      <div class="sf-brand"><a class="logo" href="index.html">${brandHTML()}</a>
        <p>${esc(APP.tagline)} — tema animasi, musik, RSVP, amplop digital, dan link nama tamu dalam satu tempat.</p></div>
      ${links.length ? `<nav class="sf-col" aria-label="Menu footer"><h4>Jelajahi</h4><ul>${links.map(([href, label]) => `<li><a href="${esc(href)}">${esc(label)}</a></li>`).join('')}</ul></nav>` : ''}
      <div class="sf-col"><h4>Kontak admin</h4><ul class="sf-contact">${contactItems(c)}</ul></div>
    </div>
    <div class="wrap sf-bottom"><span class="sf-copy">${copyright(c)}</span>${note ? `<span class="sf-note">${esc(note)}</span>` : ''}</div></footer>`;
}
return { currentTheme, themeToggleHTML, setTheme, mountBackdrop, appChrome, brandHTML, waLink, waShow, footerHTML };
});
__def('config', function (__req) {
// Konfigurasi produk: merek, paket langganan, kunci fitur, pustaka musik, preset teks.
// Ubah harga/kuota di sini — seluruh UI (landing, builder, dashboard) membaca dari objek ini.

const APP = {
  name: 'nikahkuy',
  tagline: 'Undangan Pernikahan Digital',
  domain: 'nikahkuy.id', // domain produksi; link tamu memakai format https://nikahkuy.id/<slug>?to=Nama
  reservedSlugs: ['undangan', 'builder', 'dashboard', 'index', 'assets', 'api', 'admin', 'media', 'login', 'harga'],
  // Kontak admin & hak cipta di footer (bisa diubah admin di versi Apps Script).
  contact: { name: 'wiradiansyah', whatsapp: '082281661514', email: 'wiradiansyahwira@gmail.com', note: 'Hak cipta dilindungi undang-undang.' },
};

const FREE = {
  premiumThemes: false, customMusic: false, removeWatermark: false, hdGallery: false, loveStory: false,
  analytics: false, whiteLabel: false, maxGallery: 4, maxGuests: 30, maxInvitations: 1,
};
const GOLD = {
  premiumThemes: true, customMusic: true, removeWatermark: true, hdGallery: true, loveStory: true,
  analytics: true, whiteLabel: false, maxGallery: 40, maxGuests: Infinity, maxInvitations: 1,
};

const PLANS = {
  // ---- B2C: paket durasi aktif per undangan ----
  free: {
    id: 'free', target: 'b2c', name: 'Gratis', price: 0, period: 'aktif 3 hari', durationDays: 3,
    blurb: 'Coba semua dasar fitur, cocok untuk uji tampilan.',
    features: { ...FREE },
  },
  silver: {
    id: 'silver', target: 'b2c', name: 'Silver', price: 79000, period: 'aktif 3 bulan', durationDays: 90,
    blurb: 'Semua tema premium, musik sendiri, tanpa watermark.',
    features: { ...FREE, premiumThemes: true, customMusic: true, removeWatermark: true, loveStory: true, maxGallery: 15, maxGuests: 500 },
  },
  gold: {
    id: 'gold', target: 'b2c', name: 'Gold', price: 149000, period: 'aktif 1 tahun', durationDays: 365, badge: 'Terlaris',
    blurb: 'Galeri HD, tamu tanpa batas, analitik pengunjung.',
    features: { ...GOLD },
  },
  // ---- B2B: langganan bulanan vendor / WO / reseller ----
  vendor_starter: {
    id: 'vendor_starter', target: 'b2b', name: 'Vendor Starter', price: 299000, period: 'per bulan', durationDays: 30,
    blurb: 'Untuk WO/reseller yang baru mulai: 15 undangan aktif per bulan.',
    features: { ...GOLD, maxInvitations: 15 },
  },
  vendor_pro: {
    id: 'vendor_pro', target: 'b2b', name: 'Vendor Pro', price: 599000, period: 'per bulan', durationDays: 30, badge: 'White-label',
    blurb: 'Undangan tanpa batas + white-label dengan merek Anda sendiri.',
    features: { ...GOLD, maxInvitations: Infinity, whiteLabel: true },
  },
};

// Baris perbandingan fitur pada tabel harga.
const FEATURE_ROWS = [
  ['Tema', (f) => (f.premiumThemes ? 'Semua tema (termasuk premium)' : 'Tema gratis saja')],
  ['Musik latar', (f) => (f.customMusic ? 'Pustaka + unggah MP3 sendiri' : 'Pustaka musik bawaan')],
  ['Galeri foto', (f) => `${f.maxGallery} foto${f.hdGallery ? ' (HD)' : ''}`],
  ['Link nama tamu', (f) => (f.maxGuests === Infinity ? 'Tanpa batas' : `${f.maxGuests} tamu`)],
  ['RSVP & buku tamu', () => true],
  ['Amplop digital & QRIS', () => true],
  ['Kisah cinta (timeline)', (f) => f.loveStory],
  ['Tanpa watermark', (f) => f.removeWatermark],
  ['Analitik pengunjung', (f) => f.analytics],
  ['White-label (merek Anda)', (f) => f.whiteLabel],
  ['Jumlah undangan', (f) => (f.maxInvitations === Infinity ? 'Tanpa batas' : `${f.maxInvitations} undangan`)],
];

const PAYMENT_METHODS = [
  { id: 'qris', group: 'QRIS', label: 'QRIS (semua e-wallet & m-banking)' },
  { id: 'va_bca', group: 'Virtual Account', label: 'BCA Virtual Account' },
  { id: 'va_bni', group: 'Virtual Account', label: 'BNI Virtual Account' },
  { id: 'va_bri', group: 'Virtual Account', label: 'BRI Virtual Account' },
  { id: 'va_mandiri', group: 'Virtual Account', label: 'Mandiri Bill Payment' },
  { id: 'gopay', group: 'E-Wallet', label: 'GoPay' },
  { id: 'ovo', group: 'E-Wallet', label: 'OVO' },
  { id: 'dana', group: 'E-Wallet', label: 'DANA' },
  { id: 'shopeepay', group: 'E-Wallet', label: 'ShopeePay' },
];

// Pustaka musik bawaan. Di prototipe ini lagu disintesis langsung di browser (Web Audio) sehingga
// 100% bebas royalti dan tanpa file. Di produksi, isi `src` dengan URL MP3 royalty-free di R2/CDN
// (96–128 kbps) — pemutar otomatis memakai file bila `src` tersedia.
const MUSIC_LIBRARY = [
  { id: 'music-box', title: 'Kotak Musik Senja', mood: 'Manis', desc: 'Denting kotak musik yang lembut', src: '' },
  { id: 'piano', title: 'Piano Pagi', mood: 'Romantis', desc: 'Piano hangat bertempo pelan', src: '' },
  { id: 'harp', title: 'Harpa Taman', mood: 'Elegan', desc: 'Petikan harpa irama waltz', src: '' },
  { id: 'gamelan', title: 'Gamelan Asmara', mood: 'Tradisional', desc: 'Nuansa gamelan laras slendro', src: '' },
  { id: 'ambient', title: 'Cahaya Lilin', mood: 'Tenang', desc: 'Pad ambien & lonceng halus', src: '' },
];

const TEXT_PRESETS = {
  islami: {
    label: 'Islami',
    greeting: "Assalamu'alaikum Warahmatullahi Wabarakatuh",
    intro: 'Maha Suci Allah yang telah menciptakan makhluk-Nya berpasang-pasangan. Dengan memohon rahmat dan ridho Allah SWT, kami bermaksud menyelenggarakan pernikahan putra-putri kami:',
    bismillah: true,
    quote: { text: 'Dan di antara tanda-tanda (kebesaran)-Nya ialah Dia menciptakan pasangan-pasangan untukmu dari jenismu sendiri, agar kamu cenderung dan merasa tenteram kepadanya, dan Dia menjadikan di antaramu rasa kasih dan sayang.', source: 'QS. Ar-Rum: 21' },
    closing: 'Merupakan suatu kehormatan dan kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir dan memberikan doa restu kepada kedua mempelai.',
    closingGreeting: "Wassalamu'alaikum Warahmatullahi Wabarakatuh",
  },
  umum: {
    label: 'Umum',
    greeting: 'Salam Bahagia',
    intro: 'Dengan penuh rasa syukur, kami mengundang Bapak/Ibu/Saudara/i untuk turut merayakan hari pernikahan kami:',
    bismillah: false,
    quote: { text: 'Cinta tidak saling memandang satu sama lain, melainkan bersama-sama memandang ke arah yang sama.', source: 'Antoine de Saint-Exupéry' },
    closing: 'Kehadiran dan doa restu Bapak/Ibu/Saudara/i merupakan kebahagiaan terbesar bagi kami.',
    closingGreeting: 'Terima kasih',
  },
  nasrani: {
    label: 'Nasrani',
    greeting: 'Salam Damai Sejahtera',
    intro: 'Dengan sukacita dan atas berkat Tuhan, kami mengundang Bapak/Ibu/Saudara/i dalam pemberkatan pernikahan kami:',
    bismillah: false,
    quote: { text: 'Demikianlah mereka bukan lagi dua, melainkan satu. Karena itu, apa yang telah dipersatukan Allah, tidak boleh diceraikan manusia.', source: 'Matius 19:6' },
    closing: 'Merupakan sukacita bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir dan memberikan doa restu.',
    closingGreeting: 'Tuhan Memberkati',
  },
  hindu: {
    label: 'Hindu',
    greeting: 'Om Swastiastu',
    intro: 'Atas Asung Kertha Wara Nugraha Ida Sang Hyang Widhi Wasa, kami bermaksud mengundang Bapak/Ibu/Saudara/i pada upacara pawiwahan putra-putri kami:',
    bismillah: false,
    quote: { text: 'Semoga kalian berdua tidak terpisahkan, menjalani hidup bersama hingga usia lanjut dengan penuh kebahagiaan.', source: 'Rgveda X.85.42' },
    closing: 'Merupakan suatu kehormatan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir dan memberikan doa restu.',
    closingGreeting: 'Om Shanti Shanti Shanti Om',
  },
};

const WA_TEMPLATE = `Kepada Yth.
Bapak/Ibu/Saudara/i
*{nama}*

Tanpa mengurangi rasa hormat, perkenankan kami mengundang Bapak/Ibu/Saudara/i untuk menghadiri acara pernikahan kami.

Info lengkap acara dapat dilihat di:
{link}

Merupakan suatu kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir dan memberikan doa restu.

Terima kasih.
{mempelai}`;

// Data contoh. Dipakai untuk demo tema dan sebagai isi awal undangan baru.
function sampleInvitation(themeId = 'sakura-blush') {
  const p = TEXT_PRESETS.islami;
  return {
    id: 'demo',
    slug: 'andi-siti',
    themeId,
    status: 'published',
    plan: 'gold',
    planExpiresAt: Date.now() + 365 * 864e5,
    createdAt: Date.now(),
    updatedAt: Date.now(),
    preset: 'islami',
    couple: {
      order: 'groom',
      groom: { nickname: 'Andi', name: 'Andi Pratama, S.Kom.', childOrder: 'Putra pertama', father: 'Bapak Ahmad Fauzi', mother: 'Ibu Nur Aini', instagram: 'andipratama', photo: '' },
      bride: { nickname: 'Siti', name: 'Siti Rahmawati, S.Pd.', childOrder: 'Putri kedua', father: 'Bapak Hasan Basri', mother: 'Ibu Dewi Lestari', instagram: 'sitirahma', photo: '' },
    },
    coverPhoto: '',
    opening: { greeting: p.greeting, intro: p.intro, bismillah: p.bismillah },
    quote: { ...p.quote },
    closing: { text: p.closing, greeting: p.closingGreeting },
    hashtag: '#AndiSitiSelamanya',
    events: [
      { id: 'ev1', title: 'Akad Nikah', date: '2027-02-13', start: '08:00', end: '10:00', tz: 'WIB', venue: 'Masjid Agung Al-Ikhlas', address: 'Jl. Melati No. 10, Kebayoran Baru, Jakarta Selatan', mapsUrl: '' },
      { id: 'ev2', title: 'Resepsi', date: '2027-02-13', start: '11:00', end: '14:00', tz: 'WIB', venue: 'Gedung Graha Kencana', address: 'Jl. Kenanga Raya No. 25, Kebayoran Baru, Jakarta Selatan', mapsUrl: '' },
    ],
    story: [
      { id: 's1', year: '2019', title: 'Pertama Bertemu', text: 'Kami bertemu di sebuah acara kampus. Obrolan singkat tentang buku favorit menjadi awal dari segalanya.' },
      { id: 's2', year: '2023', title: 'Menjalin Komitmen', text: 'Setelah bertahun-tahun bersahabat, kami memutuskan untuk melangkah lebih serius.' },
      { id: 's3', year: '2026', title: 'Lamaran', text: 'Dengan restu kedua keluarga, Andi melamar Siti dalam acara sederhana yang penuh kehangatan.' },
    ],
    gallery: [],
    gifts: [
      { id: 'g1', bank: 'BCA', number: '1234567890', holder: 'Andi Pratama' },
      { id: 'g2', bank: 'Mandiri', number: '1370012345678', holder: 'Siti Rahmawati' },
    ],
    qris: '',
    giftAddress: 'Jl. Kenanga Raya No. 25, Kebayoran Baru, Jakarta Selatan 12110',
    music: { source: 'library', trackId: 'music-box', customId: '', customName: '' },
    style: { accent: '', bg: '', text: '', cover: '', frame: '', particle: '' },
    sections: { quote: true, countdown: true, story: true, gallery: true, rsvp: true, wishes: true, gift: true, particles: true, animation: true },
    guests: ['Budi Santoso', 'Keluarga Bapak Rudi', 'Rina & Pasangan'],
    waTemplate: WA_TEMPLATE,
  };
}
return { APP, PLANS, FEATURE_ROWS, PAYMENT_METHODS, MUSIC_LIBRARY, TEXT_PRESETS, WA_TEMPLATE, sampleInvitation };
});
__def('dashboard', function (__req) {
// Dashboard: daftar undangan, statistik kunjungan, RSVP & buku tamu, langganan vendor (B2B) + white-label.
const { APP, PLANS } = __req('config');
const { store, entitlements, media, mediaIdsOf, quota } = __req('gas/store');
const { resolveTheme, themeThumbHTML, thumbFontHref, loadFontLink, ensureFrameCSS } = __req('themes');
const { coupleNames } = __req('render');
const { openUpgrade, openPayment, paymentsHTML } = __req('gas/upgrade');
const { platform } = __req('gas/platform');
const { IC } = __req('icons');
const { confirmBox } = __req('ui');
const { appChrome, brandHTML, themeToggleHTML, footerHTML } = __req('chrome');
const { $, esc, debounce, timeAgo, daysLeft, toast, downloadText, csvCell, fmtShortDate } = __req('util');

const dash = $('#dash');
let account = store.getAccount();
let sel = store.getActiveId();
let filter = 'all', query = '';
const linkOf = (inv) => platform.inviteUrl(inv.slug);
const fmtDate = (ts) => new Date(ts).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
const ATT = { hadir: ['Hadir', 'ok'], tidak: ['Tidak hadir', 'err'], ragu: ['Ragu-ragu', 'warn'] };

ensureFrameCSS();
appChrome();
if (!document.querySelector('.site-foot')) dash.insertAdjacentHTML('afterend', footerHTML());
$('#topbar').innerHTML = `<a class="logo" href="index.html">${brandHTML()}</a>
  <div class="tb-title"><b>Dashboard</b><small id="acctName"></small></div>
  <div class="tb-actions">${themeToggleHTML('sm')}<a class="b b-sm b-ghost" href="index.html">${IC.heart}<span class="b-label">Beranda</span></a>
  ${account.role === 'admin' ? `<a class="b b-sm b-soft" href="admin.html">${IC.shield}<span class="b-label">Admin</span></a>` : ''}
  <a class="b b-sm" href="builder.html">${IC.edit}<span class="b-label">Buka editor</span></a>
  ${store.logout ? `<button type="button" class="b b-sm b-ghost" id="logoutBtn" title="Keluar">${IC.x}<span class="b-label">Keluar</span></button>` : ''}</div>`;
if (store.logout) {
  $('#logoutBtn').addEventListener('click', async () => {
    if (!(await confirmBox({ title: 'Keluar dari akun?', ok: 'Keluar' }))) return;
    await store.logout();
    platform.go('home');
  });
}

function vendorEnt() { return entitlements(null, account); }

// ---------------------------------------------------------------- bagian halaman
function acctHTML() {
  const qv = quota(account);
  const ve = vendorEnt();
  const pct = qv.max === Infinity ? 8 : Math.min(100, (qv.used / qv.max) * 100);
  const quotaCard = `<section class="group"><div class="group-title"><span>Kuota undangan</span><span class="badge ${ve.vendor ? 'brand' : ''}">${ve.vendor ? esc(ve.plan.name) : 'Akun pribadi'}</span></div>
    <div class="meter"><i style="width:${pct}%"></i></div>
    <p class="hint" style="margin-bottom:0">${qv.vendor
      ? `${qv.used} dari ${qv.max === Infinity ? 'tanpa batas' : qv.max} undangan terpakai.`
      : `${qv.used} dari ${qv.max} undangan Gratis terpakai. Undangan berbayar (Silver/Gold) dibeli per undangan tanpa batas.`}</p></section>`;
  let vendor;
  if (ve.vendor) {
    const d = daysLeft(ve.expiresAt);
    vendor = `<section class="group" id="vendor"><div class="group-title"><span>${IC.store} Langganan vendor</span><span class="badge brand">${esc(ve.plan.name)}</span></div>
      <p class="hint" style="margin-top:0">Aktif hingga <b>${fmtDate(ve.expiresAt)}</b> (sisa ${d} hari). Semua undangan di akun ini mendapat fitur Gold.</p>
      ${ve.features.whiteLabel
        ? `<label class="fl"><span>Nama bisnis (white-label)</span><input class="inp" id="brandInp" maxlength="40" placeholder="mis. Sekar Wedding Organizer" value="${esc(account.brandName || '')}">
           <small class="hint" style="margin:0">Tampil di footer setiap undangan: “Dipersembahkan oleh …”, menggantikan merek ${esc(APP.name)}.</small></label>`
        : `<div class="lock-card">${IC.lock}<div><b>White-label</b>Tampilkan merek bisnis Anda di semua undangan klien.</div><button type="button" class="b b-sm b-gold" data-act="vendor-sub" data-plan="vendor_pro">Vendor Pro</button></div>`}
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px"><button type="button" class="b b-sm" data-act="vendor-sub" data-plan="${ve.planId}">Perpanjang 1 bulan</button>
      ${store.remote ? '' : `<button type="button" class="b b-sm b-ghost" data-act="vendor-stop">Hentikan langganan</button>`}</div></section>`;
  } else {
    vendor = `<section class="group" id="vendor"><div class="group-title"><span>${IC.store} Vendor, WO & reseller</span><span class="badge">B2B</span></div>
      <p class="hint" style="margin-top:0">Langganan bulanan untuk mengelola banyak undangan klien: <b>Vendor Starter</b> ${PLANS.vendor_starter.features.maxInvitations} undangan, <b>Vendor Pro</b> tanpa batas + white-label.</p>
      <button type="button" class="b b-sm" data-act="vendor-sub">${IC.crown}Lihat paket vendor</button></section>`;
  }
  return `<div class="acct">${quotaCard}${vendor}</div>`;
}

function invCards(list) {
  const qv = quota(account);
  const cards = list.map((inv) => {
    const e = entitlements(inv, account);
    const names = coupleNames(inv).join(' & ');
    const ev0 = (inv.events || []).find((x) => x.date);
    const pub = inv.status === 'published';
    const exp = e.vendor ? '' : e.expired ? '<span class="badge err">Kedaluwarsa</span>' : e.expiresAt ? `<span class="badge">sisa ${daysLeft(e.expiresAt)} hari</span>` : '';
    return `<div class="inv-card${inv.id === sel ? ' on' : ''}" data-act="select" data-id="${inv.id}" role="button" tabindex="0" aria-pressed="${inv.id === sel}">
      <div class="tt-mini">${themeThumbHTML(resolveTheme(inv), { names, date: ev0 ? fmtShortDate(ev0.date) : '' })}</div>
      <div><h3>${esc(names)}</h3><span class="slug">${esc(APP.domain)}/${esc(inv.slug)}</span>
        <div class="tags"><span class="badge ${pub ? 'ok' : 'warn'}">${pub ? 'Terbit' : 'Draf'}</span><span class="badge ${e.vendor ? 'brand' : e.planId === 'free' ? '' : 'gold'}">${e.vendor ? 'Vendor' : esc(e.plan.name)}</span>${exp}</div>
        <div class="acts"><a class="b b-sm" href="builder.html?id=${encodeURIComponent(inv.id)}">${IC.edit}Edit</a>
          <a class="b b-sm b-ghost" href="${esc(linkOf(inv))}" target="_blank" rel="noopener">${IC.external}Lihat</a>
          <button type="button" class="b b-icon danger" data-act="del" data-id="${inv.id}" title="Hapus undangan">${IC.trash}</button></div></div></div>`;
  }).join('');
  const full = qv.used >= qv.max;
  return `<div class="sec-h"><h2>Undangan saya</h2></div><div class="inv-grid">${cards}
    <button type="button" class="inv-new" data-act="new">${IC.plus}Undangan baru<small>${full ? (qv.vendor ? 'Kuota paket penuh' : 'Kuota gratis terpakai') : 'Mulai dari tema pilihan'}</small></button></div>`;
}

function rsvpRows(inv) {
  const q = query.trim().toLowerCase();
  const rows = store.listRsvp(inv.id).filter((r) =>
    (filter === 'all' || (filter === 'hidden' ? r.hidden : r.attendance === filter)) &&
    (!q || r.name.toLowerCase().includes(q) || (r.message || '').toLowerCase().includes(q)));
  if (!rows.length) return `<tr><td colspan="6"><div class="empty">${IC.users}${store.listRsvp(inv.id).length ? 'Tidak ada yang cocok dengan filter.' : 'Belum ada konfirmasi kehadiran.'}</div></td></tr>`;
  return rows.map((r) => {
    const [l, c] = ATT[r.attendance] || ATT.hadir;
    return `<tr class="${r.hidden ? 'hid' : ''}"><td><b>${esc(r.name)}</b></td><td><span class="badge ${c}">${l}</span></td>
      <td>${r.attendance === 'hadir' ? r.pax : '–'}</td><td class="msg">${r.message ? esc(r.message) : '<span class="muted">–</span>'}</td>
      <td class="muted" style="white-space:nowrap">${timeAgo(r.at)}</td>
      <td class="acts"><button type="button" class="b b-icon" data-act="hide" data-r="${r.id}" title="${r.hidden ? 'Tampilkan ucapan di undangan' : 'Sembunyikan ucapan dari undangan'}">${r.hidden ? IC.eye : IC.x}</button>
      <button type="button" class="b b-icon danger" data-act="rdel" data-r="${r.id}" title="Hapus">${IC.trash}</button></td></tr>`;
  }).join('');
}

function detailHTML(inv) {
  if (!inv) return `<div class="group empty" style="margin-top:20px">${IC.heart}<p>Belum ada undangan. Mulai dari tema favorit Anda.</p><a class="b" href="builder.html?new=1">${IC.plus}Buat undangan</a></div>`;
  const e = entitlements(inv, account);
  const rs = store.listRsvp(inv.id);
  const v = store.getViews(inv.id);
  const hadir = rs.filter((r) => r.attendance === 'hadir');
  const pax = hadir.reduce((s, r) => s + (r.pax || 1), 0);
  const cnt = (k) => rs.filter((r) => r.attendance === k).length;
  const names = coupleNames(inv).join(' & ');
  const analytics = e.features.analytics;
  const days = [...Array(14)].map((_, i) => {
    const d = new Date(Date.now() - (13 - i) * 864e5);
    const k = d.toISOString().slice(0, 10);
    return { n: analytics ? v.days[k] || 0 : 3 + ((i * 7) % 11), label: d.toLocaleDateString('id-ID', { day: 'numeric', month: 'short' }) };
  });
  const max = Math.max(1, ...days.map((d) => d.n));
  const chart = `<div class="chart${analytics ? '' : ' locked'}">${days.map((d, i) => `<div class="bar"><i style="height:${Math.round((d.n / max) * 82)}%"${analytics ? ` data-v="${d.n} kunjungan"` : ''}></i><small>${i % 2 ? '&nbsp;' : esc(d.label)}</small></div>`).join('')}</div>`;
  const top = Object.entries(v.guests).sort((a, b) => b[1] - a[1]).slice(0, 6);
  const lock = `<div class="lock-card">${IC.lock}<div><b>Analitik pengunjung</b>Grafik harian & tamu yang membuka link tersedia di paket Gold.</div><a class="b b-sm b-gold" href="builder.html?id=${encodeURIComponent(inv.id)}&tab=paket">Upgrade</a></div>`;
  const chips = [['all', 'Semua', rs.length], ['hadir', 'Hadir', cnt('hadir')], ['tidak', 'Tidak', cnt('tidak')], ['ragu', 'Ragu', cnt('ragu')], ['hidden', 'Disembunyikan', rs.filter((r) => r.hidden).length]];
  return `<div class="sec-h"><h2>Statistik · ${esc(names)}</h2><div style="display:flex;gap:8px;flex-wrap:wrap">
      ${rs.length || !store.seedDemo ? '' : `<button type="button" class="b b-sm b-ghost" data-act="seed">${IC.sparkle}Isi data contoh</button>`}
      <a class="b b-sm b-ghost" href="builder.html?id=${encodeURIComponent(inv.id)}&tab=tamu">${IC.send}Kirim ke tamu</a></div></div>
    <div class="stats">
      <div class="stat"><span>${IC.eye}Kunjungan</span><b>${v.total}</b><small>${Object.keys(v.guests).length} tamu bernama</small></div>
      <div class="stat s-ok"><span>${IC.check}Hadir</span><b>${hadir.length}</b><small>total ${pax} orang</small></div>
      <div class="stat s-err"><span>${IC.x}Tidak hadir</span><b>${cnt('tidak')}</b><small>konfirmasi</small></div>
      <div class="stat s-warn"><span>${IC.users}Ragu-ragu</span><b>${cnt('ragu')}</b><small>konfirmasi</small></div>
      <div class="stat"><span>${IC.heart}Ucapan</span><b>${rs.filter((r) => r.message).length}</b><small>doa & pesan</small></div>
    </div>
    <div class="two">
      <section class="group" style="margin:0"><div class="group-title"><span>Kunjungan 14 hari terakhir</span>${analytics ? '' : `<span class="badge gold">${IC.crown}Gold</span>`}</div>
        <div class="chart-wrap">${chart}${analytics ? '' : lock}</div></section>
      <section class="group" style="margin:0"><div class="group-title"><span>Tamu yang membuka link</span></div>
        ${analytics
          ? (top.length ? `<ul class="top-guests">${top.map(([g, n]) => `<li><b>${esc(g)}</b><span>${n}× dibuka</span></li>`).join('')}</ul>` : `<div class="empty">${IC.send}Belum ada tamu yang membuka link pribadi.</div>`)
          : `<p class="hint">Lihat siapa saja yang sudah membuka undangan dari link nama tamu.</p>${lock}`}</section>
    </div>
    <div class="sec-h"><h2>RSVP & buku tamu</h2></div>
    <div class="tbl-tools"><div class="chips">${chips.map(([k, l, n]) => `<button type="button" class="chip${filter === k ? ' on' : ''}" data-act="filter" data-k="${k}">${l} · ${n}</button>`).join('')}</div>
      <div style="display:flex;gap:8px"><input class="inp" id="rq" type="search" placeholder="Cari nama / ucapan" value="${esc(query)}">
      <button type="button" class="b b-sm b-ghost" data-act="csv"${rs.length ? '' : ' disabled'}>${IC.download}CSV</button></div></div>
    <div class="tbl-wrap"><table class="tbl"><thead><tr><th>Nama</th><th>Kehadiran</th><th>Jumlah</th><th>Ucapan</th><th>Waktu</th><th></th></tr></thead><tbody id="rsvpBody">${rsvpRows(inv)}</tbody></table></div>`;
}

function render() {
  account = store.getAccount();
  const list = store.listInvitations();
  if (!list.some((i) => i.id === sel)) sel = list[0] ? list[0].id : null;
  const ve = vendorEnt();
  $('#acctName').textContent = `${account.name}${ve.vendor ? ` · ${ve.plan.name}` : ''}`;
  loadFontLink('thumb-fonts', thumbFontHref(`The Wedding of 0123456789 . ${list.map((i) => coupleNames(i).join(' & ')).join(' ')}`));
  dash.innerHTML = `<div class="dash-head"><div><h1>Dashboard</h1><p>${list.length} undangan · ${ve.vendor ? `Langganan ${esc(ve.plan.name)}` : 'Akun pribadi'}</p></div>
    <button type="button" class="b" data-act="new">${IC.plus}Undangan baru</button></div>` +
    acctHTML() + paymentsHTML() + invCards(list) + detailHTML(sel && store.getInvitation(sel));
}

// ---------------------------------------------------------------- aksi
function newInvitation() {
  const qv = quota(account);
  if (qv.used < qv.max) { platform.go('builder', { new: 1 }); return; }
  if (qv.vendor) return toast(`Kuota ${qv.plan.name} (${qv.max} undangan) penuh. Upgrade ke Vendor Pro untuk tanpa batas.`, 'err', 4500);
  openUpgrade({
    target: 'b2b', reason: `Akun pribadi hanya bisa punya ${qv.max} undangan Gratis. Upgrade undangan yang ada ke Silver/Gold, atau berlangganan vendor untuk banyak undangan.`,
    onPaid: activateVendor,
  });
}
function activateVendor(planId) {
  const p = PLANS[planId];
  if (store.remote) {
    // Paket sudah diaktifkan admin di server; store sudah dimuat ulang.
    account = store.getAccount();
  } else {
    const now = Date.now();
    const base = account.plan === planId && account.planExpiresAt > now ? account.planExpiresAt : now;
    account = { ...account, plan: planId, planExpiresAt: base + p.durationDays * 864e5 };
    store.saveAccount(account);
  }
  render();
  toast(`${p.name} aktif hingga ${fmtDate(account.planExpiresAt)}`, 'ok', 4000);
}

const saveBrand = debounce((v) => { account = { ...store.getAccount(), brandName: v.trim() }; store.saveAccount(account); toast('Nama bisnis disimpan', 'ok', 1500); }, 600);

dash.addEventListener('click', async (e) => {
  const el = e.target.closest('[data-act]');
  if (!el || el.disabled) return;
  const a = el.dataset.act;
  const inv = sel && store.getInvitation(sel);
  switch (a) {
    case 'select':
      if (e.target.closest('a')) return;
      if (sel !== el.dataset.id) { sel = el.dataset.id; store.setActiveId(sel); filter = 'all'; query = ''; render(); }
      break;
    case 'new': newInvitation(); break;
    case 'del': {
      const x = store.getInvitation(el.dataset.id);
      if (!x) break;
      if (!(await confirmBox({ title: `Hapus undangan ${coupleNames(x).join(' & ')}?`, text: `Foto, musik, RSVP, dan ucapan ikut terhapus permanen${store.remote ? '' : ' dari perangkat ini'}.`, ok: 'Hapus permanen', danger: true }))) break;
      el.disabled = true;
      try {
        if (!store.remote) await Promise.all(mediaIdsOf(x).map((id) => media.del(id)));
        await store.deleteInvitation(x.id);
      } catch (err) { el.disabled = false; toast(err.message || 'Gagal menghapus', 'err'); break; }
      render();
      toast('Undangan dihapus');
      break;
    }
    case 'pay-open': openPayment(el.dataset.order, { onPaid: () => { account = store.getAccount(); render(); } }); break;
    case 'seed': if (inv) { store.seedDemo(inv.id, (inv.guests || []).slice(0, 2)); render(); toast('Data contoh ditambahkan', 'ok'); } break;
    case 'filter': filter = el.dataset.k; render(); break;
    case 'hide': {
      const r = store.listRsvp(inv.id).find((x) => x.id === el.dataset.r);
      if (r) { store.updateRsvp(inv.id, r.id, { hidden: !r.hidden }); render(); toast(r.hidden ? 'Ucapan ditampilkan lagi' : 'Ucapan disembunyikan dari undangan'); }
      break;
    }
    case 'rdel': {
      const r = store.listRsvp(inv.id).find((x) => x.id === el.dataset.r);
      if (r && (await confirmBox({ title: `Hapus RSVP dari ${r.name}?`, ok: 'Hapus', danger: true }))) { store.deleteRsvp(inv.id, r.id); render(); }
      break;
    }
    case 'csv': {
      const rows = [['Nama', 'Kehadiran', 'Jumlah', 'Ucapan', 'Waktu', 'Disembunyikan'],
        ...store.listRsvp(inv.id).map((r) => [r.name, (ATT[r.attendance] || ATT.hadir)[0], r.attendance === 'hadir' ? r.pax : 0, r.message, new Date(r.at).toLocaleString('id-ID'), r.hidden ? 'ya' : ''])];
      downloadText(`rsvp-${inv.slug}.csv`, '﻿' + rows.map((r) => r.map(csvCell).join(',')).join('\n'), 'text/csv;charset=utf-8');
      break;
    }
    case 'vendor-sub': openUpgrade({ target: 'b2b', preselect: el.dataset.plan || null, onPaid: activateVendor }); break;
    case 'vendor-stop':
      if (await confirmBox({ title: 'Hentikan langganan vendor?', text: 'Undangan kembali memakai paket masing-masing (Gratis/Silver/Gold). Fitur white-label nonaktif.', ok: 'Hentikan', danger: true })) {
        account = { ...account, plan: null, planExpiresAt: null };
        store.saveAccount(account);
        render();
      }
      break;
    default: break;
  }
});
dash.addEventListener('keydown', (e) => {
  if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('.inv-card')) { e.preventDefault(); e.target.click(); }
});
dash.addEventListener('input', (e) => {
  if (e.target.id === 'rq') {
    query = e.target.value;
    const inv = store.getInvitation(sel);
    if (inv) $('#rsvpBody').innerHTML = rsvpRows(inv);
  } else if (e.target.id === 'brandInp') saveBrand(e.target.value);
});

// RSVP baru dari tab undangan langsung muncul di sini.
// Versi server: RSVP baru diperiksa berkala; kegagalan simpan dilaporkan lewat 'save-error'.
store.onExternalChange((key, detail) => {
  if (key === 'save-error' && detail && detail.error) { toast(detail.error.message, 'err', 4500); render(); return; }
  if (document.activeElement && ['rq', 'brandInp'].includes(document.activeElement.id)) return;
  if (/^(rsvp:|views:|invitations|account)/.test(key)) { account = store.getAccount(); render(); }
});

render();
if (platform.hash() === 'vendor') requestAnimationFrame(() => { const v = $('#vendor'); if (v) v.scrollIntoView({ block: 'center' }); });
return {  };
});
__def('icons', function (__req) {
// Ikon garis untuk UI aplikasi (builder, dashboard, landing).
const s = (p, extra = '') => `<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"${extra}>${p}</svg>`;

const IC = {
  palette: s('<path d="M12 21a9 9 0 1 1 9-9c0 2.2-1.8 3.5-4 3.5h-1.6a1.9 1.9 0 0 0-1.4 3.2c.5.6.2 2.3-2 2.3z"/><circle cx="7.5" cy="11" r="1.2"/><circle cx="11" cy="7" r="1.2"/><circle cx="16" cy="8.5" r="1.2"/>'),
  couple: s('<circle cx="8" cy="8" r="3"/><circle cx="16.5" cy="9" r="2.6"/><path d="M2.5 20c.6-3.6 2.8-5.5 5.5-5.5s4.9 1.9 5.5 5.5M13.5 15.2c.9-.5 1.9-.7 3-.7 2.4 0 4.3 1.7 4.9 5.5"/>'),
  calendar: s('<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18"/>'),
  text: s('<path d="M4 6h16M4 12h11M4 18h14"/>'),
  image: s('<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="m21 16-5-5-9 9"/>'),
  music: s('<path d="M9 18V5l11-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="17" cy="16" r="3"/>'),
  gift: s('<rect x="3" y="8" width="18" height="13" rx="1"/><path d="M12 8v13M3 12h18M12 8c-1.5-3-3-5-5-5-1.7 0-2.6 2-1 3.5C7.2 7.6 12 8 12 8zm0 0c1.5-3 3-5 5-5 1.7 0 2.6 2 1 3.5C16.8 7.6 12 8 12 8z"/>'),
  send: s('<path d="M22 2 11 13"/><path d="M22 2 15 22l-4-9-9-4z"/>'),
  sliders: s('<path d="M4 6h9M17 6h3M4 12h3M11 12h9M4 18h11M19 18h1"/><circle cx="15" cy="6" r="2"/><circle cx="9" cy="12" r="2"/><circle cx="17" cy="18" r="2"/>'),
  crown: s('<path d="m3 8 4.5 4L12 5l4.5 7L21 8l-2 11H5z"/>'),
  eye: s('<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>'),
  external: s('<path d="M14 3h7v7M21 3l-9 9M19 14v5a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h5"/>'),
  copy: s('<rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h10"/>'),
  wa: s('<path d="M3.5 20.5 5 16a8.5 8.5 0 1 1 3 3z"/><path d="M9 9.5c0 3 2.5 5.5 5.5 5.5l1.3-1.4-2-1-1 .8c-1-.4-1.9-1.3-2.3-2.3l.8-1-1-2z"/>'),
  lock: s('<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>'),
  check: s('<path d="m5 12 5 5L20 7"/>'),
  x: s('<path d="M18 6 6 18M6 6l12 12"/>'),
  upload: s('<path d="M12 16V4M7 9l5-5 5 5M5 20h14"/>'),
  trash: s('<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>'),
  up: s('<path d="m18 15-6-6-6 6"/>'),
  down: s('<path d="m6 9 6 6 6-6"/>'),
  left: s('<path d="m15 18-6-6 6-6"/>'),
  right: s('<path d="m9 18 6-6-6-6"/>'),
  plus: s('<path d="M12 5v14M5 12h14"/>'),
  play: s('<path d="M7 4v16l13-8z"/>'),
  pause: s('<path d="M7 4h3v16H7zM14 4h3v16h-3z"/>'),
  phone: s('<rect x="6" y="2" width="12" height="20" rx="2.5"/><path d="M11 18h2"/>'),
  refresh: s('<path d="M21 12a9 9 0 1 1-2.6-6.4M21 3v6h-6"/>'),
  grid: s('<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>'),
  chart: s('<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>'),
  users: s('<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.7-3.8 3.3-6 6.5-6s5.8 2.2 6.5 6M16 4.5a3.5 3.5 0 0 1 0 7M18.5 14.5c1.6.9 2.7 2.8 3 5.5"/>'),
  download: s('<path d="M12 3v12M7 10l5 5 5-5M5 21h14"/>'),
  sparkle: s('<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/><path d="M19 17l.7 2 2 .7-2 .7-.7 2-.7-2-2-.7 2-.7z"/>'),
  edit: s('<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="m14 6 4 4"/>'),
  store: s('<path d="M3 9 5 4h14l2 5M4 9v11h16V9M3 9h18M9 20v-6h6v6"/>'),
  heart: s('<path d="M12 20s-8-4.6-8-10.2C4 7 6 5 8.4 5c1.6 0 2.8.9 3.6 2.1C12.8 5.9 14 5 15.6 5 18 5 20 7 20 9.8 20 15.4 12 20 12 20z"/>'),
  shield: s('<path d="M12 3 4 6v6c0 5 3.4 8.4 8 9 4.6-.6 8-4 8-9V6z"/>'),
  zap: s('<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>'),
  sun: s('<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>'),
  moon: s('<path d="M20.5 14.5A8.5 8.5 0 0 1 9.5 3.5a8.5 8.5 0 1 0 11 11z"/>'),
  star: s('<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/>'),
  mail: s('<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3.5 6.5 8.5 6.5 8.5-6.5"/>'),
  user: s('<circle cx="12" cy="8" r="4"/><path d="M4 21c.8-4 4-6 8-6s7.2 2 8 6"/>'),
  chat: s('<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20.5l1.4-4.7A8 8 0 1 1 21 12z"/>'),
  reply: s('<path d="M9 14 4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/>'),
  globe: s('<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>'),
};
return { IC };
});
__def('invitation', function (__req) {
// Halaman undangan untuk tamu. Tiga mode:
//   live    : /andi-siti?to=Budi+Santoso   atau  undangan.html?id=andi-siti&to=Budi+Santoso
//   demo    : undangan.html?demo=1&theme=royal-navy   (data contoh, untuk galeri tema)
//   preview : undangan.html?preview=1                  (di-iframe oleh builder, data via postMessage)
const { store, media } = __req('gas/store');
const { APP, PLANS, MUSIC_LIBRARY, sampleInvitation } = __req('config');
const { mountInvitation, coupleNames } = __req('render');
const { MusicPlayer } = __req('music');
const { platform } = __req('gas/platform');
const { esc, toast } = __req('util');

const qs = platform.query();
const root = document.getElementById('app');
const mode = qs.has('preview') ? 'preview' : qs.has('demo') ? 'demo' : 'live';
const guest = (qs.get('to') || '').trim().slice(0, 80);
const player = new MusicPlayer();
// Di dalam iframe (pratinjau builder / demo landing) sembunyikan scrollbar seperti layar HP sungguhan.
if (window.self !== window.top) document.documentElement.classList.add('embedded');

function musicSpec(inv, ent) {
  const m = inv.music || {};
  if (m.source === 'none') return null;
  if (m.source === 'custom' && m.customId && ent.features.customMusic) {
    const src = media.url(m.customId);
    if (src) return { kind: 'file', src, key: m.customId };
  }
  const tr = MUSIC_LIBRARY.find((x) => x.id === m.trackId) || MUSIC_LIBRARY[0];
  return tr.src ? { kind: 'file', src: tr.src, key: tr.id } : { kind: 'synth', trackId: tr.id, key: tr.id };
}

let userPaused = false;
function wireMusic(ctrl) {
  const btn = ctrl.musicBtn;
  if (!btn) return;
  const sync = (on) => { btn.classList.toggle('playing', on); btn.setAttribute('aria-pressed', on ? 'true' : 'false'); };
  sync(player.playing);
  btn.onclick = () => { userPaused = player.playing; player.toggle(); };
}
player.on((on) => { const b = document.getElementById('musicBtn'); if (b) { b.classList.toggle('playing', on); b.setAttribute('aria-pressed', on ? 'true' : 'false'); } });

// Hemat baterai & sopan: jeda musik ketika tab tidak terlihat, lanjutkan saat kembali.
let pausedByHide = false;
document.addEventListener('visibilitychange', () => {
  if (document.hidden && player.playing) { pausedByHide = true; player.pause(); }
  else if (!document.hidden && pausedByHide && !userPaused) { pausedByHide = false; player.play(); }
});

function stateScreen(title, text, cta) {
  document.documentElement.classList.remove('locked');
  root.innerHTML = `<div class="state"><div class="state-card"><p class="state-logo">${esc(APP.name)}</p><h1>${esc(title)}</h1><p>${esc(text)}</p>${cta ? '<a class="btn" href="index.html">Buat undangan Anda</a>' : ''}</div></div>`;
}

const DEMO_WISHES = [
  { name: 'Rina Kartika', attendance: 'hadir', message: 'Selamat menempuh hidup baru! Semoga menjadi keluarga yang sakinah, mawaddah, warahmah.', mins: 12 },
  { name: 'Keluarga Bapak Rudi', attendance: 'hadir', message: 'Barakallahu lakuma wa baraka alaikuma. Bahagia selalu untuk kalian berdua.', mins: 95 },
  { name: 'Dimas', attendance: 'tidak', message: 'Mohon maaf belum bisa hadir. Doa terbaik dari jauh, semoga lancar sampai hari-H!', mins: 60 * 26 },
];

async function runLive() {
  const slug = platform.slug();
  let data;
  try {
    data = slug ? await store.loadPublic(slug) : { notFound: true };
  } catch (e) {
    return stateScreen('Undangan gagal dimuat', (e && e.message) || 'Periksa koneksi internet lalu muat ulang halaman.', false);
  }
  if (data.expired) return stateScreen('Masa aktif undangan telah berakhir', 'Pemilik undangan dapat memperpanjang paket untuk mengaktifkan kembali halaman ini.', false);
  if (data.draft && !data.inv) return stateScreen('Undangan belum dipublikasikan', 'Pemilik undangan belum menerbitkan halaman ini. Coba lagi nanti.', false);
  if (!data.inv) return stateScreen('Undangan tidak ditemukan', 'Periksa kembali tautan undangan yang Anda terima.', true);
  const { inv, ent } = data;
  store.trackView(inv.id, guest);
  const spec = musicSpec(inv, ent);
  const ctrl = await mountInvitation(root, inv, {
    mode, guest, ent, showCover: true, hasMusic: !!spec,
    wishes: data.wishes,
    onOpen: () => player.play(),
    onRsvp: (d) => store.addRsvp(inv.id, d),
  });
  player.set(musicSpec(inv, ent));
  wireMusic(ctrl);
  document.title = `${coupleNames(inv).join(' & ')} — Undangan Pernikahan`;
  if (inv.status !== 'published') {
    const r = document.createElement('div');
    r.className = 'ribbon';
    r.textContent = 'Draf — belum dipublikasikan';
    document.body.appendChild(r);
  }
}

async function runDemo() {
  const inv = sampleInvitation(qs.get('theme') || 'sakura-blush');
  const ent = { planId: 'gold', plan: PLANS.gold, features: PLANS.gold.features, expired: false, vendor: false, brand: '' };
  const now = Date.now();
  const spec = musicSpec(inv, ent);
  const ctrl = await mountInvitation(root, inv, {
    mode, guest: guest || 'Tamu Undangan', ent, hasMusic: !!spec,
    showCover: !qs.has('nocover'),
    wishes: DEMO_WISHES.map((w, i) => ({ ...w, id: 'd' + i, pax: 2, at: now - w.mins * 60000 })),
    onOpen: () => player.play(),
    onRsvp: (d) => ({ ...d, id: 'demo' + Date.now(), pax: +d.pax || 1, at: Date.now(), attendance: d.attendance || 'hadir' }),
  });
  player.set(spec);
  wireMusic(ctrl);
  document.title = `Demo tema — ${inv.themeId}`;
}

function runPreview() {
  let pending = null, busy = false, pendingScroll = null;
  // scrollTo (bukan scrollIntoView) agar hanya iframe yang bergulir, bukan halaman builder.
  const scrollToSection = (target, smooth = true) => {
    const el = target === 'top' ? null : document.getElementById(target);
    if (!el && target !== 'top') return false;
    window.scrollTo({ top: el ? el.getBoundingClientRect().top + window.scrollY : 0, behavior: smooth ? 'smooth' : 'auto' });
    return true;
  };
  async function flush() {
    busy = true;
    while (pending) {
      const m = pending;
      pending = null;
      const y = window.scrollY;
      const spec = musicSpec(m.invitation, m.ent);
      const ctrl = await mountInvitation(root, m.invitation, {
        mode, guest: m.guest || '', ent: m.ent, wishes: m.wishes || [], hasMusic: !!spec,
        showCover: !!m.showCover, instant: !m.animate, themeOverride: m.themeOverride || null,
        onOpen: () => { player.play(); parent.postMessage({ type: 'ikrar:opened' }, platform.msgTarget()); },
        onRsvp: () => { toast('Mode pratinjau — RSVP tidak disimpan'); return null; },
      });
      if (!m.showCover) window.scrollTo(0, y);
      if (pendingScroll && !m.showCover) { scrollToSection(pendingScroll, false); pendingScroll = null; }
      player.set(spec);
      wireMusic(ctrl);
    }
    busy = false;
  }
  window.addEventListener('message', (e) => {
    if (e.source !== window.parent || !e.data) return;
    const m = e.data;
    if (m.type === 'ikrar:render') { pending = m; if (!busy) flush(); }
    else if (m.type === 'ikrar:scroll') {
      // Bagian belum ada (render pertama belum selesai) -> gulir setelah render berikutnya.
      pendingScroll = scrollToSection(m.target) ? null : m.target;
    } else if (m.type === 'ikrar:music-stop') player.pause();
  });
  parent.postMessage({ type: 'ikrar:ready' }, platform.msgTarget());
}

if (mode === 'preview') runPreview();
else if (mode === 'demo') runDemo();
else runLive();
return {  };
});
__def('landing', function (__req) {
// Landing page: demo tema hidup di dalam ponsel, galeri tema, fitur, harga B2C/B2B, ulasan pengunjung, footer.
const { APP, PLANS, FEATURE_ROWS } = __req('config');
const { THEMES, CATEGORIES, getTheme, themeThumbHTML, thumbFontHref, loadFontLink, ensureFrameCSS } = __req('themes');
const { store } = __req('gas/store');
const { platform } = __req('gas/platform');
const { IC } = __req('icons');
const { infoModal } = __req('ui');
const { $, esc, rupiah, toast } = __req('util');
const { appChrome, brandHTML, themeToggleHTML, footerHTML } = __req('chrome');

ensureFrameCSS();
loadFontLink('thumb-fonts', thumbFontHref());
appChrome();
$('#logo').innerHTML = brandHTML();
$('.l-nav-cta').insertAdjacentHTML('afterbegin', themeToggleHTML());
$('#eyebrow').insertAdjacentHTML('afterbegin', IC.sparkle);
$('#proofThemes').textContent = THEMES.length;
if ((platform.kind === 'gas' || platform.kind === 'cf')) {
  const pay = $('#proofPay');
  if (pay) pay.innerHTML = '<b>QRIS · GoPay</b><span>bayar sekali pindai</span>';
  const note = $('.price-note');
  if (note) note.textContent = 'Pembayaran via QRIS (GoPay, OVO, DANA, ShopeePay, m-banking) atau kirim ke GoPay. Paket aktif setelah pembayaran diverifikasi admin.';
}

// Pengguna yang sudah punya undangan: tombol utama melanjutkan editor.
if (store.listInvitations().length) {
  $('#navCta').textContent = 'Lanjutkan mengedit';
}

const nav = $('#nav');
const onScroll = () => nav.classList.toggle('scrolled', window.scrollY > 8);
window.addEventListener('scroll', onScroll, { passive: true });
onScroll();

// ---------- Ponsel demo ----------
const PW = 384, PH = 664;
function scalePhone(wrap, phone, s) {
  phone.style.transform = `scale(${s})`;
  wrap.style.width = Math.round(PW * s) + 'px';
  wrap.style.height = Math.round(PH * s) + 'px';
}
const heroWrap = $('#heroWrap'), heroPhone = $('#heroPhone'), heroFrame = $('#heroFrame');
function fitHero() {
  const w = heroWrap.parentElement.clientWidth;
  scalePhone(heroWrap, heroPhone, Math.max(0.6, Math.min(0.86, (w - 24) / PW, (window.innerHeight - 190) / PH)));
}
new ResizeObserver(fitHero).observe(heroWrap.parentElement);
window.addEventListener('resize', fitHero);

const HERO_THEMES = ['sakura-blush', 'royal-navy', 'jawa-sogan', 'emerald-islami', 'rustic-sage', 'celestial-night', 'bali-tropis', 'vintage-letter'];
let heroTheme = HERO_THEMES[0];
const demoParams = (id, cover = true) => (cover ? { demo: 1, theme: id } : { demo: 1, theme: id, nocover: 1 });
function setHero(id) {
  heroTheme = id;
  platform.loadFrame(heroFrame, demoParams(id));
  $('#heroSwitch').innerHTML = HERO_THEMES.map((k) => {
    const t = getTheme(k);
    return `<button type="button" class="chip${k === id ? ' on' : ''}" data-hero="${k}" aria-pressed="${k === id}"><i style="background:${t.colors.accent}"></i>${esc(t.name)}</button>`;
  }).join('');
}
$('#heroSwitch').addEventListener('click', (e) => {
  const b = e.target.closest('[data-hero]');
  if (b && b.dataset.hero !== heroTheme) setHero(b.dataset.hero);
});
setHero(heroTheme);

function openDemo(id) {
  const t = getTheme(id);
  const m = infoModal(`${t.name}`, `<div class="phone-wrap" id="dmWrap"><div class="phone" id="dmPhone"><iframe title="Demo tema ${esc(t.name)}"></iframe></div></div>
    <div style="display:flex;gap:8px;flex-wrap:wrap;justify-content:center">
      ${t.tier === 'premium' ? `<span class="badge gold" style="align-self:center">${IC.crown}Premium</span>` : '<span class="badge ok" style="align-self:center">Gratis</span>'}
      <a class="b" href="builder.html?theme=${encodeURIComponent(id)}">Pakai tema ini</a></div>`);
  m.classList.add('demo-modal');
  platform.loadFrame(m.querySelector('iframe'), demoParams(id));
  const s = Math.max(0.5, Math.min(1, (window.innerHeight - 170) / PH, (window.innerWidth - 60) / PW));
  scalePhone(m.querySelector('#dmWrap'), m.querySelector('#dmPhone'), s);
}

// ---------- Galeri tema ----------
let cat = 'Semua';
function renderGallery() {
  $('#catChips').innerHTML = CATEGORIES.map((c) => `<button type="button" class="chip${c === cat ? ' on' : ''}" data-cat="${esc(c)}">${esc(c)}</button>`).join('');
  $('#gallery').innerHTML = THEMES.filter((t) => cat === 'Semua' || t.category === cat).map((t) => `<article class="g-card">
    <div class="g-thumb">${t.tier === 'premium' ? `<span class="th-tier badge gold">${IC.crown}Premium</span>` : '<span class="th-tier badge ok">Gratis</span>'}
      ${themeThumbHTML(t)}
      <div class="g-over"><button type="button" class="b b-ghost" data-demo="${t.id}">${IC.eye}Lihat demo</button><a class="b" href="builder.html?theme=${t.id}">Pakai tema</a></div></div>
    <div class="g-info"><b>${esc(t.name)}</b><span>${esc(t.category)} · ${esc(t.desc)}</span></div></article>`).join('');
}
$('#catChips').addEventListener('click', (e) => { const b = e.target.closest('[data-cat]'); if (b) { cat = b.dataset.cat; renderGallery(); } });
$('#gallery').addEventListener('click', (e) => { const b = e.target.closest('[data-demo]'); if (b) openDemo(b.dataset.demo); });
renderGallery();

// ---------- Fitur ----------
const FEATURES = [
  [IC.phone, 'Live preview 9:16', 'Setiap perubahan teks, warna, dan foto langsung terlihat di simulasi layar HP sebelum dipublikasikan.'],
  [IC.palette, 'Tema modular', 'Data undangan tersimpan sebagai JSON terpisah dari tema. Ganti tema dalam satu klik, isi tetap utuh.'],
  [IC.sparkle, 'Animasi & partikel', 'Elemen muncul halus saat digulir, kelopak bunga berguguran, kilau emas — ringan karena murni CSS.'],
  [IC.music, 'Musik latar', 'Pustaka lagu bebas royalti atau unggah MP3 sendiri. Diputar setelah tamu menekan “Buka Undangan”.'],
  [IC.image, 'Foto dikompres otomatis', 'Foto 5 MB dari kamera dipotong & diubah ke WebP di bawah 200 KB langsung di browser.'],
  [IC.send, 'Link nama tamu', 'Satu klik membuat link pribadi seperti nikahkuy.id/andi-siti?to=Budi+Santoso, plus pesan WhatsApp siap kirim.'],
  [IC.users, 'RSVP & buku tamu', 'Konfirmasi kehadiran dan ucapan doa masuk ke dashboard, bisa diunduh sebagai CSV.'],
  [IC.gift, 'Amplop digital & peta', 'Salin nomor rekening atau pindai QRIS sekali ketuk. Tombol petunjuk arah ke Google Maps.'],
  (platform.kind === 'gas' || platform.kind === 'cf')
    ? [IC.zap, 'Bayar QRIS & GoPay', 'Pindai QRIS dengan nominal otomatis dari GoPay, OVO, DANA, ShopeePay atau m-banking, atau kirim ke GoPay. Paket aktif setelah diverifikasi admin.']
    : [IC.zap, 'Bayar & aktif otomatis', 'QRIS, Virtual Account, dan e-wallet via Midtrans/Xendit/Tripay. Paket aktif tanpa konfirmasi manual.'],
];
$('#featGrid').innerHTML = FEATURES.map(([ic, t, d]) => `<div class="feat"><div class="feat-ic">${ic}</div><h3>${t}</h3><p>${d}</p></div>`).join('');

// ---------- Harga ----------
let target = 'b2c';
function renderPrices() {
  const list = Object.values(PLANS).filter((p) => p.target === target && p.active !== false);
  $('#prices').innerHTML = list.map((p) => {
    const hot = !!p.badge;
    const href = p.target === 'b2b' ? 'dashboard.html#vendor' : p.price === 0 ? 'builder.html' : 'builder.html?tab=paket';
    const label = p.target === 'b2b' ? 'Berlangganan' : p.price === 0 ? 'Mulai gratis' : `Pilih ${p.name}`;
    return `<div class="price${hot ? ' hot' : ''}">${p.badge ? `<span class="badge">${esc(p.badge)}</span>` : ''}
      <h3>${esc(p.name)}</h3><div class="amt">${p.price === 0 ? 'Rp 0' : rupiah(p.price)}</div><div class="per">${esc(p.period)}</div>
      <p class="blurb">${esc(p.blurb)}</p>
      <ul class="feat-list">${FEATURE_ROWS.map(([l, fn]) => { const v = fn(p.features); return `<li class="${v === false ? 'off' : ''}">${v === false ? IC.x : IC.check}<span>${esc(l)}${typeof v === 'string' ? `: <b>${esc(v)}</b>` : ''}</span></li>`; }).join('')}</ul>
      <a class="b${hot ? '' : ' b-ghost'} b-block" href="${href}">${label}</a></div>`;
  }).join('');
  $('#seg').querySelectorAll('button').forEach((b) => b.classList.toggle('on', b.dataset.t === target));
}
$('#seg').addEventListener('click', (e) => { const b = e.target.closest('[data-t]'); if (b) { target = b.dataset.t; renderPrices(); } });
renderPrices();

// ---------- Ulasan pengunjung (rating, komentar, balasan admin) ----------
const STAR_SAY = ['', 'Kurang', 'Cukup', 'Bagus', 'Sangat bagus', 'Luar biasa!'];
const revRoot = $('#reviews');
let rev = { items: [], summary: { count: 0, avg: 0, dist: [0, 0, 0, 0, 0] }, more: false };
const fmtDate = (t) => new Date(t).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
const hueOf = (s) => [...String(s)].reduce((h, c) => (h * 31 + c.charCodeAt(0)) % 360, 7);
const initials = (n) => String(n).trim().split(/\s+/).slice(0, 2).map((w) => w[0] || '').join('').toUpperCase() || '?';
const starsHTML = (r, cls = '') => {
  const v = Math.max(0, Math.min(5, Number(r) || 0));
  return `<span class="stars${cls ? ' ' + cls : ''}" style="--r:${v}" role="img" aria-label="${String(v).replace('.', ',')} dari 5 bintang"><span class="fg"></span></span>`;
};
const avgOf = (dist) => {
  const n = dist.reduce((a, b) => a + b, 0);
  return n ? Math.round((dist.reduce((a, c, i) => a + c * (i + 1), 0) / n) * 10) / 10 : 0;
};

function reviewItem(r) {
  return `<article class="rev-item">
    <div class="rev-head"><span class="rev-av" style="--h:${hueOf(r.name)}" aria-hidden="true">${esc(initials(r.name))}</span>
      <div class="rev-who"><b>${esc(r.name)}</b><small>${fmtDate(r.at)}</small></div>${starsHTML(r.rating, 'sm')}</div>
    <p>${esc(r.comment)}</p>
    ${r.reply ? `<div class="rev-reply"><b>${IC.reply}Balasan admin ${esc(APP.name)}${r.replyAt ? ` <small>· ${fmtDate(r.replyAt)}</small>` : ''}</b><p>${esc(r.reply)}</p></div>` : ''}
  </article>`;
}
function summaryHTML(s) {
  return `<div class="rev-avg"><b>${s.count ? s.avg.toFixed(1).replace('.', ',') : '–'}</b>
      <div>${starsHTML(s.avg)}<small>${s.count ? `dari ${s.count} ulasan` : 'Belum ada ulasan'}</small></div></div>
    <div class="rev-dist">${[5, 4, 3, 2, 1].map((k) => `<div class="rev-bar"><span>${k} &#9733;</span>
      <i style="--w:${s.count ? Math.round((s.dist[k - 1] / s.count) * 100) : 0}%"></i><span>${s.dist[k - 1]}</span></div>`).join('')}</div>`;
}
function paintReviews() {
  $('#revSum').innerHTML = summaryHTML(rev.summary);
  $('#revList').innerHTML = rev.items.length
    ? rev.items.map(reviewItem).join('')
    : `<div class="rev-empty">${IC.star}<p>Belum ada ulasan. Jadilah yang pertama memberi rating!</p></div>`;
  $('#revMore').hidden = !rev.more;
}
function mountReviews() {
  revRoot.innerHTML = `<div class="rev-grid">
    <aside class="rev-side">
      <div class="rev-sum" id="revSum"></div>
      <form class="rev-form" id="revForm" novalidate>
        <h3>Beri ulasan</h3>
        <p class="muted">Bagaimana pengalaman Anda memakai ${esc(APP.name)}?${rev.moderation ? ' Ulasan tampil setelah disetujui admin.' : ''}</p>
        <fieldset class="star-pick"><legend>Rating</legend>
          ${[5, 4, 3, 2, 1].map((k) => `<input type="radio" name="rating" id="rv${k}" value="${k}"><label for="rv${k}" title="${k} bintang: ${STAR_SAY[k]}">&#9733;</label>`).join('')}
        </fieldset>
        <div class="star-say" id="starSay" aria-live="polite"></div>
        <label class="fl"><span>Nama</span><input class="inp" name="name" maxlength="60" autocomplete="name" required></label>
        <label class="fl"><span>Komentar</span><textarea name="comment" maxlength="600" rows="4" required placeholder="Ceritakan pengalaman Anda…"></textarea></label>
        <input class="hp" name="website" tabindex="-1" autocomplete="off" aria-hidden="true">
        <div class="form-err" id="revErr" hidden></div>
        <button class="b b-block" type="submit">${IC.send}Kirim ulasan</button>
      </form>
    </aside>
    <div class="rev-main">
      <div class="rev-list" id="revList" aria-live="polite"></div>
      <button type="button" class="b b-ghost rev-more" id="revMore" hidden>Muat lebih banyak</button>
    </div></div>`;

  const form = $('#revForm');
  form.addEventListener('change', (e) => { if (e.target.name === 'rating') $('#starSay').textContent = STAR_SAY[e.target.value] || ''; });
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const err = $('#revErr');
    err.hidden = true;
    const fd = new FormData(form);
    const d = { rating: Number(fd.get('rating') || 0), name: String(fd.get('name') || '').trim(), comment: String(fd.get('comment') || '').trim(), website: String(fd.get('website') || '') };
    const fail = (m) => { err.textContent = m; err.hidden = false; };
    if (!d.rating) return fail('Pilih rating 1–5 bintang dulu.');
    if (d.name.length < 2) return fail('Isi nama Anda (minimal 2 huruf).');
    if (d.comment.length < 3) return fail('Tulis komentar singkat (minimal 3 karakter).');
    const btn = form.querySelector('button[type=submit]');
    btn.disabled = true;
    try {
      const res = await store.addReview(d);
      form.reset();
      $('#starSay').textContent = '';
      if (res.status === 'pending') toast('Terima kasih! Ulasan Anda tampil setelah disetujui admin.', 'ok', 4200);
      else {
        toast('Terima kasih atas ulasan Anda!', 'ok');
        if (res.review) {
          rev.items.unshift(res.review);
          const s = rev.summary;
          s.dist[res.review.rating - 1]++;
          s.count++;
          s.avg = avgOf(s.dist);
          paintReviews();
        }
      }
    } catch (ex) { fail(ex.message || 'Ulasan gagal dikirim. Coba lagi.'); }
    finally { btn.disabled = false; }
  });

  $('#revMore').addEventListener('click', async (e) => {
    const b = e.currentTarget;
    b.disabled = true;
    b.textContent = 'Memuat…';
    try {
      const r = await store.getReviews(rev.items.length);
      const seen = new Set(rev.items.map((x) => x.id));
      rev.items.push(...(r.items || []).filter((x) => !seen.has(x.id)));
      rev.more = !!r.more;
      paintReviews();
    } catch (ex) { toast(ex.message || 'Gagal memuat ulasan', 'err'); }
    finally { b.disabled = false; b.textContent = 'Muat lebih banyak'; }
  });
}
async function loadReviews() {
  $('#revTitle').textContent = `Kata mereka tentang ${APP.name}`;
  try {
    const r = await store.getReviews(0);
    if (!r || r.enabled === false) {
      $('#ulasan').hidden = true;
      document.querySelectorAll('a[href="#ulasan"]').forEach((a) => { a.hidden = true; });
      return;
    }
    rev = { items: r.items || [], summary: r.summary || rev.summary, more: !!r.more, moderation: !!r.moderation };
    mountReviews();
    paintReviews();
  } catch (e) {
    revRoot.innerHTML = `<p class="rev-off">Ulasan belum bisa dimuat. ${esc(e.message || '')}</p>`;
  }
}
loadReviews();

// ---------- Footer: hak cipta + kontak admin ----------
const foot = $('#siteFoot');
if (foot) {
  foot.outerHTML = footerHTML({
    full: true,
    links: [['#tema', 'Galeri tema'], ['#fitur', 'Fitur'], ['#harga', 'Harga'], ['#ulasan', 'Ulasan'], ['builder.html', 'Buat undangan'], ['dashboard.html', 'Dashboard']],
    note: (platform.kind === 'gas' || platform.kind === 'cf') ? '' : 'Prototipe: data tersimpan di browser Anda, pembayaran dalam mode simulasi.',
  });
}
return {  };
});
__def('media', function (__req) {
// Unggah foto: crop interaktif + kompresi otomatis ke WebP (mis. 5 MB -> < 200 KB) di sisi browser,
// sehingga server/R2 hanya menerima file kecil dan undangan tetap cepat dibuka di sinyal lemah.
const { esc } = __req('util');

const IMAGE_PRESETS = {
  standard: { maxSide: 1280, maxBytes: 200 * 1024 },
  hd: { maxSide: 1920, maxBytes: 400 * 1024 },
};

async function loadBitmap(file) {
  if ('createImageBitmap' in window) {
    try { return await createImageBitmap(file); } catch { /* coba lewat <img> */ }
  }
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.decoding = 'async';
    img.src = url;
    await img.decode();
    return img;
  } finally {
    setTimeout(() => URL.revokeObjectURL(url), 2000);
  }
}

const toBlob = (canvas, type, q) => new Promise((res) => canvas.toBlob(res, type, q));

async function compressImage(file, { maxSide = 1280, maxBytes = 200 * 1024, crop = null } = {}) {
  const src = await loadBitmap(file);
  const W = src.width || src.naturalWidth, H = src.height || src.naturalHeight;
  const { sx, sy, sw, sh } = crop || { sx: 0, sy: 0, sw: W, sh: H };
  let scale = Math.min(1, maxSide / Math.max(sw, sh));
  let quality = 0.86;
  let blob = null, w = 0, h = 0;
  for (let attempt = 0; attempt < 10; attempt++) {
    w = Math.max(1, Math.round(sw * scale));
    h = Math.max(1, Math.round(sh * scale));
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    const g = c.getContext('2d');
    g.imageSmoothingQuality = 'high';
    g.drawImage(src, sx, sy, sw, sh, 0, 0, w, h);
    blob = await toBlob(c, 'image/webp', quality);
    if (!blob || blob.type !== 'image/webp') blob = await toBlob(c, 'image/jpeg', quality); // Safari lama
    if (blob.size <= maxBytes) break;
    if (quality > 0.56) quality -= 0.1;
    else scale *= 0.85;
  }
  if (src.close) src.close();
  return { blob, width: w, height: h, originalSize: file.size, size: blob.size, type: blob.type };
}

// Modal crop: geser untuk memposisikan, slider untuk zoom. Resolve -> {sx,sy,sw,sh} | 'skip' | null (batal).
function openCropper(file, { aspect = 3 / 4, aspects = null, title = 'Sesuaikan foto' } = {}) {
  return new Promise((resolve) => {
    const url = URL.createObjectURL(file);
    const opts = aspects || [[aspect, '']];
    const m = document.createElement('div');
    m.className = 'modal open';
    m.innerHTML = `<div class="modal-card crop-card" role="dialog" aria-modal="true" aria-label="${esc(title)}">
      <h3 class="modal-title">${esc(title)}</h3>
      ${opts.length > 1 ? `<div class="chips crop-ratios">${opts.map(([a, l], i) => `<button type="button" class="chip${i === 0 ? ' on' : ''}" data-ar="${a}">${esc(l)}</button>`).join('')}</div>` : ''}
      <div class="crop-stage"><div class="crop-view"><img class="crop-img" alt="" draggable="false"></div></div>
      <label class="crop-zoom"><span>Zoom</span><input type="range" min="1" max="4" step="0.01" value="1"></label>
      <p class="hint">Geser foto untuk mengatur posisi. Setelah dipotong, foto dikompres otomatis ke WebP.</p>
      <div class="modal-actions"><button type="button" class="b b-ghost" data-x="cancel">Batal</button><button type="button" class="b b-ghost" data-x="skip">Tanpa crop</button><button type="button" class="b" data-x="ok">Gunakan foto</button></div>
    </div>`;
    document.body.appendChild(m);
    const view = m.querySelector('.crop-view'), img = m.querySelector('.crop-img'), zoom = m.querySelector('.crop-zoom input');
    let ar = opts[0][0], nw = 0, nh = 0, base = 1, z = 1, x = 0, y = 0;

    const layout = () => {
      const stage = m.querySelector('.crop-stage');
      const cs = getComputedStyle(stage);
      const AW = stage.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
      const AH = Math.min(window.innerHeight * 0.52, 440);
      const [w0, h0] = AW / AH > ar ? [AH * ar, AH] : [AW, AW / ar];
      view.style.width = Math.round(w0) + 'px';
      view.style.height = Math.round(h0) + 'px';
      const vw = view.clientWidth, vh = view.clientHeight;
      base = Math.max(vw / nw, vh / nh);
      z = 1;
      zoom.value = '1';
      x = (vw - nw * base) / 2;
      y = (vh - nh * base) / 2;
      apply();
    };
    const clamp = () => {
      const s = base * z, vw = view.clientWidth, vh = view.clientHeight;
      x = Math.min(0, Math.max(vw - nw * s, x));
      y = Math.min(0, Math.max(vh - nh * s, y));
    };
    const apply = () => { clamp(); img.style.transform = `translate(${x}px, ${y}px) scale(${base * z})`; };

    img.onload = () => {
      nw = img.naturalWidth;
      nh = img.naturalHeight;
      img.style.width = nw + 'px';
      img.style.height = nh + 'px';
      requestAnimationFrame(layout);
    };
    img.src = url;

    let drag = null;
    view.addEventListener('pointerdown', (e) => { drag = { px: e.clientX, py: e.clientY, x, y }; view.setPointerCapture(e.pointerId); });
    view.addEventListener('pointermove', (e) => { if (!drag) return; x = drag.x + e.clientX - drag.px; y = drag.y + e.clientY - drag.py; apply(); });
    view.addEventListener('pointerup', () => { drag = null; });
    view.addEventListener('pointercancel', () => { drag = null; });
    const setZoom = (nz) => {
      const vw = view.clientWidth, vh = view.clientHeight, s0 = base * z;
      const cx = (vw / 2 - x) / s0, cy = (vh / 2 - y) / s0;
      z = Math.max(1, Math.min(4, nz));
      const s1 = base * z;
      x = vw / 2 - cx * s1;
      y = vh / 2 - cy * s1;
      zoom.value = String(z);
      apply();
    };
    zoom.addEventListener('input', () => setZoom(+zoom.value));
    view.addEventListener('wheel', (e) => { e.preventDefault(); setZoom(z * (e.deltaY < 0 ? 1.08 : 0.93)); }, { passive: false });
    m.querySelectorAll('[data-ar]').forEach((b) => b.addEventListener('click', () => {
      m.querySelectorAll('[data-ar]').forEach((c) => c.classList.toggle('on', c === b));
      ar = +b.dataset.ar;
      requestAnimationFrame(layout);
    }));

    const done = (val) => {
      URL.revokeObjectURL(url);
      m.remove();
      document.removeEventListener('keydown', onKey);
      resolve(val);
    };
    const onKey = (e) => { if (e.key === 'Escape') done(null); };
    document.addEventListener('keydown', onKey);
    m.addEventListener('click', (e) => {
      const act = e.target.closest('[data-x]');
      if (e.target === m) return done(null);
      if (!act) return;
      if (act.dataset.x === 'cancel') return done(null);
      if (act.dataset.x === 'skip') return done('skip');
      const s = base * z;
      done({ sx: Math.max(0, -x / s), sy: Math.max(0, -y / s), sw: Math.min(nw, view.clientWidth / s), sh: Math.min(nh, view.clientHeight / s) });
    });
  });
}

function isImageFile(f) { return f && /^image\/(jpeg|png|webp|gif|avif|heic|heif)$/i.test(f.type); }
return { IMAGE_PRESETS, compressImage, openCropper, isImageFile };
});
__def('music', function (__req) {
// Pemutar musik undangan.
// - kind 'file'  : MP3 (unggahan pengguna / katalog di CDN) via <audio>, streaming, loop.
// - kind 'synth' : lagu instrumental orisinal yang disintesis Web Audio (tanpa file, bebas royalti).
// play() WAJIB dipanggil di dalam event klik ("Buka Undangan") agar lolos kebijakan autoplay iOS/Android.

const PC = { C: 0, 'C#': 1, Db: 1, D: 2, 'D#': 3, Eb: 3, E: 4, F: 5, 'F#': 6, Gb: 6, G: 7, 'G#': 8, Ab: 8, A: 9, 'A#': 10, Bb: 10, B: 11 };
const midi = (n) => { const m = /^([A-G][#b]?)(-?\d)$/.exec(n); return m ? 12 * (+m[2] + 1) + PC[m[1]] : null; };
const hz = (m) => 440 * Math.pow(2, (m - 69) / 12);
const QUAL = { '': [0, 4, 7], m: [0, 3, 7], maj7: [0, 4, 7, 11], m7: [0, 3, 7, 10], 7: [0, 4, 7, 10], sus2: [0, 2, 7], sus4: [0, 5, 7] };
function chordNotes(name, oct) {
  const m = /^([A-G][#b]?)(.*)$/.exec(name);
  const root = 12 * (oct + 1) + PC[m[1]];
  return (QUAL[m[2]] || QUAL['']).map((i) => root + i);
}
function parseMel(str) {
  const ev = [];
  let pos = 0;
  for (const tok of str.trim().split(/\s+/)) {
    const [n, d] = tok.split(':');
    const dur = +d || 1;
    if (n !== 'R') ev.push({ pos, m: midi(n), dur });
    pos += dur;
  }
  return ev;
}
const prand = (n) => { const x = Math.sin(n * 12.9898 + 4.1) * 43758.5453; return x - Math.floor(x); };

// ---------------- Instrumen ----------------
function env(ac, out, t, v, attack, len) {
  const g = ac.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(Math.max(v, 0.0002), t + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, t + len);
  g.connect(out);
  return g;
}
function osc(ac, dest, t, len, type, f, amp = 1) {
  const o = ac.createOscillator();
  o.type = type;
  o.frequency.value = f;
  const g = ac.createGain();
  g.gain.value = amp;
  o.connect(g).connect(dest);
  o.start(t);
  o.stop(t + len + 0.05);
  return o;
}
const V = {
  bell(ac, out, t, f, v) {
    const len = 1.8, g = env(ac, out, t, v, 0.004, len);
    [[1, 1], [2, 0.3], [3.01, 0.1], [4.16, 0.05]].forEach(([k, a]) => osc(ac, g, t, len, 'sine', f * k, a));
  },
  piano(ac, out, t, f, v, d) {
    const len = Math.max(d, 0.5) + 1.3;
    const lp = ac.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(Math.min(f * 8, 9000), t);
    lp.frequency.exponentialRampToValueAtTime(Math.max(f * 2, 400), t + len);
    const g = env(ac, out, t, v, 0.006, len);
    lp.connect(g);
    osc(ac, lp, t, len, 'triangle', f, 1);
    osc(ac, lp, t, len, 'sine', f * 2, 0.22);
    osc(ac, lp, t, len, 'sine', f * 3, 0.05);
  },
  harp(ac, out, t, f, v) {
    const len = 2.2;
    const lp = ac.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 3200;
    const g = env(ac, out, t, v, 0.002, len);
    lp.connect(g);
    osc(ac, lp, t, len, 'triangle', f, 1);
    osc(ac, lp, t, len, 'sine', f * 2, 0.18);
  },
  metal(ac, out, t, f, v) { // bilah gamelan + "ombak" (pelayangan) khas gamelan
    const len = 2.6, g = env(ac, out, t, v, 0.003, len);
    [[1, 1], [2.76, 0.32], [5.4, 0.1]].forEach(([k, a]) => osc(ac, g, t, len, 'sine', f * k, a));
    osc(ac, g, t, len, 'sine', f + 2.4, 0.6);
  },
  gong(ac, out, t, f, v) {
    const len = 5.5, g = env(ac, out, t, v, 0.02, len);
    [[1, 1], [1.48, 0.3], [2.03, 0.18]].forEach(([k, a]) => {
      const o = osc(ac, g, t, len, 'sine', f * k, a);
      o.frequency.setValueAtTime(f * k * 1.012, t);
      o.frequency.exponentialRampToValueAtTime(f * k, t + 0.4);
    });
  },
  pad(ac, out, t, f, v, d) {
    const lp = ac.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 1000;
    lp.Q.value = 0.5;
    const g = ac.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(v, t + 1.2);
    g.gain.setValueAtTime(v, t + Math.max(d - 0.2, 1.3));
    g.gain.exponentialRampToValueAtTime(0.0001, t + d + 1.6);
    lp.connect(g).connect(out);
    [-7, 7].forEach((c) => { const o = osc(ac, lp, t, d + 1.6, 'sawtooth', f, 0.5); o.detune.value = c; });
  },
  bass(ac, out, t, f, v, d) {
    const len = Math.max(d, 0.4) + 0.6, g = env(ac, out, t, v, 0.01, len);
    osc(ac, g, t, len, 'triangle', f, 1);
    osc(ac, g, t, len, 'sine', f, 0.6);
  },
};

// ---------------- Komposisi (orisinal) ----------------
const TRACKS = {
  'music-box': {
    bpm: 76, steps: 8, wet: 0.35,
    chords: ['C', 'G', 'Am', 'Em', 'F', 'C', 'F', 'G'],
    melody: ['E5:2 G5:2 E5:1 D5:1 C5:2', 'D5:3 B4:1 G4:4', 'C5:2 E5:2 A5:3 G5:1', 'G5:4 E5:4', 'F5:2 A5:2 C6:2 A5:2', 'G5:3 E5:1 C5:4', 'A4:2 C5:2 F5:2 E5:2', 'D5:6 R:2'],
    arp: { pattern: [0, 1, 2, 3, 2, 1, 2, 1], oct: 4, voice: 'bell', vel: 0.045 },
    mel: { voice: 'bell', vel: 0.15 },
    bass: { voice: 'bass', vel: 0.08, oct: 2, at: [0] },
  },
  piano: {
    bpm: 66, steps: 8, wet: 0.3,
    chords: ['G', 'D', 'Em', 'C', 'G', 'D', 'C', 'D'],
    melody: ['B4:2 D5:2 G5:3 F#5:1', 'F#5:2 E5:2 D5:4', 'E5:2 G5:2 B5:2 A5:1 G5:1', 'G5:4 E5:4', 'D5:2 G5:2 B5:3 A5:1', 'A5:2 F#5:2 D5:4', 'E5:2 G5:2 C6:2 B5:2', 'A5:6 R:2'],
    arp: { pattern: [0, 2, 1, 2, 3, 2, 1, 2], oct: 3, voice: 'piano', vel: 0.05 },
    mel: { voice: 'piano', vel: 0.14 },
    bass: { voice: 'bass', vel: 0.09, oct: 2, at: [0, 4] },
  },
  harp: {
    bpm: 100, steps: 6, wet: 0.4,
    chords: ['D', 'A', 'Bm', 'G', 'D', 'G', 'A', 'D'],
    melody: ['F#5:2 A5:2 D6:2', 'C#6:3 B5:1 A5:2', 'B5:2 D6:2 F#5:2', 'G5:4 B5:2', 'A5:2 F#5:2 D5:2', 'B5:2 D6:2 G5:2', 'A5:2 C#6:2 E5:2', 'D5:6'],
    arp: { pattern: [0, 1, 2, 3, 4, 5], oct: 3, voice: 'harp', vel: 0.06 },
    mel: { voice: 'harp', vel: 0.15 },
    bass: { voice: 'bass', vel: 0.08, oct: 2, at: [0] },
  },
  gamelan: { bpm: 66, wet: 0.45, custom: 'gamelan' },
  ambient: { bpm: 56, wet: 0.6, custom: 'ambient' },
};
Object.values(TRACKS).forEach((d) => { if (d.melody) d.mel.events = d.melody.map(parseMel); });

function generic(e, step, t) {
  const d = e.def, spb = d.steps, bars = d.chords.length;
  const bar = Math.floor(step / spb) % bars, pos = step % spb, cycle = Math.floor(step / (spb * bars));
  const chord = d.chords[bar], sd = e.stepDur;
  const idx = d.arp.pattern[pos % d.arp.pattern.length];
  const tones = chordNotes(chord, d.arp.oct);
  const m = tones[idx % tones.length] + 12 * Math.floor(idx / tones.length);
  V[d.arp.voice](e.ac, e.out, t, hz(m), d.arp.vel * (0.85 + prand(step) * 0.3), sd * 2);
  if (cycle % 3 !== 2) {
    for (const ev of d.mel.events[bar]) if (ev.pos === pos) V[d.mel.voice](e.ac, e.out, t, hz(ev.m), d.mel.vel, ev.dur * sd);
  }
  if (d.bass.at.includes(pos)) V[d.bass.voice](e.ac, e.out, t, hz(chordNotes(chord, d.bass.oct)[0]), d.bass.vel, (sd * spb) / d.bass.at.length);
}

// Gamelan laras slendro: balungan 16 ketukan, bonang mengisi, kenong-kempul-gong menandai struktur.
const SL_DEG = [1, 2, 3, 5, 6], SL_CENTS = [0, 240, 480, 720, 960];
const sl = (deg, oct = 0) => 270 * Math.pow(2, (SL_CENTS[SL_DEG.indexOf(deg)] + 1200 * oct) / 1200);
const BALUNGAN = [[3, 0], [5, 0], [6, 0], [5, 0], [3, 0], [2, 0], [1, 0], [2, 0], [5, 0], [6, 0], [1, 1], [6, 0], [5, 0], [3, 0], [2, 0], [1, 0]];
const AMB_CHORDS = ['Fmaj7', 'C', 'Dm7', 'Bbmaj7'];
const PENTA = ['F5', 'G5', 'A5', 'C6', 'D6', 'F6'].map(midi);
const CUSTOM = {
  gamelan(e, step, t) {
    const beat = Math.floor(step / 2) % 16, half = step % 2;
    const [deg, oct] = BALUNGAN[beat];
    if (!half) V.metal(e.ac, e.out, t, sl(deg, oct), 0.12);
    const [nd, no] = half ? BALUNGAN[(beat + 1) % 16] : [deg, oct];
    V.metal(e.ac, e.out, t, sl(nd, no + 1), 0.04);
    if (!half && beat % 4 === 3) V.metal(e.ac, e.out, t, sl(deg, oct - 1), 0.09);
    if (!half && (beat === 5 || beat === 9 || beat === 13)) V.gong(e.ac, e.out, t, sl(deg, -1), 0.1);
    if (!half && beat === 15) V.gong(e.ac, e.out, t, sl(1, -2), 0.26);
  },
  ambient(e, step, t) {
    const seg = Math.floor(step / 16) % 4, pos = step % 16, chord = AMB_CHORDS[seg];
    if (pos === 0) {
      chordNotes(chord, 3).forEach((m) => V.pad(e.ac, e.out, t, hz(m), 0.04, e.stepDur * 16));
      V.bass(e.ac, e.out, t, hz(chordNotes(chord, 2)[0]), 0.08, e.stepDur * 8);
    }
    if (prand(step) < 0.2) V.bell(e.ac, e.out, t, hz(PENTA[Math.floor(prand(step * 7 + 3) * PENTA.length)]), 0.055);
  },
};

class Engine {
  constructor(ac, out, def) {
    this.ac = ac; this.out = out; this.def = def;
    this.step = 0; this.timer = null;
    this.stepDur = 60 / def.bpm / 2; // per seperdelapan
  }
  start() {
    if (this.timer) return;
    this.next = this.ac.currentTime + 0.08;
    this.timer = setInterval(() => this.tick(), 40);
    this.tick();
  }
  stop() { clearInterval(this.timer); this.timer = null; }
  tick() {
    const horizon = this.ac.currentTime + 0.22;
    while (this.next < horizon) {
      if (this.def.custom) CUSTOM[this.def.custom](this, this.step, this.next);
      else generic(this, this.step, this.next);
      this.next += this.stepDur;
      this.step++;
    }
  }
}

function impulse(ac, secs = 2.6, decay = 2.4) {
  const rate = ac.sampleRate, len = Math.floor(rate * secs), buf = ac.createBuffer(2, len, rate);
  for (let c = 0; c < 2; c++) {
    const d = buf.getChannelData(c);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, decay);
  }
  return buf;
}

class MusicPlayer {
  constructor() {
    this.spec = null; this.playing = false;
    this.ac = null; this.audio = null; this.engine = null;
    this.listeners = new Set();
  }
  on(fn) { this.listeners.add(fn); return () => this.listeners.delete(fn); }
  _emit() { this.listeners.forEach((f) => f(this.playing)); }

  // spec: null | { kind:'file', src, key } | { kind:'synth', trackId, key }
  set(spec) {
    const key = spec ? spec.key : null;
    if ((this.spec ? this.spec.key : null) === key) return;
    const was = this.playing;
    this.stop();
    this.spec = spec;
    if (was && spec) this.play();
  }
  _graph() {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    this.ac = new AC();
    this.master = this.ac.createGain();
    this.master.gain.value = 0.0001;
    const comp = this.ac.createDynamicsCompressor();
    comp.threshold.value = -14;
    comp.ratio.value = 3;
    this.master.connect(comp).connect(this.ac.destination);
    this.bus = this.ac.createGain();
    this.bus.connect(this.master);
    this.verb = this.ac.createConvolver();
    this.verb.buffer = impulse(this.ac);
    this.wet = this.ac.createGain();
    this.bus.connect(this.verb).connect(this.wet).connect(this.master);
    return true;
  }
  play() {
    if (!this.spec) return;
    if (this.spec.kind === 'file') {
      if (!this.audio) {
        this.audio = new Audio();
        this.audio.loop = true;
        this.audio.preload = 'none';
      }
      if (this.audio.dataset.key !== this.spec.key) {
        this.audio.src = this.spec.src;
        this.audio.dataset.key = this.spec.key;
      }
      const p = this.audio.play();
      if (p && p.catch) p.catch(() => { this.playing = false; this._emit(); });
    } else {
      if (!this.ac && !this._graph()) return;
      this.ac.resume();
      const def = TRACKS[this.spec.trackId] || TRACKS['music-box'];
      if (!this.engine || this.engine.def !== def) {
        if (this.engine) this.engine.stop();
        this.engine = new Engine(this.ac, this.bus, def);
      }
      this.wet.gain.value = def.wet;
      const now = this.ac.currentTime;
      this.master.gain.cancelScheduledValues(now);
      this.master.gain.setValueAtTime(Math.max(this.master.gain.value, 0.0001), now);
      this.master.gain.exponentialRampToValueAtTime(0.9, now + 1.2);
      this.engine.start();
    }
    this.playing = true;
    this._emit();
  }
  pause() {
    if (!this.playing) return;
    if (this.audio && this.spec && this.spec.kind === 'file') this.audio.pause();
    if (this.engine && this.ac) {
      const now = this.ac.currentTime;
      this.master.gain.cancelScheduledValues(now);
      this.master.gain.setValueAtTime(Math.max(this.master.gain.value, 0.0001), now);
      this.master.gain.exponentialRampToValueAtTime(0.0001, now + 0.35);
      const eng = this.engine;
      setTimeout(() => { if (!this.playing) eng.stop(); }, 380);
    }
    this.playing = false;
    this._emit();
  }
  stop() {
    this.pause();
    if (this.engine) { this.engine.stop(); this.engine = null; }
    if (this.audio) {
      this.audio.removeAttribute('src');
      delete this.audio.dataset.key;
      try { this.audio.load(); } catch { /* abaikan */ }
    }
  }
  toggle() { if (this.playing) this.pause(); else this.play(); }
}
return { MusicPlayer };
});
__def('qr', function (__req) {
// QR Code tanpa library eksternal:
//   - encoder (mode byte, ISO/IEC 18004) untuk menampilkan QRIS dengan nominal otomatis,
//   - decoder untuk gambar QR yang bersih/digital (mis. poster QRIS dari aplikasi merchant),
//   - helper QRIS (EMVCo MPM): baca info merchant, cek CRC, sisipkan nominal (QRIS dinamis).
// Struktur tabel & algoritma mengikuti referensi publik Project Nayuki (MIT).

const ECL = {
  L: { ord: 0, fb: 1 },
  M: { ord: 1, fb: 0 },
  Q: { ord: 2, fb: 3 },
  H: { ord: 3, fb: 2 },
};
const ECL_BY_FB = { 1: 'L', 0: 'M', 3: 'Q', 2: 'H' };

const ECC_PER_BLOCK = [
  [-1, 7, 10, 15, 20, 26, 18, 20, 24, 30, 18, 20, 24, 26, 30, 22, 24, 28, 30, 28, 28, 28, 28, 30, 30, 26, 28, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30],
  [-1, 10, 16, 26, 18, 24, 16, 18, 22, 22, 26, 30, 22, 22, 24, 24, 28, 28, 26, 26, 26, 26, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28],
  [-1, 13, 22, 18, 26, 18, 24, 18, 22, 20, 24, 28, 26, 24, 20, 30, 24, 28, 28, 26, 30, 28, 30, 30, 30, 30, 28, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30],
  [-1, 17, 28, 22, 16, 22, 28, 26, 26, 24, 28, 24, 28, 22, 24, 24, 30, 28, 28, 26, 28, 30, 24, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30],
];
const NUM_BLOCKS = [
  [-1, 1, 1, 1, 1, 1, 2, 2, 2, 2, 4, 4, 4, 4, 4, 6, 6, 6, 6, 7, 8, 8, 9, 9, 10, 12, 12, 12, 13, 14, 15, 16, 17, 18, 19, 19, 20, 21, 22, 24, 25],
  [-1, 1, 1, 1, 2, 2, 4, 4, 4, 5, 5, 5, 8, 9, 9, 10, 10, 11, 13, 14, 16, 17, 17, 18, 20, 21, 23, 25, 26, 28, 29, 31, 33, 35, 37, 38, 40, 43, 45, 47, 49],
  [-1, 1, 1, 2, 2, 4, 4, 6, 6, 8, 8, 8, 10, 12, 16, 12, 17, 16, 18, 21, 20, 23, 23, 25, 27, 29, 34, 34, 35, 38, 40, 43, 45, 48, 51, 53, 56, 59, 62, 65, 68],
  [-1, 1, 1, 2, 4, 4, 4, 5, 6, 8, 8, 11, 11, 16, 16, 18, 16, 19, 21, 25, 25, 25, 34, 30, 32, 35, 37, 40, 42, 45, 48, 51, 54, 57, 60, 63, 66, 70, 74, 77, 81],
];

function rawModules(ver) {
  let r = (16 * ver + 128) * ver + 64;
  if (ver >= 2) {
    const na = Math.floor(ver / 7) + 2;
    r -= (25 * na - 10) * na - 55;
    if (ver >= 7) r -= 36;
  }
  return r;
}
const rawCodewords = (ver) => Math.floor(rawModules(ver) / 8);
const dataCodewords = (ver, e) => rawCodewords(ver) - ECC_PER_BLOCK[e.ord][ver] * NUM_BLOCKS[e.ord][ver];

function alignPos(ver) {
  if (ver === 1) return [];
  const size = ver * 4 + 17;
  const na = Math.floor(ver / 7) + 2;
  const step = ver === 32 ? 26 : Math.ceil((ver * 4 + 4) / (na * 2 - 2)) * 2;
  const res = [6];
  for (let pos = size - 7; res.length < na; pos -= step) res.splice(1, 0, pos);
  return res;
}

// ---------- Reed–Solomon GF(2^8) / 0x11D ----------
function gfMul(x, y) {
  let z = 0;
  for (let i = 7; i >= 0; i--) {
    z = (z << 1) ^ ((z >>> 7) * 0x11d);
    z ^= ((y >>> i) & 1) * x;
  }
  return z & 0xff;
}
const divCache = new Map();
function rsDivisor(deg) {
  if (divCache.has(deg)) return divCache.get(deg);
  const res = new Array(deg - 1).fill(0);
  res.push(1);
  let root = 1;
  for (let i = 0; i < deg; i++) {
    for (let j = 0; j < res.length; j++) {
      res[j] = gfMul(res[j], root);
      if (j + 1 < res.length) res[j] ^= res[j + 1];
    }
    root = gfMul(root, 0x02);
  }
  divCache.set(deg, res);
  return res;
}
function rsRemainder(data, div) {
  const res = div.map(() => 0);
  for (const b of data) {
    const f = b ^ res.shift();
    res.push(0);
    div.forEach((c, i) => { res[i] ^= gfMul(c, f); });
  }
  return res;
}

// ---------- Matriks & pola fungsi ----------
class Grid {
  constructor(ver) {
    this.ver = ver;
    this.size = ver * 4 + 17;
    this.m = new Uint8Array(this.size * this.size);
    this.f = new Uint8Array(this.size * this.size);
  }
  get(x, y) { return this.m[y * this.size + x]; }
  isFn(x, y) { return this.f[y * this.size + x] === 1; }
  set(x, y, dark) { const i = y * this.size + x; this.m[i] = dark ? 1 : 0; this.f[i] = 1; }
}

function formatBits(fb, mask) {
  const data = (fb << 3) | mask;
  let rem = data;
  for (let i = 0; i < 10; i++) rem = (rem << 1) ^ ((rem >>> 9) * 0x537);
  return ((data << 10) | rem) ^ 0x5412;
}
function drawFormat(g, fb, mask) {
  const bits = formatBits(fb, mask), n = g.size;
  const bit = (i) => ((bits >>> i) & 1) !== 0;
  for (let i = 0; i <= 5; i++) g.set(8, i, bit(i));
  g.set(8, 7, bit(6));
  g.set(8, 8, bit(7));
  g.set(7, 8, bit(8));
  for (let i = 9; i < 15; i++) g.set(14 - i, 8, bit(i));
  for (let i = 0; i < 8; i++) g.set(n - 1 - i, 8, bit(i));
  for (let i = 8; i < 15; i++) g.set(8, n - 15 + i, bit(i));
  g.set(8, n - 8, true);
}
function drawVersion(g) {
  if (g.ver < 7) return;
  let rem = g.ver;
  for (let i = 0; i < 12; i++) rem = (rem << 1) ^ ((rem >>> 11) * 0x1f25);
  const bits = (g.ver << 12) | rem;
  for (let i = 0; i < 18; i++) {
    const b = ((bits >>> i) & 1) !== 0, a = g.size - 11 + (i % 3), c = Math.floor(i / 3);
    g.set(a, c, b);
    g.set(c, a, b);
  }
}
function drawFunctionPatterns(g) {
  const n = g.size;
  for (let i = 0; i < n; i++) { g.set(6, i, i % 2 === 0); g.set(i, 6, i % 2 === 0); }
  const finder = (cx, cy) => {
    for (let dy = -4; dy <= 4; dy++) {
      for (let dx = -4; dx <= 4; dx++) {
        const d = Math.max(Math.abs(dx), Math.abs(dy)), x = cx + dx, y = cy + dy;
        if (x >= 0 && x < n && y >= 0 && y < n) g.set(x, y, d !== 2 && d !== 4);
      }
    }
  };
  finder(3, 3);
  finder(n - 4, 3);
  finder(3, n - 4);
  const ap = alignPos(g.ver), na = ap.length;
  for (let i = 0; i < na; i++) {
    for (let j = 0; j < na; j++) {
      if ((i === 0 && j === 0) || (i === 0 && j === na - 1) || (i === na - 1 && j === 0)) continue;
      for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) g.set(ap[i] + dx, ap[j] + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1);
    }
  }
  drawFormat(g, 0, 0); // dicadangkan; ditimpa setelah mask dipilih
  drawVersion(g);
}

const MASKS = [
  (x, y) => (x + y) % 2 === 0,
  (x, y) => y % 2 === 0,
  (x) => x % 3 === 0,
  (x, y) => (x + y) % 3 === 0,
  (x, y) => (Math.floor(x / 3) + Math.floor(y / 2)) % 2 === 0,
  (x, y) => ((x * y) % 2) + ((x * y) % 3) === 0,
  (x, y) => (((x * y) % 2) + ((x * y) % 3)) % 2 === 0,
  (x, y) => (((x + y) % 2) + ((x * y) % 3)) % 2 === 0,
];

// Urutan zig-zag modul data (dipakai encoder & decoder).
function dataPositions(g) {
  const out = [], n = g.size;
  for (let right = n - 1; right >= 1; right -= 2) {
    if (right === 6) right = 5;
    for (let v = 0; v < n; v++) {
      for (let j = 0; j < 2; j++) {
        const x = right - j, up = ((right + 1) & 2) === 0, y = up ? n - 1 - v : v;
        if (!g.isFn(x, y)) out.push([x, y]);
      }
    }
  }
  return out;
}

function interleave(data, ver, e) {
  const nb = NUM_BLOCKS[e.ord][ver], el = ECC_PER_BLOCK[e.ord][ver], raw = rawCodewords(ver);
  const nShort = nb - (raw % nb), shortLen = Math.floor(raw / nb);
  const div = rsDivisor(el), blocks = [];
  for (let i = 0, k = 0; i < nb; i++) {
    const dat = data.slice(k, k + shortLen - el + (i < nShort ? 0 : 1));
    k += dat.length;
    const ecc = rsRemainder(dat, div);
    if (i < nShort) dat.push(0);
    blocks.push(dat.concat(ecc));
  }
  const res = [];
  for (let i = 0; i < blocks[0].length; i++) {
    blocks.forEach((b, j) => { if (i !== shortLen - el || j >= nShort) res.push(b[i]); });
  }
  return res;
}

function penalty(g) {
  const n = g.size;
  let p = 0, dark = 0;
  const line = (get) => {
    let s = 0, run = 1;
    for (let i = 1; i <= n; i++) {
      if (i < n && get(i) === get(i - 1)) run++;
      else { if (run >= 5) s += 3 + run - 5; run = 1; }
    }
    for (let i = 0; i + 11 <= n; i++) {
      const a = [1, 0, 1, 1, 1, 0, 1, 0, 0, 0, 0];
      let f = true, r = true;
      for (let k = 0; k < 11; k++) { const v = get(i + k); if (v !== a[k]) f = false; if (v !== a[10 - k]) r = false; }
      if (f || r) s += 40;
    }
    return s;
  };
  for (let y = 0; y < n; y++) p += line((x) => g.get(x, y));
  for (let x = 0; x < n; x++) p += line((y) => g.get(x, y));
  for (let y = 0; y < n - 1; y++) {
    for (let x = 0; x < n - 1; x++) {
      const c = g.get(x, y);
      if (c === g.get(x + 1, y) && c === g.get(x, y + 1) && c === g.get(x + 1, y + 1)) p += 3;
    }
  }
  for (let i = 0; i < n * n; i++) dark += g.m[i];
  const k = Math.ceil(Math.abs(dark * 20 - n * n * 10) / (n * n)) - 1;
  return p + Math.max(0, k) * 10;
}

const utf8 = (s) => Array.from(new TextEncoder().encode(s));

// Hasil: { size, version, get(x,y) -> 0/1 }
function encodeQR(text, ecl = 'M', forceMask = -1) {
  const e = ECL[ecl] || ECL.M, bytes = utf8(text);
  let ver = 1;
  for (; ver <= 40; ver++) {
    const cc = ver < 10 ? 8 : 16;
    if (4 + cc + bytes.length * 8 <= dataCodewords(ver, e) * 8 && bytes.length < 1 << cc) break;
  }
  if (ver > 40) throw new Error('Teks terlalu panjang untuk QR');
  const bits = [];
  const put = (v, n) => { for (let i = n - 1; i >= 0; i--) bits.push((v >>> i) & 1); };
  put(4, 4);
  put(bytes.length, ver < 10 ? 8 : 16);
  bytes.forEach((b) => put(b, 8));
  const cap = dataCodewords(ver, e) * 8;
  put(0, Math.min(4, cap - bits.length));
  put(0, (8 - (bits.length % 8)) % 8);
  for (let pad = 0xec; bits.length < cap; pad ^= 0xec ^ 0x11) put(pad, 8);
  const data = [];
  for (let i = 0; i < bits.length; i += 8) data.push(bits.slice(i, i + 8).reduce((a, b) => (a << 1) | b, 0));
  const cw = interleave(data, ver, e);

  const base = new Grid(ver);
  drawFunctionPatterns(base);
  const pos = dataPositions(base);
  pos.forEach(([x, y], i) => {
    const b = i < cw.length * 8 ? (cw[i >>> 3] >>> (7 - (i & 7))) & 1 : 0;
    base.m[y * base.size + x] = b;
  });
  let best = null, bestP = Infinity;
  for (let mk = forceMask >= 0 ? forceMask : 0; mk < (forceMask >= 0 ? forceMask + 1 : 8); mk++) {
    const g = new Grid(ver);
    g.m.set(base.m);
    g.f.set(base.f);
    for (const [x, y] of pos) if (MASKS[mk](x, y)) g.m[y * g.size + x] ^= 1;
    drawFormat(g, e.fb, mk);
    const p = penalty(g);
    if (p < bestP) { bestP = p; best = g; }
  }
  return { size: best.size, version: ver, get: (x, y) => best.get(x, y) };
}

// SVG siap tempel. margin = quiet zone (modul).
function qrSVG(text, { ecl = 'M', margin = 4, dark = '#000', light = '#fff', title = '' } = {}) {
  const q = encodeQR(text, ecl), n = q.size + margin * 2;
  let d = '';
  for (let y = 0; y < q.size; y++) {
    for (let x = 0; x < q.size; x++) if (q.get(x, y)) d += `M${x + margin} ${y + margin}h1v1h-1z`;
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${n} ${n}" shape-rendering="crispEdges" role="img"${title ? ` aria-label="${title.replace(/"/g, '&quot;')}"` : ''}><rect width="${n}" height="${n}" fill="${light}"/><path d="${d}" fill="${dark}"/></svg>`;
}

// ---------- Decoder ----------
// Membaca matriks modul (get(x,y) -> 0/1). Melempar Error bila gagal.
function decodeMatrix(get, size) {
  const ver = (size - 17) / 4;
  if (!Number.isInteger(ver) || ver < 1 || ver > 40) throw new Error('Ukuran QR tidak valid');
  let r1 = 0, r2 = 0;
  for (let i = 0; i <= 5; i++) r1 |= get(8, i) << i;
  r1 |= get(8, 7) << 6;
  r1 |= get(8, 8) << 7;
  r1 |= get(7, 8) << 8;
  for (let i = 9; i < 15; i++) r1 |= get(14 - i, 8) << i;
  for (let i = 0; i < 8; i++) r2 |= get(size - 1 - i, 8) << i;
  for (let i = 8; i < 15; i++) r2 |= get(8, size - 15 + i) << i;
  const pop = (v) => { let c = 0; while (v) { c += v & 1; v >>>= 1; } return c; };
  let fb = 0, mask = 0, bestD = 99;
  for (let d = 0; d < 32; d++) {
    const f = formatBits(d >> 3, d & 7), dist = Math.min(pop(f ^ r1), pop(f ^ r2));
    if (dist < bestD) { bestD = dist; fb = d >> 3; mask = d & 7; }
  }
  if (bestD > 3) throw new Error('Format QR tidak terbaca');
  const ecl = ECL_BY_FB[fb], e = ECL[ecl];
  const g = new Grid(ver);
  drawFunctionPatterns(g);
  const pos = dataPositions(g), raw = rawCodewords(ver), cw = new Array(raw).fill(0);
  for (let i = 0; i < raw * 8; i++) {
    const [x, y] = pos[i];
    const b = get(x, y) ^ (MASKS[mask](x, y) ? 1 : 0);
    cw[i >>> 3] |= b << (7 - (i & 7));
  }
  // De-interleave + cek ECC per blok.
  const nb = NUM_BLOCKS[e.ord][ver], el = ECC_PER_BLOCK[e.ord][ver];
  const nShort = nb - (raw % nb), shortLen = Math.floor(raw / nb);
  const blocks = Array.from({ length: nb }, () => new Array(shortLen + 1).fill(0));
  let k = 0;
  for (let i = 0; i <= shortLen; i++) {
    for (let j = 0; j < nb; j++) if (i !== shortLen - el || j >= nShort) blocks[j][i] = cw[k++];
  }
  const div = rsDivisor(el), data = [];
  let eccOk = true;
  blocks.forEach((b, j) => {
    const dat = b.slice(0, shortLen - el + (j < nShort ? 0 : 1)), ecc = b.slice(shortLen + 1 - el);
    const rem = rsRemainder(dat, div);
    if (rem.some((v, i) => v !== ecc[i])) eccOk = false;
    data.push(...dat);
  });
  // Segmen data.
  let bp = 0;
  const left = () => data.length * 8 - bp;
  const read = (n) => { let v = 0; for (let i = 0; i < n; i++, bp++) v = (v << 1) | ((data[bp >>> 3] >>> (7 - (bp & 7))) & 1); return v; };
  const out = [];
  const AN = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ $%*+-./:';
  while (left() >= 4) {
    const mode = read(4);
    if (mode === 0) break;
    if (mode === 4) {
      const n = read(ver < 10 ? 8 : 16);
      for (let i = 0; i < n; i++) out.push(read(8));
    } else if (mode === 2) {
      let n = read(ver < 10 ? 9 : ver < 27 ? 11 : 13);
      for (; n >= 2; n -= 2) { const v = read(11); out.push(AN.charCodeAt(Math.floor(v / 45)), AN.charCodeAt(v % 45)); }
      if (n) out.push(AN.charCodeAt(read(6)));
    } else if (mode === 1) {
      let n = read(ver < 10 ? 10 : ver < 27 ? 12 : 14);
      for (; n >= 3; n -= 3) String(read(10)).padStart(3, '0').split('').forEach((c) => out.push(c.charCodeAt(0)));
      if (n === 2) String(read(7)).padStart(2, '0').split('').forEach((c) => out.push(c.charCodeAt(0)));
      else if (n === 1) out.push(String(read(4)).charCodeAt(0));
    } else if (mode === 7) {
      read(8);
    } else break;
  }
  return { text: new TextDecoder().decode(new Uint8Array(out)), version: ver, ecl, mask, eccOk };
}

// Decoder gambar: cocok untuk QR digital/tangkapan layar (boleh berputar, tidak untuk foto miring).
function decodeImageData({ data, width: W, height: H }) {
  const hist = new Array(256).fill(0), gray = new Uint8Array(W * H);
  for (let i = 0, p = 0; i < W * H; i++, p += 4) {
    const a = data[p + 3] / 255;
    const v = Math.round(((data[p] * 299 + data[p + 1] * 587 + data[p + 2] * 114) / 1000) * a + 255 * (1 - a));
    gray[i] = v;
    hist[v]++;
  }
  // Ambang Otsu.
  let sum = 0, sumB = 0, wB = 0, best = 0, thr = 128;
  for (let i = 0; i < 256; i++) sum += i * hist[i];
  for (let t = 0; t < 256; t++) {
    wB += hist[t];
    if (!wB) continue;
    const wF = W * H - wB;
    if (!wF) break;
    sumB += t * hist[t];
    const mB = sumB / wB, mF = (sum - sumB) / wF, v = wB * wF * (mB - mF) ** 2;
    if (v > best) { best = v; thr = t; }
  }
  const dark = (x, y) => (x >= 0 && y >= 0 && x < W && y < H && gray[y * W + Math.round(x)] <= thr ? 1 : 0);
  const ratioOk = (r) => {
    const tot = r.reduce((a, b) => a + b, 0);
    if (tot < 7) return false;
    const u = tot / 7, mv = u * 0.6;
    return Math.abs(u - r[0]) < mv && Math.abs(u - r[1]) < mv && Math.abs(3 * u - r[2]) < 3 * mv && Math.abs(u - r[3]) < mv && Math.abs(u - r[4]) < mv;
  };
  const vCheck = (cx, cy, maxRun) => {
    const x = Math.round(cx);
    let y = cy;
    const r = [0, 0, 0, 0, 0];
    while (y >= 0 && dark(x, y)) { r[2]++; y--; }
    while (y >= 0 && !dark(x, y) && r[1] <= maxRun) { r[1]++; y--; }
    while (y >= 0 && dark(x, y) && r[0] <= maxRun) { r[0]++; y--; }
    const top = y + 1;
    y = cy + 1;
    while (y < H && dark(x, y)) { r[2]++; y++; }
    while (y < H && !dark(x, y) && r[3] <= maxRun) { r[3]++; y++; }
    while (y < H && dark(x, y) && r[4] <= maxRun) { r[4]++; y++; }
    if (!ratioOk(r)) return null;
    return { cy: top + r[0] + r[1] + r[2] / 2, unit: r.reduce((a, b) => a + b, 0) / 7 };
  };
  const cands = [];
  for (let y = 0; y < H; y++) {
    const runs = [], starts = [];
    let prev = -1;
    for (let x = 0; x < W; x++) {
      const d = gray[y * W + x] <= thr ? 1 : 0;
      if (d !== prev) { runs.push(0); starts.push(x); prev = d; }
      runs[runs.length - 1]++;
    }
    const first = gray[y * W] <= thr ? 1 : 0;
    for (let i = 0; i + 4 < runs.length; i++) {
      if (((i % 2 === 0) ? first : 1 - first) !== 1) continue;
      const r = runs.slice(i, i + 5);
      if (!ratioOk(r)) continue;
      const cx = starts[i + 2] + r[2] / 2, u = r.reduce((a, b) => a + b, 0) / 7;
      const v = vCheck(cx, y, u * 4);
      if (v && Math.abs(v.unit - u) < u * 0.5) cands.push({ x: cx, y: v.cy, u: (u + v.unit) / 2 });
    }
  }
  const clusters = [];
  for (const c of cands) {
    const k = clusters.find((q) => Math.hypot(q.x - c.x, q.y - c.y) < q.u * 2.5);
    if (k) { k.n++; k.sx += c.x; k.sy += c.y; k.su += c.u; k.x = k.sx / k.n; k.y = k.sy / k.n; k.u = k.su / k.n; }
    else clusters.push({ n: 1, sx: c.x, sy: c.y, su: c.u, x: c.x, y: c.y, u: c.u });
  }
  const pts = clusters.filter((c) => c.n >= 2).sort((a, b) => b.n - a.n).slice(0, 12);
  if (pts.length < 3) throw new Error('Pola QR tidak ditemukan');
  // Pilih tiga pola finder yang membentuk siku sama kaki terbesar.
  let tri = null, triScore = -1;
  for (let a = 0; a < pts.length; a++) {
    for (let b = a + 1; b < pts.length; b++) {
      for (let c = b + 1; c < pts.length; c++) {
        const P = [pts[a], pts[b], pts[c]];
        const us = P.map((p) => p.u);
        if (Math.max(...us) / Math.min(...us) > 1.5) continue;
        for (let t = 0; t < 3; t++) {
          const TL = P[t], A = P[(t + 1) % 3], B = P[(t + 2) % 3];
          const l1 = Math.hypot(A.x - TL.x, A.y - TL.y), l2 = Math.hypot(B.x - TL.x, B.y - TL.y);
          const cos = ((A.x - TL.x) * (B.x - TL.x) + (A.y - TL.y) * (B.y - TL.y)) / (l1 * l2);
          if (Math.abs(cos) > 0.12 || Math.min(l1, l2) / Math.max(l1, l2) < 0.85) continue;
          if (l1 + l2 > triScore) {
            triScore = l1 + l2;
            const cross = (A.x - TL.x) * (B.y - TL.y) - (A.y - TL.y) * (B.x - TL.x);
            tri = cross > 0 ? { TL, TR: A, BL: B } : { TL, TR: B, BL: A };
          }
        }
      }
    }
  }
  if (!tri) throw new Error('Posisi QR tidak terbaca');
  const { TL, TR, BL } = tri;
  const u = (TL.u + TR.u + BL.u) / 3;
  const est = Math.hypot(TR.x - TL.x, TR.y - TL.y) / u + 7;
  const base = Math.round((est - 17) / 4) * 4 + 17;
  let lastErr = null;
  for (const n of [base, base + 4, base - 4]) {
    if (n < 21 || n > 177) continue;
    const s = n - 7;
    const sample = (c, r) => {
      const fu = (c + 0.5 - 3.5) / s, fv = (r + 0.5 - 3.5) / s;
      const x = TL.x + fu * (TR.x - TL.x) + fv * (BL.x - TL.x);
      const y = TL.y + fu * (TR.y - TL.y) + fv * (BL.y - TL.y);
      let d = 0;
      for (const [ox, oy] of [[0, 0], [-1, 0], [1, 0], [0, -1], [0, 1]]) d += dark(x + ox, Math.round(y + oy));
      return d >= 3 ? 1 : 0;
    };
    try {
      const res = decodeMatrix(sample, n);
      if (res.eccOk) return { ...res, size: n, get: sample };
      lastErr = new Error('Checksum QR tidak cocok');
    } catch (e) { lastErr = e; }
  }
  throw lastErr || new Error('QR tidak terbaca');
}

// Baca QR dari File/Blob gambar (browser).
async function decodeImageFile(file) {
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    const max = 1600, k = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight));
    const c = document.createElement('canvas');
    c.width = Math.round(img.naturalWidth * k);
    c.height = Math.round(img.naturalHeight * k);
    const g = c.getContext('2d', { willReadFrequently: true });
    g.fillStyle = '#fff';
    g.fillRect(0, 0, c.width, c.height);
    g.drawImage(img, 0, 0, c.width, c.height);
    return decodeImageData(g.getImageData(0, 0, c.width, c.height));
  } finally {
    URL.revokeObjectURL(url);
  }
}

// ---------- QRIS (EMVCo Merchant-Presented Mode) ----------
function crc16(str) {
  let crc = 0xffff;
  for (let i = 0; i < str.length; i++) {
    crc ^= str.charCodeAt(i) << 8;
    for (let j = 0; j < 8; j++) crc = crc & 0x8000 ? ((crc << 1) ^ 0x1021) & 0xffff : (crc << 1) & 0xffff;
  }
  return crc.toString(16).toUpperCase().padStart(4, '0');
}
function parseTLV(s) {
  const out = [];
  let i = 0;
  while (i + 4 <= s.length) {
    const tag = s.slice(i, i + 2), len = parseInt(s.slice(i + 2, i + 4), 10);
    if (!/^\d\d$/.test(tag) || !Number.isFinite(len) || i + 4 + len > s.length) throw new Error('Format QRIS rusak');
    out.push({ tag, value: s.slice(i + 4, i + 4 + len) });
    i += 4 + len;
  }
  if (i !== s.length) throw new Error('Format QRIS rusak');
  return out;
}
const tlv = (tag, value) => tag + String(value.length).padStart(2, '0') + value;

function qrisInfo(payload) {
  const p = String(payload || '').trim();
  try {
    const items = parseTLV(p);
    const get = (t) => (items.find((x) => x.tag === t) || {}).value || '';
    const crcOk = p.length > 8 && p.slice(-8, -4) === '6304' && crc16(p.slice(0, -4)) === p.slice(-4).toUpperCase();
    let nmid = '';
    for (const it of items) {
      if (+it.tag >= 26 && +it.tag <= 51) {
        try {
          const sub = parseTLV(it.value);
          const gu = (sub.find((x) => x.tag === '00') || {}).value || '';
          const id = (sub.find((x) => x.tag === '02') || {}).value || '';
          if (/QRIS/i.test(gu) && id) nmid = id;
        } catch { /* abaikan sub-tag rusak */ }
      }
    }
    return {
      valid: crcOk && get('00') === '01',
      crcOk,
      dynamic: get('01') === '12',
      merchant: get('59'),
      city: get('60'),
      amount: get('54'),
      nmid,
    };
  } catch {
    return { valid: false, crcOk: false, dynamic: false, merchant: '', city: '', amount: '', nmid: '' };
  }
}

// Ubah QRIS statis -> dinamis dengan nominal tetap (tag 01 = 12, tag 54 = nominal), lalu hitung ulang CRC.
function qrisWithAmount(payload, amount) {
  const p = String(payload || '').trim();
  const items = parseTLV(p).filter((x) => x.tag !== '63' && x.tag !== '54');
  const amt = String(Math.round(Number(amount)));
  if (!/^\d{1,13}$/.test(amt) || +amt <= 0) throw new Error('Nominal tidak valid');
  const out = [];
  let placed = false;
  for (const it of items) {
    if (!placed && +it.tag > 54) { out.push({ tag: '54', value: amt }); placed = true; }
    out.push(it.tag === '01' ? { tag: '01', value: '12' } : it);
  }
  if (!placed) out.push({ tag: '54', value: amt });
  const body = out.map((x) => tlv(x.tag, x.value)).join('') + '6304';
  return body + crc16(body);
}
return { encodeQR, qrSVG, decodeMatrix, decodeImageData, decodeImageFile, crc16, parseTLV, qrisInfo, qrisWithAmount };
});
__def('render', function (__req) {
// Renderer undangan: (data JSON + tema) -> DOM. Dipakai oleh halaman tamu, demo tema, dan live preview builder.
const { esc, nl2br, fmtLongDate, fmtShortDate, fmtParts, fmtTime, eventDate, timeAgo, copyText, toast } = __req('util');
const { resolveTheme, themeVars, fontHref, loadFontLink, cornersHTML, dividerSVG, frameHTML, placeholderArt, PARTICLES, particleSVG, ensureFrameCSS } = __req('themes');
const { media, mediaIdsOf } = __req('gas/store');
const { APP } = __req('config');

const sv = (p) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
const ICON = {
  mail: sv('<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>'),
  pin: sv('<path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>'),
  cal: sv('<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18"/>'),
  clock: sv('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'),
  copy: sv('<rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h10"/>'),
  gift: sv('<rect x="3" y="8" width="18" height="13" rx="1"/><path d="M12 8v13M3 12h18M12 8S10.5 3 8 3 5 5.5 7 7s5 1 5 1 3.5.5 5-1-1-4-1-4-3.5 5-4 5z"/>'),
  send: sv('<path d="M22 2 11 13"/><path d="M22 2 15 22l-4-9-9-4z"/>'),
  ig: sv('<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r=".8" fill="currentColor"/>'),
  disc: sv('<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="2.5"/><path d="M12 3a9 9 0 0 1 9 9" opacity=".5"/>'),
  mute: sv('<path d="M11 5 6 9H3v6h3l5 4z"/><path d="m22 9-6 6M16 9l6 6"/>'),
  x: sv('<path d="M18 6 6 18M6 6l12 12"/>'),
  left: sv('<path d="m15 18-6-6 6-6"/>'),
  right: sv('<path d="m9 18 6-6-6-6"/>'),
  download: sv('<path d="M12 3v12M7 10l5 5 5-5M5 21h14"/>'),
};

const BISMILLAH = 'بِسْمِ اللّٰهِ الرَّحْمٰنِ الرَّحِيْمِ';

function applyTheme(t, root = document.documentElement) {
  for (const [k, v] of Object.entries(themeVars(t))) root.style.setProperty(k, v);
  root.dataset.theme = t.id;
  root.dataset.dark = t.dark ? '1' : '0';
  loadFontLink('theme-fonts', fontHref(t));
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute('content', t.colors.bg);
}

function coupleNames(inv) {
  const c = inv.couple || {};
  const g = (c.groom && c.groom.nickname) || 'Mempelai Pria';
  const b = (c.bride && c.bride.nickname) || 'Mempelai Wanita';
  return c.order === 'bride' ? [b, g] : [g, b];
}
const firstEvent = (inv) => (inv.events || []).find((e) => e && e.date) || null;

function gcal(ev, names) {
  const s = eventDate(ev, 'start');
  if (!s) return '#';
  const e = eventDate(ev, 'end');
  const end = e && e > s ? e : new Date(s.getTime() + 2 * 3600e3);
  const f = (d) => d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
  const q = new URLSearchParams({
    action: 'TEMPLATE', text: `${ev.title || 'Pernikahan'} – ${names}`, dates: `${f(s)}/${f(end)}`,
    details: `Undangan pernikahan ${names}`, location: [ev.venue, ev.address].filter(Boolean).join(', '),
  });
  return 'https://calendar.google.com/calendar/render?' + q.toString();
}
const safeMaps = (u) => (/^https?:\/\//i.test(String(u || '').trim()) ? String(u).trim() : '');
const mapsUrl = (ev) => safeMaps(ev.mapsUrl) || `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent([ev.venue, ev.address].filter(Boolean).join(', '))}`;

// ---------------------------------------------------------------------
// Bagian-bagian halaman
// ---------------------------------------------------------------------
function coverHTML(inv, ctx) {
  const t = ctx.theme, [n1, n2] = ctx.names, ev = ctx.ev0;
  const photo = ctx.img(inv.coverPhoto, 'couple', 2);
  const guest = `<div class="cv-guest"><p class="cv-to">Kepada Yth. Bapak/Ibu/Saudara/i</p><p class="cv-name">${esc(ctx.guest || 'Tamu Undangan')}</p>${ctx.guest ? '<p class="cv-note">Mohon maaf bila ada kesalahan penulisan nama/gelar</p>' : ''}</div>`;
  const ini = esc(n1.charAt(0)) + esc(n2.charAt(0));
  let bg = '', mid = '';
  if (t.cover === 'full') bg = photo ? `<div class="cv-bg"><img src="${photo}" alt=""></div>` : '';
  else if (t.cover === 'arch' || t.cover === 'circle') mid = photo ? `<div class="cv-photo cv-photo--${t.cover}">${frameHTML(t.cover === 'circle' ? 'circle' : t.frame, photo)}</div>` : '';
  else if (t.cover === 'envelope') {
    mid = `<div class="env"><div class="env-back"></div><div class="env-letter"><span class="script">${esc(n1)} &amp; ${esc(n2)}</span></div><div class="env-pocket"></div><div class="env-flap"></div>` +
      `<button class="env-seal" type="button" data-open aria-label="Buka undangan"><span class="script">${ini}</span></button></div>`;
  } else mid = `<div class="cv-div">${dividerSVG(t.ornament)}</div>`;
  const corners = t.cover === 'full' ? '' : cornersHTML(t.ornament, ['tl', 'tr', 'bl', 'br'], 'cv-orn');
  const bordered = t.coverBorder || t.cover === 'frame' ? ' cover--bordered' : '';
  return `<div class="cover cover--${t.cover}${bordered}${photo ? '' : ' cover--nophoto'}" id="cover" role="dialog" aria-modal="true" aria-label="Sampul undangan">${bg}${corners}` +
    `<div class="cover-col"><p class="cv-pre">The Wedding of</p>${mid}<h1 class="cv-names script">${esc(n1)} <span class="amp-i">&amp;</span> ${esc(n2)}</h1>` +
    `${ev ? `<p class="cv-date">${esc(fmtShortDate(ev.date))}</p>` : ''}${guest}<button class="btn cv-open" id="openBtn" type="button">${ICON.mail}Buka Undangan</button></div></div>`;
}

function heroSec(inv, ctx) {
  const t = ctx.theme, [n1, n2] = ctx.names, ev = ctx.ev0;
  const photo = ctx.img(inv.coverPhoto, 'couple', 2);
  return `<section class="sec hero" id="sec-hero">${cornersHTML(t.ornament, ['tl', 'tr', 'bl', 'br'])}<div class="sec-in">` +
    `<p class="eyebrow" data-a="up">The Wedding of</p>` +
    (photo ? `<div class="hero-photo" data-a="zoom" style="--d:.1s">${frameHTML(t.frame, photo, { alt: 'Foto pasangan' })}</div>` : '') +
    `<h1 class="names script" data-a="up" style="--d:.2s">${esc(n1)}<span class="amp">&amp;</span>${esc(n2)}</h1>` +
    `<div data-a="fade" style="--d:.3s">${dividerSVG(t.ornament)}</div>` +
    (ev ? `<p class="hero-date" data-a="up" style="--d:.35s">${esc(fmtLongDate(ev.date))}</p>` : '') +
    (inv.hashtag ? `<p class="hashtag" data-a="up" style="--d:.45s">${esc(inv.hashtag)}</p>` : '') +
    `<a href="#sec-couple" class="scroll-hint" aria-label="Gulir ke bawah"><span></span></a></div></section>`;
}

function quoteSec(inv) {
  const q = inv.quote || {};
  if (!q.text && !(inv.opening && inv.opening.bismillah)) return '';
  return `<section class="sec quote" id="sec-quote"><div class="sec-in">` +
    (inv.opening && inv.opening.bismillah ? `<p class="bismillah" data-a="up" lang="ar" dir="rtl">${BISMILLAH}</p>` : '') +
    (q.text ? `<blockquote class="card quote-card" data-a="up"><p class="quote-text">“${nl2br(q.text)}”</p>${q.source ? `<cite class="quote-src">${esc(q.source)}</cite>` : ''}</blockquote>` : '') +
    `</div></section>`;
}

function personHTML(p, role, ctx, seed) {
  p = p || {};
  const photo = ctx.img(p.photo, 'person', seed);
  const ig = String(p.instagram || '').replace(/^@/, '').trim();
  const parents = p.father || p.mother
    ? `<p class="person-parents">${esc(p.childOrder || (role === 'groom' ? 'Putra' : 'Putri'))} dari<br><b>${esc(p.father)}</b>${p.father && p.mother ? '<br>&amp; ' : ''}<b>${esc(p.mother)}</b></p>`
    : '';
  return `<div class="person" data-a="up">` +
    (photo ? `<div class="person-photo">${frameHTML(ctx.theme.frame, photo, { alt: p.nickname || '' })}</div>` : '') +
    `<h3 class="person-nick script">${esc(p.nickname)}</h3><p class="person-name">${esc(p.name)}</p>${parents}` +
    (ig ? `<a class="ig" href="https://instagram.com/${encodeURIComponent(ig)}" target="_blank" rel="noopener">${ICON.ig}@${esc(ig)}</a>` : '') +
    `</div>`;
}
function coupleSec(inv, ctx) {
  const c = inv.couple || {}, op = inv.opening || {};
  const g = personHTML(c.groom, 'groom', ctx, 4), b = personHTML(c.bride, 'bride', ctx, 5);
  const [first, second] = c.order === 'bride' ? [b, g] : [g, b];
  return `<section class="sec couple" id="sec-couple"><div class="sec-in">` +
    (op.greeting ? `<p class="greeting" data-a="up">${esc(op.greeting)}</p>` : '') +
    (op.intro ? `<p class="lead" data-a="up">${nl2br(op.intro)}</p>` : '') +
    `${first}<div class="and script" data-a="zoom">&amp;</div>${second}</div></section>`;
}

function countdownSec(inv, ctx) {
  const ev = ctx.ev0, s = eventDate(ev, 'start');
  if (!s) return '';
  return `<section class="sec countdown" id="sec-countdown"><div class="sec-in">` +
    `<p class="eyebrow" data-a="up">Menuju hari bahagia</p><h2 class="sec-title" data-a="up">Hitung Mundur</h2>` +
    `<div class="cd" data-a="up" data-target="${s.getTime()}">${['Hari', 'Jam', 'Menit', 'Detik'].map((l, i) => `<div class="cd-box"><b data-u="${i}">00</b><span>${l}</span></div>`).join('')}</div>` +
    `<p class="cd-done" hidden>Hari bahagia telah tiba. Terima kasih atas doa dan kehadirannya.</p>` +
    `<a class="btn btn-ghost" data-a="up" href="${esc(gcal(ev, ctx.names.join(' & ')))}" target="_blank" rel="noopener">${ICON.cal}Simpan ke Kalender</a></div></section>`;
}

function eventsSec(inv, ctx) {
  const evs = (inv.events || []).filter((e) => e && (e.title || e.date));
  if (!evs.length) return '';
  const names = ctx.names.join(' & ');
  const cards = evs.map((ev, i) => {
    const p = fmtParts(ev.date);
    return `<article class="card event" data-a="up" style="--d:${i * 0.12}s">` +
      `<h3 class="event-title script">${esc(ev.title)}</h3>` +
      (ev.date ? `<div class="event-date"><span class="ed-day">${esc(p.day)}</span><span class="ed-num">${p.date}</span><span class="ed-my">${esc(p.month)} ${p.year}</span></div>` : '') +
      `<p class="event-time">${ICON.clock}<span>${esc(fmtTime(ev.start))}${ev.end ? ` – ${esc(fmtTime(ev.end))}` : ' – Selesai'} ${esc(ev.tz || 'WIB')}</span></p>` +
      (ev.venue ? `<p class="event-venue">${esc(ev.venue)}</p>` : '') + (ev.address ? `<p class="event-addr">${nl2br(ev.address)}</p>` : '') +
      `<div class="event-actions"><a class="btn btn-sm" href="${esc(mapsUrl(ev))}" target="_blank" rel="noopener">${ICON.pin}Petunjuk Arah</a>` +
      `<a class="btn btn-sm btn-ghost" href="${esc(gcal(ev, names))}" target="_blank" rel="noopener">${ICON.cal}Kalender</a></div></article>`;
  }).join('');
  return `<section class="sec events" id="sec-events"><div class="sec-in"><p class="eyebrow" data-a="up">Waktu &amp; Tempat</p>` +
    `<h2 class="sec-title" data-a="up">Rangkaian Acara</h2>${cards}</div></section>`;
}

function storySec(inv) {
  const st = (inv.story || []).filter((s) => s && (s.title || s.text));
  if (!st.length) return '';
  return `<section class="sec story" id="sec-story"><div class="sec-in"><p class="eyebrow" data-a="up">Perjalanan kami</p><h2 class="sec-title" data-a="up">Kisah Cinta</h2>` +
    `<ol class="timeline">${st.map((s, i) => `<li class="tl-item" data-a="${i % 2 ? 'right' : 'left'}"><span class="tl-dot"></span>${s.year ? `<span class="tl-year">${esc(s.year)}</span>` : ''}<h3>${esc(s.title)}</h3><p>${nl2br(s.text)}</p></li>`).join('')}</ol></div></section>`;
}

function gallerySec(inv, ctx) {
  if (!ctx.galleryList.length) return '';
  return `<section class="sec gallery" id="sec-gallery"><div class="sec-in"><p class="eyebrow" data-a="up">Momen bahagia</p><h2 class="sec-title" data-a="up">Galeri</h2>` +
    (ctx.galleryPlaceholder && ctx.mode === 'preview' ? '<p class="ph-note">Contoh tampilan — unggah foto Anda di tab Galeri</p>' : '') +
    `<div class="gal">${ctx.galleryList.map((src, i) => `<button class="gal-item" type="button" data-lb="${i}" data-a="zoom" style="--d:${(i % 3) * 0.08}s" aria-label="Lihat foto ${i + 1}"><img src="${src}" alt="Foto ${i + 1}" loading="lazy" decoding="async"></button>`).join('')}</div></div></section>`;
}

function giftSec(inv, ctx) {
  const gifts = (inv.gifts || []).filter((g) => g && g.number);
  const qris = media.url(inv.qris);
  const addr = (inv.giftAddress || '').trim();
  if (!gifts.length && !qris && !addr) return '';
  return `<section class="sec gift" id="sec-gift"><div class="sec-in"><p class="eyebrow" data-a="up">Tanda kasih</p><h2 class="sec-title" data-a="up">Amplop Digital</h2>` +
    `<p class="lead" data-a="up">Doa restu Anda merupakan karunia yang sangat berarti bagi kami. Jika memberi adalah ungkapan tanda kasih, Anda dapat mengirimkannya secara cashless.</p>` +
    `<div class="gifts">${gifts.map((g, i) => `<div class="card gift-card" data-a="up" style="--d:${i * 0.1}s"><p class="gift-bank">${esc(g.bank)}</p><p class="gift-num">${esc(g.number)}</p><p class="gift-holder">a.n. ${esc(g.holder)}</p>` +
      `<button class="btn btn-sm" type="button" data-copy="${esc(String(g.number).replace(/[\s-]/g, ''))}" data-copy-label="Nomor rekening">${ICON.copy}Salin Nomor</button></div>`).join('')}</div>` +
    (qris ? `<div class="card qris" data-a="up"><p class="gift-bank">QRIS</p><img src="${qris}" alt="Kode QRIS" loading="lazy"><a class="btn btn-sm btn-ghost" href="${qris}" download="qris-${esc(inv.slug || 'undangan')}.webp">${ICON.download}Unduh QRIS</a></div>` : '') +
    (addr ? `<div class="card gift-addr" data-a="up"><span class="gift-ic">${ICON.gift}</span><p class="gift-bank">Kirim Kado</p><p class="gift-text">${nl2br(addr)}</p><button class="btn btn-sm btn-ghost" type="button" data-copy="${esc(addr)}" data-copy-label="Alamat">${ICON.copy}Salin Alamat</button></div>` : '') +
    `</div></section>`;
}

const BADGE = { hadir: ['Hadir', 'yes'], tidak: ['Tidak hadir', 'no'], ragu: ['Masih ragu', 'maybe'] };
function wishHTML(w, showBadge = true) {
  const b = BADGE[w.attendance];
  return `<article class="wish"><div class="wish-av" aria-hidden="true">${esc((w.name || '?').trim().charAt(0).toUpperCase())}</div><div class="wish-body">` +
    `<p class="wish-name">${esc(w.name)}${showBadge && b ? ` <span class="wb wb--${b[1]}">${b[0]}</span>` : ''}</p>` +
    (w.message ? `<p class="wish-msg">${nl2br(w.message)}</p>` : '') + `<time class="wish-time">${timeAgo(w.at)}</time></div></article>`;
}
function rsvpSec(inv, ctx) {
  const S = inv.sections || {};
  const rsvpOn = S.rsvp !== false, wishOn = S.wishes !== false;
  if (!rsvpOn && !wishOn) return '';
  const ws = ctx.wishes || [];
  const count = (k) => ws.filter((w) => w.attendance === k).length;
  return `<section class="sec rsvp" id="sec-rsvp"><div class="sec-in"><p class="eyebrow" data-a="up">${rsvpOn ? 'Konfirmasi kehadiran' : 'Doa & harapan'}</p>` +
    `<h2 class="sec-title" data-a="up">${rsvpOn ? 'RSVP &amp; Ucapan' : 'Ucapan &amp; Doa'}</h2>` +
    `<p class="lead" data-a="up">${rsvpOn ? 'Mohon konfirmasi kehadiran Anda dan kirimkan doa terbaik untuk kedua mempelai.' : 'Kirimkan doa dan ucapan terbaik untuk kedua mempelai.'}</p>` +
    `<form class="card rsvp-form" id="rsvpForm" data-a="up" novalidate>` +
    `<label class="fl"><span>Nama</span><input name="name" maxlength="60" value="${esc(ctx.guest || '')}" placeholder="Nama Anda" autocomplete="name"></label>` +
    (rsvpOn ? `<fieldset class="att"><legend>Kehadiran</legend><div class="att-opts">${[['hadir', 'Hadir'], ['tidak', 'Tidak Hadir'], ['ragu', 'Masih Ragu']].map(([v, l], i) => `<label><input type="radio" name="attendance" value="${v}"${i === 0 ? ' checked' : ''}><span>${l}</span></label>`).join('')}</div></fieldset>` +
      `<label class="fl fl-pax"><span>Jumlah tamu</span><select name="pax">${[1, 2, 3, 4, 5].map((n) => `<option value="${n}">${n} orang</option>`).join('')}</select></label>` : '') +
    (wishOn ? `<label class="fl"><span>Ucapan &amp; doa</span><textarea name="message" rows="3" maxlength="500" placeholder="Tulis ucapan dan doa terbaik…"></textarea></label>` : '') +
    `<button class="btn" type="submit">${ICON.send}Kirim</button></form>` +
    (wishOn ? `<div class="wish-head" data-a="up"><span><b data-wc>${ws.length}</b> ucapan</span>${rsvpOn ? `<span class="pill"><b data-hc>${count('hadir')}</b> hadir</span><span class="pill"><b data-tc>${count('tidak')}</b> berhalangan</span>` : ''}</div>` +
      `<div class="wishes" id="wishes">${ws.length ? '' : '<p class="wish-empty">Jadilah yang pertama mengirim ucapan.</p>'}</div><button class="btn btn-ghost btn-sm more-wishes" type="button" hidden>Lihat ucapan lainnya</button>` : '') +
    `</div></section>`;
}

function closingSec(inv, ctx) {
  const t = ctx.theme, [n1, n2] = ctx.names, cl = inv.closing || {}, c = inv.couple || {};
  const fam = [c.groom && c.groom.father, c.bride && c.bride.father].filter(Boolean);
  return `<section class="sec closing" id="sec-closing">${cornersHTML(t.ornament, ['tl', 'tr', 'bl', 'br'])}<div class="sec-in">` +
    (cl.text ? `<p class="lead" data-a="up">${nl2br(cl.text)}</p>` : '') +
    (cl.greeting ? `<p class="greeting" data-a="up">${esc(cl.greeting)}</p>` : '') +
    `<p class="eyebrow" data-a="up">Kami yang berbahagia</p><h2 class="names names--sm script" data-a="zoom">${esc(n1)} <span class="amp-i">&amp;</span> ${esc(n2)}</h2>` +
    (fam.length ? `<p class="families" data-a="up">${fam.map((f) => 'Keluarga Besar ' + esc(f)).join('<br>&amp; ')}</p>` : '') +
    `<div data-a="fade">${dividerSVG(t.ornament)}</div></div></section>`;
}

function footerHTML(inv, ctx) {
  const f = ctx.features, ent = ctx.ent;
  if (ent.vendor && f.whiteLabel) return ent.brand ? `<footer class="inv-foot">Dipersembahkan oleh <b>${esc(ent.brand)}</b></footer>` : '';
  if (f.removeWatermark) return `<footer class="inv-foot inv-foot--clean">${esc(ctx.names.join(' & '))}${inv.hashtag ? ' · ' + esc(inv.hashtag) : ''}</footer>`;
  return `<footer class="inv-foot inv-foot--wm">Dibuat dengan <span aria-hidden="true">♥</span> di <a href="index.html" target="_blank" rel="noopener"><b>${esc(APP.name)}</b></a> — buat undanganmu sendiri</footer>`;
}

function invitationHTML(inv, ctx) {
  const S = inv.sections || {};
  const parts = [
    heroSec(inv, ctx),
    S.quote !== false ? quoteSec(inv) : '',
    coupleSec(inv, ctx),
    S.countdown !== false && ctx.ev0 ? countdownSec(inv, ctx) : '',
    eventsSec(inv, ctx),
    S.story !== false && ctx.features.loveStory ? storySec(inv) : '',
    S.gallery !== false ? gallerySec(inv, ctx) : '',
    S.gift !== false ? giftSec(inv, ctx) : '',
    rsvpSec(inv, ctx),
    closingSec(inv, ctx),
    footerHTML(inv, ctx),
  ];
  return (ctx.showCover ? coverHTML(inv, ctx) : '') +
    `<main class="inv" id="inv">${parts.join('')}</main>` +
    `<button class="music-btn" id="musicBtn" type="button" aria-label="Putar atau jeda musik" hidden>${ICON.disc}</button>` +
    `<div class="lb" id="lb" hidden role="dialog" aria-modal="true" aria-label="Galeri foto"><button class="lb-x" type="button" aria-label="Tutup">${ICON.x}</button>` +
    `<button class="lb-nav lb-prev" type="button" aria-label="Sebelumnya">${ICON.left}</button><img alt=""><button class="lb-nav lb-next" type="button" aria-label="Berikutnya">${ICON.right}</button><p class="lb-count"></p></div>`;
}

// ---------------------------------------------------------------------
// Efek: partikel, animasi scroll, countdown
// ---------------------------------------------------------------------
const rand = ([a, b]) => a + Math.random() * (b - a);
function spawnParticles(type, enabled = true) {
  let fx = document.getElementById('fx');
  if (!fx) {
    fx = document.createElement('div');
    fx.id = 'fx';
    fx.className = 'fx';
    fx.setAttribute('aria-hidden', 'true');
    document.body.appendChild(fx);
  }
  const key = enabled && PARTICLES[type] ? type : 'none';
  if (fx.dataset.type === key) return;
  fx.dataset.type = key;
  fx.innerHTML = '';
  const conf = PARTICLES[key];
  if (!conf || !conf.n || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const svg = particleSVG(conf.shape);
  const frag = document.createDocumentFragment();
  for (let i = 0; i < conf.n; i++) {
    const el = document.createElement('span');
    const dur = rand(conf.dur);
    el.className = `pt pt--${conf.mode}`;
    el.style.cssText = `--x:${(Math.random() * 100).toFixed(1)}%;--y:${(Math.random() * 100).toFixed(1)}%;--s:${rand(conf.size).toFixed(1)}px;` +
      `--dur:${dur.toFixed(1)}s;--delay:${(-Math.random() * dur).toFixed(1)}s;--dx:${((Math.random() - 0.5) * 160).toFixed(0)}px;` +
      `--r:${(Math.random() * 720 - 360).toFixed(0)}deg;--o:${(0.55 + Math.random() * 0.45).toFixed(2)};--sway:${(2 + Math.random() * 2.5).toFixed(1)}s`;
    el.innerHTML = `<i>${svg}</i>`;
    frag.appendChild(el);
  }
  fx.appendChild(frag);
}

function startAnims(root, instant) {
  const els = root.querySelectorAll('[data-a]');
  if (instant || !('IntersectionObserver' in window)) {
    els.forEach((e) => e.classList.add('in'));
    return null;
  }
  const io = new IntersectionObserver((ents) => {
    ents.forEach((en) => {
      if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
  els.forEach((e) => io.observe(e));
  return io;
}

function startCountdown(root) {
  const cd = root.querySelector('.cd');
  if (!cd) return null;
  const target = +cd.dataset.target;
  const units = [...cd.querySelectorAll('[data-u]')];
  const tick = () => {
    const s = Math.max(0, Math.floor((target - Date.now()) / 1000));
    const v = [Math.floor(s / 86400), Math.floor((s % 86400) / 3600), Math.floor((s % 3600) / 60), s % 60];
    units.forEach((el, i) => { const x = String(v[i]).padStart(2, '0'); if (el.textContent !== x) el.textContent = x; });
    if (s === 0) { const d = root.querySelector('.cd-done'); if (d) d.hidden = false; }
  };
  tick();
  return setInterval(tick, 1000);
}

// ---------------------------------------------------------------------
// Interaksi (delegasi sekali per root; konteks terbaru dibaca dari root._ctx)
// ---------------------------------------------------------------------
function bindOnce(root) {
  if (root._ikrarBound) return;
  root._ikrarBound = true;

  root.addEventListener('click', async (e) => {
    const ctx = root._ctx;
    const cp = e.target.closest('[data-copy]');
    if (cp) {
      const ok = await copyText(cp.dataset.copy);
      toast(ok ? `${cp.dataset.copyLabel || 'Teks'} disalin` : 'Gagal menyalin', ok ? 'ok' : 'err');
      return;
    }
    const g = e.target.closest('[data-lb]');
    if (g) { openLightbox(root, +g.dataset.lb); return; }
    if (e.target.closest('.more-wishes')) { renderWishes(root, ctx, true); return; }
    const a = e.target.closest('a[href^="#sec-"]');
    if (a) {
      e.preventDefault();
      const el = root.querySelector(a.getAttribute('href'));
      if (el) window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY, behavior: 'smooth' });
    }
  });

  root.addEventListener('submit', async (e) => {
    const form = e.target.closest('#rsvpForm');
    if (!form) return;
    e.preventDefault();
    const ctx = root._ctx;
    const fd = new FormData(form);
    const data = {
      name: String(fd.get('name') || '').trim(),
      attendance: fd.get('attendance') || '',
      pax: fd.get('pax') || 1,
      message: String(fd.get('message') || '').trim(),
    };
    if (data.name.length < 2) { toast('Mohon isi nama Anda', 'err'); form.elements.name.focus(); return; }
    if (!form.elements.attendance && !data.message) { toast('Tulis ucapan terlebih dahulu', 'err'); return; }
    const btn = form.querySelector('button[type="submit"]');
    if (btn.disabled) return;
    btn.disabled = true;
    // onRsvp bisa sinkron (prototipe lokal) atau Promise (server Apps Script).
    let entry = null;
    try {
      entry = ctx.onRsvp ? await ctx.onRsvp(data) : null;
    } catch (err) {
      toast((err && err.message) || 'Gagal mengirim. Periksa koneksi lalu coba lagi.', 'err', 4000);
      btn.disabled = false;
      return;
    }
    setTimeout(() => { btn.disabled = false; }, 1500);
    if (!entry || !entry.id) return;
    ctx.wishes = [entry, ...(ctx.wishes || [])];
    renderWishes(root, ctx, false, true);
    if (form.elements.message) form.elements.message.value = '';
    toast('Terima kasih! Konfirmasi & ucapan Anda terkirim.', 'ok', 3200);
  });

  document.addEventListener('keydown', (e) => {
    const lb = root.querySelector('#lb');
    if (!lb || lb.hidden) return;
    if (e.key === 'Escape') closeLightbox(root);
    if (e.key === 'ArrowRight') stepLightbox(root, 1);
    if (e.key === 'ArrowLeft') stepLightbox(root, -1);
  });
}

function renderWishes(root, ctx, more = false, reset = false) {
  const box = root.querySelector('#wishes');
  if (!box) return;
  const S = (ctx.inv && ctx.inv.sections) || {};
  const all = ctx.wishes || [];
  if (reset || !more) ctx.wishShown = Math.max(8, reset ? (ctx.wishShown || 8) : 8);
  else ctx.wishShown += 8;
  box.innerHTML = all.length ? all.slice(0, ctx.wishShown).map((w) => wishHTML(w, S.rsvp !== false)).join('') : '<p class="wish-empty">Jadilah yang pertama mengirim ucapan.</p>';
  const btn = root.querySelector('.more-wishes');
  if (btn) btn.hidden = all.length <= ctx.wishShown;
  const set = (sel, v) => { const el = root.querySelector(sel); if (el) el.textContent = v; };
  set('[data-wc]', all.length);
  set('[data-hc]', all.filter((w) => w.attendance === 'hadir').length);
  set('[data-tc]', all.filter((w) => w.attendance === 'tidak').length);
}

function openLightbox(root, i) {
  const ctx = root._ctx, lb = root.querySelector('#lb');
  if (!lb || !ctx.galleryList.length) return;
  ctx.lbIndex = i;
  lb.hidden = false;
  stepLightbox(root, 0);
  if (!lb._bound) {
    lb._bound = true;
    lb.addEventListener('click', (e) => {
      if (e.target.closest('.lb-x') || e.target === lb) closeLightbox(root);
      else if (e.target.closest('.lb-prev')) stepLightbox(root, -1);
      else if (e.target.closest('.lb-next')) stepLightbox(root, 1);
    });
    let x0 = null;
    lb.addEventListener('touchstart', (e) => { x0 = e.touches[0].clientX; }, { passive: true });
    lb.addEventListener('touchend', (e) => {
      if (x0 == null) return;
      const dx = e.changedTouches[0].clientX - x0;
      if (Math.abs(dx) > 40) stepLightbox(root, dx < 0 ? 1 : -1);
      x0 = null;
    });
  }
}
function stepLightbox(root, d) {
  const ctx = root._ctx, lb = root.querySelector('#lb'), n = ctx.galleryList.length;
  ctx.lbIndex = (ctx.lbIndex + d + n) % n;
  lb.querySelector('img').src = ctx.galleryList[ctx.lbIndex];
  lb.querySelector('.lb-count').textContent = `${ctx.lbIndex + 1} / ${n}`;
}
function closeLightbox(root) { const lb = root.querySelector('#lb'); if (lb) lb.hidden = true; }

// ---------------------------------------------------------------------
// Mount
// opts: { mode:'live'|'demo'|'preview', guest, ent, wishes, showCover, instant, themeOverride, onOpen, onRsvp }
// ---------------------------------------------------------------------
async function mountInvitation(root, inv, opts) {
  ensureFrameCSS();
  await media.preload(mediaIdsOf(inv));
  if (root._ctrl) root._ctrl.destroy();

  const theme = resolveTheme(inv, opts.themeOverride);
  applyTheme(theme);
  if (inv.opening && inv.opening.bismillah && (inv.sections || {}).quote !== false) {
    loadFontLink('arabic-font', 'https://fonts.googleapis.com/css2?family=Amiri&display=swap');
  }

  const ctx = {
    ...opts, inv, theme,
    features: opts.ent.features,
    names: coupleNames(inv),
    ev0: firstEvent(inv),
    img: (v, kind, seed) => media.url(v) || (opts.mode !== 'live' ? placeholderArt(kind, theme.colors, seed) : ''),
  };
  const maxG = ctx.features.maxGallery;
  ctx.galleryList = (inv.gallery || []).slice(0, maxG).map((v) => media.url(v)).filter(Boolean);
  if (!ctx.galleryList.length && opts.mode !== 'live') {
    ctx.galleryList = [1, 2, 3, 4, 5].map((i) => placeholderArt('scene', theme.colors, i));
    ctx.galleryPlaceholder = true;
  }
  ctx.wishes = (opts.wishes || []).filter((w) => !w.hidden);
  root._ctx = ctx;

  root.innerHTML = invitationHTML(inv, ctx);
  root.classList.toggle('no-anim', !!opts.instant || (inv.sections || {}).animation === false);
  bindOnce(root);
  renderWishes(root, ctx);

  spawnParticles(theme.particle, (inv.sections || {}).particles !== false);
  const cdTimer = startCountdown(root);
  let io = null;
  const instant = !!opts.instant || (inv.sections || {}).animation === false;
  const musicBtn = root.querySelector('#musicBtn');

  const cover = root.querySelector('#cover');
  const reveal = () => {
    io = startAnims(root, instant);
    if (musicBtn && opts.hasMusic) musicBtn.hidden = false;
  };
  if (cover) {
    document.documentElement.classList.add('locked');
    const open = () => {
      if (cover.classList.contains('opening')) return;
      if (opts.onOpen) opts.onOpen(); // dipanggil sinkron dalam klik -> audio diizinkan browser
      cover.classList.add('opening');
      const delay = theme.cover === 'envelope' ? 900 : 0;
      setTimeout(() => {
        cover.classList.add('opened');
        document.documentElement.classList.remove('locked');
        window.scrollTo(0, 0);
        reveal();
      }, delay);
      setTimeout(() => { cover.hidden = true; }, delay + 1300);
    };
    cover.querySelectorAll('#openBtn,[data-open]').forEach((b) => b.addEventListener('click', open));
  } else {
    document.documentElement.classList.remove('locked');
    reveal();
  }

  const ctrl = {
    ctx,
    musicBtn,
    destroy() { if (cdTimer) clearInterval(cdTimer); if (io) io.disconnect(); },
  };
  root._ctrl = ctrl;
  return ctrl;
}
return { ICON, applyTheme, coupleNames, wishHTML, invitationHTML, spawnParticles, mountInvitation };
});
__def('themes', function (__req) {
// Mesin tema: data pengantin (JSON) terpisah total dari tampilan.
// Sebuah tema = palet warna + font + keluarga ornamen + gaya cover + bentuk bingkai foto + pola latar + partikel.
// Semua ornamen digambar prosedural sebagai SVG inline (tanpa file gambar) sehingga ringan dan ikut warna tema.
const { mix, luminance, readableOn, isHex, esc } = __req('util');

// =====================================================================
// Geometri dasar
// =====================================================================
const R = (n) => Math.round(n * 10) / 10;
const rad = (a) => (a * Math.PI) / 180;

function bez(p, t) {
  const u = 1 - t;
  const x = u * u * u * p[0] + 3 * u * u * t * p[2] + 3 * u * t * t * p[4] + t * t * t * p[6];
  const y = u * u * u * p[1] + 3 * u * u * t * p[3] + 3 * u * t * t * p[5] + t * t * t * p[7];
  const dx = 3 * u * u * (p[2] - p[0]) + 6 * u * t * (p[4] - p[2]) + 3 * t * t * (p[6] - p[4]);
  const dy = 3 * u * u * (p[3] - p[1]) + 6 * u * t * (p[5] - p[3]) + 3 * t * t * (p[7] - p[5]);
  return { x, y, a: (Math.atan2(dy, dx) * 180) / Math.PI };
}
const bpath = (p) => `M${R(p[0])} ${R(p[1])}C${R(p[2])} ${R(p[3])} ${R(p[4])} ${R(p[5])} ${R(p[6])} ${R(p[7])}`;
function along(p, n, t0, t1, fn) {
  let s = '';
  for (let i = 0; i < n; i++) {
    const t = n === 1 ? t0 : t0 + ((t1 - t0) * i) / (n - 1);
    s += fn(bez(p, t), i, t);
  }
  return s;
}

function leaf(x, y, len, ang, cls = 'o2', w = 0.36) {
  const L = R(len), h = R(len * w);
  return `<path d="M0 0Q${R(L * 0.45)} ${-h} ${L} 0Q${R(L * 0.45)} ${h} 0 0Z" transform="translate(${R(x)} ${R(y)}) rotate(${R(ang)})" class="${cls}"/>`;
}
function flower(cx, cy, r, n = 5, rot = 0, cls = 'o1', ccls = 'o3') {
  let s = '';
  for (let i = 0; i < n; i++) {
    s += `<ellipse cx="${R(cx)}" cy="${R(cy - r * 0.5)}" rx="${R(r * 0.34)}" ry="${R(r * 0.52)}" transform="rotate(${R(rot + (i * 360) / n)} ${R(cx)} ${R(cy)})" class="${cls}"/>`;
  }
  return s + `<circle cx="${R(cx)}" cy="${R(cy)}" r="${R(r * 0.24)}" class="${ccls}"/>`;
}
function spiral(cx, cy, r, turns = 2, start = 0) {
  const n = Math.ceil(turns * 24);
  let d = '';
  for (let i = 0; i <= n; i++) {
    const t = i / n, a = rad(start + t * turns * 360), rr = r * t;
    d += (i ? 'L' : 'M') + R(cx + rr * Math.cos(a)) + ' ' + R(cy + rr * Math.sin(a));
  }
  return d;
}
// Spiral yang dimulai tepat di (x,y) lalu menggulung ke dalam (untuk sulur / filigree).
function curl(x, y, r, a0, turns = 1.4, dir = 1) {
  const a0r = rad(a0), cx = x - r * Math.cos(a0r), cy = y - r * Math.sin(a0r);
  const n = Math.ceil(turns * 28);
  let d = '';
  for (let i = 0; i <= n; i++) {
    const t = i / n, a = a0r + dir * t * turns * 2 * Math.PI, rr = r * (1 - t * 0.85);
    d += (i ? 'L' : 'M') + R(cx + rr * Math.cos(a)) + ' ' + R(cy + rr * Math.sin(a));
  }
  return d;
}
function starPts(cx, cy, ro, ri, n = 5, rot = -90) {
  const pts = [];
  for (let i = 0; i < n * 2; i++) {
    const r = i % 2 ? ri : ro, a = rad(rot + (i * 180) / n);
    pts.push(R(cx + r * Math.cos(a)) + ',' + R(cy + r * Math.sin(a)));
  }
  return pts.join(' ');
}
const sparkle = (cx, cy, r, cls = 'o3') =>
  `<path d="M${R(cx)} ${R(cy - r)}Q${R(cx)} ${R(cy)} ${R(cx + r)} ${R(cy)}Q${R(cx)} ${R(cy)} ${R(cx)} ${R(cy + r)}Q${R(cx)} ${R(cy)} ${R(cx - r)} ${R(cy)}Q${R(cx)} ${R(cy)} ${R(cx)} ${R(cy - r)}Z" class="${cls}"/>`;
const diamond = (cx, cy, r, cls = 'o1') => `<path d="M${R(cx)} ${R(cy - r)}L${R(cx + r)} ${R(cy)}L${R(cx)} ${R(cy + r)}L${R(cx - r)} ${R(cy)}Z" class="${cls}"/>`;
const crescent = (cx, cy, r, cls = 'o1') => {
  const x = R(cx + r * 0.3), y1 = R(cy - r * 0.95), y2 = R(cy + r * 0.95);
  return `<path d="M${x} ${y1}A${R(r)} ${R(r)} 0 1 0 ${x} ${y2}A${R(r)} ${R(r)} 0 0 1 ${x} ${y1}Z" class="${cls}"/>`;
};
function rose(cx, cy, r, cls = 'o1') {
  let s = '';
  for (let i = 0; i < 6; i++) {
    s += `<ellipse cx="${R(cx)}" cy="${R(cy - r * 0.52)}" rx="${R(r * 0.42)}" ry="${R(r * 0.5)}" transform="rotate(${i * 60 + 10} ${R(cx)} ${R(cy)})" class="${cls} ol"/>`;
  }
  s += `<circle cx="${R(cx)}" cy="${R(cy)}" r="${R(r * 0.62)}" class="${cls} ol"/>`;
  return s + `<path d="${spiral(cx, cy, r * 0.55, 2.3, 30)}" class="osl"/>`;
}
function kawung(cx, cy, r, cls = 'os', dot = 'o1') {
  let s = '';
  for (const a of [45, 135, 225, 315]) {
    const ex = cx + Math.cos(rad(a)) * r * 0.5, ey = cy + Math.sin(rad(a)) * r * 0.5;
    s += `<ellipse cx="${R(ex)}" cy="${R(ey)}" rx="${R(r * 0.48)}" ry="${R(r * 0.27)}" transform="rotate(${a} ${R(ex)} ${R(ey)})" class="${cls}"/>`;
    s += `<circle cx="${R(ex)}" cy="${R(ey)}" r="${R(r * 0.07)}" class="${dot}"/>`;
  }
  return s + `<circle cx="${R(cx)}" cy="${R(cy)}" r="${R(r * 0.09)}" class="${dot}"/>`;
}
function shell(cx, cy, r, rot = 0) {
  const n = 7, pts = [];
  for (let i = 0; i <= n; i++) {
    const a = rad(-160 + (i * 140) / n);
    pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
  }
  const hx = cx, hy = cy + r * 0.35;
  let d = `M${R(hx)} ${R(hy)}L${R(pts[0][0])} ${R(pts[0][1])}`;
  for (let i = 1; i <= n; i++) {
    const [x0, y0] = pts[i - 1], [x1, y1] = pts[i];
    const mx = (x0 + x1) / 2, my = (y0 + y1) / 2;
    d += `Q${R(mx + (mx - cx) * 0.14)} ${R(my + (my - cy) * 0.14)} ${R(x1)} ${R(y1)}`;
  }
  const ribs = pts.slice(1, -1).map(([x, y]) => `M${R(hx)} ${R(hy)}L${R(x)} ${R(y)}`).join('');
  return `<g transform="rotate(${rot} ${R(cx)} ${R(cy)})"><path d="${d}Z" class="o1 ol"/><path d="${ribs}" class="osl"/></g>`;
}
const starfish = (cx, cy, r, rot = 0) =>
  `<polygon points="${starPts(cx, cy, r, r * 0.42, 5, -90 + rot)}" class="o3" stroke-linejoin="round" style="stroke:var(--orn3);stroke-width:${R(r * 0.3)}px"/>` +
  `<circle cx="${R(cx)}" cy="${R(cy)}" r="${R(r * 0.12)}" class="o1"/>`;
function frangipani(cx, cy, r, rot = 0) {
  let s = '';
  for (let i = 0; i < 5; i++) {
    s += `<path d="M0 0C${R(r * 0.15)} ${R(-r * 0.55)} ${R(r * 0.75)} ${R(-r * 1.05)} ${R(r * 0.35)} ${R(-r * 1.1)}C${R(-r * 0.12)} ${R(-r * 1.12)} ${R(-r * 0.3)} ${R(-r * 0.5)} 0 0Z" transform="translate(${R(cx)} ${R(cy)}) rotate(${R(rot + i * 72)})" class="o3 ol"/>`;
  }
  return s + `<circle cx="${R(cx)}" cy="${R(cy)}" r="${R(r * 0.24)}" class="oa2"/>`;
}
function monstera(x, y, L, ang) {
  const w = 0.62;
  let s = `<path d="M0 0Q${R(L * 0.45)} ${R(-L * w)} ${L} 0Q${R(L * 0.45)} ${R(L * w)} 0 0Z" class="o1"/>`;
  s += `<path d="M2 0L${R(L * 0.94)} 0" class="ovein"/>`;
  for (const u of [0.3, 0.46, 0.62, 0.78]) {
    const ex = 2 * u * (1 - u) * L * 0.45 + u * u * L, ey = 2 * u * (1 - u) * L * w;
    for (const sg of [1, -1]) s += `<path d="M${R(ex)} ${R(sg * ey)}L${R(ex + L * 0.03)} ${R(sg * ey * 0.35)}" class="ocut"/>`;
  }
  return `<g transform="translate(${x} ${y}) rotate(${ang})">${s}</g>`;
}
function pampas(p) {
  return `<path d="${bpath(p)}" class="os2"/>` + along(p, 26, 0.3, 1, (b, i, t) => {
    const L = 13 * (1 - (t - 0.3) * 0.9);
    return [34, -34].map((da) => {
      const a = rad(b.a + da);
      return `<path d="M${R(b.x)} ${R(b.y)}l${R(Math.cos(a) * L)} ${R(Math.sin(a) * L)}" class="osf"/>`;
    }).join('');
  });
}
function lavSprig(p, buds = 14) {
  return `<path d="${bpath(p)}" class="os2"/>` +
    along(p, 4, 0.08, 0.4, (b, i, t) => leaf(b.x, b.y, 26 - 8 * t, b.a + (i % 2 ? 24 : -24), 'o2', 0.2)) +
    along(p, buds, 0.45, 1, (b, i, t) => {
      const sz = 1 - (t - 0.45) * 0.9;
      return [30, -30].map((da) => {
        const a = rad(b.a + da), x = b.x + Math.cos(a) * 4 * sz, y = b.y + Math.sin(a) * 4 * sz;
        return `<ellipse cx="${R(x)}" cy="${R(y)}" rx="${R(4.4 * sz)}" ry="${R(2.5 * sz)}" transform="rotate(${R(b.a + da)} ${R(x)} ${R(y)})" class="o1"/>`;
      }).join('');
    });
}

// Rafflesia (Bengkulu): 5 kelopak tebal berbintik + cakram tengah.
function rafflesia(cx, cy, r, rot = 0) {
  let s = '';
  for (let i = 0; i < 5; i++) {
    const a = rot + i * 72, ar = rad(a - 90);
    const px = cx + Math.cos(ar) * r * 0.56, py = cy + Math.sin(ar) * r * 0.56;
    s += `<ellipse cx="${R(px)}" cy="${R(py)}" rx="${R(r * 0.4)}" ry="${R(r * 0.46)}" transform="rotate(${R(a)} ${R(px)} ${R(py)})" class="o1 ol"/>`;
    for (const [d, o, k] of [[0.62, -14, 0.075], [0.78, 12, 0.06], [0.5, 18, 0.05], [0.86, -8, 0.045], [0.42, -22, 0.05]]) {
      const aa = rad(a - 90 + o);
      s += `<circle cx="${R(cx + Math.cos(aa) * r * d)}" cy="${R(cy + Math.sin(aa) * r * d)}" r="${R(r * k)}" class="o3"/>`;
    }
  }
  s += `<circle cx="${R(cx)}" cy="${R(cy)}" r="${R(r * 0.34)}" class="o4"/><circle cx="${R(cx)}" cy="${R(cy)}" r="${R(r * 0.34)}" class="os"/>`;
  s += `<circle cx="${R(cx)}" cy="${R(cy)}" r="${R(r * 0.2)}" class="oa2"/>`;
  for (let i = 0; i < 8; i++) {
    const a = rad(i * 45);
    s += `<circle cx="${R(cx + Math.cos(a) * r * 0.27)}" cy="${R(cy + Math.sin(a) * r * 0.27)}" r="${R(r * 0.03)}" class="o3"/>`;
  }
  return s;
}
// Goresan ala kaligrafi (abstrak, bukan teks) dengan titik wajik.
function swash(p, cls = 'os os-thick') {
  return `<path d="${bpath(p)}" class="${cls}"/>` + diamond(p[6] + 6, p[7] - 4, 2.6, 'o3') + diamond(p[0] + 10, p[1] + 8, 2.2, 'o3');
}
// Awan mega mendung: gumpalan awan bertumpuk (gradasi berlapis) + ujung melingkar.
function cloud(cx, cy, w, h) {
  const pts = [[-0.5, 0.2], [-0.4, -0.1], [-0.18, -0.34], [0.1, -0.4], [0.33, -0.2], [0.5, 0.2]].map(([x, y]) => [x * w, y * h]);
  let d = `M${R(pts[0][0])} ${R(pts[0][1])}`;
  for (let i = 1; i < pts.length; i++) {
    const [x0, y0] = pts[i - 1], [x1, y1] = pts[i], r = Math.hypot(x1 - x0, y1 - y0) / 2 + 0.5;
    d += `A${R(r)} ${R(r)} 0 0 1 ${R(x1)} ${R(y1)}`;
  }
  d += `C${R(w * 0.3)} ${R(h * 0.42)} ${R(-w * 0.3)} ${R(h * 0.42)} ${R(pts[0][0])} ${R(pts[0][1])}Z`;
  let s = '';
  [[1, 'o4'], [0.8, 'o1'], [0.6, 'o2'], [0.4, 'o3']].forEach(([k, c]) => { s += `<path d="${d}" transform="translate(${R(cx)} ${R(cy)}) scale(${k})" class="${c}"/>`; });
  s += `<path d="${curl(cx - w / 2, cy + h * 0.25, h * 0.16, 180, 1.3, 1)}" class="os"/><path d="${curl(cx + w / 2, cy + h * 0.25, h * 0.16, 0, 1.3, -1)}" class="os"/>`;
  return s;
}
// Pucuk rebung (songket): segitiga bertingkat.
const rebung = (x, y, w, h, ang) => `<g transform="translate(${R(x)} ${R(y)}) rotate(${ang})"><path d="M${R(-w / 2)} 0L0 ${R(h)}L${R(w / 2)} 0Z" class="o1"/><path d="M${R(-w / 4)} 0L0 ${R(h * 0.55)}L${R(w / 4)} 0Z" class="o3"/><circle cx="0" cy="${R(h + 4)}" r="1.4" class="o1"/></g>`;
// Daun pakis dengan ujung menggulung.
function fern(p, n = 16, size = 15) {
  let s = `<path d="${bpath(p)}" class="os2"/>`;
  s += along(p, n, 0.05, 0.86, (b, i, t) => {
    const L = size * (1 - t * 0.75);
    return leaf(b.x, b.y, L, b.a - 62, 'o2', 0.28) + leaf(b.x, b.y, L, b.a + 62, 'o2 o-soft', 0.28);
  });
  const e = bez(p, 1);
  return s + `<path d="${curl(e.x, e.y, 4.5, e.a + 90, 1.5, 1)}" class="os2"/>`;
}
// Tulip menghadap arah `ang` (derajat).
function tulip(x, y, s, ang) {
  const h = `<path d="M0 ${R(s * 0.55)}C${R(-s * 0.55)} ${R(s * 0.45)} ${R(-s * 0.6)} ${R(-s * 0.2)} ${R(-s * 0.42)} ${R(-s * 0.62)}L${R(-s * 0.2)} ${R(-s * 0.25)}L0 ${R(-s * 0.72)}L${R(s * 0.2)} ${R(-s * 0.25)}L${R(s * 0.42)} ${R(-s * 0.62)}C${R(s * 0.6)} ${R(-s * 0.2)} ${R(s * 0.55)} ${R(s * 0.45)} 0 ${R(s * 0.55)}Z" class="o1 ol"/>` +
    `<path d="M0 ${R(s * 0.5)}C${R(-s * 0.24)} ${R(s * 0.2)} ${R(-s * 0.2)} ${R(-s * 0.3)} 0 ${R(-s * 0.62)}C${R(s * 0.2)} ${R(-s * 0.3)} ${R(s * 0.24)} ${R(s * 0.2)} 0 ${R(s * 0.5)}Z" class="o3 o-soft"/>`;
  return `<g transform="translate(${R(x)} ${R(y)}) rotate(${R(ang + 90)})">${h}</g>`;
}
function tulipStem(p, s) {
  const e = bez(p, 1), m = bez(p, 0.45);
  return `<path d="${bpath(p)}" class="os2"/>` + leaf(m.x, m.y, s * 1.5, m.a + 28, 'o2', 0.22) + tulip(e.x, e.y, s, e.a);
}
// Pita meander (Yunani) sepanjang sumbu x mulai (x0,y), tinggi 14.
function meander(x0, x1, y) {
  let d = `M${x0} ${y + 14}H${x1}M${x0} ${y - 2}H${x1}`;
  for (let x = x0; x + 14 <= x1; x += 16) d += `M${x + 1} ${y + 14}V${y + 1}H${x + 13}V${y + 12}H${x + 5}V${y + 5}H${x + 9}V${y + 8}`;
  return `<path d="${d}" class="os"/>`;
}
// Ranting laurel.
const laurel = (p, n = 9) => `<path d="${bpath(p)}" class="os2"/>` + along(p, n, 0.1, 1, (b, i, t) => leaf(b.x, b.y, 15 - 5 * t, b.a + (i % 2 ? 38 : -38), 'o2', 0.34));
// Baby's breath: tangkai tipis bercabang dengan kuntum kecil.
function gypso(x, y, len, ang, seed) {
  const r = rng(seed);
  let s = '';
  const branch = (bx, by, L, a, depth) => {
    const ex = bx + Math.cos(rad(a)) * L, ey = by + Math.sin(rad(a)) * L;
    s += `<path d="M${R(bx)} ${R(by)}L${R(ex)} ${R(ey)}" class="osf"/>`;
    if (depth >= 3 || L < 10) { s += `<circle cx="${R(ex)}" cy="${R(ey)}" r="${R(2.2 + r() * 1.6)}" class="o3 ol"/>`; return; }
    const k = 2 + Math.floor(r() * 2);
    for (let i = 0; i < k; i++) branch(ex, ey, L * (0.5 + r() * 0.2), a + (i - (k - 1) / 2) * (26 + r() * 16), depth + 1);
  };
  branch(x, y, len, ang, 0);
  return s;
}

// =====================================================================
// Keluarga ornamen: sudut (200x200) + motif tengah untuk pemisah
// =====================================================================
const ORN = {
  floral: {
    span: 34,
    corner() {
      let s = '<path d="M-4 74C40 64 82 40 122 -4" class="os2"/><path d="M74 -4C62 44 40 84 -4 124" class="os2"/>';
      s += [[64, 46, 30, -38], [96, 20, 26, -52], [112, 8, 22, -20], [20, 96, 28, 118], [44, 66, 24, 148], [8, 124, 22, 98], [84, 60, 22, 18], [58, 92, 20, 120], [130, 22, 18, 10], [24, 130, 18, 80]]
        .map(([x, y, l, a], i) => leaf(x, y, l, a, i % 3 === 2 ? 'o2 o-soft' : 'o2')).join('');
      s += rose(40, 40, 30);
      s += flower(100, 30, 15, 5, 12, 'o1 ol', 'o3');
      s += flower(30, 102, 13, 5, 40, 'o1 ol', 'o3');
      s += flower(80, 80, 9, 5, 0, 'o1 o-soft ol', 'o3');
      s += [[136, 10, 5], [10, 138, 4.5], [122, 44, 3], [46, 122, 3]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" class="o1 ol"/>`).join('');
      s += [[66, 22], [72, 28], [22, 66], [28, 72]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2" class="o3"/>`).join('');
      return s;
    },
    center: (cx, cy, s) => leaf(cx - 4, cy + 1, s * 1.5, 196, 'o2') + leaf(cx + 4, cy + 1, s * 1.5, -16, 'o2') + flower(cx, cy, s * 0.8, 5, 0, 'o1 ol', 'o3'),
  },
  botanical: {
    span: 58,
    corner() {
      const coin = (p) => `<path d="${bpath(p)}" class="os2"/>` + along(p, 10, 0.07, 0.97, (b, i, t) => {
        const side = i % 2 ? 1 : -1, r = 9.5 - 5 * t, a = rad(b.a + side * 70);
        const x = b.x + Math.cos(a) * (r + 2), y = b.y + Math.sin(a) * (r + 2);
        return `<ellipse cx="${R(x)}" cy="${R(y)}" rx="${R(r)}" ry="${R(r * 0.82)}" transform="rotate(${R(b.a)} ${R(x)} ${R(y)})" class="o2${i % 3 ? '' : ' o-soft'}"/>`;
      });
      const b3 = [0, 0, 30, 26, 52, 48, 92, 70];
      let s = coin([-2, 26, 50, 34, 110, 18, 186, 44]) + coin([26, -2, 34, 50, 18, 110, 44, 186]);
      s += `<path d="${bpath(b3)}" class="os2"/>` + along(b3, 7, 0.15, 1, (b, i, t) => leaf(b.x, b.y, 20 - 8 * t, b.a + (i % 2 ? 40 : -40), 'o1'));
      s += [[62, 54], [68, 47], [56, 62], [72, 58]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3.2" class="o3"/>`).join('');
      return s;
    },
    center(cx, cy) {
      const twig = (p) => `<path d="${bpath(p)}" class="os2"/>` + along(p, 5, 0.2, 1, (b, i, t) => {
        const side = i % 2 ? 1 : -1, rr = 5 - 2 * t, a = rad(b.a + side * 75);
        return `<circle cx="${R(b.x + Math.cos(a) * (rr + 1))}" cy="${R(b.y + Math.sin(a) * (rr + 1))}" r="${R(rr)}" class="o2"/>`;
      });
      return twig([cx - 4, cy, cx - 20, cy - 6, cx - 36, cy - 4, cx - 52, cy + 2]) + twig([cx + 4, cy, cx + 20, cy - 6, cx + 36, cy - 4, cx + 52, cy + 2]) + `<circle cx="${cx}" cy="${cy}" r="3.5" class="o3"/>`;
    },
  },
  deco: {
    span: 26,
    corner() {
      let s = '<path d="M8 198V8H198" class="os"/><path d="M18 198V18H198" class="os2"/><path d="M30 150V30H150" class="os"/>';
      for (let i = 0; i <= 12; i++) {
        const a = i * 7.5, r = i % 2 ? 50 : 66;
        s += `<path d="M30 30L${R(30 + Math.cos(rad(a)) * r)} ${R(30 + Math.sin(rad(a)) * r)}" class="os2"/>`;
      }
      s += '<path d="M106 30A76 76 0 0 1 30 106" class="os"/><path d="M116 30A86 86 0 0 1 30 116" class="os2"/>';
      s += diamond(30, 30, 7) + diamond(150, 30, 4) + diamond(30, 150, 4) + diamond(198, 8, 3) + diamond(8, 198, 3);
      for (let x = 60; x <= 190; x += 16) s += `<circle cx="${x}" cy="8" r="1.5" class="o1"/><circle cx="8" cy="${x}" r="1.5" class="o1"/>`;
      return s;
    },
    center: (cx, cy, s) => `<path d="M${cx - s} ${cy}L${cx} ${R(cy - s * 0.7)}L${cx + s} ${cy}L${cx} ${R(cy + s * 0.7)}Z" class="os"/>` + diamond(cx, cy, s * 0.35) +
      `<circle cx="${cx - s - 7}" cy="${cy}" r="2" class="o1"/><circle cx="${cx + s + 7}" cy="${cy}" r="2" class="o1"/>`,
  },
  batik: {
    span: 26,
    corner() {
      let s = '<path d="M6 198V6H198" class="os"/><path d="M14 198V14H198" class="os2 o-soft"/>';
      s += kawung(48, 48, 32);
      s += `<path d="M84 22C112 8 142 16 150 38" class="os"/><path d="${curl(150, 38, 11, -20, 1.5, 1)}" class="os"/>`;
      s += `<path d="M22 84C8 112 16 142 38 150" class="os"/><path d="${curl(38, 150, 11, 110, 1.5, -1)}" class="os"/>`;
      s += leaf(98, 16, 18, -58, 'o2') + leaf(122, 11, 16, 18, 'o2') + leaf(16, 98, 18, 148, 'o2') + leaf(11, 122, 16, 72, 'o2');
      s += kawung(92, 92, 13, 'os2', 'o1');
      for (let x = 168; x <= 196; x += 9) s += `<circle cx="${x}" cy="6" r="1.6" class="o1"/><circle cx="6" cy="${x}" r="1.6" class="o1"/>`;
      return s;
    },
    center: (cx, cy, s) => kawung(cx, cy, s * 1.25),
  },
  islamic: {
    span: 26,
    corner() {
      let s = '<circle cx="42" cy="42" r="38" class="os2"/>';
      s += `<polygon points="${starPts(42, 42, 32, 24.5, 8, -90)}" class="os"/>`;
      s += `<polygon points="${starPts(42, 42, 19, 14.5, 8, -67.5)}" class="o1 o-soft"/>`;
      s += '<circle cx="42" cy="42" r="5" class="o3"/>';
      s += '<path d="M80 42H198M42 80V198M88 56H172M56 88V172" class="os2"/>';
      s += `<polygon points="${starPts(128, 42, 9, 6.9, 8, -90)}" class="o1"/><polygon points="${starPts(42, 128, 9, 6.9, 8, -90)}" class="o1"/>`;
      s += `<polygon points="${starPts(180, 42, 5, 3.8, 8, -90)}" class="o1"/><polygon points="${starPts(42, 180, 5, 3.8, 8, -90)}" class="o1"/>`;
      return s;
    },
    center: (cx, cy, s) => `<polygon points="${starPts(cx, cy, s, s * 0.765, 8, -90)}" class="os"/><polygon points="${starPts(cx, cy, s * 0.55, s * 0.42, 8, -67.5)}" class="o1"/>` +
      `<circle cx="${cx - s - 8}" cy="${cy}" r="2" class="o1"/><circle cx="${cx + s + 8}" cy="${cy}" r="2" class="o1"/>`,
  },
  waves: {
    span: 64,
    corner() {
      let s = shell(46, 46, 30, -30) + starfish(108, 26, 15, 8) + shell(24, 108, 17, 20);
      s += [[82, 72, 5], [98, 86, 3.5], [72, 98, 4], [142, 22, 3], [22, 148, 3]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" class="os2"/>`).join('');
      s += '<path d="M126 52q8-6 16 0t16 0t16 0" class="os2"/><path d="M52 132q6 8 0 16t0 16" class="os2"/>';
      return s;
    },
    center: (cx, cy, s) => `<path d="M${cx - 62} ${cy}q10-8 20 0t20 0" class="os2"/><path d="M${cx + 22} ${cy}q10-8 20 0t20 0" class="os2"/>` + starfish(cx, cy, s * 0.8, 0),
  },
  boho: {
    span: 34,
    corner() {
      let s = '';
      [[40, 'rb1'], [56, 'rb2'], [72, 'rb3']].forEach(([r, c]) => { s += `<path d="M${r} 0A${r} ${r} 0 0 1 0 ${r}" class="${c}"/>`; });
      s += '<circle cx="132" cy="36" r="10" class="o3"/>';
      for (let i = 0; i < 12; i++) {
        const a = rad(i * 30);
        s += `<path d="M${R(132 + Math.cos(a) * 14)} ${R(36 + Math.sin(a) * 14)}L${R(132 + Math.cos(a) * 20)} ${R(36 + Math.sin(a) * 20)}" class="os3"/>`;
      }
      s += pampas([84, 12, 110, 4, 150, 6, 196, 18]) + pampas([12, 84, 4, 110, 6, 150, 18, 196]);
      s += leaf(78, 74, 26, 45, 'o2') + leaf(90, 60, 20, 10, 'o2') + leaf(60, 90, 20, 80, 'o2');
      s += [[100, 100, 2.5], [112, 88, 1.8], [88, 112, 1.8]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" class="o1"/>`).join('');
      return s;
    },
    center(cx, cy, s) {
      let o = '';
      [[0.5, 'rb1'], [0.8, 'rb2'], [1.1, 'rb3']].forEach(([k, c]) => {
        const r = R(s * k);
        o += `<path d="M${R(cx - r)} ${R(cy + s * 0.55)}A${r} ${r} 0 0 1 ${R(cx + r)} ${R(cy + s * 0.55)}" class="${c} rb-thin"/>`;
      });
      return o + `<circle cx="${cx - s - 10}" cy="${cy + 6}" r="2" class="o1"/><circle cx="${cx + s + 10}" cy="${cy + 6}" r="2" class="o1"/>`;
    },
  },
  celestial: {
    span: 40,
    corner() {
      let s = crescent(50, 50, 28, 'o1');
      s += sparkle(108, 24, 11) + sparkle(26, 110, 10) + sparkle(140, 62, 6, 'o1') + sparkle(74, 98, 5, 'o1') + sparkle(172, 20, 5) + sparkle(20, 170, 5);
      s += '<path d="M108 24L140 62L172 20" class="osd"/><path d="M26 110L74 98" class="osd"/>';
      s += [[90, 50, 1.6], [60, 140, 1.4], [150, 100, 1.4], [120, 120, 1.2], [180, 70, 1.2], [70, 180, 1.2]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" class="o3"/>`).join('');
      return s;
    },
    center: (cx, cy, s) => crescent(cx, cy, s * 0.75, 'o1') + sparkle(cx - s * 2, cy, s * 0.45) + sparkle(cx + s * 2, cy, s * 0.45),
  },
  vintage: {
    span: 56,
    corner() {
      let s = '<path d="M12 150C12 70 70 12 150 12" class="os"/>';
      s += `<path d="${curl(150, 12, 10, -90, 1.6, 1)}" class="os"/><path d="${curl(12, 150, 10, 180, 1.6, -1)}" class="os"/>`;
      s += '<path d="M40 112C40 70 70 40 112 40" class="os2"/>';
      s += `<path d="${curl(112, 40, 7, -90, 1.4, 1)}" class="os2"/><path d="${curl(40, 112, 7, 180, 1.4, -1)}" class="os2"/>`;
      s += leaf(52, 52, 16, -45, 'o2') + leaf(46, 64, 14, 100, 'o2') + leaf(64, 46, 14, -10, 'o2');
      s += rose(34, 34, 15, 'o3');
      for (let x = 168; x <= 196; x += 8) s += `<circle cx="${x}" cy="12" r="1.4" class="o1"/><circle cx="12" cy="${x}" r="1.4" class="o1"/>`;
      return s;
    },
    center(cx, cy) {
      const L = `M${cx - 10} ${cy}C${cx - 22} ${cy - 12} ${cx - 34} ${cy + 10} ${cx - 46} ${cy}`;
      const Rr = `M${cx + 10} ${cy}C${cx + 22} ${cy - 12} ${cx + 34} ${cy + 10} ${cx + 46} ${cy}`;
      return `<path d="${L}" class="os"/><path d="${Rr}" class="os"/><path d="${curl(cx - 46, cy, 5, 0, 1.3, -1)}" class="os"/><path d="${curl(cx + 46, cy, 5, 180, 1.3, 1)}" class="os"/>` + diamond(cx, cy, 5, 'o3');
    },
  },
  tropical: {
    span: 34,
    corner() {
      const palm = (p) => `<path d="${bpath(p)}" class="os2"/>` + along(p, 16, 0.1, 0.98, (b, i, t) => leaf(b.x, b.y, 34 - 22 * t, b.a + (i % 2 ? 58 : -58), 'o2', 0.16));
      let s = palm([-4, 18, 50, 4, 110, 10, 182, 40]) + palm([18, -4, 4, 50, 10, 110, 40, 182]);
      s += monstera(0, 0, 100, 45);
      s += frangipani(84, 86, 17, 10) + frangipani(116, 58, 12, 40) + frangipani(58, 118, 12, 70);
      return s;
    },
    center: (cx, cy, s) => leaf(cx - 6, cy, s * 2, 190, 'o2', 0.3) + leaf(cx + 6, cy, s * 2, -10, 'o2', 0.3) + frangipani(cx, cy, s * 0.85, 0),
  },
  lines: {
    span: 50,
    corner: () => '<path d="M16 130V16H130" class="os"/><path d="M26 90V26H90" class="os2 o-soft"/><circle cx="16" cy="16" r="3.2" class="o1"/>',
    center: (cx, cy) => `<circle cx="${cx}" cy="${cy}" r="3" class="o1"/><path d="M${cx - 46} ${cy}H${cx - 12}M${cx + 12} ${cy}H${cx + 46}" class="os"/>`,
  },
  lavender: {
    span: 60,
    corner() {
      let s = lavSprig([-6, 8, 50, 14, 100, 10, 168, -2]) + lavSprig([0, 0, 40, 36, 76, 72, 118, 122]) + lavSprig([8, -6, 14, 50, 10, 100, -2, 168]);
      s += flower(26, 26, 10, 5, 0, 'o3 ol', 'o1') + flower(46, 16, 6.5, 5, 20, 'o3 ol', 'o1') + flower(16, 46, 6.5, 5, 40, 'o3 ol', 'o1');
      return s;
    },
    center: (cx, cy) => lavSprig([cx - 3, cy + 4, cx - 18, cy + 2, cx - 34, cy - 2, cx - 58, cy - 6], 9) + lavSprig([cx + 3, cy + 4, cx + 18, cy + 2, cx + 34, cy - 2, cx + 58, cy - 6], 9) + flower(cx, cy + 3, 6, 5, 0, 'o3 ol', 'o1'),
  },
  besurek: {
    span: 30,
    corner() {
      let s = '<path d="M6 198V6H198" class="os2 o-soft"/>';
      s += `<path d="M96 18C128 6 162 12 176 34" class="os2"/><path d="${curl(176, 34, 10, -30, 1.6, 1)}" class="os2"/>`;
      s += `<path d="M18 96C6 128 12 162 34 176" class="os2"/><path d="${curl(34, 176, 10, 120, 1.6, -1)}" class="os2"/>`;
      s += swash([92, 52, 112, 30, 140, 30, 158, 52]) + swash([52, 92, 30, 112, 30, 140, 52, 158]);
      s += leaf(92, 84, 22, 45, 'o2') + leaf(104, 70, 16, 10, 'o2') + leaf(70, 104, 16, 80, 'o2');
      s += rafflesia(50, 50, 40, 8);
      s += rafflesia(118, 118, 11, 30);
      s += [[150, 92, 2.4], [92, 150, 2.4], [186, 14, 2], [14, 186, 2]].map(([x, y, r]) => diamond(x, y, r * 1.4, 'o3')).join('');
      return s;
    },
    center: (cx, cy, s) => `<path d="${curl(cx - 26, cy + 2, 6, 180, 1.4, 1)}" class="os2"/><path d="${curl(cx + 26, cy + 2, 6, 0, 1.4, -1)}" class="os2"/><path d="M${cx - 26} ${cy + 2}H${cx - 16}M${cx + 16} ${cy + 2}H${cx + 26}" class="os2"/>` + rafflesia(cx, cy, s * 1.05, 0),
  },
  megamendung: {
    span: 46,
    corner() {
      let s = '<path d="M150 70q14-6 28 0t28 0M120 104q10-5 20 0t20 0M24 150q12-6 24 0" class="os2 o-soft"/>';
      s += cloud(140, 30, 74, 40) + cloud(34, 118, 62, 36) + cloud(64, 52, 118, 64);
      return s;
    },
    center: (cx, cy) => cloud(cx, cy + 2, 52, 26) + `<path d="M${cx - 70} ${cy + 6}q9-5 18 0t18 0M${cx + 34} ${cy + 6}q9-5 18 0t18 0" class="os2"/>`,
  },
  songket: {
    span: 26,
    corner() {
      let s = '<path d="M6 198V6H198" class="os"/><path d="M16 198V16H198" class="os2"/><path d="M50 198V50H198" class="os2 o-soft"/>';
      for (let x = 66; x <= 190; x += 18) s += rebung(x, 16, 13, 24, 0);
      for (let y = 66; y <= 190; y += 18) s += rebung(16, y, 13, 24, -90);
      s += diamond(33, 33, 24, 'o4') + diamond(33, 33, 18, 'o1') + diamond(33, 33, 10, 'o3') + diamond(33, 33, 4, 'o4');
      s += [[33, 6], [6, 33], [60, 33], [33, 60]].map(([x, y]) => diamond(x, y, 3.4, 'o1')).join('');
      for (let x = 60; x <= 196; x += 9) s += `<circle cx="${x}" cy="6" r="1.4" class="o1"/><circle cx="6" cy="${x}" r="1.4" class="o1"/>`;
      return s;
    },
    center: (cx, cy, s) => diamond(cx, cy, s * 0.95, 'o1') + diamond(cx, cy, s * 0.55, 'o3') + diamond(cx, cy, s * 0.2, 'o4') +
      rebung(cx - s * 2, cy, 9, 14, 90) + rebung(cx + s * 2, cy, 9, 14, -90) + diamond(cx - s * 3.3, cy, 2.4, 'o1') + diamond(cx + s * 3.3, cy, 2.4, 'o1'),
  },
  fern: {
    span: 56,
    corner() {
      let s = fern([-4, 14, 50, 4, 110, 8, 176, 34], 18, 17) + fern([14, -4, 4, 50, 8, 110, 34, 176], 18, 17) + fern([2, 2, 40, 38, 70, 64, 116, 104], 12, 13);
      s += [[64, 30, 2.6], [30, 64, 2.6], [98, 62, 2], [62, 98, 2], [140, 70, 1.6], [70, 140, 1.6], [128, 128, 2.2]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" class="o3"/><circle cx="${x}" cy="${y}" r="${r * 2.6}" class="o3 o-glow"/>`).join('');
      return s;
    },
    center: (cx, cy) => fern([cx - 6, cy + 2, cx - 22, cy - 6, cx - 40, cy - 4, cx - 60, cy + 2], 9, 10) + fern([cx + 6, cy + 2, cx + 22, cy - 6, cx + 40, cy - 4, cx + 60, cy + 2], 9, 10) +
      `<circle cx="${cx}" cy="${cy}" r="3" class="o3"/><circle cx="${cx}" cy="${cy}" r="8" class="o3 o-glow"/>`,
  },
  tulip: {
    span: 36,
    corner() {
      let s = '';
      s += tulipStem([-2, -2, 40, 18, 80, 22, 128, 18], 22) + tulipStem([-2, -2, 18, 40, 22, 80, 18, 128], 22);
      s += tulipStem([-2, -2, 30, 30, 56, 56, 88, 88], 24);
      s += tulipStem([4, 4, 50, 14, 120, 4, 168, 14], 15) + tulipStem([4, 4, 14, 50, 4, 120, 14, 168], 15);
      s += [[150, 40, 2.4], [40, 150, 2.4], [112, 60, 1.8], [60, 112, 1.8]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" class="o1"/>`).join('');
      return s;
    },
    center: (cx, cy) => tulipStem([cx - 4, cy + 10, cx - 18, cy + 4, cx - 28, cy - 2, cx - 40, cy - 6], 13) + tulipStem([cx + 4, cy + 10, cx + 18, cy + 4, cx + 28, cy - 2, cx + 40, cy - 6], 13) + tulip(cx, cy - 2, 15, -90),
  },
  geo: {
    span: 30,
    corner() {
      let s = '<path d="M-4 138L52 52L138 -4" class="os"/><path d="M8 164L64 64L164 8" class="os2"/><path d="M30 190L84 84L190 30" class="os2 o-soft"/>';
      s += '<path d="M52 52L84 84M64 64L52 52" class="os2"/>';
      s += leaf(70, 40, 26, -40, 'o2') + leaf(40, 70, 26, 130, 'o2') + leaf(88, 30, 20, -10, 'o2 o-soft') + leaf(30, 88, 20, 100, 'o2 o-soft');
      s += rose(52, 52, 18) + flower(84, 42, 9, 5, 12, 'o1 ol', 'o3') + flower(42, 84, 9, 5, 40, 'o1 ol', 'o3');
      s += sparkle(116, 30, 6) + sparkle(30, 116, 6) + sparkle(100, 100, 4, 'o1');
      s += [[138, -4], [164, 8], [190, 30], [-4, 138], [8, 164], [30, 190]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.6" class="o1"/>`).join('');
      return s;
    },
    center: (cx, cy, s) => `<polygon points="${[0, 60, 120, 180, 240, 300].map((a) => `${R(cx + Math.cos(rad(a - 90)) * s)},${R(cy + Math.sin(rad(a - 90)) * s)}`).join(' ')}" class="os"/>` + diamond(cx, cy, s * 0.4) + sparkle(cx - s - 10, cy, 3.5, 'o1') + sparkle(cx + s + 10, cy, 3.5, 'o1'),
  },
  meander: {
    span: 40,
    corner() {
      let s = meander(32, 196, 6);
      s += `<g transform="matrix(0 1 1 0 0 0)">${meander(32, 196, 6)}</g>`;
      s += `<circle cx="14" cy="14" r="10" class="os"/><circle cx="14" cy="14" r="4" class="o1"/>`;
      s += laurel([40, 128, 46, 90, 70, 60, 112, 44]) + laurel([128, 40, 90, 46, 60, 70, 44, 112]);
      s += diamond(56, 56, 5, 'o3');
      return s;
    },
    center: (cx, cy) => laurel([cx - 8, cy + 4, cx - 22, cy - 4, cx - 38, cy - 4, cx - 54, cy + 2], 6) + laurel([cx + 8, cy + 4, cx + 22, cy - 4, cx + 38, cy - 4, cx + 54, cy + 2], 6) +
      `<circle cx="${cx}" cy="${cy}" r="5" class="os"/><circle cx="${cx}" cy="${cy}" r="1.8" class="o1"/>`,
  },
  gypsophila: {
    span: 46,
    corner() {
      let s = gypso(6, 6, 46, 30, 3) + gypso(6, 6, 42, 62, 9) + gypso(10, 2, 36, 8, 5) + gypso(2, 10, 34, 84, 12);
      s += leaf(28, 20, 22, 18, 'o2 o-soft', 0.22) + leaf(20, 30, 20, 74, 'o2 o-soft', 0.22);
      return s;
    },
    center: (cx, cy) => gypso(cx, cy + 6, 16, -150, 4) + gypso(cx, cy + 6, 16, -30, 7) + gypso(cx, cy + 6, 12, -90, 2),
  },
};

const svgCache = new Map();
const cached = (k, f) => { if (!svgCache.has(k)) svgCache.set(k, f()); return svgCache.get(k); };
function cornerSVG(fam) {
  return cached('c:' + fam, () => `<svg viewBox="0 0 200 200" aria-hidden="true" focusable="false">${(ORN[fam] || ORN.lines).corner()}</svg>`);
}
function cornersHTML(fam, which = ['tl', 'tr'], cls = '') {
  const svg = cornerSVG(fam);
  return which.map((w) => `<span class="orn-c ${w} ${cls}">${svg}</span>`).join('');
}
function dividerSVG(fam, cls = '') {
  return cached('d:' + fam + cls, () => {
    const f = ORN[fam] || ORN.lines;
    const g = Math.max(f.span + 10, 30);
    return `<svg class="orn-div ${cls}" viewBox="0 0 300 40" aria-hidden="true" focusable="false"><path d="M14 20H${150 - g}M${150 + g} 20H286" class="os2 o-soft"/>${f.center(150, 20, 14)}</svg>`;
  });
}

// =====================================================================
// Pola latar (tile SVG -> data URI, warna nyata karena CSS var tak berlaku di background-image)
// =====================================================================
function kawungRaw(cx, cy, r, c) {
  let s = '';
  for (const a of [45, 135, 225, 315]) {
    const ex = cx + Math.cos(rad(a)) * r * 0.5, ey = cy + Math.sin(rad(a)) * r * 0.5;
    s += `<ellipse cx="${R(ex)}" cy="${R(ey)}" rx="${R(r * 0.48)}" ry="${R(r * 0.27)}" transform="rotate(${a} ${R(ex)} ${R(ey)})" fill="none" stroke="${c}" stroke-width=".8"/>`;
  }
  return s + `<circle cx="${cx}" cy="${cy}" r="1.4" fill="${c}"/>`;
}
function patternTile(type, c) {
  switch (type) {
    case 'dots': return [22, 22, `<circle cx="11" cy="11" r="1.3" fill="${c}"/>`];
    case 'linen': return [10, 10, `<path d="M0 10L10 0M-2 2L2 -2M8 12L12 8" stroke="${c}" stroke-width=".6"/>`];
    case 'waves': return [64, 26, `<path d="M0 13Q16 5 32 13T64 13" fill="none" stroke="${c}" stroke-width="1"/>`];
    case 'scales': return [40, 40, ['0 0', '40 0', '20 20', '0 40', '40 40'].map((p) => { const [x, y] = p.split(' '); return `<circle cx="${x}" cy="${y}" r="20" fill="none" stroke="${c}" stroke-width=".7"/>`; }).join('')];
    case 'kawung': return [44, 44, kawungRaw(22, 22, 16, c) + kawungRaw(0, 0, 16, c) + kawungRaw(44, 0, 16, c) + kawungRaw(0, 44, 16, c) + kawungRaw(44, 44, 16, c)];
    case 'star8': return [50, 50, `<polygon points="${starPts(25, 25, 12, 9.2, 8, -90)}" fill="none" stroke="${c}" stroke-width=".8"/><path d="M25 0V13M25 37V50M0 25H13M37 25H50" stroke="${c}" stroke-width=".6"/><circle cx="0" cy="0" r="2" fill="${c}"/><circle cx="50" cy="0" r="2" fill="${c}"/><circle cx="0" cy="50" r="2" fill="${c}"/><circle cx="50" cy="50" r="2" fill="${c}"/>`];
    case 'stars': return [120, 120, [[14, 20, 2.2], [70, 12, 1.2], [100, 50, 1.8], [40, 64, 1], [18, 96, 1.4], [84, 100, 1], [60, 40, 0.8], [110, 108, 0.8]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`).join('') +
      `<path d="M96 76Q96 80 100 80Q96 80 96 84Q96 80 92 80Q96 80 96 76Z" fill="${c}"/><path d="M34 32Q34 35 37 35Q34 35 34 38Q34 35 31 35Q34 35 34 32Z" fill="${c}"/>`];
    case 'marble': return [260, 260, `<path d="M-10 40C40 60 70 20 120 50S200 120 270 90" fill="none" stroke="${c}" stroke-width=".8"/><path d="M-10 170C30 150 80 200 130 170S220 200 270 220" fill="none" stroke="${c}" stroke-width=".6"/><path d="M60 -10C70 40 40 80 70 130S60 220 90 270" fill="none" stroke="${c}" stroke-width=".5"/><path d="M120 50C140 70 150 60 170 90" fill="none" stroke="${c}" stroke-width=".4"/>`];
    case 'arches': return [44, 44, `<path d="M10 38V22A12 12 0 0 1 34 22V38" fill="none" stroke="${c}" stroke-width=".8"/><circle cx="22" cy="12" r="1.2" fill="${c}"/>`];
    case 'leafy': return [80, 80, `<path d="M20 30Q30 18 44 20Q36 32 20 30Z" fill="${c}"/><path d="M58 64Q64 52 76 54Q68 66 58 64Z" fill="${c}"/>`];
    case 'besurek': {
      let f = '';
      for (let i = 0; i < 5; i++) f += `<ellipse cx="16" cy="10.5" rx="3.4" ry="4" transform="rotate(${i * 72} 16 16)" fill="${c}"/>`;
      return [64, 64, f + `<circle cx="16" cy="16" r="2.2" fill="none" stroke="${c}" stroke-width=".8"/>` +
        `<path d="M40 50C44 40 54 38 58 44C60 48 56 51 53 49" fill="none" stroke="${c}" stroke-width="1"/><path d="M44 18A7 7 0 1 0 50 28A5.6 5.6 0 1 1 44 18Z" fill="${c}"/>` +
        `<path d="M8 50l3 -3l3 3l-3 3z" fill="${c}"/>`];
    }
    case 'mendung': return [76, 44, `<path d="M18 26A6 6 0 0 1 24 18A9 9 0 0 1 38 13A8 8 0 0 1 50 18A6 6 0 0 1 58 26Q38 31 18 26Z" fill="none" stroke="${c}" stroke-width="1"/><path d="M26 25A4 4 0 0 1 30 20A6 6 0 0 1 38 17A5 5 0 0 1 46 20A4 4 0 0 1 50 25Q38 28 26 25Z" fill="none" stroke="${c}" stroke-width=".8"/><path d="M0 40q6-3 12 0M64 40q6-3 12 0" fill="none" stroke="${c}" stroke-width=".7"/>`];
    case 'songket': return [28, 28, `<path d="M14 4L24 14L14 24L4 14Z" fill="none" stroke="${c}" stroke-width=".9"/><path d="M14 10L18 14L14 18L10 14Z" fill="${c}"/><path d="M0 -2L2 0L0 2L-2 0ZM28 -2L30 0L28 2L26 0ZM0 26L2 28L0 30L-2 28ZM28 26L30 28L28 30L26 28Z" fill="${c}"/>`];
    case 'hexagons': return [30, 17.32, `<path d="M0 8.66L5 0H15L20 8.66L15 17.32H5ZM20 8.66H30" fill="none" stroke="${c}" stroke-width=".7"/>`];
    default: return null;
  }
}
function patternCSS(type, color, opacity = 0.1) {
  const t = patternTile(type, color);
  if (!t) return 'none';
  const [w, h, body] = t;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><g opacity="${opacity}">${body}</g></svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
}

// =====================================================================
// Bingkai foto (mask SVG, berlaku untuk semua tema)
// =====================================================================
const FRAMES = {
  arch: { label: 'Lengkung', ar: '10/13', vb: '0 0 100 130', d: 'M0 130V50A50 50 0 0 1 100 50V130Z' },
  mihrab: { label: 'Kubah', ar: '10/13', vb: '0 0 100 130', d: 'M0 130V62C0 44 12 34 26 26C38 19 46 10 50 0C54 10 62 19 74 26C88 34 100 44 100 62V130Z' },
  gunungan: { label: 'Gunungan', ar: '10/13', vb: '0 0 100 130', d: 'M50 0C60 12 76 30 86 52C95 74 100 100 100 130H0C0 100 5 74 14 52C24 30 40 12 50 0Z' },
  circle: { label: 'Lingkaran', ar: '1/1', vb: '0 0 100 100', d: 'M50 0A50 50 0 1 1 50 100A50 50 0 1 1 50 0Z' },
  oval: { label: 'Oval', ar: '4/5', vb: '0 0 100 125', d: 'M50 0C78 0 100 28 100 62.5C100 97 78 125 50 125C22 125 0 97 0 62.5C0 28 22 0 50 0Z' },
  rect: { label: 'Persegi', ar: '4/5', vb: '0 0 100 125', d: 'M4 0H96Q100 0 100 4V121Q100 125 96 125H4Q0 125 0 121V4Q0 0 4 0Z' },
  hexagon: { label: 'Heksagon', ar: '20/23', vb: '0 0 100 115', d: 'M50 0L100 28.75V86.25L50 115L0 86.25V28.75Z' },
};
function ensureFrameCSS() {
  if (document.getElementById('ikrar-frames')) return;
  const css = Object.entries(FRAMES).map(([k, f]) => {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${f.vb}" preserveAspectRatio="none"><path d="${f.d}"/></svg>`;
    const u = `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
    return `.pf--${k}{aspect-ratio:${f.ar}}.pf--${k}>.pf-img{-webkit-mask-image:${u};mask-image:${u}}`;
  }).join('');
  const st = document.createElement('style');
  st.id = 'ikrar-frames';
  st.textContent = css;
  document.head.appendChild(st);
}
function frameHTML(shape, src, { alt = '', ph = '', cls = '' } = {}) {
  const k = FRAMES[shape] ? shape : 'arch';
  const f = FRAMES[k];
  const line = (c) => `<svg class="pf-line ${c}" viewBox="${f.vb}" preserveAspectRatio="none" aria-hidden="true"><path d="${f.d}" vector-effect="non-scaling-stroke"/></svg>`;
  const inner = src ? `<img src="${src}" alt="${esc(alt)}" loading="lazy" decoding="async">` : `<div class="pf-ph">${ph}</div>`;
  return `<div class="pf pf--${k} ${cls}"><div class="pf-img">${inner}</div>${line('')}${line('pf-line2')}</div>`;
}

// =====================================================================
// Ilustrasi pengganti foto (hanya untuk demo / pratinjau sebelum foto diunggah)
// =====================================================================
function rng(seed) {
  let a = seed * 9301 + 49297;
  return () => { a = (a * 9301 + 49297) % 233280; return a / 233280; };
}
function placeholderArt(kind, colors, seed = 1) {
  const { accent, accent2, bg } = colors;
  const r = rng(seed + 7);
  const light = mix(accent2, '#ffffff', 0.35);
  const isPerson = kind === 'person' || kind === 'couple';
  const w = isPerson ? 300 : 400, h = isPerson ? 400 : 300;
  let bokeh = '';
  for (let i = 0; i < 8; i++) bokeh += `<circle cx="${R(r() * w)}" cy="${R(r() * h * 0.7)}" r="${R(12 + r() * 34)}" fill="#fff" opacity="${R(0.08 + r() * 0.2)}"/>`;
  let body = '';
  const sil = mix(accent, '#000000', 0.15);
  if (kind === 'person') {
    body = `<circle cx="150" cy="170" r="54" fill="${sil}" opacity=".55"/><path d="M50 400C50 296 96 252 150 252S250 296 250 400Z" fill="${sil}" opacity=".55"/>`;
  } else if (kind === 'couple') {
    body = `<circle cx="112" cy="178" r="42" fill="${sil}" opacity=".5"/><path d="M32 400C32 318 70 270 112 270S192 318 192 400Z" fill="${sil}" opacity=".5"/>` +
      `<circle cx="192" cy="192" r="38" fill="${sil}" opacity=".62"/><path d="M118 400C118 330 152 282 192 282S266 330 266 400Z" fill="${sil}" opacity=".62"/>`;
  } else {
    const v = seed % 3;
    if (v === 0) body = `<circle cx="${R(120 + r() * 160)}" cy="120" r="34" fill="#fff" opacity=".55"/><path d="M0 220Q100 170 200 210T400 200V300H0Z" fill="${sil}" opacity=".35"/><path d="M0 250Q120 215 240 245T400 240V300H0Z" fill="${sil}" opacity=".5"/>`;
    else if (v === 1) body = `<path d="M200 230C150 196 116 168 116 134C116 112 134 96 156 96C174 96 190 106 200 122C210 106 226 96 244 96C266 96 284 112 284 134C284 168 250 196 200 230Z" fill="#fff" opacity=".5"/>`;
    else body = `<circle cx="160" cy="150" r="58" fill="none" stroke="#fff" stroke-width="7" opacity=".55"/><circle cx="238" cy="150" r="58" fill="none" stroke="#fff" stroke-width="7" opacity=".45"/>`;
  }
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="g" x1="0" y1="0" x2=".4" y2="1"><stop offset="0" stop-color="${light}"/><stop offset="1" stop-color="${mix(accent, bg, 0.25)}"/></linearGradient></defs><rect width="${w}" height="${h}" fill="url(#g)"/>${bokeh}${body}</svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

// =====================================================================
// Partikel bergerak (CSS animation, hanya transform & opacity agar ringan)
// =====================================================================
const melati = (() => {
  let s = '';
  for (let i = 0; i < 6; i++) s += `<ellipse cx="10" cy="5.2" rx="2.6" ry="4.4" transform="rotate(${i * 60} 10 10)" class="p1"/>`;
  return s + '<circle cx="10" cy="10" r="2" class="p2"/>';
})();
const kamboja = (() => {
  let s = '';
  for (let i = 0; i < 5; i++) s += `<path d="M0 0C1.4 -5 7 -9.5 3.2 -9.9C-1 -10 -2.7 -4.5 0 0Z" transform="translate(10 10) rotate(${i * 72})" class="p1"/>`;
  return s + '<circle cx="10" cy="10" r="2.2" class="p2"/>';
})();
const PSHAPE = {
  sakura: '<path d="M10 4L12 1C16 4 18.5 10 15 15C13 18 7 18 5 15C1.5 10 4 4 8 1Z" class="p1"/><path d="M10 6V14" class="pl"/>',
  petal: '<path d="M10 1C17 4 18 13 10 19C2 13 3 4 10 1Z" class="p1"/><path d="M10 3C13 7 13 12 10 17" class="pl"/>',
  leaf: '<path d="M2 18C2 8 8 2 18 2C18 12 12 18 2 18Z" class="p1"/><path d="M3 17L15 5" class="pl"/>',
  sparkle: '<path d="M10 0Q10.8 9.2 20 10Q10.8 10.8 10 20Q9.2 10.8 0 10Q9.2 9.2 10 0Z" class="p1"/>',
  bubble: '<circle cx="10" cy="10" r="8.5" class="pb"/><path d="M5.5 8A5 5 0 0 1 8.5 4.8" class="pw"/>',
  melati,
  kamboja,
  heart: '<path d="M10 17C3 12 1 8.5 3 5.5C5 2.5 8.5 3.5 10 6C11.5 3.5 15 2.5 17 5.5C19 8.5 17 12 10 17Z" class="p1"/>',
  glitter: '<path d="M10 2L13 10L10 18L7 10Z" class="p1"/>',
  dust: '<circle cx="10" cy="10" r="5" class="p1"/>',
  firefly: '<circle cx="10" cy="10" r="9" class="p2" opacity=".28"/><circle cx="10" cy="10" r="5" class="p2" opacity=".45"/><circle cx="10" cy="10" r="2.6" class="p1"/>',
  butterfly: '<g class="wl"><path d="M10 10C6 2 0 3 2 9C3 12 7 12 10 10Z" class="p1"/><path d="M10 10C6 13 3 17 6 17.5C8 18 10 14 10 10Z" class="p2"/></g><g class="wr"><path d="M10 10C14 2 20 3 18 9C17 12 13 12 10 10Z" class="p1"/><path d="M10 10C14 13 17 17 14 17.5C12 18 10 14 10 10Z" class="p2"/></g><path d="M10 6.5V14.5" class="pl"/>',
};
const PARTICLES = {
  sakura: { label: 'Kelopak sakura', shape: 'sakura', mode: 'fall', n: 18, size: [12, 22], dur: [9, 16] },
  petal: { label: 'Kelopak mawar', shape: 'petal', mode: 'fall', n: 16, size: [12, 20], dur: [10, 17] },
  leaves: { label: 'Daun berguguran', shape: 'leaf', mode: 'fall', n: 12, size: [14, 24], dur: [11, 18] },
  melati: { label: 'Bunga melati', shape: 'melati', mode: 'fall', n: 14, size: [12, 18], dur: [10, 16] },
  frangipani: { label: 'Bunga kamboja', shape: 'kamboja', mode: 'fall', n: 10, size: [16, 26], dur: [12, 18] },
  sparkle: { label: 'Cahaya berkilau', shape: 'sparkle', mode: 'twinkle', n: 22, size: [8, 18], dur: [2.5, 5] },
  stars: { label: 'Bintang', shape: 'sparkle', mode: 'twinkle', n: 30, size: [5, 13], dur: [2, 4.5] },
  glitter: { label: 'Glitter emas', shape: 'glitter', mode: 'fall', n: 26, size: [4, 9], dur: [8, 14] },
  bubbles: { label: 'Gelembung', shape: 'bubble', mode: 'rise', n: 14, size: [8, 22], dur: [10, 18] },
  butterfly: { label: 'Kupu-kupu', shape: 'butterfly', mode: 'fly', n: 6, size: [18, 28], dur: [14, 22] },
  hearts: { label: 'Hati', shape: 'heart', mode: 'rise', n: 12, size: [10, 18], dur: [10, 16] },
  dust: { label: 'Debu halus', shape: 'dust', mode: 'float', n: 18, size: [3, 6], dur: [14, 24] },
  fireflies: { label: 'Kunang-kunang', shape: 'firefly', mode: 'float', n: 20, size: [10, 18], dur: [8, 15] },
  none: { label: 'Tanpa partikel', shape: null, mode: 'none', n: 0 },
};
const particleSVG = (shape) => `<svg viewBox="0 0 20 20" aria-hidden="true">${PSHAPE[shape] || ''}</svg>`;

const COVER_STYLES = {
  arch: 'Foto lengkung',
  circle: 'Foto bundar',
  frame: 'Bingkai ornamen',
  full: 'Foto layar penuh',
  envelope: 'Amplop & segel lilin',
};

// =====================================================================
// Daftar tema
// =====================================================================
const T = (o) => ({ radius: '18px', dark: false, scriptScale: 1, patternOpacity: 0.1, coverBorder: false, ...o });

const THEMES = [
  T({
    id: 'sakura-blush', name: 'Sakura Blush', category: 'Floral', tier: 'free',
    desc: 'Merah muda lembut, mawar & kelopak sakura berguguran.',
    colors: { bg: '#fff8f6', bg2: '#fbeaea', surface: 'rgba(255,255,255,.74)', text: '#5a3d45', muted: '#97767f', accent: '#c56f8b', accent2: '#f3bccb', line: '#efd0d8', onAccent: '#ffffff', orn1: '#eaa5b9', orn2: '#a3bba4', orn3: '#f4cf7a', orn4: '#c87d93', pt1: '#f6b9c9', pt2: '#fddbe4' },
    fonts: { script: 'Great Vibes', head: 'Cormorant Garamond', body: 'Lato', gf: ['Great+Vibes', 'Cormorant+Garamond:wght@400;500;600', 'Lato:wght@300;400;700'] },
    ornament: 'floral', particle: 'sakura', cover: 'arch', frame: 'arch', pattern: 'dots', patternOpacity: 0.22,
  }),
  T({
    id: 'rustic-sage', name: 'Rustic Sage', category: 'Rustic', tier: 'free',
    desc: 'Hijau sage & kertas kraft dengan ranting eucalyptus.',
    colors: { bg: '#f5f0e6', bg2: '#e8e0cf', surface: 'rgba(255,252,245,.78)', text: '#3e4a3b', muted: '#7a806d', accent: '#6f845d', accent2: '#cdbb98', line: '#d9cfba', onAccent: '#ffffff', orn1: '#7f9269', orn2: '#9fb08d', orn3: '#b8876a', orn4: '#5f7150', pt1: '#9aab88', pt2: '#c7b78f' },
    fonts: { script: 'Allura', head: 'Marcellus', body: 'Lora', gf: ['Allura', 'Marcellus', 'Lora:wght@400;500;600'] },
    ornament: 'botanical', particle: 'leaves', cover: 'circle', frame: 'circle', pattern: 'linen', patternOpacity: 0.12, scriptScale: 1.05,
  }),
  T({
    id: 'minimal-mono', name: 'Minimal Mono', category: 'Modern', tier: 'free',
    desc: 'Hitam-putih modern, tipografi besar, foto layar penuh.',
    colors: { bg: '#fafaf7', bg2: '#ecebe6', surface: '#ffffff', text: '#1c1c1a', muted: '#74746c', accent: '#1c1c1a', accent2: '#d9d7cf', line: '#dddcd5', onAccent: '#fafaf7', orn1: '#1c1c1a', orn2: '#a3a29a', orn3: '#1c1c1a', orn4: '#1c1c1a', pt1: '#bdbcb4', pt2: '#d9d8d1' },
    fonts: { script: 'Italiana', head: 'Jost', body: 'Jost', gf: ['Italiana', 'Jost:wght@300;400;500'] },
    ornament: 'lines', particle: 'dust', cover: 'full', frame: 'rect', pattern: 'none', scriptScale: 0.78, radius: '4px',
  }),
  T({
    id: 'ocean-breeze', name: 'Ocean Breeze', category: 'Pantai', tier: 'free',
    desc: 'Biru laut & pasir pantai, kerang dan gelembung udara.',
    colors: { bg: '#f2f8fa', bg2: '#dcebf0', surface: 'rgba(255,255,255,.76)', text: '#1f4252', muted: '#5d7f8c', accent: '#2d7d96', accent2: '#a5d3de', line: '#c6e0e7', onAccent: '#ffffff', orn1: '#e3c197', orn2: '#6fb1c4', orn3: '#f0a286', orn4: '#c79f72', pt1: '#a9d9e5', pt2: '#ffffff' },
    fonts: { script: 'Satisfy', head: 'Josefin Sans', body: 'Quicksand', gf: ['Satisfy', 'Josefin+Sans:wght@300;400;600', 'Quicksand:wght@400;500;600'] },
    ornament: 'waves', particle: 'bubbles', cover: 'circle', frame: 'oval', pattern: 'waves', patternOpacity: 0.16, scriptScale: 0.92,
  }),
  T({
    id: 'royal-navy', name: 'Royal Navy', category: 'Mewah', tier: 'premium', dark: true,
    desc: 'Navy tua & emas art-deco dengan cahaya berkilau.',
    colors: { bg: '#0f1b33', bg2: '#0a1426', surface: 'rgba(255,255,255,.05)', text: '#f3ead7', muted: '#b9ad92', accent: '#d4af61', accent2: '#8a7140', line: 'rgba(212,175,97,.35)', onAccent: '#0f1b33', orn1: '#d4af61', orn2: '#a8873f', orn3: '#f1d999', orn4: '#a8873f', pt1: '#f1d999', pt2: '#d4af61' },
    fonts: { script: 'Pinyon Script', head: 'Cinzel', body: 'EB Garamond', gf: ['Pinyon+Script', 'Cinzel:wght@400;500;600', 'EB+Garamond:wght@400;500;600'] },
    ornament: 'deco', particle: 'sparkle', cover: 'frame', frame: 'arch', pattern: 'scales', patternOpacity: 0.08, scriptScale: 0.92, radius: '2px',
  }),
  T({
    id: 'jawa-sogan', name: 'Jawa Sogan', category: 'Tradisional', tier: 'premium', dark: true,
    desc: 'Cokelat sogan batik kawung, bingkai gunungan & melati.',
    colors: { bg: '#3b2417', bg2: '#2b190f', surface: 'rgba(255,235,200,.06)', text: '#f5e6cc', muted: '#c9ae8a', accent: '#c9973f', accent2: '#7a4a26', line: 'rgba(201,151,63,.4)', onAccent: '#2b190f', orn1: '#c9973f', orn2: '#9b6a37', orn3: '#f0d39a', orn4: '#8c5a2e', pt1: '#fffaf0', pt2: '#f3e2b0' },
    fonts: { script: 'Imperial Script', head: 'Cinzel Decorative', body: 'Cormorant Garamond', gf: ['Imperial+Script', 'Cinzel+Decorative:wght@400;700', 'Cormorant+Garamond:wght@400;500;600'] },
    ornament: 'batik', particle: 'melati', cover: 'arch', frame: 'gunungan', pattern: 'kawung', patternOpacity: 0.1, radius: '6px',
  }),
  T({
    id: 'emerald-islami', name: 'Emerald Islami', category: 'Islami', tier: 'premium', dark: true,
    desc: 'Hijau zamrud & emas, bintang segi delapan, bingkai kubah.',
    colors: { bg: '#0d3b33', bg2: '#082a24', surface: 'rgba(255,255,255,.05)', text: '#f4ecd8', muted: '#b8c4b0', accent: '#d8b56d', accent2: '#2f6b5e', line: 'rgba(216,181,109,.35)', onAccent: '#0d3b33', orn1: '#d8b56d', orn2: '#4f9a86', orn3: '#f3dfa8', orn4: '#a88a4c', pt1: '#f3dfa8', pt2: '#d8b56d' },
    fonts: { script: 'Parisienne', head: 'Cormorant SC', body: 'Lora', gf: ['Parisienne', 'Cormorant+SC:wght@400;500;600', 'Lora:wght@400;500'] },
    ornament: 'islamic', particle: 'sparkle', cover: 'arch', frame: 'mihrab', pattern: 'star8', patternOpacity: 0.09, scriptScale: 0.95,
  }),
  T({
    id: 'terracotta-boho', name: 'Terracotta Boho', category: 'Boho', tier: 'premium',
    desc: 'Terakota hangat, pelangi boho, rumput pampas.',
    colors: { bg: '#faf1e8', bg2: '#f0e0cf', surface: 'rgba(255,250,244,.8)', text: '#5a3325', muted: '#9b7462', accent: '#bf6240', accent2: '#e8b99b', line: '#ecd3c0', onAccent: '#ffffff', orn1: '#c96d47', orn2: '#d8a07a', orn3: '#a9a66f', orn4: '#9b5435', pt1: '#d9a07a', pt2: '#b9b07a' },
    fonts: { script: 'Sacramento', head: 'DM Serif Display', body: 'Karla', gf: ['Sacramento', 'DM+Serif+Display', 'Karla:wght@300;400;500'] },
    ornament: 'boho', particle: 'leaves', cover: 'arch', frame: 'arch', pattern: 'arches', patternOpacity: 0.06, scriptScale: 1.12,
  }),
  T({
    id: 'lavender-dream', name: 'Lavender Dream', category: 'Floral', tier: 'premium',
    desc: 'Ungu lavender pastel dengan kupu-kupu beterbangan.',
    colors: { bg: '#faf7fd', bg2: '#ede5f7', surface: 'rgba(255,255,255,.76)', text: '#4a3c62', muted: '#877ba0', accent: '#8a68b8', accent2: '#cfbbe9', line: '#e2d6f0', onAccent: '#ffffff', orn1: '#a184cf', orn2: '#98b195', orn3: '#fbf3d9', orn4: '#7d62a8', pt1: '#b99de2', pt2: '#f3c6dc' },
    fonts: { script: 'Alex Brush', head: 'Cormorant Garamond', body: 'Nunito Sans', gf: ['Alex+Brush', 'Cormorant+Garamond:wght@400;500;600', 'Nunito+Sans:wght@300;400;600'] },
    ornament: 'lavender', particle: 'butterfly', cover: 'circle', frame: 'oval', pattern: 'dots', patternOpacity: 0.18,
  }),
  T({
    id: 'celestial-night', name: 'Celestial Night', category: 'Mewah', tier: 'premium', dark: true,
    desc: 'Langit malam, bulan sabit & bintang yang berkelip.',
    colors: { bg: '#141a3b', bg2: '#0b1029', surface: 'rgba(255,255,255,.06)', text: '#eef0ff', muted: '#a9afd6', accent: '#e9c87b', accent2: '#6b73c9', line: 'rgba(233,200,123,.32)', onAccent: '#141a3b', orn1: '#e9c87b', orn2: '#8f97e8', orn3: '#fff4d6', orn4: '#c9a85c', pt1: '#fff6dc', pt2: '#e9c87b' },
    fonts: { script: 'Rouge Script', head: 'Forum', body: 'Raleway', gf: ['Rouge+Script', 'Forum', 'Raleway:wght@300;400;500'] },
    ornament: 'celestial', particle: 'stars', cover: 'circle', frame: 'circle', pattern: 'stars', patternOpacity: 0.55, scriptScale: 1.05,
  }),
  T({
    id: 'vintage-letter', name: 'Vintage Letter', category: 'Klasik', tier: 'premium',
    desc: 'Surat klasik: amplop bersegel lilin & filigree sepia.',
    colors: { bg: '#f6eddd', bg2: '#e8dac0', surface: 'rgba(255,251,242,.8)', text: '#4d392b', muted: '#8a7360', accent: '#8e3a3a', accent2: '#d8bd8f', line: '#dccaa9', onAccent: '#ffffff', orn1: '#8b6f4e', orn2: '#a9906c', orn3: '#9b4141', orn4: '#6f5739', pt1: '#b4504f', pt2: '#d98080' },
    fonts: { script: 'Petit Formal Script', head: 'Playfair Display', body: 'EB Garamond', gf: ['Petit+Formal+Script', 'Playfair+Display:wght@400;500;600', 'EB+Garamond:wght@400;500'] },
    ornament: 'vintage', particle: 'petal', cover: 'envelope', frame: 'oval', pattern: 'linen', patternOpacity: 0.1, scriptScale: 0.8, radius: '6px',
  }),
  T({
    id: 'bali-tropis', name: 'Bali Tropis', category: 'Tropis', tier: 'premium',
    desc: 'Daun monstera, palem, dan bunga kamboja berjatuhan.',
    colors: { bg: '#f4f8f1', bg2: '#e2ecdd', surface: 'rgba(255,255,255,.8)', text: '#21402e', muted: '#5e7967', accent: '#2e6a46', accent2: '#f2c94c', line: '#cfe1cf', onAccent: '#ffffff', orn1: '#2f6a45', orn2: '#5d9e72', orn3: '#fffaf0', orn4: '#e3cfa6', pt1: '#fffdf6', pt2: '#f6d36a' },
    fonts: { script: 'Dancing Script', head: 'Prata', body: 'Nunito', gf: ['Dancing+Script:wght@500;600', 'Prata', 'Nunito:wght@300;400;600'] },
    ornament: 'tropical', particle: 'frangipani', cover: 'full', frame: 'arch', pattern: 'leafy', patternOpacity: 0.08, scriptScale: 0.9,
  }),
  T({
    id: 'dusty-blue', name: 'Dusty Blue', category: 'Floral', tier: 'premium',
    desc: 'Biru berdebu yang kalem dengan rangkaian bunga putih.',
    colors: { bg: '#f5f8fb', bg2: '#e3ebf3', surface: 'rgba(255,255,255,.78)', text: '#2e3f57', muted: '#6e7f96', accent: '#5a7ca5', accent2: '#b8cbe0', line: '#d3dfeb', onAccent: '#ffffff', orn1: '#a3b9d6', orn2: '#a7b7a4', orn3: '#ffffff', orn4: '#7894b8', pt1: '#c3d4e8', pt2: '#ffffff' },
    fonts: { script: 'Ephesis', head: 'Cormorant Garamond', body: 'Montserrat', gf: ['Ephesis', 'Cormorant+Garamond:wght@400;500;600', 'Montserrat:wght@300;400;500'] },
    ornament: 'floral', particle: 'petal', cover: 'frame', frame: 'oval', pattern: 'dots', patternOpacity: 0.2, scriptScale: 1.05,
  }),
  T({
    id: 'black-gold', name: 'Black Gold', category: 'Mewah', tier: 'premium', dark: true,
    desc: 'Hitam marmer & emas, glitter jatuh perlahan.',
    colors: { bg: '#121212', bg2: '#070707', surface: 'rgba(255,255,255,.04)', text: '#f1e9d6', muted: '#a79c85', accent: '#c9a85c', accent2: '#6b5a33', line: 'rgba(201,168,92,.35)', onAccent: '#121212', orn1: '#c9a85c', orn2: '#8a7340', orn3: '#ecd9a3', orn4: '#8a7340', pt1: '#ecd9a3', pt2: '#c9a85c' },
    fonts: { script: 'Monsieur La Doulaise', head: 'Bodoni Moda', body: 'Montserrat', gf: ['Monsieur+La+Doulaise', 'Bodoni+Moda:wght@400;500;600', 'Montserrat:wght@300;400;500'] },
    ornament: 'deco', particle: 'glitter', cover: 'full', frame: 'rect', pattern: 'marble', patternOpacity: 0.12, scriptScale: 1.15, radius: '2px', coverBorder: true,
  }),
  // ---------------- 10 tema tambahan ----------------
  T({
    id: 'golden-hour', name: 'Golden Hour', category: 'Boho', tier: 'free',
    desc: 'Senja keemasan: jingga hangat, matahari & rumput pampas.',
    colors: { bg: '#fff6ec', bg2: '#fde5cc', surface: 'rgba(255,252,247,.8)', text: '#5b3a29', muted: '#a07c64', accent: '#d9702e', accent2: '#ffc98b', line: '#f6dcc2', onAccent: '#ffffff', orn1: '#f0a35e', orn2: '#c9a27a', orn3: '#f7d27a', orn4: '#c8682c', pt1: '#ffcf8a', pt2: '#ffe7c2' },
    fonts: { script: 'Yellowtail', head: 'Fraunces', body: 'Karla', gf: ['Yellowtail', 'Fraunces:wght@400;500;600', 'Karla:wght@300;400;500'] },
    ornament: 'boho', particle: 'sparkle', cover: 'arch', frame: 'arch', pattern: 'arches', patternOpacity: 0.07, scriptScale: 0.95,
  }),
  T({
    id: 'pastel-tulip', name: 'Pastel Tulip', category: 'Floral', tier: 'free',
    desc: 'Tulip merah muda & hijau daun yang ceria dan manis.',
    colors: { bg: '#fffafa', bg2: '#fdeef0', surface: 'rgba(255,255,255,.8)', text: '#5b4250', muted: '#9b8291', accent: '#d9738d', accent2: '#ffd3dc', line: '#f6dbe2', onAccent: '#ffffff', orn1: '#f2a7b8', orn2: '#9cc5a1', orn3: '#fff7d6', orn4: '#d9738d', pt1: '#f7bccb', pt2: '#ffe3ea' },
    fonts: { script: 'Birthstone', head: 'Gilda Display', body: 'Quicksand', gf: ['Birthstone', 'Gilda+Display', 'Quicksand:wght@400;500;600'] },
    ornament: 'tulip', particle: 'petal', cover: 'circle', frame: 'oval', pattern: 'dots', patternOpacity: 0.18, scriptScale: 1.05,
  }),
  T({
    id: 'linen-minimalis', name: 'Linen Minimalis', category: 'Modern', tier: 'free',
    desc: 'Gaya minimalis ala Korea: linen krem, baby’s breath, huruf tipis.',
    colors: { bg: '#f4efe8', bg2: '#e8e0d4', surface: 'rgba(255,255,255,.72)', text: '#3b3631', muted: '#857c72', accent: '#7d6d5b', accent2: '#d8cbb8', line: '#dcd2c4', onAccent: '#ffffff', orn1: '#a99a86', orn2: '#a8a08f', orn3: '#ffffff', orn4: '#8a7a68', pt1: '#ffffff', pt2: '#e6dccd' },
    fonts: { script: 'Allison', head: 'Nanum Myeongjo', body: 'Nanum Gothic', gf: ['Allison', 'Nanum+Myeongjo:wght@400;700', 'Nanum+Gothic:wght@400;700'] },
    ornament: 'gypsophila', particle: 'dust', cover: 'full', frame: 'rect', pattern: 'linen', patternOpacity: 0.1, scriptScale: 1.1, radius: '2px',
  }),
  T({
    id: 'besurek-rafflesia', name: 'Besurek Rafflesia', category: 'Tradisional', tier: 'premium', dark: true,
    desc: 'Batik besurek Bengkulu: bunga rafflesia, relung paku & goresan emas.',
    colors: { bg: '#5a1a1f', bg2: '#45121a', surface: 'rgba(255,235,210,.06)', text: '#fbeee0', muted: '#d9b9a6', accent: '#e8b04a', accent2: '#8f2f30', line: 'rgba(232,176,74,.38)', onAccent: '#45121a', orn1: '#d9773a', orn2: '#c99a45', orn3: '#f6e3b4', orn4: '#a33b2c', pt1: '#e07a4a', pt2: '#f6d7a0' },
    fonts: { script: 'Italianno', head: 'Cormorant Upright', body: 'Lora', gf: ['Italianno', 'Cormorant+Upright:wght@400;500;600', 'Lora:wght@400;500'] },
    ornament: 'besurek', particle: 'petal', cover: 'arch', frame: 'arch', pattern: 'besurek', patternOpacity: 0.1, scriptScale: 1.2, radius: '6px',
  }),
  T({
    id: 'mega-mendung', name: 'Mega Mendung', category: 'Tradisional', tier: 'premium',
    desc: 'Awan mega mendung Cirebon bergradasi biru, tenang & berwibawa.',
    colors: { bg: '#f3f7fb', bg2: '#dfe9f3', surface: 'rgba(255,255,255,.8)', text: '#1d3557', muted: '#5f7591', accent: '#1f4e8c', accent2: '#9fc0e3', line: '#c9d9ea', onAccent: '#ffffff', orn1: '#2f63a6', orn2: '#6b97cf', orn3: '#cfe0f3', orn4: '#16396a', pt1: '#9fc0e3', pt2: '#ffffff' },
    fonts: { script: 'Tangerine', head: 'Marcellus SC', body: 'Mulish', gf: ['Tangerine:wght@400;700', 'Marcellus+SC', 'Mulish:wght@300;400;600'] },
    ornament: 'megamendung', particle: 'dust', cover: 'frame', frame: 'arch', pattern: 'mendung', patternOpacity: 0.13, scriptScale: 1.25, radius: '8px',
  }),
  T({
    id: 'songket-minang', name: 'Songket Minang', category: 'Tradisional', tier: 'premium', dark: true,
    desc: 'Merah marun & benang emas songket dengan motif pucuk rebung.',
    colors: { bg: '#4a0f16', bg2: '#360a10', surface: 'rgba(255,230,180,.06)', text: '#fdf1dc', muted: '#d8b991', accent: '#e2b24f', accent2: '#7c1d26', line: 'rgba(226,178,79,.4)', onAccent: '#360a10', orn1: '#e2b24f', orn2: '#b8862f', orn3: '#fff1c9', orn4: '#9c6f22', pt1: '#ffe7a3', pt2: '#e2b24f' },
    fonts: { script: 'Corinthia', head: 'Cinzel', body: 'Crimson Pro', gf: ['Corinthia:wght@400;700', 'Cinzel:wght@400;500;600', 'Crimson+Pro:wght@400;500'] },
    ornament: 'songket', particle: 'glitter', cover: 'frame', frame: 'mihrab', pattern: 'songket', patternOpacity: 0.12, scriptScale: 1.2, radius: '4px', coverBorder: true,
  }),
  T({
    id: 'enchanted-forest', name: 'Enchanted Forest', category: 'Alam', tier: 'premium', dark: true,
    desc: 'Hutan malam: daun pakis hijau & kunang-kunang yang berpendar.',
    colors: { bg: '#0f2a22', bg2: '#0a1f19', surface: 'rgba(255,255,255,.05)', text: '#eef3e6', muted: '#a9bca6', accent: '#d9c27a', accent2: '#2d5a48', line: 'rgba(217,194,122,.3)', onAccent: '#0f2a22', orn1: '#6fa77c', orn2: '#4b8a62', orn3: '#f4e7a1', orn4: '#9cc69b', pt1: '#fff3a6', pt2: '#e9f7b0' },
    fonts: { script: 'Mrs Saint Delafield', head: 'Cormorant Garamond', body: 'Nunito Sans', gf: ['Mrs+Saint+Delafield', 'Cormorant+Garamond:wght@400;500;600', 'Nunito+Sans:wght@300;400;600'] },
    ornament: 'fern', particle: 'fireflies', cover: 'circle', frame: 'arch', pattern: 'leafy', patternOpacity: 0.07, scriptScale: 1.15,
  }),
  T({
    id: 'rose-gold', name: 'Rose Gold Glam', category: 'Mewah', tier: 'premium',
    desc: 'Rose gold & bingkai geometris dengan rangkaian bunga mawar.',
    colors: { bg: '#fbf4f1', bg2: '#f3e3dc', surface: 'rgba(255,255,255,.78)', text: '#5a3b3a', muted: '#9c7b76', accent: '#b0646f', accent2: '#e9c6c0', line: '#ecd2cb', onAccent: '#ffffff', orn1: '#c8907e', orn2: '#c9a99a', orn3: '#f7e1d7', orn4: '#a8695d', pt1: '#e8b4a6', pt2: '#f6d8cf' },
    fonts: { script: 'Luxurious Script', head: 'Libre Caslon Display', body: 'Montserrat', gf: ['Luxurious+Script', 'Libre+Caslon+Display', 'Montserrat:wght@300;400;500'] },
    ornament: 'geo', particle: 'glitter', cover: 'frame', frame: 'hexagon', pattern: 'hexagons', patternOpacity: 0.1, scriptScale: 1.1, radius: '10px',
  }),
  T({
    id: 'marble-classic', name: 'Marble Classic', category: 'Klasik', tier: 'premium',
    desc: 'Marmer putih & aksen emas, pita meander dan daun laurel.',
    colors: { bg: '#f7f6f3', bg2: '#ebe8e1', surface: 'rgba(255,255,255,.82)', text: '#2f2b26', muted: '#7c766c', accent: '#a07f43', accent2: '#e2d6bd', line: '#ddd5c4', onAccent: '#ffffff', orn1: '#b08d4f', orn2: '#9aa48c', orn3: '#d8c08b', orn4: '#8e6f3a', pt1: '#d8c08b', pt2: '#efe3c4' },
    fonts: { script: 'Herr Von Muellerhoff', head: 'Della Respira', body: 'EB Garamond', gf: ['Herr+Von+Muellerhoff', 'Della+Respira', 'EB+Garamond:wght@400;500'] },
    ornament: 'meander', particle: 'dust', cover: 'frame', frame: 'arch', pattern: 'marble', patternOpacity: 0.16, scriptScale: 1.3, radius: '4px', coverBorder: true,
  }),
  T({
    id: 'burgundy-rose', name: 'Burgundy Rose', category: 'Floral', tier: 'premium', dark: true,
    desc: 'Mawar burgundy & emas di atas latar merah anggur yang dalam.',
    colors: { bg: '#3a0d16', bg2: '#2a0910', surface: 'rgba(255,255,255,.05)', text: '#f8e8e4', muted: '#d1a7a6', accent: '#e2b27c', accent2: '#7a1f30', line: 'rgba(226,178,124,.35)', onAccent: '#2a0910', orn1: '#b5364f', orn2: '#6f8a64', orn3: '#f0c98f', orn4: '#e2b27c', pt1: '#b23a52', pt2: '#e88a9c' },
    fonts: { script: 'Qwigley', head: 'Playfair Display SC', body: 'Lora', gf: ['Qwigley', 'Playfair+Display+SC:wght@400;700', 'Lora:wght@400;500'] },
    ornament: 'floral', particle: 'petal', cover: 'arch', frame: 'oval', pattern: 'dots', patternOpacity: 0.14, scriptScale: 1.2,
  }),

  // ---------------- 20 tema premium terbaru & terpopuler ----------------
  T({
    id: 'mocha-mousse', name: 'Mocha Mousse', category: 'Modern', tier: 'premium',
    desc: 'Tren warna mocha hangat & krem lembut yang tenang dan berkelas.',
    colors: { bg: '#f7f2ec', bg2: '#ebe1d6', surface: 'rgba(255,252,248,.82)', text: '#423026', muted: '#856d5f', accent: '#9b7258', accent2: '#d9c2b0', line: '#e2d4c6', onAccent: '#ffffff', orn1: '#a67b60', orn2: '#c5a58d', orn3: '#e7d5c3', orn4: '#7d5943', pt1: '#caa992', pt2: '#eadbc9' },
    fonts: { script: 'Allura', head: 'Cormorant Garamond', body: 'Plus Jakarta Sans', gf: ['Allura', 'Cormorant+Garamond:wght@400;500;600', 'Plus+Jakarta+Sans:wght@400;500;600'] },
    ornament: 'gypsophila', particle: 'dust', cover: 'arch', frame: 'arch', pattern: 'linen', patternOpacity: 0.1, scriptScale: 1.05,
  }),
  T({
    id: 'old-money-ivory', name: 'Old Money Ivory', category: 'Klasik', tier: 'premium',
    desc: 'Gaya klasik bangsawan: putih gading, zaitun tua & tipografi editorial.',
    colors: { bg: '#f9f6ef', bg2: '#eee8da', surface: 'rgba(255,253,247,.86)', text: '#262b22', muted: '#6b7062', accent: '#3d4f38', accent2: '#cfc4a8', line: '#dcd4c2', onAccent: '#f9f6ef', orn1: '#8f7d55', orn2: '#55684e', orn3: '#c8b68a', orn4: '#3d4f38', pt1: '#d4c6a3', pt2: '#f0e9d8' },
    fonts: { script: 'Pinyon Script', head: 'Libre Caslon Display', body: 'EB Garamond', gf: ['Pinyon+Script', 'Libre+Caslon+Display', 'EB+Garamond:wght@400;500;600'] },
    ornament: 'meander', particle: 'dust', cover: 'frame', frame: 'oval', pattern: 'linen', patternOpacity: 0.08, scriptScale: 0.95, radius: '4px', coverBorder: true,
  }),
  T({
    id: 'quiet-luxury', name: 'Quiet Luxury', category: 'Modern', tier: 'premium',
    desc: 'Minimalis eksklusif ala majalah editorial: greige lembut & arang.',
    colors: { bg: '#f4f2ee', bg2: '#e7e3dc', surface: '#ffffff', text: '#22211f', muted: '#75716a', accent: '#2b2926', accent2: '#cfc9be', line: '#dcd7ce', onAccent: '#f4f2ee', orn1: '#8c8376', orn2: '#b5aea2', orn3: '#2b2926', orn4: '#59534b', pt1: '#c7c1b6', pt2: '#e6e2da' },
    fonts: { script: 'Italiana', head: 'Bodoni Moda', body: 'Montserrat', gf: ['Italiana', 'Bodoni+Moda:wght@400;500;600', 'Montserrat:wght@300;400;500'] },
    ornament: 'lines', particle: 'dust', cover: 'full', frame: 'rect', pattern: 'none', scriptScale: 0.85, radius: '2px',
  }),
  T({
    id: 'olive-garden', name: 'Olive Garden', category: 'Rustic', tier: 'premium',
    desc: 'Taman zaitun Mediterania: hijau olive, gading & sentuhan emas tipis.',
    colors: { bg: '#f7f6ee', bg2: '#eae8d9', surface: 'rgba(255,255,248,.82)', text: '#2e3824', muted: '#6e7861', accent: '#556b2f', accent2: '#c9d1ae', line: '#d8dcc8', onAccent: '#ffffff', orn1: '#647a3b', orn2: '#8fa167', orn3: '#c9a959', orn4: '#465826', pt1: '#a2b37c', pt2: '#d8dfbe' },
    fonts: { script: 'Alex Brush', head: 'Marcellus', body: 'Lora', gf: ['Alex+Brush', 'Marcellus', 'Lora:wght@400;500;600'] },
    ornament: 'botanical', particle: 'leaves', cover: 'arch', frame: 'arch', pattern: 'leafy', patternOpacity: 0.08, scriptScale: 1.05,
  }),
  T({
    id: 'butter-yellow', name: 'Butter Yellow', category: 'Floral', tier: 'premium',
    desc: 'Kuning mentega pastel yang ceria, hangat & romantis seperti musim semi.',
    colors: { bg: '#fffdf2', bg2: '#faf2d4', surface: 'rgba(255,255,250,.82)', text: '#4f4328', muted: '#8f805c', accent: '#c9972c', accent2: '#f7e199', line: '#efe3b8', onAccent: '#ffffff', orn1: '#e6b84c', orn2: '#94ad7a', orn3: '#fff3c4', orn4: '#b8861e', pt1: '#f9e08d', pt2: '#fff7d6' },
    fonts: { script: 'Birthstone', head: 'Fraunces', body: 'Quicksand', gf: ['Birthstone', 'Fraunces:wght@400;500;600', 'Quicksand:wght@400;500;600'] },
    ornament: 'tulip', particle: 'petal', cover: 'circle', frame: 'oval', pattern: 'dots', patternOpacity: 0.16, scriptScale: 1.08,
  }),
  T({
    id: 'matcha-cream', name: 'Matcha Cream', category: 'Modern', tier: 'premium',
    desc: 'Hijau matcha lembut & krem susu ala undangan minimalis Korea.',
    colors: { bg: '#f4f7f1', bg2: '#e4ecde', surface: 'rgba(255,255,252,.82)', text: '#2e3d2b', muted: '#6b7e67', accent: '#628258', accent2: '#bfd4b4', line: '#d4e2cc', onAccent: '#ffffff', orn1: '#75966a', orn2: '#a6be9c', orn3: '#f5efe0', orn4: '#4e6b45', pt1: '#b8cfa9', pt2: '#e6f0df' },
    fonts: { script: 'Allison', head: 'Nanum Myeongjo', body: 'Nunito Sans', gf: ['Allison', 'Nanum+Myeongjo:wght@400;700', 'Nunito+Sans:wght@300;400;600'] },
    ornament: 'botanical', particle: 'leaves', cover: 'full', frame: 'arch', pattern: 'linen', patternOpacity: 0.09, scriptScale: 1.12,
  }),
  T({
    id: 'sunda-siger', name: 'Sunda Siger', category: 'Tradisional', tier: 'premium',
    desc: 'Anggunnya adat Sunda: putih suci, emas siger & ronce melati segar.',
    colors: { bg: '#fcfaf5', bg2: '#f2ece0', surface: 'rgba(255,255,255,.85)', text: '#3d3324', muted: '#857761', accent: '#b88c32', accent2: '#e7d5aa', line: '#e6dcc5', onAccent: '#ffffff', orn1: '#c49a3d', orn2: '#8ea37e', orn3: '#ffffff', orn4: '#967022', pt1: '#ffffff', pt2: '#f5e6be' },
    fonts: { script: 'Great Vibes', head: 'Cinzel', body: 'Lora', gf: ['Great+Vibes', 'Cinzel:wght@400;500;600', 'Lora:wght@400;500;600'] },
    ornament: 'batik', particle: 'melati', cover: 'arch', frame: 'oval', pattern: 'kawung', patternOpacity: 0.09, scriptScale: 1.0,
  }),
  T({
    id: 'adat-bugis', name: 'Adat Bugis', category: 'Tradisional', tier: 'premium', dark: true,
    desc: 'Kemegahan sutera Makassar: merah marun, zamrud & benang emas.',
    colors: { bg: '#3d0e18', bg2: '#2b0810', surface: 'rgba(255,236,198,.06)', text: '#fdf2df', muted: '#d8b798', accent: '#e5b64c', accent2: '#1f6350', line: 'rgba(229,182,76,.4)', onAccent: '#2b0810', orn1: '#e5b64c', orn2: '#2f826a', orn3: '#fff0c4', orn4: '#b38328', pt1: '#ffe69e', pt2: '#e5b64c' },
    fonts: { script: 'Imperial Script', head: 'Cinzel Decorative', body: 'Cormorant Garamond', gf: ['Imperial+Script', 'Cinzel+Decorative:wght@400;700', 'Cormorant+Garamond:wght@400;500;600'] },
    ornament: 'songket', particle: 'glitter', cover: 'frame', frame: 'gunungan', pattern: 'songket', patternOpacity: 0.12, radius: '4px', coverBorder: true,
  }),
  T({
    id: 'batak-ulos', name: 'Batak Ulos', category: 'Tradisional', tier: 'premium', dark: true,
    desc: 'Wibawa tenun ulos: hitam arang, merah ulos & garis emas geometris.',
    colors: { bg: '#1b1616', bg2: '#120e0e', surface: 'rgba(255,240,230,.05)', text: '#f7ece6', muted: '#bfa89e', accent: '#c93b3b', accent2: '#d8ab4e', line: 'rgba(216,171,78,.35)', onAccent: '#ffffff', orn1: '#d8ab4e', orn2: '#c93b3b', orn3: '#f5dfa6', orn4: '#9e2a2a', pt1: '#f0cf82', pt2: '#e06363' },
    fonts: { script: 'Corinthia', head: 'Cinzel', body: 'Montserrat', gf: ['Corinthia:wght@400;700', 'Cinzel:wght@400;500;600', 'Montserrat:wght@300;400;500'] },
    ornament: 'songket', particle: 'sparkle', cover: 'frame', frame: 'rect', pattern: 'songket', patternOpacity: 0.11, scriptScale: 1.15, radius: '2px', coverBorder: true,
  }),
  T({
    id: 'palembang-songket', name: 'Palembang Songket', category: 'Tradisional', tier: 'premium', dark: true,
    desc: 'Nuansa agung Sriwijaya: merah delima pekat & kilau emas songket.',
    colors: { bg: '#570d18', bg2: '#3f0811', surface: 'rgba(255,235,190,.06)', text: '#fff3df', muted: '#debba0', accent: '#f0c056', accent2: '#941c2d', line: 'rgba(240,192,86,.42)', onAccent: '#3f0811', orn1: '#f0c056', orn2: '#c98e2b', orn3: '#fff2cc', orn4: '#a8701c', pt1: '#ffe9a6', pt2: '#f0c056' },
    fonts: { script: 'Italianno', head: 'Cinzel Decorative', body: 'Lora', gf: ['Italianno', 'Cinzel+Decorative:wght@400;700', 'Lora:wght@400;500;600'] },
    ornament: 'songket', particle: 'glitter', cover: 'arch', frame: 'mihrab', pattern: 'songket', patternOpacity: 0.13, scriptScale: 1.2, radius: '6px',
  }),
  T({
    id: 'betawi-glam', name: 'Betawi Glam', category: 'Tradisional', tier: 'premium',
    desc: 'Meriah & elegan khas Betawi: krem hangat, merah marun & emas cerah.',
    colors: { bg: '#fdf7ec', bg2: '#f5e7cf', surface: 'rgba(255,252,245,.85)', text: '#4a211c', muted: '#8f6257', accent: '#b83227', accent2: '#e6b84c', line: '#ebd4b0', onAccent: '#ffffff', orn1: '#d99f2b', orn2: '#b83227', orn3: '#f7dc88', orn4: '#8c2219', pt1: '#f2ca66', pt2: '#e37b6d' },
    fonts: { script: 'Dancing Script', head: 'Playfair Display', body: 'Nunito', gf: ['Dancing+Script:wght@500;600', 'Playfair+Display:wght@400;500;600', 'Nunito:wght@300;400;600'] },
    ornament: 'besurek', particle: 'sparkle', cover: 'arch', frame: 'arch', pattern: 'kawung', patternOpacity: 0.08, scriptScale: 0.95,
  }),
  T({
    id: 'madinah-pearl', name: 'Madinah Pearl', category: 'Islami', tier: 'premium',
    desc: 'Putih mutiara & emas pasir lembut dengan bingkai kubah syar’i.',
    colors: { bg: '#fcfaf6', bg2: '#f1ebe0', surface: 'rgba(255,255,255,.86)', text: '#353129', muted: '#807869', accent: '#b38f48', accent2: '#dfd1b4', line: '#e5dcc9', onAccent: '#ffffff', orn1: '#c4a259', orn2: '#a8b59f', orn3: '#efe2be', orn4: '#917133', pt1: '#e6d3a3', pt2: '#ffffff' },
    fonts: { script: 'Parisienne', head: 'Cormorant SC', body: 'Lora', gf: ['Parisienne', 'Cormorant+SC:wght@400;500;600', 'Lora:wght@400;500'] },
    ornament: 'islamic', particle: 'sparkle', cover: 'arch', frame: 'mihrab', pattern: 'star8', patternOpacity: 0.09, scriptScale: 0.95,
  }),
  T({
    id: 'andalusia-gold', name: 'Andalusia Gold', category: 'Islami', tier: 'premium', dark: true,
    desc: 'Biru safir malam & mozaik emas bintang delapan ala istana Andalusia.',
    colors: { bg: '#10213d', bg2: '#091529', surface: 'rgba(255,255,255,.05)', text: '#f4efe3', muted: '#a8b4cc', accent: '#e0b963', accent2: '#2d538a', line: 'rgba(224,185,99,.36)', onAccent: '#091529', orn1: '#e0b963', orn2: '#4d7bbd', orn3: '#f7e2a8', orn4: '#b38d3d', pt1: '#f7e2a8', pt2: '#e0b963' },
    fonts: { script: 'Rouge Script', head: 'Cinzel', body: 'EB Garamond', gf: ['Rouge+Script', 'Cinzel:wght@400;500;600', 'EB+Garamond:wght@400;500'] },
    ornament: 'islamic', particle: 'stars', cover: 'frame', frame: 'mihrab', pattern: 'star8', patternOpacity: 0.1, scriptScale: 1.05,
  }),
  T({
    id: 'sunset-beach', name: 'Sunset Beach', category: 'Pantai', tier: 'premium',
    desc: 'Senja tepi pantai: jingga peach, pasir hangat & ombak tenang.',
    colors: { bg: '#fff7f0', bg2: '#fce6d4', surface: 'rgba(255,252,248,.82)', text: '#4a3128', muted: '#916e60', accent: '#d97252', accent2: '#f7c5a3', line: '#f2d4be', onAccent: '#ffffff', orn1: '#e69170', orn2: '#6fa9b8', orn3: '#f7cf86', orn4: '#bf5a3b', pt1: '#f9c79b', pt2: '#ffe7cc' },
    fonts: { script: 'Satisfy', head: 'Fraunces', body: 'Quicksand', gf: ['Satisfy', 'Fraunces:wght@400;500;600', 'Quicksand:wght@400;500;600'] },
    ornament: 'waves', particle: 'bubbles', cover: 'arch', frame: 'oval', pattern: 'waves', patternOpacity: 0.14, scriptScale: 0.95,
  }),
  T({
    id: 'coral-reef', name: 'Coral Reef', category: 'Pantai', tier: 'premium',
    desc: 'Koral lembut & biru toska jernih dengan ornamen kerang pantai.',
    colors: { bg: '#f4fbfb', bg2: '#ddf1f2', surface: 'rgba(255,255,255,.82)', text: '#1d444a', muted: '#5a8187', accent: '#e07264', accent2: '#8fd1d4', line: '#c6e5e7', onAccent: '#ffffff', orn1: '#eb8f82', orn2: '#5cb5ba', orn3: '#f7d2a1', orn4: '#c95c4f', pt1: '#f5b3a9', pt2: '#a8dfe2' },
    fonts: { script: 'Dancing Script', head: 'Josefin Sans', body: 'Quicksand', gf: ['Dancing+Script:wght@500;600', 'Josefin+Sans:wght@300;400;600', 'Quicksand:wght@400;500;600'] },
    ornament: 'waves', particle: 'bubbles', cover: 'circle', frame: 'circle', pattern: 'waves', patternOpacity: 0.15, scriptScale: 0.92,
  }),
  T({
    id: 'champagne-silk', name: 'Champagne Silk', category: 'Mewah', tier: 'premium',
    desc: 'Sutra sampanye berkilau & emas pucat yang anggun dan bercahaya.',
    colors: { bg: '#faf6ef', bg2: '#efe6d5', surface: 'rgba(255,253,249,.84)', text: '#3d3328', muted: '#857765', accent: '#b59254', accent2: '#e6d5b3', line: '#e3d6bc', onAccent: '#ffffff', orn1: '#c4a265', orn2: '#d9c59e', orn3: '#f5e6c4', orn4: '#96763c', pt1: '#e6d09c', pt2: '#fff4d6' },
    fonts: { script: 'Luxurious Script', head: 'Cormorant Garamond', body: 'Montserrat', gf: ['Luxurious+Script', 'Cormorant+Garamond:wght@400;500;600', 'Montserrat:wght@300;400;500'] },
    ornament: 'geo', particle: 'glitter', cover: 'frame', frame: 'hexagon', pattern: 'hexagons', patternOpacity: 0.09, scriptScale: 1.12,
  }),
  T({
    id: 'velvet-emerald', name: 'Velvet Emerald', category: 'Mewah', tier: 'premium', dark: true,
    desc: 'Beludru hijau zamrud pekat, marmer gelap & sentuhan emas art-deco.',
    colors: { bg: '#09241d', bg2: '#051712', surface: 'rgba(255,255,255,.05)', text: '#f2ede0', muted: '#a3b8ae', accent: '#d9b566', accent2: '#1f5c4a', line: 'rgba(217,181,102,.34)', onAccent: '#09241d', orn1: '#d9b566', orn2: '#3d876f', orn3: '#f5e0a6', orn4: '#a8873f', pt1: '#f5e0a6', pt2: '#d9b566' },
    fonts: { script: 'Monsieur La Doulaise', head: 'Cinzel', body: 'Montserrat', gf: ['Monsieur+La+Doulaise', 'Cinzel:wght@400;500;600', 'Montserrat:wght@300;400;500'] },
    ornament: 'deco', particle: 'glitter', cover: 'full', frame: 'arch', pattern: 'marble', patternOpacity: 0.11, scriptScale: 1.15, radius: '4px', coverBorder: true,
  }),
  T({
    id: 'espresso-gold', name: 'Espresso Gold', category: 'Mewah', tier: 'premium', dark: true,
    desc: 'Cokelat espresso gelap & emas hangat untuk pesta malam yang intim.',
    colors: { bg: '#211510', bg2: '#160d0a', surface: 'rgba(255,240,220,.05)', text: '#f6eadc', muted: '#bfa896', accent: '#d9aa62', accent2: '#5c3c2b', line: 'rgba(217,170,98,.35)', onAccent: '#160d0a', orn1: '#d9aa62', orn2: '#8c6244', orn3: '#f2d9a6', orn4: '#a87d3e', pt1: '#f2d9a6', pt2: '#d9aa62' },
    fonts: { script: 'Herr Von Muellerhoff', head: 'Bodoni Moda', body: 'Lora', gf: ['Herr+Von+Muellerhoff', 'Bodoni+Moda:wght@400;500;600', 'Lora:wght@400;500'] },
    ornament: 'deco', particle: 'sparkle', cover: 'frame', frame: 'rect', pattern: 'scales', patternOpacity: 0.08, scriptScale: 1.25, radius: '2px', coverBorder: true,
  }),
  T({
    id: 'peony-blush', name: 'Peony Blush', category: 'Floral', tier: 'premium',
    desc: 'Rangkaian bunga peony merah muda lembut dengan aksen emas muda.',
    colors: { bg: '#fff6f8', bg2: '#fae4ea', surface: 'rgba(255,255,255,.8)', text: '#573340', muted: '#99717f', accent: '#c95c7c', accent2: '#f2bdd0', line: '#f0ced9', onAccent: '#ffffff', orn1: '#e68aa6', orn2: '#9cb59a', orn3: '#e8c47a', orn4: '#b04867', pt1: '#f4aec4', pt2: '#ffe0ea' },
    fonts: { script: 'Ephesis', head: 'Playfair Display', body: 'Lato', gf: ['Ephesis', 'Playfair+Display:wght@400;500;600', 'Lato:wght@300;400;700'] },
    ornament: 'floral', particle: 'sakura', cover: 'arch', frame: 'oval', pattern: 'dots', patternOpacity: 0.18, scriptScale: 1.08,
  }),
  T({
    id: 'seoul-editorial', name: 'Seoul Editorial', category: 'Modern', tier: 'premium',
    desc: 'Gaya majalah prewedding Korea: foto penuh, bingkai tipis & tipografi bersih.',
    colors: { bg: '#fcfcfb', bg2: '#f0efeb', surface: '#ffffff', text: '#242423', muted: '#7a7974', accent: '#4a4742', accent2: '#d9d6ce', line: '#e3e1da', onAccent: '#ffffff', orn1: '#9c968b', orn2: '#c2bdb3', orn3: '#4a4742', orn4: '#6e6a63', pt1: '#d9d6ce', pt2: '#f0efeb' },
    fonts: { script: 'Sacramento', head: 'Nanum Myeongjo', body: 'Plus Jakarta Sans', gf: ['Sacramento', 'Nanum+Myeongjo:wght@400;700', 'Plus+Jakarta+Sans:wght@400;500;600'] },
    ornament: 'lines', particle: 'dust', cover: 'full', frame: 'rect', pattern: 'none', scriptScale: 1.05, radius: '2px',
  }),
];

const CATEGORIES = ['Semua', ...new Set(THEMES.map((t) => t.category))];
const BY_ID = Object.fromEntries(THEMES.map((t) => [t.id, t]));
const getTheme = (id) => BY_ID[id] || THEMES[0];
const isPremium = (id) => getTheme(id).tier === 'premium';

// Tema + kustomisasi pengguna (warna, gaya cover, bingkai, partikel).
function resolveTheme(inv, overrideId) {
  const base = getTheme(overrideId || (inv && inv.themeId));
  const st = (inv && inv.style) || {};
  const t = { ...base, colors: { ...base.colors } };
  if (isHex(st.accent)) {
    t.colors.accent = st.accent;
    t.colors.onAccent = readableOn(st.accent);
    t.colors.orn1 = st.accent;
    t.colors.pt1 = mix(st.accent, '#ffffff', 0.35);
  }
  if (isHex(st.bg)) {
    const dark = luminance(st.bg) < 0.3;
    t.colors.bg = st.bg;
    t.colors.bg2 = mix(st.bg, dark ? '#ffffff' : '#000000', 0.06);
    t.dark = dark;
  }
  if (isHex(st.text)) {
    t.colors.text = st.text;
    t.colors.muted = mix(st.text, t.colors.bg, 0.38);
  }
  if (st.cover && COVER_STYLES[st.cover]) t.cover = st.cover;
  if (st.frame && FRAMES[st.frame]) t.frame = st.frame;
  if (st.particle && PARTICLES[st.particle]) t.particle = st.particle;
  return t;
}

function themeVars(t) {
  const c = t.colors;
  return {
    '--bg': c.bg, '--bg2': c.bg2, '--surface': c.surface, '--text': c.text, '--muted': c.muted,
    '--accent': c.accent, '--accent2': c.accent2, '--line': c.line, '--on-accent': c.onAccent,
    '--orn1': c.orn1, '--orn2': c.orn2, '--orn3': c.orn3, '--orn4': c.orn4, '--pt1': c.pt1, '--pt2': c.pt2,
    '--f-script': `'${t.fonts.script}', cursive`, '--f-head': `'${t.fonts.head}', serif`, '--f-body': `'${t.fonts.body}', sans-serif`,
    '--script-scale': String(t.scriptScale), '--radius': t.radius,
    '--pattern': patternCSS(t.pattern, c.orn1, t.patternOpacity),
  };
}
const themeVarsInline = (t) => esc(Object.entries(themeVars(t)).map(([k, v]) => `${k}:${v}`).join(';'));

const fontHref = (t) => `https://fonts.googleapis.com/css2?${t.fonts.gf.map((f) => 'family=' + f).join('&')}&display=swap`;
// Font untuk thumbnail tema: hanya script + heading, disubset ke huruf yang tampil (sangat kecil).
function thumbFontHref(text = 'The Wedding of Andi & Siti 0123456789 .') {
  const fams = new Set();
  THEMES.forEach((t) => { fams.add(t.fonts.script); fams.add(t.fonts.head); });
  const q = [...fams].map((f) => 'family=' + f.replace(/ /g, '+')).join('&');
  return `https://fonts.googleapis.com/css2?${q}&text=${encodeURIComponent(text)}&display=swap`;
}
function loadFontLink(id, href) {
  let link = document.getElementById(id);
  if (!link) {
    link = document.createElement('link');
    link.id = id;
    link.rel = 'stylesheet';
    document.head.appendChild(link);
  }
  if (link.getAttribute('href') !== href) link.setAttribute('href', href);
}

// Miniatur cover untuk galeri tema (landing & builder).
function themeThumbHTML(t, { names = 'Andi & Siti', date = '13 . 02 . 2027' } = {}) {
  return `<div class="tt${t.dark ? ' tt--dark' : ''}" style="${themeVarsInline(t)}">` +
    cornersHTML(t.ornament, ['tl', 'br']) +
    `<div class="tt-in"><span class="tt-pre">The Wedding of</span>` +
    `<div class="tt-ph">${frameHTML(t.frame, placeholderArt('couple', t.colors, 3), { alt: '' })}</div>` +
    `<span class="tt-names">${esc(names)}</span><span class="tt-date">${esc(date)}</span></div></div>`;
}
return { cornerSVG, cornersHTML, dividerSVG, patternCSS, FRAMES, ensureFrameCSS, frameHTML, placeholderArt, PARTICLES, particleSVG, COVER_STYLES, THEMES, CATEGORIES, getTheme, isPremium, resolveTheme, themeVars, themeVarsInline, fontHref, thumbFontHref, loadFontLink, themeThumbHTML };
});
__def('ui', function (__req) {
// Komponen UI kecil bersama (builder & dashboard).
const { esc } = __req('util');
const { IC } = __req('icons');

const LOGO = `<svg class="logo-mark" viewBox="0 0 32 32" aria-hidden="true"><circle cx="12" cy="17" r="8" fill="none" stroke="currentColor" stroke-width="2.2"/><circle cx="20" cy="17" r="8" fill="none" stroke="#c9a15a" stroke-width="2.2"/><path d="M16 3.5l1.6 2.6-1.6 2.4-1.6-2.4z" fill="#c9a15a"/></svg>`;

// Dialog konfirmasi tanpa window.confirm (tidak memblokir & bisa ditata).
function confirmBox({ title = 'Yakin?', text = '', ok = 'Ya, lanjutkan', cancel = 'Batal', danger = false } = {}) {
  return new Promise((resolve) => {
    const m = document.createElement('div');
    m.className = 'modal open';
    m.innerHTML = `<div class="modal-card" role="alertdialog" aria-modal="true" aria-label="${esc(title)}">
      <h3 class="modal-title">${esc(title)}</h3>${text ? `<p class="modal-text">${esc(text)}</p>` : ''}
      <div class="modal-actions"><button type="button" class="b b-ghost" data-v="0">${esc(cancel)}</button>
      <button type="button" class="b${danger ? ' b-danger' : ''}" data-v="1">${esc(ok)}</button></div></div>`;
    document.body.appendChild(m);
    const done = (v) => { m.remove(); document.removeEventListener('keydown', onKey); resolve(v); };
    const onKey = (e) => { if (e.key === 'Escape') done(false); };
    document.addEventListener('keydown', onKey);
    m.addEventListener('click', (e) => {
      if (e.target === m) return done(false);
      const b = e.target.closest('[data-v]');
      if (b) done(b.dataset.v === '1');
    });
    m.querySelector('[data-v="1"]').focus();
  });
}

// Modal informasi dengan isi HTML bebas. Mengembalikan elemen modal (untuk binding tambahan).
function infoModal(title, html, { wide = false } = {}) {
  const m = document.createElement('div');
  m.className = 'modal open';
  m.innerHTML = `<div class="modal-card"${wide ? ' style="width:min(640px,100%)"' : ''} role="dialog" aria-modal="true" aria-label="${esc(title)}">
    <button type="button" class="modal-x" data-close aria-label="Tutup">${IC.x}</button>
    <h3 class="modal-title">${esc(title)}</h3>${html}</div>`;
  document.body.appendChild(m);
  const close = () => { m.remove(); document.removeEventListener('keydown', onKey); };
  const onKey = (e) => { if (e.key === 'Escape') close(); };
  document.addEventListener('keydown', onKey);
  m.addEventListener('click', (e) => { if (e.target === m || e.target.closest('[data-close]')) close(); });
  m.close = close;
  return m;
}

function pickFiles({ accept = 'image/*', multiple = false } = {}) {
  return new Promise((resolve) => {
    const i = document.createElement('input');
    i.type = 'file';
    i.accept = accept;
    i.multiple = multiple;
    i.style.display = 'none';
    i.onchange = () => { resolve([...i.files]); i.remove(); };
    document.body.appendChild(i);
    i.click();
  });
}
return { LOGO, confirmBox, infoModal, pickFiles };
});
__def('util', function (__req) {
// Utilitas umum yang dipakai semua halaman.
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

const ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ESC[c]);
const nl2br = (s) => esc(s).replace(/\n/g, '<br>');

function getPath(obj, path) {
  return path.split('.').reduce((a, k) => (a == null ? undefined : a[k]), obj);
}
function setPath(obj, path, val) {
  const ks = path.split('.');
  let a = obj;
  for (let i = 0; i < ks.length - 1; i++) {
    const k = ks[i];
    if (a[k] == null) a[k] = /^\d+$/.test(ks[i + 1]) ? [] : {};
    a = a[k];
  }
  a[ks[ks.length - 1]] = val;
}

const debounce = (fn, ms) => {
  let t;
  return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); };
};
const uid = (p = '') => p + Math.random().toString(36).slice(2, 8) + Date.now().toString(36).slice(-4);
const clone = (o) => JSON.parse(JSON.stringify(o));

const slugify = (s) => String(s || '')
  .toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '')
  .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40);

const rupiah = (n) => (n === 0 ? 'Gratis' : 'Rp ' + Number(n).toLocaleString('id-ID'));
const formatBytes = (b) => (b < 1024 ? b + ' B' : b < 1048576 ? Math.round(b / 1024) + ' KB' : (b / 1048576).toFixed(1) + ' MB');

// ---------- Tanggal & waktu (zona WIB/WITA/WIT) ----------
const TZ_OFFSET = { WIB: '+07:00', WITA: '+08:00', WIT: '+09:00' };
function eventDate(ev, which = 'start') {
  if (!ev || !ev.date) return null;
  const t = (which === 'end' ? ev.end || ev.start : ev.start) || '00:00';
  const d = new Date(`${ev.date}T${t}:00${TZ_OFFSET[ev.tz] || '+07:00'}`);
  return isNaN(d) ? null : d;
}
const utcDate = (d) => new Date(d + 'T00:00:00Z');
const fmtLongDate = (d) => {
  if (!d) return '';
  const x = utcDate(d);
  return isNaN(x) ? '' : new Intl.DateTimeFormat('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(x);
};
const fmtShortDate = (d) => {
  if (!d) return '';
  const x = utcDate(d);
  if (isNaN(x)) return '';
  const p = (n) => String(n).padStart(2, '0');
  return `${p(x.getUTCDate())} . ${p(x.getUTCMonth() + 1)} . ${x.getUTCFullYear()}`;
};
const fmtParts = (d) => {
  const x = utcDate(d);
  if (isNaN(x)) return { day: '', date: '', month: '', year: '' };
  return {
    day: new Intl.DateTimeFormat('id-ID', { weekday: 'long', timeZone: 'UTC' }).format(x),
    date: x.getUTCDate(),
    month: new Intl.DateTimeFormat('id-ID', { month: 'long', timeZone: 'UTC' }).format(x),
    year: x.getUTCFullYear(),
  };
};
const fmtTime = (t) => (t || '').replace(':', '.');
function timeAgo(ts) {
  const s = (Date.now() - ts) / 1000;
  if (s < 60) return 'baru saja';
  if (s < 3600) return Math.floor(s / 60) + ' menit lalu';
  if (s < 86400) return Math.floor(s / 3600) + ' jam lalu';
  if (s < 2592000) return Math.floor(s / 86400) + ' hari lalu';
  return new Date(ts).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });
}
function daysLeft(ts) {
  if (!ts) return null;
  return Math.ceil((ts - Date.now()) / 86400000);
}

// ---------- Warna ----------
function hexToRgb(hex) {
  let h = String(hex || '').replace('#', '').trim();
  if (h.length === 3) h = h.split('').map((c) => c + c).join('');
  if (!/^[0-9a-f]{6}$/i.test(h)) return null;
  const n = parseInt(h, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
const toHex = (rgb) => '#' + rgb.map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
function mix(a, b, t) {
  const A = hexToRgb(a), B = hexToRgb(b);
  if (!A || !B) return a;
  return toHex(A.map((v, i) => v + (B[i] - v) * t));
}
function luminance(hex) {
  const c = hexToRgb(hex);
  if (!c) return 1;
  const [r, g, b] = c.map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
const readableOn = (hex) => (luminance(hex) > 0.45 ? '#1d1a1c' : '#ffffff');
const isHex = (v) => !!hexToRgb(v);

// ---------- Clipboard & notifikasi ----------
async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.cssText = 'position:fixed;top:0;left:0;opacity:0';
    document.body.appendChild(ta);
    ta.select();
    let ok = false;
    try { ok = document.execCommand('copy'); } catch { /* abaikan */ }
    ta.remove();
    return ok;
  }
}

function toast(msg, type = 'info', ms = 2600) {
  let box = document.getElementById('toasts');
  if (!box) {
    box = document.createElement('div');
    box.id = 'toasts';
    box.setAttribute('role', 'status');
    box.setAttribute('aria-live', 'polite');
    document.body.appendChild(box);
  }
  const el = document.createElement('div');
  el.className = 'toast toast--' + type;
  el.textContent = msg;
  box.appendChild(el);
  requestAnimationFrame(() => el.classList.add('show'));
  setTimeout(() => { el.classList.remove('show'); setTimeout(() => el.remove(), 300); }, ms);
}

function downloadText(filename, text, type = 'text/plain') {
  const url = URL.createObjectURL(new Blob([text], { type }));
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

const csvCell = (v) => {
  const s = String(v ?? '');
  return /[",\n;]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
};
return { $, $$, esc, nl2br, getPath, setPath, debounce, uid, clone, slugify, rupiah, formatBytes, TZ_OFFSET, eventDate, fmtLongDate, fmtShortDate, fmtParts, fmtTime, timeAgo, daysLeft, mix, luminance, readableOn, isHex, copyText, toast, downloadText, csvCell };
});
__def('gas/admin', function (__req) {
// Panel Admin (khusus peran admin): verifikasi pembayaran, harga & fitur paket, pengaturan aplikasi
// (QRIS, nomor GoPay, WhatsApp admin, kontak footer), tier/visibilitas tema, pengguna, undangan,
// log pengunjung web, ulasan pengunjung (balas/setujui/sembunyikan), dan log aktivitas.
const { APP } = __req('config');
const { themeThumbHTML, thumbFontHref, loadFontLink, ensureFrameCSS } = __req('themes');
const { IC } = __req('icons');
const { confirmBox, infoModal, pickFiles } = __req('ui');
const { appChrome, brandHTML, themeToggleHTML, footerHTML } = __req('chrome');
const { $, esc, rupiah, toast, timeAgo, copyText } = __req('util');
const { qrSVG, qrisInfo, decodeImageFile } = __req('qr');
const { api, BOOT, platform } = __req('gas/platform');
const { session } = __req('gas/store');
const { statusBadge, qrisFor } = __req('gas/upgrade');
const { ALL_THEMES, applyServerConfig, defaultTier } = __req('gas/serverconfig');

// Nominal uang di panel admin: 0 tetap ditulis "Rp 0" (rupiah() menulis "Gratis" untuk harga paket).
const money = (n) => 'Rp ' + Number(n || 0).toLocaleString('id-ID');
const root = $('#admin');
const TABS = [
  ['ringkasan', 'Ringkasan', IC.chart], ['bayar', 'Pembayaran', IC.zap], ['paket', 'Paket & Harga', IC.crown],
  ['atur', 'Pengaturan', IC.sliders], ['tema', 'Tema', IC.palette], ['users', 'Pengguna', IC.users],
  ['undangan', 'Undangan', IC.heart], ['pengunjung', 'Pengunjung', IC.globe], ['ulasan', 'Ulasan', IC.star], ['log', 'Log', IC.text],
];
const FEATURE_LABEL = {
  premiumThemes: 'Tema premium', customMusic: 'Unggah musik sendiri', removeWatermark: 'Tanpa watermark', hdGallery: 'Galeri HD',
  loveStory: 'Kisah cinta', analytics: 'Analitik pengunjung', whiteLabel: 'White-label (merek vendor)',
};
const LIMIT_LABEL = { maxGallery: 'Maks. foto galeri', maxGuests: 'Maks. nama tamu', maxInvitations: 'Maks. undangan (vendor)' };
const PLAN_STATUS = ['waiting', 'pending', 'paid', 'rejected', 'all'];
const fmtDT = (ts) => (ts ? new Date(ts).toLocaleString('id-ID', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : '—');
const dateVal = (ts) => (ts ? new Date(ts - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10) : '');
const fromDate = (v) => (v ? new Date(v + 'T23:59:00').getTime() : 0);

let tab = (platform.query().get('tab') || 'ringkasan');
if (!TABS.some((t) => t[0] === tab)) tab = 'ringkasan';
let payFilter = 'waiting';
let visDays = 7;
let revFilter = 'all';
let cfg = null; // { settings, plans, themes, defaults }
const cache = {};

// ---------------------------------------------------------------- kerangka
appChrome();
$('#topbar').innerHTML = `<a class="logo" href="index.html">${brandHTML()}</a>
  <div class="tb-title"><b>Admin</b><small>${esc(session.user.email)}</small></div>
  <div class="tb-actions">${themeToggleHTML('sm')}<a class="b b-sm b-ghost" href="dashboard.html">${IC.grid}<span class="b-label">Dashboard</span></a>
  <button type="button" class="b b-sm b-ghost" data-act="logout">${IC.x}<span class="b-label">Keluar</span></button></div>`;
if (!document.querySelector('.site-foot')) root.insertAdjacentHTML('afterend', footerHTML());
ensureFrameCSS();

const tabDot = (k) => {
  const o = cache.overview;
  const n = !o ? 0 : k === 'bayar' ? o.waiting : k === 'ulasan' ? o.reviewsPending : 0;
  return n ? `<i class="dot-count">${n}</i>` : '';
};
function shell(inner) {
  return `<nav class="adm-tabs" role="tablist">${TABS.map(([k, l, ic]) => `<button type="button" role="tab" class="adm-tab${k === tab ? ' on' : ''}" data-tab="${k}" aria-selected="${k === tab}">${ic}<span>${l}</span>${tabDot(k)}</button>`).join('')}</nav>
    <section class="adm-body">${inner}</section>`;
}
// Bintang & avatar ulasan (gaya sama dengan beranda).
const starsHTML = (r) => `<span class="stars sm" style="--r:${Math.max(0, Math.min(5, Number(r) || 0))}" role="img" aria-label="${r} dari 5 bintang"><span class="fg"></span></span>`;
const hueOf = (s) => [...String(s)].reduce((h, c) => (h * 31 + c.charCodeAt(0)) % 360, 7);
const initials = (n) => String(n).trim().split(/\s+/).slice(0, 2).map((w) => w[0] || '').join('').toUpperCase() || '?';
const num = (n) => Number(n || 0).toLocaleString('id-ID');
const rankList = (title, rows) => `<section class="group"><div class="group-title"><span>${title}</span></div>${rows.length
  ? `<ul class="adm-rank">${rows.map(([k, n]) => `<li><span title="${esc(k)}">${esc(k)}</span><b>${num(n)}</b><i style="--w:${Math.round((n / Math.max(1, rows[0][1])) * 100)}%"></i></li>`).join('')}</ul>`
  : '<p class="hint">Belum ada data.</p>'}</section>`;
const loading = () => '<div class="empty"><span class="spin"></span><p>Memuat data dari Database D1…</p></div>';
const errBox = (msg) => `<div class="notice err">${IC.x}<div><b>Gagal memuat</b>${esc(msg)}<div class="notice-actions"><button type="button" class="b b-sm" data-act="reload">Coba lagi</button></div></div></div>`;

async function show(k, { refresh = false } = {}) {
  tab = k;
  platform.replaceUrl('admin', tab === 'ringkasan' ? {} : { tab });
  root.innerHTML = shell(loading());
  try {
    const html = await VIEWS[k](refresh);
    if (tab !== k) return;
    root.innerHTML = shell(html);
    if (AFTER[k]) AFTER[k]();
  } catch (e) {
    if (tab === k) root.innerHTML = shell(errBox(e.message));
  }
}
async function getCfg(refresh) {
  if (!cfg || refresh) cfg = await api('adminConfig');
  return cfg;
}

// ---------------------------------------------------------------- Ringkasan
const stat = (label, value, sub = '', cls = '') => `<div class="stat${cls ? ' ' + cls : ''}"><span>${label}</span><b>${value}</b>${sub ? `<small>${sub}</small>` : ''}</div>`;
function payRows(list, actions = true) {
  if (!list.length) return `<div class="empty">${IC.zap}<p>Tidak ada tagihan di kategori ini.</p></div>`;
  return `<div class="tbl-wrap"><table class="tbl adm-pay"><thead><tr><th>Tagihan</th><th>Pelanggan</th><th>Paket</th><th>Nominal</th><th>Metode</th><th>Status</th>${actions ? '<th></th>' : ''}</tr></thead><tbody>${list.map((p) => `<tr>
    <td><code>${esc(p.orderId)}</code><br><small class="muted">${fmtDT(p.updatedAt || p.createdAt)}</small></td>
    <td><b>${esc(p.userName || '—')}</b><br><small class="muted">${esc(p.userEmail || '')}${p.userPhone ? ' · ' + esc(p.userPhone) : ''}</small></td>
    <td>${esc(p.planName)}${p.invitationSlug ? `<br><small class="muted">/${esc(p.invitationSlug)}</small>` : p.target === 'b2b' ? '<br><small class="muted">langganan vendor</small>' : ''}</td>
    <td><b>${rupiah(p.amount)}</b>${p.uniqueCode ? `<br><small class="muted">kode unik ${p.uniqueCode}</small>` : ''}</td>
    <td>${p.method ? (p.method === 'gopay' ? 'GoPay' : 'QRIS') : '—'}${p.payerName ? `<br><small class="muted">a.n. ${esc(p.payerName)}</small>` : ''}${p.note ? `<br><small class="muted">“${esc(p.note)}”</small>` : ''}</td>
    <td>${statusBadge(p.status)}${p.adminNote ? `<br><small class="muted">${esc(p.adminNote)}</small>` : ''}</td>
    ${actions ? `<td class="acts adm-acts">${p.hasProof ? `<button type="button" class="b b-sm b-ghost" data-act="proof" data-order="${esc(p.orderId)}">${IC.eye}Bukti</button>` : ''}
      ${p.status === 'waiting' || p.status === 'pending' || p.status === 'rejected' || p.status === 'expired' ? `<button type="button" class="b b-sm" data-act="approve" data-order="${esc(p.orderId)}">${IC.check}Setujui</button>` : ''}
      ${p.status === 'waiting' || p.status === 'pending' ? `<button type="button" class="b b-sm b-danger" data-act="reject" data-order="${esc(p.orderId)}">Tolak</button>` : ''}</td>` : ''}
  </tr>`).join('')}</tbody></table></div>`;
}

const VIEWS = {
  async ringkasan(refresh) {
    const o = cache.overview = await api('adminOverview');
    if (refresh) toast('Diperbarui', 'ok', 1200);
    return `<div class="dash-head"><div><h1>Ringkasan</h1><p>Data langsung dari Cloudflare D1 SQLite.</p></div><button type="button" class="b b-ghost" data-act="reload">${IC.refresh}Muat ulang</button></div>
      ${o.waiting ? `<div class="notice warn">${IC.zap}<div><b>${o.waiting} pembayaran menunggu verifikasi</b>Cocokkan nominal (termasuk kode unik) dengan mutasi GoPay Merchant / GoPay Anda, lalu setujui.<div class="notice-actions"><button type="button" class="b b-sm" data-tab="bayar">Periksa sekarang</button></div></div></div>` : ''}
      <div class="stats adm-stats">
        ${stat(`${IC.zap}Pendapatan bulan ini`, money(o.revenueMonth), `Total ${money(o.revenueAll)}`, 's-ok')}
        ${stat(`${IC.refresh}Menunggu verifikasi`, o.waiting, `${o.pending} tagihan belum dibayar`, o.waiting ? 's-warn' : '')}
        ${stat(`${IC.users}Pengguna`, o.users, `${o.vendors} vendor aktif`)}
        ${stat(`${IC.heart}Undangan`, o.invitations, `${o.published} terbit · ${o.paidInvitations} berbayar`)}
        ${stat(`${IC.send}RSVP masuk`, o.rsvps)}
        ${stat(`${IC.eye}Kunjungan undangan`, o.views)}
        ${stat(`${IC.globe}Pengunjung web hari ini`, num(o.visitorsToday), `${num(o.visitsToday)} kunjungan halaman`)}
        ${stat(`${IC.star}Rating pengunjung`, o.reviews ? `${String(o.ratingAvg).replace('.', ',')} / 5` : '—', `${o.reviews} ulasan tampil${o.reviewsPending ? ` · ${o.reviewsPending} menunggu` : ''}`, o.reviewsPending ? 's-warn' : '')}
        ${stat(`${IC.chat}Ulasan belum dibalas`, o.reviewsUnreplied, 'balas di tab Ulasan')}
      </div>
      ${o.reviewsPending ? `<div class="notice warn">${IC.star}<div><b>${o.reviewsPending} ulasan menunggu persetujuan</b>Ulasan baru tampil di beranda setelah Anda setujui.<div class="notice-actions"><button type="button" class="b b-sm" data-tab="ulasan">Tinjau ulasan</button></div></div></div>` : ''}
      <h3 class="adm-h">Transaksi terbaru</h3>${payRows(o.recent || [], true)}`;
  },

  // ---------------------------------------------------------------- Pembayaran
  async bayar() {
    const list = await api('adminPayments', { status: payFilter });
    const labels = { waiting: 'Menunggu verifikasi', pending: 'Belum dibayar', paid: 'Lunas', rejected: 'Ditolak', all: 'Semua' };
    return `<div class="dash-head"><div><h1>Pembayaran</h1><p>QRIS & GoPay diverifikasi manual: cocokkan nominal unik dengan mutasi, lalu setujui. Paket langsung aktif.</p></div><button type="button" class="b b-ghost" data-act="reload">${IC.refresh}Muat ulang</button></div>
      <div class="chips adm-chips">${PLAN_STATUS.map((s) => `<button type="button" class="chip${s === payFilter ? ' on' : ''}" data-pf="${s}">${labels[s]}</button>`).join('')}</div>
      ${payRows(list, true)}`;
  },

  // ---------------------------------------------------------------- Paket & harga
  async paket(refresh) {
    const c = await getCfg(refresh);
    const plans = Object.values(c.plans);
    const card = (p) => {
      const f = p.features || {};
      const lim = (k) => (Number(f[k]) === -1 ? '' : f[k]);
      return `<section class="group adm-plan" data-plan="${p.id}">
        <div class="group-title"><span>${esc(p.name)} <small>· ${p.target === 'b2b' ? 'Vendor (B2B, per bulan)' : 'Per undangan (B2C)'}</small></span>
          ${p.id === 'free' ? '<span class="badge ok">Gratis</span>' : `<label class="sw-mini"><input type="checkbox" data-f="active"${p.active !== false ? ' checked' : ''}> Dijual</label>`}</div>
        <div class="adm-grid">
          <label class="fl"><span>Nama paket</span><input class="inp" data-f="name" maxlength="40" value="${esc(p.name)}"></label>
          <label class="fl"><span>Harga (Rp)</span><input class="inp" data-f="price" type="number" min="0" step="1000" value="${p.price}"${p.id === 'free' ? ' disabled' : ''}></label>
          <label class="fl"><span>Masa aktif (hari)</span><input class="inp" data-f="durationDays" type="number" min="1" max="3650" value="${p.durationDays}"></label>
          <label class="fl"><span>Teks periode</span><input class="inp" data-f="period" maxlength="40" value="${esc(p.period || '')}" placeholder="mis. aktif 3 bulan"></label>
          <label class="fl"><span>Label sorotan</span><input class="inp" data-f="badge" maxlength="24" value="${esc(p.badge || '')}" placeholder="mis. Terlaris"></label>
          <label class="fl wide"><span>Deskripsi singkat</span><input class="inp" data-f="blurb" maxlength="160" value="${esc(p.blurb || '')}"></label>
        </div>
        <div class="adm-feats">${Object.keys(FEATURE_LABEL).filter((k) => k !== 'whiteLabel' || p.target === 'b2b').map((k) => `<label class="check-line"><input type="checkbox" data-ff="${k}"${f[k] ? ' checked' : ''}>${FEATURE_LABEL[k]}</label>`).join('')}</div>
        <div class="adm-grid">${Object.keys(LIMIT_LABEL).filter((k) => k !== 'maxInvitations' || p.target === 'b2b').map((k) => `<label class="fl"><span>${LIMIT_LABEL[k]} <small>(kosong = tanpa batas)</small></span><input class="inp" type="number" min="0" data-fl="${k}" value="${lim(k)}" placeholder="tanpa batas"></label>`).join('')}</div>
      </section>`;
    };
    return `<div class="dash-head"><div><h1>Paket & Harga</h1><p>Perubahan langsung berlaku untuk tagihan baru dan halaman harga. Tagihan lama tetap memakai nominal saat dibuat.</p></div>
        <button type="button" class="b" data-act="save-plans">${IC.check}Simpan paket</button></div>
      <div class="adm-plans">${plans.map(card).join('')}</div>
      <div class="adm-savebar"><button type="button" class="b" data-act="save-plans">${IC.check}Simpan paket</button></div>`;
  },

  // ---------------------------------------------------------------- Pengaturan
  async atur(refresh) {
    const c = await getCfg(refresh);
    const s = c.settings;
    let info = {};
    try { info = s.qrisPayload ? qrisInfo(s.qrisPayload) : {}; } catch { info = {}; }
    const sw = (k, label, sub) => `<label class="sw"><span>${label}<small>${sub}</small></span><input type="checkbox" class="toggle" data-s="${k}"${s[k] ? ' checked' : ''}></label>`;
    return `<div class="dash-head"><div><h1>Pengaturan</h1><p>Merek, kontak admin, metode pembayaran QRIS & GoPay, dan aturan pendaftaran.</p></div>
        <button type="button" class="b" data-act="save-settings">${IC.check}Simpan pengaturan</button></div>
      <div class="adm-cols">
      <div>
        <section class="group"><div class="group-title"><span>Merek & tampilan</span></div>
          <label class="fl"><span>Nama aplikasi</span><input class="inp" data-s="brandName" maxlength="40" value="${esc(s.brandName || '')}"></label>
          <label class="fl"><span>Tagline</span><input class="inp" data-s="tagline" maxlength="80" value="${esc(s.tagline || '')}"></label>
          <label class="fl"><span>Pengumuman di atas halaman <small>(opsional)</small></span><input class="inp" data-s="announcement" maxlength="300" value="${esc(s.announcement || '')}" placeholder="mis. Promo Gold 20% s.d. akhir bulan"></label>
          <label class="fl"><span>Domain undangan sendiri <small>(opsional, lihat PANDUAN)</small></span><input class="inp" data-s="publicBaseUrl" maxlength="120" value="${esc(s.publicBaseUrl || '')}" placeholder="https://undangan.domainanda.com/"></label>
        </section>
        <section class="group"><div class="group-title"><span>Kontak admin</span></div>
          <label class="fl"><span>WhatsApp admin <small>(untuk konfirmasi pembayaran)</small></span><input class="inp" data-s="adminWhatsApp" inputmode="tel" maxlength="20" value="${esc(s.adminWhatsApp || '')}" placeholder="6282281661514"></label>
        </section>
        <section class="group"><div class="group-title"><span>${IC.user} Footer: hak cipta & kontak</span><small>tampil di bawah setiap halaman</small></div>
          <div class="adm-grid">
            <label class="fl"><span>Nama admin / pemilik</span><input class="inp" data-s="contactName" maxlength="60" value="${esc(s.contactName || '')}"></label>
            <label class="fl"><span>WhatsApp</span><input class="inp" data-s="contactWhatsApp" inputmode="tel" maxlength="16" value="${esc(s.contactWhatsApp || '')}" placeholder="08xxxxxxxxxx"></label>
            <label class="fl wide"><span>Email</span><input class="inp" data-s="contactEmail" type="email" maxlength="120" value="${esc(s.contactEmail || '')}"></label>
            <label class="fl wide"><span>Catatan hak cipta</span><input class="inp" data-s="footerNote" maxlength="200" value="${esc(s.footerNote || '')}" placeholder="Hak cipta dilindungi undang-undang."></label>
          </div>
          <p class="hint" style="margin-bottom:0">Pratinjau: © ${new Date().getFullYear()} ${esc(s.brandName || APP.name)}${s.contactName ? ' · ' + esc(s.contactName) : ''}. ${esc(s.footerNote || 'Hak cipta dilindungi undang-undang.')}</p>
        </section>
        <section class="group"><div class="group-title"><span>${IC.star} Ulasan & log pengunjung</span></div>
          ${sw('reviewsEnabled', 'Tampilkan ulasan di beranda', 'Pengunjung bisa memberi rating 1–5 bintang & komentar')}
          ${sw('reviewModeration', 'Moderasi ulasan', 'Ulasan baru menunggu persetujuan admin sebelum tampil')}
          ${sw('visitLogEnabled', 'Catat log pengunjung web', 'Halaman, perangkat, browser, sumber kunjungan (tanpa alamat IP)')}
          <label class="fl" style="margin-top:10px"><span>Simpan log pengunjung (hari)</span><input class="inp" data-s="visitRetentionDays" type="number" min="7" max="730" value="${s.visitRetentionDays || 180}"></label>
        </section>
        <section class="group"><div class="group-title"><span>Akun & kuota</span></div>
          ${sw('allowRegistration', 'Izinkan pendaftaran baru', 'Matikan bila aplikasi hanya untuk tim Anda')}
          <label class="fl" style="margin-top:10px"><span>Jumlah undangan Gratis per akun</span><input class="inp" data-s="maxFreeInvitations" type="number" min="0" max="20" value="${s.maxFreeInvitations}"></label>
        </section>
      </div>
      <div>
        <section class="group"><div class="group-title"><span>${IC.zap} QRIS (GoPay Merchant)</span>${s.qrisPayload ? '<span class="badge ok">Aktif</span>' : '<span class="badge warn">Belum diatur</span>'}</div>
          <div class="adm-qris">${s.qrisPayload ? `<div class="qr-box qr-real">${qrSVG(s.qrisPayload, { margin: 3 })}</div>` : ''}
            <div><p><b>${esc(info.merchant || '—')}</b>${info.city ? ` · ${esc(info.city)}` : ''}</p><p class="hint">NMID ${esc(info.nmid || '—')} · ${info.dynamic ? 'dinamis' : 'statis'}${info.crcOk === false ? ' · <b style="color:var(--err)">CRC salah</b>' : ''}</p>
            <div style="display:flex;gap:8px;flex-wrap:wrap"><button type="button" class="b b-sm b-soft" data-act="qris-upload">${IC.upload}Ganti dari gambar QRIS</button>
            <button type="button" class="b b-sm b-ghost" data-act="qris-test">${IC.eye}Uji QR Rp 10.000</button></div></div></div>
          <details class="adm-details"><summary>Isi QRIS manual (teks payload)</summary><textarea class="inp mono" data-s="qrisPayload" rows="4" spellcheck="false">${esc(s.qrisPayload || '')}</textarea></details>
          ${sw('qrisDynamic', 'Nominal otomatis di QRIS', 'QR berisi nominal tagihan; pembeli tidak perlu mengetik jumlah')}
          ${sw('uniqueCode', 'Kode unik di nominal', 'Tambah Rp 1–' + (s.uniqueCodeMax || 299) + ' agar tiap tagihan mudah dicocokkan')}
          <div class="adm-grid"><label class="fl"><span>Kode unik maksimal</span><input class="inp" data-s="uniqueCodeMax" type="number" min="9" max="999" value="${s.uniqueCodeMax}"></label>
          <label class="fl"><span>Batas waktu bayar (jam)</span><input class="inp" data-s="paymentExpiryHours" type="number" min="1" max="168" value="${s.paymentExpiryHours}"></label></div>
        </section>
        <section class="group"><div class="group-title"><span>${IC.send} Kirim ke GoPay</span>${s.gopayNumber ? '<span class="badge ok">Aktif</span>' : '<span class="badge">Nonaktif</span>'}</div>
          <label class="fl"><span>Nomor GoPay <small>(kosongkan untuk menonaktifkan)</small></span><input class="inp" data-s="gopayNumber" inputmode="tel" maxlength="16" value="${esc(s.gopayNumber || '')}"></label>
          <label class="fl"><span>Nama pemilik akun GoPay <small>(ditampilkan ke pembeli)</small></span><input class="inp" data-s="gopayName" maxlength="60" value="${esc(s.gopayName || '')}"></label>
          <label class="fl"><span>Catatan di halaman pembayaran</span><textarea class="inp" data-s="paymentNote" rows="3" maxlength="600">${esc(s.paymentNote || '')}</textarea></label>
        </section>
      </div></div>
      <div class="adm-savebar"><button type="button" class="b" data-act="save-settings">${IC.check}Simpan pengaturan</button></div>`;
  },

  // ---------------------------------------------------------------- Tema
  async tema(refresh) {
    const c = await getCfg(refresh);
    loadFontLink('thumb-fonts', thumbFontHref());
    const tc = c.themes || {};
    return `<div class="dash-head"><div><h1>Tema</h1><p>${ALL_THEMES.length} tema. Tentukan mana yang gratis/premium dan sembunyikan tema yang tidak ingin dijual. Undangan yang sudah memakai tema tersembunyi tetap tampil normal.</p></div>
        <button type="button" class="b" data-act="save-themes">${IC.check}Simpan tema</button></div>
      <div class="adm-themes">${ALL_THEMES.map((t) => {
        const cur = tc[t.id] || {};
        const tier = cur.tier || defaultTier(t.id);
        return `<article class="adm-theme" data-theme="${t.id}"><div class="g-thumb">${themeThumbHTML(t)}</div>
          <div class="adm-theme-info"><b>${esc(t.name)}</b><small>${esc(t.category)}</small>
          <div class="seg seg-sm"><button type="button" data-tier="free" class="${tier === 'free' ? 'on' : ''}">Gratis</button><button type="button" data-tier="premium" class="${tier === 'premium' ? 'on' : ''}">Premium</button></div>
          <label class="check-line"><input type="checkbox" data-hidden${cur.hidden ? ' checked' : ''}>Sembunyikan</label></div></article>`;
      }).join('')}</div>
      <div class="adm-savebar"><button type="button" class="b" data-act="save-themes">${IC.check}Simpan tema</button></div>`;
  },

  // ---------------------------------------------------------------- Pengguna
  async users() {
    const [list, c] = await Promise.all([api('adminUsers'), getCfg()]);
    cache.users = list;
    const vendors = Object.values(c.plans).filter((p) => p.target === 'b2b');
    return `<div class="dash-head"><div><h1>Pengguna</h1><p>${list.length} akun. Ubah peran, blokir, berikan langganan vendor, atau reset kata sandi.</p></div>
        <input class="inp adm-search" type="search" placeholder="Cari nama / email…" data-search="users"></div>
      <div class="tbl-wrap"><table class="tbl"><thead><tr><th>Pengguna</th><th>Peran</th><th>Status</th><th>Langganan vendor</th><th>Undangan</th><th>Terakhir masuk</th><th></th></tr></thead><tbody>
      ${list.map((u) => `<tr data-user="${u.id}" data-q="${esc((u.name + ' ' + u.email + ' ' + (u.phone || '')).toLowerCase())}">
        <td><b>${esc(u.name)}</b>${u.id === session.user.id ? ' <span class="badge brand">Anda</span>' : ''}<br><small class="muted">${esc(u.email)}${u.phone ? ' · ' + esc(u.phone) : ''}</small></td>
        <td><select data-u="role"><option value="user"${u.role !== 'admin' ? ' selected' : ''}>Pengguna</option><option value="admin"${u.role === 'admin' ? ' selected' : ''}>Admin</option></select></td>
        <td><select data-u="status"><option value="active"${u.status !== 'blocked' ? ' selected' : ''}>Aktif</option><option value="blocked"${u.status === 'blocked' ? ' selected' : ''}>Diblokir</option></select></td>
        <td><select data-u="vendorPlan"><option value="">—</option>${vendors.map((p) => `<option value="${p.id}"${u.vendorPlan === p.id ? ' selected' : ''}>${esc(p.name)}</option>`).join('')}</select>
          <input class="inp inp-date" type="date" data-u="vendorExpiresAt" value="${dateVal(u.vendorExpiresAt)}"></td>
        <td>${u.invitations}</td><td><small>${u.lastLoginAt ? timeAgo(u.lastLoginAt) : '—'}</small></td>
        <td class="acts"><button type="button" class="b b-sm" data-act="user-save">Simpan</button> <button type="button" class="b b-sm b-ghost" data-act="user-pw" title="Reset kata sandi">${IC.lock}</button></td></tr>`).join('')}
      </tbody></table></div>`;
  },

  // ---------------------------------------------------------------- Undangan
  async undangan() {
    const [list, c] = await Promise.all([api('adminInvitations'), getCfg()]);
    const b2c = Object.values(c.plans).filter((p) => p.target === 'b2c');
    return `<div class="dash-head"><div><h1>Undangan</h1><p>${list.length} undangan dari semua pengguna.</p></div>
        <input class="inp adm-search" type="search" placeholder="Cari nama / alamat / pemilik…" data-search="inv"></div>
      <div class="tbl-wrap"><table class="tbl"><thead><tr><th>Undangan</th><th>Pemilik</th><th>Status</th><th>Paket & masa aktif</th><th>RSVP</th><th>Kunjungan</th><th></th></tr></thead><tbody>
      ${list.map((r) => `<tr data-inv="${r.id}" data-q="${esc((r.names + ' ' + r.slug + ' ' + r.ownerEmail + ' ' + r.ownerName).toLowerCase())}">
        <td><b>${esc(r.names)}</b><br><a href="${esc(platform.inviteUrl(r.slug))}" target="_blank" rel="noopener"><small>/${esc(r.slug)}</small></a></td>
        <td>${esc(r.ownerName)}<br><small class="muted">${esc(r.ownerEmail)}</small></td>
        <td><select data-i="status"><option value="draft"${r.status !== 'published' ? ' selected' : ''}>Draf</option><option value="published"${r.status === 'published' ? ' selected' : ''}>Terbit</option></select></td>
        <td><select data-i="plan">${b2c.map((p) => `<option value="${p.id}"${(r.plan || 'free') === p.id ? ' selected' : ''}>${esc(p.name)}</option>`).join('')}</select>
          <input class="inp inp-date" type="date" data-i="planExpiresAt" value="${dateVal(r.planExpiresAt)}"></td>
        <td>${r.rsvps}</td><td>${r.views}</td>
        <td class="acts"><button type="button" class="b b-sm" data-act="inv-save">Simpan</button> <button type="button" class="b b-icon danger" data-act="inv-del" title="Hapus">${IC.trash}</button></td></tr>`).join('')}
      </tbody></table></div>`;
  },

  // ---------------------------------------------------------------- Log pengunjung web
  async pengunjung() {
    const [v, c] = await Promise.all([api('adminVisits', { days: visDays }), getCfg()]);
    const periods = [[1, 'Hari ini'], [7, '7 hari'], [30, '30 hari'], [90, '90 hari']];
    const max = Math.max(1, ...v.series.map((d) => d.v));
    const every = v.series.length > 45 ? 7 : v.series.length > 16 ? 3 : 1;
    const opened = v.topInvites.reduce((a, x) => a + x[1], 0);
    return `<div class="dash-head"><div><h1>Log pengunjung</h1><p>Kunjungan ke beranda, halaman masuk, dashboard, builder, admin, dan undangan tamu. Satu pengunjung dicatat sekali per halaman per 30 menit.</p></div>
        <button type="button" class="b b-ghost" data-act="reload">${IC.refresh}Muat ulang</button></div>
      ${c.settings.visitLogEnabled === false ? `<div class="notice warn">${IC.globe}<div><b>Pencatatan sedang dimatikan</b>Aktifkan lagi di Pengaturan → Ulasan & log pengunjung.<div class="notice-actions"><button type="button" class="b b-sm" data-tab="atur">Buka pengaturan</button></div></div></div>` : ''}
      <div class="adm-period"><div class="chips">${periods.map(([d, l]) => `<button type="button" class="chip${d === visDays ? ' on' : ''}" data-vd="${d}">${l}</button>`).join('')}</div>
        <small class="muted">${num(v.stored)} baris tersimpan di sheet Visits</small></div>
      <div class="stats adm-stats four">
        ${stat(`${IC.eye}Kunjungan`, num(v.total), visDays === 1 ? 'hari ini' : `${visDays} hari terakhir`)}
        ${stat(`${IC.users}Pengunjung unik`, num(v.unique), `${num(v.members)} di antaranya pengguna masuk`)}
        ${stat(`${IC.globe}Hari ini`, num(v.today), `${num(v.todayUnique)} pengunjung unik`)}
        ${stat(`${IC.heart}Undangan dibuka`, num(opened), `${v.topInvites.length} undangan teratas`)}
      </div>
      <section class="group"><div class="group-title"><span>${visDays === 1 ? 'Kunjungan per jam (WIB)' : 'Kunjungan per hari'}</span><small>arahkan kursor ke batang untuk melihat angka</small></div>
        <div class="chart vis-chart">${v.series.map((d, i) => `<div class="bar"><i data-v="${esc(d.label)}: ${d.v}" style="height:${Math.max(2, Math.round((d.v / max) * 100))}%"></i><small>${i % every === 0 ? esc(d.short) : '&nbsp;'}</small></div>`).join('')}</div></section>
      <div class="adm-ranks">
        ${rankList('Halaman', v.byPage)}${rankList('Sumber kunjungan', v.bySource)}${rankList('Perangkat', v.byDevice)}
        ${rankList('Browser', v.byBrowser)}${rankList('Sistem operasi', v.byOs)}${rankList('Undangan paling sering dibuka', v.topInvites.map(([k, n]) => ['/' + k, n]))}
      </div>
      <div class="sec-h"><h2>Kunjungan terbaru</h2><div class="adm-acts">
        <input class="inp adm-search" type="search" placeholder="Cari halaman, perangkat, sumber…" data-search="vis">
        <button type="button" class="b b-sm b-ghost" data-act="vis-clear-old">${IC.trash}Hapus log lama</button>
        <button type="button" class="b b-sm b-danger" data-act="vis-clear-all">Kosongkan semua</button></div></div>
      <div class="tbl-wrap"><table class="tbl vis-tbl"><thead><tr><th>Waktu</th><th>Halaman</th><th>Pengunjung</th><th>Perangkat</th><th>Browser / OS</th><th>Bahasa · layar</th><th>Sumber</th></tr></thead><tbody>
      ${v.recent.map((r) => `<tr data-q="${esc([r.page, r.path, r.user, r.visitor, r.device, r.browser, r.os, r.source, r.lang].join(' ').toLowerCase())}">
        <td><small>${fmtDT(r.at)}</small></td>
        <td><b>${esc(r.page)}</b>${r.path ? `<br><small class="muted">/${esc(r.path)}</small>` : ''}</td>
        <td class="wrap-cell">${r.user ? esc(r.user) : '<span class="muted">Tamu</span>'}<br><small class="muted mono">#${esc(r.visitor)}</small></td>
        <td>${esc(r.device)}</td><td>${esc(r.browser)}<br><small class="muted">${esc(r.os)}</small></td>
        <td><small>${esc(r.lang || '—')}<br>${esc(r.screen || '')}</small></td><td>${esc(r.source)}</td></tr>`).join('') || '<tr><td colspan="7" class="empty">Belum ada kunjungan pada periode ini.</td></tr>'}
      </tbody></table></div>
      <p class="hint">Menampilkan maksimal 300 kunjungan terakhir. Log yang lebih tua dari ${c.settings.visitRetentionDays || 180} hari dihapus saat fungsi <code>bersihkan</code> berjalan (pasang trigger harian, lihat PANDUAN).</p>`;
  },

  // ---------------------------------------------------------------- Ulasan pengunjung
  async ulasan() {
    const [r, c] = await Promise.all([api('adminReviews', { status: revFilter === 'all' ? '' : revFilter }), getCfg()]);
    const s = r.summary;
    const ST = { published: ['Tampil', 'ok'], pending: ['Menunggu persetujuan', 'warn'], hidden: ['Disembunyikan', ''] };
    const chips = [['all', 'Semua', r.counts.all], ['published', 'Tampil', r.counts.published], ['pending', 'Menunggu', r.counts.pending], ['hidden', 'Disembunyikan', r.counts.hidden]];
    return `<div class="dash-head"><div><h1>Ulasan pengunjung</h1><p>Rating & komentar dari beranda. Balasan Anda tampil di bawah komentar sebagai “Balasan admin”.</p></div>
        <button type="button" class="b b-ghost" data-act="reload">${IC.refresh}Muat ulang</button></div>
      <div class="stats adm-stats">
        ${stat(`${IC.star}Rating rata-rata`, s.count ? `${String(s.avg).replace('.', ',')} / 5` : '—', `${s.count} ulasan tampil`)}
        ${stat(`${IC.refresh}Menunggu persetujuan`, r.counts.pending, c.settings.reviewModeration ? 'moderasi aktif' : 'moderasi nonaktif (langsung tampil)', r.counts.pending ? 's-warn' : '')}
        ${stat(`${IC.chat}Belum dibalas`, r.counts.unreplied, 'ulasan tampil tanpa balasan')}
      </div>
      ${c.settings.reviewsEnabled === false ? `<div class="notice warn">${IC.star}<div><b>Ulasan disembunyikan dari beranda</b>Aktifkan lagi di Pengaturan → Ulasan & log pengunjung.</div></div>` : ''}
      <div class="chips adm-chips">${chips.map(([k, l, n]) => `<button type="button" class="chip${k === revFilter ? ' on' : ''}" data-rf="${k}">${l} (${n})</button>`).join('')}</div>
      <div class="adm-revs">${r.items.map((x) => `<article class="adm-rev st-${x.status}" data-rev="${esc(x.id)}">
        <div class="rev-head"><span class="rev-av" style="--h:${hueOf(x.name)}" aria-hidden="true">${esc(initials(x.name))}</span>
          <div class="rev-who"><b>${esc(x.name)}</b><small>${fmtDT(x.at)}${x.email ? ' · ' + esc(x.email) : ''}</small></div>
          ${starsHTML(x.rating)} <span class="badge ${ST[x.status] ? ST[x.status][1] : ''}">${ST[x.status] ? ST[x.status][0] : esc(x.status)}</span></div>
        <p>${esc(x.comment)}</p>
        <label class="fl"><span>Balasan admin ${x.replyAt ? `<small>· ${fmtDT(x.replyAt)}${x.replyByEmail ? ' oleh ' + esc(x.replyByEmail) : ''}</small>` : ''}</span>
          <textarea class="inp" data-reply maxlength="1000" rows="2" placeholder="Tulis balasan untuk ${esc(x.name)}…">${esc(x.reply || '')}</textarea></label>
        <div class="adm-acts">
          <button type="button" class="b b-sm" data-act="rev-reply">${IC.reply}${x.reply ? 'Perbarui balasan' : 'Kirim balasan'}</button>
          ${x.reply ? '<button type="button" class="b b-sm b-ghost" data-act="rev-unreply">Hapus balasan</button>' : ''}
          ${x.status !== 'published'
            ? `<button type="button" class="b b-sm b-soft" data-act="rev-status" data-st="published">${IC.check}${x.status === 'pending' ? 'Setujui' : 'Tampilkan lagi'}</button>`
            : `<button type="button" class="b b-sm b-ghost" data-act="rev-status" data-st="hidden">${IC.eye}Sembunyikan</button>`}
          <button type="button" class="b b-sm b-danger" data-act="rev-del">${IC.trash}Hapus</button>
        </div></article>`).join('') || `<div class="empty">${IC.star}<p>Belum ada ulasan di kategori ini.</p></div>`}</div>`;
  },

  // ---------------------------------------------------------------- Log
  async log() {
    const list = await api('adminLogs');
    return `<div class="dash-head"><div><h1>Log aktivitas</h1><p>200 kejadian terakhir (pendaftaran, pembayaran, perubahan pengaturan).</p></div><button type="button" class="b b-ghost" data-act="reload">${IC.refresh}Muat ulang</button></div>
      <div class="tbl-wrap"><table class="tbl"><thead><tr><th>Waktu</th><th>Aksi</th><th>Detail</th></tr></thead><tbody>
      ${list.map((l) => `<tr><td><small>${fmtDT(l.at)}</small></td><td><code>${esc(l.action)}</code></td><td class="msg">${esc(l.detail)}</td></tr>`).join('') || '<tr><td colspan="3" class="empty">Belum ada log.</td></tr>'}
      </tbody></table></div>`;
  },
};
const AFTER = {};

// ---------------------------------------------------------------- aksi
function promptBox({ title, label, value = '', type = 'text', ok = 'Simpan', placeholder = '' }) {
  return new Promise((resolve) => {
    const m = infoModal(title, `<label class="fl"><span>${esc(label)}</span><input class="inp" id="pbInp" type="${type}" value="${esc(value)}" placeholder="${esc(placeholder)}"></label>
      <div class="modal-actions"><button type="button" class="b b-ghost" data-close>Batal</button><button type="button" class="b" id="pbOk">${esc(ok)}</button></div>`);
    const inp = m.querySelector('#pbInp');
    let done = false;
    const finish = (v) => { if (!done) { done = true; resolve(v); } };
    m.querySelector('#pbOk').addEventListener('click', () => { finish(inp.value); m.close(); });
    inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') { finish(inp.value); m.close(); } });
    new MutationObserver((_, o) => { if (!m.isConnected) { o.disconnect(); finish(null); } }).observe(document.body, { childList: true });
    inp.focus();
  });
}

async function withBusy(btn, fn) {
  if (btn) btn.disabled = true;
  try { return await fn(); } catch (e) { toast(e.message, 'err', 4500); return null; } finally { if (btn) btn.disabled = false; }
}

function collectPlans() {
  const out = {};
  root.querySelectorAll('[data-plan]').forEach((sec) => {
    const id = sec.dataset.plan;
    const p = { features: {} };
    sec.querySelectorAll('[data-f]').forEach((i) => { p[i.dataset.f] = i.type === 'checkbox' ? i.checked : i.type === 'number' ? Number(i.value) : i.value; });
    sec.querySelectorAll('[data-ff]').forEach((i) => { p.features[i.dataset.ff] = i.checked; });
    sec.querySelectorAll('[data-fl]').forEach((i) => { p.features[i.dataset.fl] = i.value === '' ? -1 : Number(i.value); });
    out[id] = p;
  });
  return out;
}
function collectSettings() {
  const s = {};
  root.querySelectorAll('[data-s]').forEach((i) => { s[i.dataset.s] = i.type === 'checkbox' ? i.checked : i.type === 'number' ? Number(i.value) : i.value.trim(); });
  return s;
}
function syncBoot() {
  BOOT.settings = { ...BOOT.settings, ...cfg.settings };
  BOOT.plans = cfg.plans;
  BOOT.themes = cfg.themes;
  applyServerConfig(BOOT);
}

root.addEventListener('click', async (e) => {
  const t = e.target.closest('[data-tab]');
  if (t && !t.closest('.adm-theme')) { show(t.dataset.tab); return; }
  const pf = e.target.closest('[data-pf]');
  if (pf) { payFilter = pf.dataset.pf; show('bayar'); return; }
  const vd = e.target.closest('[data-vd]');
  if (vd) { visDays = Number(vd.dataset.vd) || 7; show('pengunjung'); return; }
  const rf = e.target.closest('[data-rf]');
  if (rf) { revFilter = rf.dataset.rf; show('ulasan'); return; }
  const tier = e.target.closest('[data-tier]');
  if (tier) { tier.parentElement.querySelectorAll('button').forEach((b) => b.classList.toggle('on', b === tier)); return; }
  const el = e.target.closest('[data-act]');
  if (!el || el.disabled) return;
  const a = el.dataset.act;
  switch (a) {
    case 'reload': show(tab, { refresh: true }); break;
    case 'proof': {
      const r = await withBusy(el, () => api('adminProof', { orderId: el.dataset.order }));
      if (r) infoModal(`Bukti ${el.dataset.order}`, `<img class="adm-proof" src="data:${esc(r.mime)};base64,${r.data}" alt="Bukti pembayaran">`, { wide: true });
      break;
    }
    case 'approve': case 'reject': {
      const ok = a === 'approve';
      const note = await promptBox({
        title: ok ? `Setujui ${el.dataset.order}?` : `Tolak ${el.dataset.order}?`,
        label: ok ? 'Catatan (opsional)' : 'Alasan penolakan (dikirim ke pelanggan)',
        ok: ok ? 'Setujui & aktifkan paket' : 'Tolak', placeholder: ok ? 'mis. cocok dengan mutasi 10.15' : 'mis. nominal belum masuk',
      });
      if (note === null) break;
      const r = await withBusy(el, () => api('adminDecide', { orderId: el.dataset.order, decision: ok ? 'approve' : 'reject', note }));
      if (r) { toast(ok ? `Disetujui. ${r.info}` : 'Tagihan ditolak', ok ? 'ok' : 'info', 5000); delete cache.overview; show(tab); }
      break;
    }
    case 'save-plans': {
      const r = await withBusy(el, () => api('adminSavePlans', { plans: collectPlans() }));
      if (r) { cfg.plans = r; syncBoot(); toast('Paket & harga disimpan', 'ok'); show('paket'); }
      break;
    }
    case 'save-settings': {
      const r = await withBusy(el, () => api('adminSaveSettings', { settings: collectSettings() }));
      if (r) { cfg.settings = r; syncBoot(); toast('Pengaturan disimpan', 'ok'); show('atur'); }
      break;
    }
    case 'qris-upload': {
      const [f] = await pickFiles({ accept: 'image/*' });
      if (!f) break;
      toast('Membaca QR…');
      try {
        const d = await decodeImageFile(f);
        const info = qrisInfo(d.text);
        if (!info.valid || !info.crcOk) throw new Error('bukan QRIS');
        const ta = root.querySelector('[data-s="qrisPayload"]');
        ta.value = d.text;
        ta.closest('details').open = true;
        toast(`QRIS terbaca: ${info.merchant || '-'} (NMID ${info.nmid || '-'}). Klik Simpan.`, 'ok', 5000);
      } catch (err) {
        console.warn(err);
        toast('QR tidak terbaca. Pakai gambar QRIS yang tajam & lurus, atau tempel teks payload.', 'err', 5000);
      }
      break;
    }
    case 'qris-test': {
      const q = qrisFor(10000);
      if (!q) { toast('QRIS belum diatur', 'err'); break; }
      infoModal('Uji QRIS Rp 10.000', `<div class="qr-box qr-real">${qrSVG(q.payload, { margin: 3 })}</div><p class="hint center">Pindai dengan GoPay/e-wallet: nama merchant <b>${esc(q.info.merchant || '')}</b> dan nominal <b>Rp 10.000</b> harus muncul. Tidak perlu diteruskan membayar.</p>`);
      break;
    }
    case 'save-themes': {
      const out = {};
      root.querySelectorAll('[data-theme]').forEach((card) => {
        const on = card.querySelector('[data-tier].on');
        out[card.dataset.theme] = { tier: on ? on.dataset.tier : defaultTier(card.dataset.theme), hidden: card.querySelector('[data-hidden]').checked };
      });
      const r = await withBusy(el, () => api('adminSaveThemes', { themes: out }));
      if (r) { cfg.themes = r; syncBoot(); toast('Pengaturan tema disimpan', 'ok'); }
      break;
    }
    case 'user-save': {
      const tr = el.closest('tr');
      const v = (k) => tr.querySelector(`[data-u="${k}"]`).value;
      const p = { id: tr.dataset.user, role: v('role'), status: v('status'), vendorPlan: v('vendorPlan'), vendorExpiresAt: fromDate(v('vendorExpiresAt')) };
      if (p.vendorPlan && !p.vendorExpiresAt) { toast('Isi tanggal berakhir langganan vendor', 'err'); break; }
      const r = await withBusy(el, () => api('adminUpdateUser', p));
      if (r) toast(`${r.name} diperbarui`, 'ok');
      break;
    }
    case 'user-pw': {
      const tr = el.closest('tr');
      const pw = await promptBox({ title: 'Reset kata sandi', label: 'Kata sandi baru (min. 8 karakter)', type: 'text', value: Math.random().toString(36).slice(2, 10) + 'A1', ok: 'Setel kata sandi' });
      if (!pw) break;
      const r = await withBusy(el, () => api('adminUpdateUser', { id: tr.dataset.user, newPassword: pw }));
      if (r) { if (await copyText(pw)) toast('Kata sandi baru disalin — kirimkan ke pengguna', 'ok', 4500); else toast('Kata sandi diperbarui', 'ok'); }
      break;
    }
    case 'inv-save': {
      const tr = el.closest('tr');
      const v = (k) => tr.querySelector(`[data-i="${k}"]`).value;
      const r = await withBusy(el, () => api('adminUpdateInvitation', { id: tr.dataset.inv, status: v('status'), plan: v('plan'), planExpiresAt: fromDate(v('planExpiresAt')) }));
      if (r) toast('Undangan diperbarui', 'ok');
      break;
    }
    case 'inv-del': {
      const tr = el.closest('tr');
      if (!(await confirmBox({ title: 'Hapus undangan ini?', text: 'Foto, musik, RSVP & data kunjungan ikut terhapus permanen dari Database D1.', ok: 'Hapus permanen', danger: true }))) break;
      const r = await withBusy(el, () => api('adminDeleteInvitation', { id: tr.dataset.inv }));
      if (r) { tr.remove(); toast('Undangan dihapus'); }
      break;
    }
    case 'vis-clear-old': {
      const d = await promptBox({ title: 'Hapus log pengunjung lama', label: 'Hapus kunjungan yang lebih lama dari (hari)', type: 'number', value: '90', ok: 'Hapus' });
      if (d === null || d === '') break;
      const n = Math.max(1, parseInt(d, 10) || 0);
      const r = await withBusy(el, () => api('adminClearVisits', { olderThanDays: n }));
      if (r) { toast(`${num(r.removed)} baris log dihapus`, 'ok'); show('pengunjung'); }
      break;
    }
    case 'vis-clear-all': {
      if (!(await confirmBox({ title: 'Kosongkan semua log pengunjung?', text: 'Semua baris di sheet Visits dihapus permanen. Statistik kunjungan per undangan (sheet Views) tidak ikut terhapus.', ok: 'Kosongkan', danger: true }))) break;
      const r = await withBusy(el, () => api('adminClearVisits', { all: true }));
      if (r) { toast(`${num(r.removed)} baris log dihapus`, 'ok'); show('pengunjung'); }
      break;
    }
    case 'rev-reply': case 'rev-unreply': {
      const card = el.closest('[data-rev]');
      const reply = a === 'rev-unreply' ? '' : card.querySelector('[data-reply]').value.trim();
      if (a === 'rev-reply' && !reply) { toast('Tulis balasan dulu', 'err'); card.querySelector('[data-reply]').focus(); break; }
      const r = await withBusy(el, () => api('adminReplyReview', { id: card.dataset.rev, reply }));
      if (r) { toast(reply ? (r.status === 'published' ? 'Balasan tampil di beranda' : 'Balasan disimpan (ulasan belum tampil)') : 'Balasan dihapus', 'ok'); delete cache.overview; show('ulasan'); }
      break;
    }
    case 'rev-status': {
      const card = el.closest('[data-rev]');
      const r = await withBusy(el, () => api('adminSetReview', { id: card.dataset.rev, status: el.dataset.st }));
      if (r) { toast(r.status === 'published' ? 'Ulasan tampil di beranda' : 'Ulasan disembunyikan', 'ok'); delete cache.overview; show('ulasan'); }
      break;
    }
    case 'rev-del': {
      const card = el.closest('[data-rev]');
      if (!(await confirmBox({ title: 'Hapus ulasan ini?', text: 'Ulasan dan balasannya dihapus permanen dari Database D1.', ok: 'Hapus permanen', danger: true }))) break;
      const r = await withBusy(el, () => api('adminDeleteReview', { id: card.dataset.rev }));
      if (r) { card.remove(); toast('Ulasan dihapus'); delete cache.overview; }
      break;
    }
    default: break;
  }
});
root.addEventListener('input', (e) => {
  const s = e.target.closest('[data-search]');
  if (!s) return;
  const q = s.value.trim().toLowerCase();
  root.querySelectorAll('tr[data-q]').forEach((tr) => { tr.hidden = !!q && !tr.dataset.q.includes(q); });
});
document.addEventListener('click', async (e) => {
  const b = e.target.closest('#topbar [data-act="logout"]');
  if (!b) return;
  await session.logout();
  platform.go('home');
});

show(tab);
return {  };
});
__def('gas/auth', function (__req) {
// Halaman masuk / daftar (versi Apps Script). Akun pertama yang mendaftar otomatis menjadi ADMIN.
const { APP } = __req('config');
const { esc, toast } = __req('util');
const { appChrome, brandHTML, themeToggleHTML, footerHTML } = __req('chrome');
const { IC } = __req('icons');
const { BOOT } = __req('gas/platform');
const { session } = __req('gas/store');

function formHTML(tab, { err = '', busy = false, values = {} } = {}) {
  const allowReg = (BOOT.settings || {}).allowRegistration !== false;
  const reg = tab === 'register';
  const wa = (BOOT.settings || {}).adminWhatsApp;
  return `<div class="seg auth-seg" role="tablist">
      <button type="button" role="tab" data-tab="login" class="${reg ? '' : 'on'}" aria-selected="${!reg}">Masuk</button>
      <button type="button" role="tab" data-tab="register" class="${reg ? 'on' : ''}" aria-selected="${reg}"${allowReg ? '' : ' disabled title="Pendaftaran ditutup admin"'}>Daftar</button></div>
    <form class="auth-form" novalidate>
      ${reg ? `<label class="fl"><span>Nama lengkap</span><input class="inp" name="name" autocomplete="name" maxlength="80" required value="${esc(values.name || '')}"></label>
      <label class="fl"><span>No. WhatsApp <small>(opsional, untuk konfirmasi pembayaran)</small></span><input class="inp" name="phone" type="tel" inputmode="tel" autocomplete="tel" maxlength="20" value="${esc(values.phone || '')}" placeholder="08xxxxxxxxxx"></label>` : ''}
      <label class="fl"><span>Email</span><input class="inp" name="email" type="email" autocomplete="email" maxlength="120" required value="${esc(values.email || '')}"></label>
      <label class="fl"><span>Kata sandi ${reg ? '<small>(min. 8 karakter)</small>' : ''}</span>
        <div class="inp-pre pw"><input class="inp" name="password" type="password" autocomplete="${reg ? 'new-password' : 'current-password'}" minlength="8" maxlength="100" required>
        <button type="button" class="b b-icon" data-pw aria-label="Tampilkan kata sandi">${IC.eye}</button></div></label>
      <input type="text" name="website" tabindex="-1" autocomplete="off" class="hp" aria-hidden="true">
      ${err ? `<p class="form-err" role="alert">${esc(err)}</p>` : ''}
      <button type="submit" class="b b-block"${busy ? ' disabled' : ''}>${busy ? 'Memproses…' : reg ? 'Buat akun' : 'Masuk'}</button>
    </form>
    <p class="auth-foot">${reg ? 'Sudah punya akun? <button type="button" class="linkish" data-tab="login">Masuk</button>'
      : `Lupa kata sandi? ${wa ? `<a href="https://wa.me/${esc(wa)}?text=${encodeURIComponent('Halo Admin, saya lupa kata sandi akun ' + APP.name + '.')}" target="_blank" rel="noopener">Hubungi admin</a>` : 'Hubungi admin'} untuk reset.`}</p>`;
}

// Pasang formulir di `host`; memanggil onDone(user, result) setelah berhasil.
function wire(host, { tab = 'login', onDone, render }) {
  let state = { tab, err: '', busy: false, values: {} };
  const draw = () => render(formHTML(state.tab, state));
  host.addEventListener('click', (e) => {
    const t = e.target.closest('[data-tab]');
    if (t && !t.disabled) { state = { ...state, tab: t.dataset.tab, err: '' }; draw(); return; }
    const pw = e.target.closest('[data-pw]');
    if (pw) { const i = pw.parentElement.querySelector('input'); i.type = i.type === 'password' ? 'text' : 'password'; }
  });
  host.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (state.busy) return;
    const fd = new FormData(e.target);
    const v = Object.fromEntries(fd.entries());
    if (v.website) return;
    state.values = { name: v.name, phone: v.phone, email: v.email };
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(v.email || '').trim())) { state.err = 'Format email tidak valid.'; draw(); return; }
    if (String(v.password || '').length < 8) { state.err = 'Kata sandi minimal 8 karakter.'; draw(); return; }
    if (state.tab === 'register' && String(v.name || '').trim().length < 2) { state.err = 'Isi nama lengkap Anda.'; draw(); return; }
    state.busy = true; state.err = ''; draw();
    try {
      const r = state.tab === 'register'
        ? await session.register({ name: v.name, phone: v.phone, email: v.email, password: v.password })
        : await session.login({ email: v.email, password: v.password });
      if (r.firstAdmin) toast('Akun pertama dibuat sebagai ADMIN. Atur harga & pembayaran di menu Admin.', 'ok', 6000);
      else toast(`Selamat datang, ${r.user.name}!`, 'ok');
      onDone(r.user, r);
    } catch (err) {
      state.busy = false; state.err = err.message; draw();
    }
  });
  draw();
}

function authPage(root, { onDone, tab = 'login', note = '' } = {}) {
  document.body.className = 'ui auth-page';
  appChrome();
  root.innerHTML = `${themeToggleHTML('float')}<div class="auth-wrap"><div class="auth-card">
    <a class="logo" href="index.html">${brandHTML()}</a>
    <h1>Kelola undangan Anda</h1><p class="muted">${esc(note || 'Masuk atau buat akun gratis untuk mulai membuat undangan.')}</p>
    <div id="authBox"></div></div></div>${footerHTML()}`;
  const box = root.querySelector('#authBox');
  wire(box, { tab, onDone, render: (html) => { box.innerHTML = html; const f = box.querySelector('input:not(.hp)'); if (f && !box.contains(document.activeElement)) f.focus(); } });
}

// Sesi habis di tengah jalan: minta masuk lagi tanpa meninggalkan halaman.
let open = null;
function authModal(note = 'Sesi Anda berakhir. Silakan masuk lagi untuk melanjutkan.') {
  if (open) return open;
  open = new Promise((resolve) => {
    const m = document.createElement('div');
    m.className = 'modal open';
    m.innerHTML = `<div class="modal-card auth-card" role="dialog" aria-modal="true" aria-label="Masuk"><h3 class="modal-title">Masuk lagi</h3><p class="modal-text">${esc(note)}</p><div id="authBoxM"></div></div>`;
    document.body.appendChild(m);
    const box = m.querySelector('#authBoxM');
    wire(box, { tab: 'login', render: (html) => { box.innerHTML = html; }, onDone: (u) => { m.remove(); open = null; resolve(u); } });
  });
  return open;
}
return { authPage, authModal };
});
__def('gas/main', function (__req) {
// Titik masuk bundel Google Apps Script (Javascript.html).
// doGet() menentukan halaman lewat window.BOOT.page; modul halaman (landing/builder/dashboard/undangan/admin)
// baru dievaluasi setelah konfigurasi server diterapkan dan — untuk halaman akun — setelah pengguna masuk.
const { APP } = __req('config');
const { appChrome, brandHTML, footerHTML } = __req('chrome');
const { esc, toast } = __req('util');
const { BOOT, platform, mapHref, setAuthLostHandler } = __req('gas/platform');
const { session, store } = __req('gas/store');
const { applyServerConfig } = __req('gas/serverconfig');
const { authPage, authModal } = __req('gas/auth');

const load = (id) => window.__ikrar.req(id);
const PAGE = BOOT.page || 'home';
const FRAME = !!BOOT.frame;
const APP_FONT = 'https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,400;0,9..144,500;0,9..144,600;1,9..144,400&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap';

applyServerConfig(BOOT);

// ---------------------------------------------------------------- CSS & kerangka halaman
function useCss(kind) {
  const app = document.getElementById('css-app');
  const inv = document.getElementById('css-inv');
  if (app) app.media = kind === 'app' ? 'all' : 'not all';
  if (inv) inv.media = kind === 'inv' ? 'all' : 'not all';
  if (kind === 'app' && !document.getElementById('app-font')) {
    const l = document.createElement('link');
    l.id = 'app-font'; l.rel = 'stylesheet'; l.href = APP_FONT;
    document.head.appendChild(l);
  }
}
function mount(name) {
  document.querySelectorAll('[data-mounted]').forEach((n) => n.remove());
  const boot = document.getElementById('gas-boot');
  if (boot) boot.remove();
  const tpl = document.getElementById('tpl-' + name);
  document.body.className = (tpl && tpl.dataset.bodyClass) || '';
  const frag = tpl ? tpl.content.cloneNode(true) : document.createDocumentFragment();
  [...frag.children].forEach((n) => n.setAttribute('data-mounted', ''));
  document.body.prepend(frag);
  if (BOOT.settings && BOOT.settings.announcement && name !== 'invite') {
    const a = document.createElement('div');
    a.className = 'announce';
    a.setAttribute('data-mounted', '');
    a.textContent = BOOT.settings.announcement;
    document.body.prepend(a);
  }
  if (name !== 'invite' && APP.name !== DEFAULT_BRAND) rebrand(document.body);
}
// Ganti teks merek bawaan "nikahkuy" pada templat statis bila admin memakai nama lain.
const DEFAULT_BRAND = 'nikahkuy';
function rebrand(rootEl) {
  const w = document.createTreeWalker(rootEl, NodeFilter.SHOW_TEXT);
  for (let n = w.nextNode(); n; n = w.nextNode()) if (n.nodeValue.includes(DEFAULT_BRAND)) n.nodeValue = n.nodeValue.replace(/\bnikahkuy\b/g, APP.name);
}
function screen(html) {
  useCss('app');
  mount('blank');
  document.body.className = 'ui';
  appChrome();
  let host = document.getElementById('gas-screen');
  if (!host) { host = document.createElement('main'); host.id = 'gas-screen'; host.setAttribute('data-mounted', ''); document.body.prepend(host); }
  host.innerHTML = html;
  return host;
}
const spinner = (text) => screen(`<div class="gas-loading"><span class="spin"></span><p>${esc(text)}</p></div>`);

// ---------------------------------------------------------------- tautan & gambar
// Tautan "builder.html" dsb. diarahkan ke URL /exec dan dibuka di jendela teratas (keluar dari iframe sandbox).
document.addEventListener('click', (e) => {
  const a = e.target.closest && e.target.closest('a[href]');
  if (!a || e.defaultPrevented) return;
  const raw = a.getAttribute('href') || '';
  if (!raw || raw.startsWith('#') || /^(javascript|blob|data|mailto|tel):/i.test(raw)) return;
  const mapped = mapHref(raw);
  const url = mapped || a.href;
  const internal = !!mapped || url.startsWith(location.origin);
  if (!internal) { if (!a.target) a.target = '_blank'; return; }
  if (mapped) a.href = mapped;
  if (a.target === '_blank') return;
  // Simpan perubahan editor sebelum berpindah halaman.
  if (store.pending && store.pending()) {
    e.preventDefault();
    toast('Menyimpan perubahan…');
    store.flushNow().finally(() => platform.goUrl(url));
  }
}, true);
// Gambar Drive: bila lh3.googleusercontent.com gagal, coba URL thumbnail Drive.
document.addEventListener('error', (e) => {
  const img = e.target;
  if (!(img instanceof HTMLImageElement) || img.dataset.fb) return;
  const m = /lh3\.googleusercontent\.com\/d\/([\w-]+)/.exec(img.src);
  if (m) { img.dataset.fb = '1'; img.src = `https://drive.google.com/thumbnail?id=${m[1]}&sz=w1600`; }
}, true);

setAuthLostHandler(() => {
  if (PAGE === 'invite' || PAGE === 'home' || FRAME) return;
  authModal().then(() => toast('Tersambung kembali', 'ok'));
});

// ---------------------------------------------------------------- halaman
function startPage(name) {
  useCss('app');
  if (name === 'admin') {
    mount('blank');
    const h = document.createElement('header');
    h.className = 'topbar'; h.id = 'topbar'; h.setAttribute('data-mounted', '');
    const m = document.createElement('main');
    m.className = 'dash admin'; m.id = 'admin'; m.setAttribute('data-mounted', '');
    document.body.prepend(h, m);
    document.body.className = 'ui admin-page';
    load('gas/admin');
    return;
  }
  mount(name);
  load(name === 'home' ? 'landing' : name);
}

async function needUser(next) {
  spinner('Memuat akun…');
  let user = null;
  try { user = await session.init(); } catch (e) {
    screen(`<div class="gas-loading"><p>${esc(e.message)}</p><button type="button" class="b" id="retry">Coba lagi</button></div>`);
    document.getElementById('retry').onclick = () => needUser(next);
    return;
  }
  if (user) { next(user); return; }
  const host = screen('');
  authPage(host, {
    note: PAGE === 'admin' ? 'Masuk dengan akun admin.' : '',
    tab: platform.query().get('daftar') ? 'register' : 'login',
    onDone: (u) => next(u),
  });
}

function denied() {
  screen(`<div class="auth-wrap"><div class="auth-card"><a class="logo" href="index.html">${brandHTML()}</a>
    <h1>Khusus admin</h1><p class="muted">Akun ini tidak memiliki akses ke panel admin.</p>
    <a class="b b-block" href="dashboard.html">Ke Dashboard</a></div></div>${footerHTML()}`);
}

// Log pengunjung web: satu panggilan per halaman. Pratinjau di dalam iframe tidak dicatat,
// kunjungan undangan tamu dicatat lewat trackView.
function logPageVisit() {
  if (FRAME || PAGE === 'invite') return;
  try { store.logVisit(PAGE, ''); } catch (e) { /* abaikan */ }
}

function run() {
  logPageVisit();
  if (PAGE === 'invite') {
    useCss('inv');
    mount('invite');
    load('invitation');
    return;
  }
  if (PAGE === 'demo') {
    BOOT.params = { demo: '1', theme: (BOOT.params || {}).theme || 'sakura-blush' };
    useCss('inv');
    mount('invite');
    load('invitation');
    return;
  }
  if (PAGE === 'home') {
    startPage('home');
    // Tombol sekunder di nav: "Masuk" untuk tamu, "Dashboard" (+ "Admin") untuk yang sudah masuk.
    const ghost = document.querySelector('.l-nav-cta .b-ghost');
    const asGuest = () => { if (ghost) { ghost.textContent = 'Masuk'; ghost.setAttribute('href', 'masuk.html'); } };
    if (session.hasToken()) {
      session.init().then((u) => {
        if (!u) { asGuest(); return; }
        const cta = document.getElementById('navCta');
        if (cta) { cta.textContent = store.listInvitations().length ? 'Lanjutkan mengedit' : 'Buat undangan'; }
        if (ghost && session.isAdmin() && !document.getElementById('navAdmin')) {
          ghost.insertAdjacentHTML('beforebegin', '<a class="b b-sm b-ghost" id="navAdmin" href="admin.html">Admin</a>');
        }
      }).catch(asGuest);
    } else asGuest();
    return;
  }
  if (PAGE === 'masuk') {
    needUser(() => { platform.replaceUrl('dashboard'); startPage('dashboard'); });
    return;
  }
  if (PAGE === 'admin') {
    needUser((u) => { if (u.role === 'admin') startPage('admin'); else denied(); });
    return;
  }
  // builder / dashboard
  needUser(() => startPage(PAGE));
}

try { run(); } catch (e) {
  console.error(e);
  screen(`<div class="gas-loading"><p>Halaman gagal dimuat: ${esc(e.message)}</p></div>`);
}
return {  };
});
__def('gas/platform', function (__req) {
// Lapisan platform untuk Cloudflare Pages + D1 SQLite.
const BOOT = window.BOOT || { page: 'home', params: {}, settings: {}, plans: {}, themes: {} };
const TOKEN_KEY = 'nk:token';

// ---------------------------------------------------------------- token sesi
const mem = {};
const tokenStore = {
  get() { try { return localStorage.getItem(TOKEN_KEY) || mem.t || ''; } catch { return mem.t || ''; } },
  set(t) { mem.t = t; try { localStorage.setItem(TOKEN_KEY, t); } catch { /* mode privat */ } },
  clear() { mem.t = ''; try { localStorage.removeItem(TOKEN_KEY); } catch { /* abaikan */ } },
};

// ---------------------------------------------------------------- panggilan server
class ApiError extends Error {
  constructor(message, code = '') { super(message); this.code = code; }
}
let onAuthLost = null;
const setAuthLostHandler = (fn) => { onAuthLost = fn; };

async function api(action, payload = {}) {
  const token = tokenStore.get();
  const headers = { 'content-type': 'application/json' };
  if (token) headers.authorization = 'Bearer ' + token;
  let resp;
  try {
    resp = await fetch('/api', {
      method: 'POST',
      headers,
      body: JSON.stringify({ action, payload: payload || {} }),
    });
  } catch (err) {
    console.error('[server]', action, err);
    throw new ApiError('Koneksi terputus. Periksa internet Anda lalu coba lagi.', 'network');
  }
  let res;
  try { res = await resp.json(); } catch { throw new ApiError('Respons server tidak valid.'); }
  if (res && res.ok) return res.data;
  const e = new ApiError((res && res.error) || 'Terjadi kesalahan.', (res && res.code) || '');
  if (e.code === 'auth') { tokenStore.clear(); if (onAuthLost) onAuthLost(e); }
  throw e;
}

async function uploadMediaFile(blob, meta = {}) {
  const token = tokenStore.get();
  const fd = new FormData();
  const audio = /^audio\//.test(blob.type) || /\.mp3$/i.test(meta.name || '');
  fd.append('file', blob, meta.name || (audio ? 'music.mp3' : 'image.webp'));
  fd.append('kind', audio ? 'audio' : 'image');
  fd.append('name', meta.name || '');
  fd.append('invitationId', meta.invitationId || '');
  let resp;
  try {
    resp = await fetch('/api/media', {
      method: 'POST',
      headers: token ? { authorization: 'Bearer ' + token } : {},
      body: fd,
    });
  } catch (err) {
    console.error('[media-upload]', err);
    throw new ApiError('Koneksi terputus saat mengunggah media.', 'network');
  }
  let res;
  try { res = await resp.json(); } catch { throw new ApiError('Respons unggah tidak valid.'); }
  if (res && res.ok) return res.data;
  const e = new ApiError((res && res.error) || 'Gagal mengunggah media.', (res && res.code) || '');
  if (e.code === 'auth') { tokenStore.clear(); if (onAuthLost) onAuthLost(e); }
  throw e;
}

// ---------------------------------------------------------------- URL & navigasi
const HTML_PAGE = {
  'index.html': 'home',
  'builder.html': 'builder',
  'dashboard.html': 'dashboard',
  'undangan.html': 'invite',
  'admin.html': 'admin',
  'masuk.html': 'masuk',
};

function pageUrl(page, params = {}) {
  const rest = { ...params };
  const hash = rest.h ? '#' + rest.h : '';
  delete rest.h;
  let path = '/';
  if (page === 'invite') {
    const slug = rest.u || rest.id || '';
    delete rest.u; delete rest.id;
    path = slug ? '/' + encodeURIComponent(slug) : '/undangan';
  } else if (page && page !== 'home') {
    path = '/' + page;
  }
  const q = new URLSearchParams();
  Object.entries(rest).forEach(([k, v]) => { if (v !== undefined && v !== null && v !== '') q.set(k, v); });
  const s = q.toString();
  return path + (s ? '?' + s : '') + hash;
}

function mapHref(raw) {
  const m = /^(?:\.\/)?([a-z]+\.html)(\?[^#]*)?(#.*)?$/i.exec(raw || '');
  if (!m || !HTML_PAGE[m[1].toLowerCase()]) return null;
  const params = Object.fromEntries(new URLSearchParams((m[2] || '').slice(1)));
  if (m[3] && m[3].length > 1) params.h = m[3].slice(1);
  return pageUrl(HTML_PAGE[m[1].toLowerCase()], params);
}

const cleanBase = () => {
  const b = String((BOOT.settings && BOOT.settings.publicBaseUrl) || '').trim();
  return /^https:\/\//.test(b) ? b.replace(/\/?$/, '/') : '';
};

const platform = {
  kind: 'cf',
  BOOT,
  query: () => {
    const q = new URLSearchParams(location.search);
    Object.entries(BOOT.params || {}).forEach(([k, v]) => { if (!q.has(k) && v !== undefined && v !== null) q.set(k, String(v)); });
    return q;
  },
  hash: () => location.hash.replace(/^#/, '') || String((BOOT.params && BOOT.params.h) || ''),
  href: (page, params) => pageUrl(page, params),
  go(page, params) { location.href = pageUrl(page, params); },
  goUrl(url) { location.href = url; },
  replaceUrl(page, params) {
    const url = pageUrl(page, params);
    BOOT.params = { ...(params || {}) };
    try { history.replaceState(null, '', url); } catch { /* abaikan */ }
  },
  slug: () => String((BOOT.params && (BOOT.params.u || BOOT.params.id)) || '').toLowerCase(),
  inviteUrl(slug, guest) {
    const base = cleanBase() || (location.origin + '/');
    return base + encodeURIComponent(slug) + (guest ? '?' + new URLSearchParams({ to: guest }) : '');
  },
  slugPrefix() {
    const base = cleanBase() || (location.origin + '/');
    return base.replace(/^https?:\/\//, '');
  },
  prodUrl: null,
  mapHref,
  loadFrame(iframe, params) {
    const q = new URLSearchParams();
    Object.entries(params || {}).forEach(([k, v]) => { if (v !== undefined && v !== null && v !== '') q.set(k, String(v)); });
    iframe.src = '/_preview' + (q.toString() ? '?' + q.toString() : '');
  },
  msgTarget: () => location.origin,
};
return { BOOT, tokenStore, ApiError, setAuthLostHandler, api, uploadMediaFile, mapHref, platform };
});
__def('gas/serverconfig', function (__req) {
// Menerapkan pengaturan dari server (sheet Settings) ke modul klien:
// nama merek, harga & fitur paket, tier/visibilitas tema. Dipanggil saat boot dan setelah admin menyimpan.
const { APP, PLANS } = __req('config');
const { THEMES, CATEGORIES } = __req('themes');
const { BOOT } = __req('gas/platform');
const { normFeatures } = __req('gas/store');

// Semua tema (termasuk yang disembunyikan admin) beserta tier bawaannya.
const ALL_THEMES = THEMES.slice();
const DEFAULT_TIER = Object.fromEntries(ALL_THEMES.map((t) => [t.id, t.tier]));
const defaultTier = (id) => DEFAULT_TIER[id] || 'premium';

function applyServerConfig(cfg = BOOT) {
  const s = cfg.settings || {};
  if (s.brandName) APP.name = s.brandName;
  if (s.tagline) APP.tagline = s.tagline;
  // Kontak admin & catatan hak cipta di footer (Admin -> Pengaturan -> Kontak & footer).
  const c = APP.contact || (APP.contact = {});
  if (s.contactName !== undefined) c.name = s.contactName || '';
  if (s.contactWhatsApp !== undefined) c.whatsapp = s.contactWhatsApp || '';
  if (s.contactEmail !== undefined) c.email = s.contactEmail || '';
  if (s.footerNote !== undefined) c.note = s.footerNote || '';
  Object.entries(cfg.plans || {}).forEach(([id, p]) => {
    PLANS[id] = Object.assign(PLANS[id] || {}, p, { features: normFeatures(p.features || {}) });
  });
  const tc = cfg.themes || {};
  ALL_THEMES.forEach((t) => {
    const c = tc[t.id] || {};
    t.tier = c.tier === 'free' || c.tier === 'premium' ? c.tier : DEFAULT_TIER[t.id];
    t.hidden = !!c.hidden;
  });
  THEMES.splice(0, THEMES.length, ...ALL_THEMES.filter((t) => !t.hidden));
  CATEGORIES.splice(0, CATEGORIES.length, 'Semua', ...new Set(THEMES.map((t) => t.category)));
}
return { ALL_THEMES, defaultTier, applyServerConfig };
});
__def('gas/store', function (__req) {
// Lapisan data versi Google Apps Script + Spreadsheet.
// API-nya sama dengan ../store.js (builder, dashboard & undangan tidak perlu tahu bedanya):
// pembacaan dilayani dari cache di memori (diisi oleh `bootstrap`), penulisan langsung masuk cache
// lalu dikirim ke server secara asinkron (digabung & diulang bila koneksi putus).
const { APP, PLANS, sampleInvitation } = __req('config');
const { slugify } = __req('util');
const { api, uploadMediaFile, tokenStore, BOOT } = __req('gas/platform');

const S = { user: null, invitations: {}, rsvps: {}, views: {}, payments: [], ready: false };
const listeners = new Set();
const emit = (key, detail) => listeners.forEach((fn) => { try { fn(key, detail); } catch (e) { console.error(e); } });
const saveListeners = new Set();
let saveState = 'saved';
const setSaveState = (st, msg = '') => { saveState = st; saveListeners.forEach((fn) => { try { fn(st, msg); } catch (e) { console.error(e); } }); };

const ls = {
  get(k) { try { return JSON.parse(localStorage.getItem('nk:' + k)); } catch { return null; } },
  set(k, v) { try { localStorage.setItem('nk:' + k, JSON.stringify(v)); } catch { /* abaikan */ } },
};
const visitorId = () => {
  let v = ls.get('visitor');
  if (!v) { v = Math.random().toString(36).slice(2) + Date.now().toString(36); ls.set('visitor', v); }
  return v;
};
// Info perangkat untuk log pengunjung (diurai di server). Sumber kunjungan: ?src= / utm_source / referrer luar.
const clientInfo = () => {
  const q = BOOT.params || {};
  let source = q.utm_source || q.src || q.ref || '';
  if (!source) {
    try { const r = document.referrer; if (r && !/script\.google|googleusercontent|localhost|127\.0\.0\.1/.test(r)) source = r; } catch { /* abaikan */ }
  }
  let scr = '';
  try { scr = `${screen.width}x${screen.height}`; } catch { /* abaikan */ }
  return { ua: navigator.userAgent || '', lang: navigator.language || '', screen: scr, source: String(source).slice(0, 160) };
};

// Server memakai -1 untuk "tanpa batas"; di klien menjadi Infinity.
const INF_KEYS = ['maxGallery', 'maxGuests', 'maxInvitations'];
function normFeatures(f = {}) {
  const o = { ...f };
  INF_KEYS.forEach((k) => { if (k in o && Number(o[k]) === -1) o[k] = Infinity; });
  return o;
}

// Field yang ditentukan server (paket, status, slug final).
const SERVER_FIELDS = ['slug', 'status', 'plan', 'planExpiresAt', 'createdAt'];
const lastSaved = {};
const remember = (inv, themeId) => { lastSaved[inv.id] = { slug: inv.slug, status: inv.status, themeId: themeId || inv.themeId }; };

function apply(d) {
  S.user = d.user || null;
  const next = {};
  (d.invitations || []).forEach((srv) => {
    const cur = S.invitations[srv.id];
    if (cur) {
      // Pertahankan objek yang sedang diedit; ambil hanya field milik server.
      const busy = queue.has(srv.id);
      SERVER_FIELDS.forEach((k) => { if (!busy || (k !== 'slug' && k !== 'status')) cur[k] = srv[k]; });
      next[srv.id] = cur;
    } else next[srv.id] = srv;
    remember(srv);
  });
  S.invitations = next;
  S.rsvps = d.rsvps || {};
  S.views = d.views || {};
  S.payments = d.payments || [];
  S.ready = true;
}

// ---------------------------------------------------------------- sesi & akun
const session = {
  get user() { return S.user; },
  get ready() { return S.ready; },
  isAdmin: () => !!S.user && S.user.role === 'admin',
  hasToken: () => !!tokenStore.get(),
  async init() {
    if (!tokenStore.get()) return null;
    try { apply(await api('bootstrap')); } catch (e) { if (e.code === 'auth') return null; throw e; }
    return S.user;
  },
  async login(p) {
    const r = await api('login', p);
    tokenStore.set(r.token);
    apply(await api('bootstrap'));
    emit('account');
    return r;
  },
  async register(p) {
    const r = await api('register', p);
    tokenStore.set(r.token);
    apply(await api('bootstrap'));
    emit('account');
    return r;
  },
  async logout() {
    await flush();
    try { await api('logout'); } catch { /* token tetap dihapus */ }
    tokenStore.clear();
    S.user = null; S.invitations = {}; S.ready = false;
  },
  async refresh() {
    apply(await api('bootstrap'));
    emit('account');
    emit('invitations');
    Object.keys(S.invitations).forEach((id) => emit('invitation:' + id));
  },
  payments: () => S.payments,
  async refreshPayments() { S.payments = await api('myPayments'); return S.payments; },
};

// ---------------------------------------------------------------- antrean simpan
const queue = new Map();
let timer = null, inflight = null, retryMs = 0, lastError = '';
function schedule(ms = 700) {
  clearTimeout(timer);
  timer = setTimeout(() => { flush(); }, ms);
  setSaveState('saving');
}
async function flush() {
  clearTimeout(timer);
  if (inflight) await inflight;
  if (!queue.size) return;
  const items = [...queue.values()];
  queue.clear();
  inflight = (async () => {
    for (const inv of items) {
      const snap = JSON.parse(JSON.stringify(inv));
      try {
        const r = await api('saveInvitation', { invitation: snap });
        if (!queue.has(inv.id)) { inv.slug = r.slug; inv.status = r.status; }
        inv.plan = r.plan;
        inv.planExpiresAt = r.planExpiresAt;
        remember(r, snap.themeId);
        retryMs = 0; lastError = '';
        emit('invitation:' + inv.id, { saved: true });
      } catch (e) {
        if (e.code === 'network' || e.code === 'offline') {
          if (!queue.has(inv.id)) queue.set(inv.id, inv);
          retryMs = Math.min(30000, (retryMs || 2000) * 2);
          lastError = 'Belum tersimpan — mencoba lagi…';
        } else {
          // Ditolak server (slug dipakai, tema premium, masa aktif habis): kembalikan field yang ditolak.
          const prev = lastSaved[inv.id];
          if (prev) {
            if (e.code === 'slug_taken') inv.slug = prev.slug;
            if (inv.status !== prev.status) inv.status = prev.status;
          }
          if (e.code === 'premium_theme' && prev && prev.themeId) inv.themeId = prev.themeId;
          lastError = e.message;
          emit('save-error', { id: inv.id, error: e });
          emit('invitation:' + inv.id, { rejected: true });
        }
      }
    }
  })();
  try { await inflight; } finally { inflight = null; }
  if (queue.size) schedule(retryMs || 700);
  else setSaveState(lastError ? 'error' : 'saved', lastError);
  if (retryMs && queue.size) setSaveState('error', lastError);
}
window.addEventListener('beforeunload', (e) => {
  if (queue.size || inflight) { flush(); e.preventDefault(); e.returnValue = ''; }
});

// ---------------------------------------------------------------- cek slug ke server
const slugCache = new Map();
const SLUG_RE = /^[a-z0-9](?:[a-z0-9-]{1,38}[a-z0-9])$/;

const store = {
  remote: true,
  logout: () => session.logout(),
  // ---------- Akun ----------
  getAccount() {
    const u = S.user || {};
    return {
      id: u.id || '', name: u.name || 'Tamu', email: u.email || '', role: u.role || 'user', phone: u.phone || '',
      plan: u.vendorPlan || null, planExpiresAt: u.vendorExpiresAt || null, brandName: u.brandName || '',
    };
  },
  saveAccount(a) {
    if (!S.user) return;
    const patch = {};
    ['name', 'brandName', 'phone'].forEach((k) => { if (a[k] !== undefined && a[k] !== (S.user[k] || '')) patch[k] = a[k]; });
    if (!Object.keys(patch).length) return;
    Object.assign(S.user, patch);
    api('updateProfile', patch).then((u) => { Object.assign(S.user, u); }).catch((e) => emit('save-error', { error: e }));
  },

  // ---------- Undangan ----------
  listInvitations() { return Object.values(S.invitations).sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0)); },
  getInvitation(id) { return S.invitations[id] || null; },
  getBySlug(slug) { return this.listInvitations().find((i) => i.slug === slug) || null; },
  saveInvitation(inv) {
    if (!inv || !inv.id) return;
    inv.updatedAt = Date.now();
    S.invitations[inv.id] = inv;
    queue.set(inv.id, inv);
    schedule();
  },
  async deleteInvitation(id) {
    queue.delete(id);
    await api('deleteInvitation', { id });
    const inv = S.invitations[id];
    delete S.invitations[id];
    if (this.getActiveId() === id) ls.set('activeId', null);
    emit('invitations');
    return inv;
  },
  async createInvitation({ themeId = 'sakura-blush', slug = '' } = {}) {
    await flush();
    const data = sampleInvitation(themeId);
    ['id', 'slug', 'status', 'plan', 'planExpiresAt', 'createdAt', 'updatedAt'].forEach((k) => delete data[k]);
    const inv = await api('createInvitation', { data, slug: slug || 'andi-siti' });
    S.invitations[inv.id] = inv;
    remember(inv);
    emit('invitations');
    return inv;
  },
  isSlugAvailable(slug, exceptId) {
    if (!SLUG_RE.test(slug) || APP.reservedSlugs.includes(slug)) return false;
    if (this.listInvitations().some((i) => i.slug === slug && i.id !== exceptId)) return false;
    const c = slugCache.get(slug + '|' + exceptId);
    return c === undefined ? true : c;
  },
  // Cek ketersediaan alamat ke server (seluruh pengguna).
  async checkSlug(slug, exceptId) {
    if (!this.isSlugAvailable(slug, exceptId)) return false;
    const k = slug + '|' + exceptId;
    if (slugCache.has(k)) return slugCache.get(k);
    try {
      const r = await api('checkSlug', { slug, exceptId });
      slugCache.set(k, !!r.available);
      setTimeout(() => slugCache.delete(k), 60000);
      return !!r.available;
    } catch { return true; }
  },
  uniqueSlug(s, exceptId) {
    const base = slugify(s) || 'undangan';
    let x = base.length < 3 ? base + '-ku' : base;
    let n = 2;
    while (!this.isSlugAvailable(x, exceptId)) x = `${base}-${n++}`;
    return x;
  },
  getActiveId() { return ls.get('activeId'); },
  setActiveId(id) { ls.set('activeId', id); },
  onSaveState(fn) { saveListeners.add(fn); fn(saveState, lastError); },
  pending: () => queue.size > 0 || !!inflight,
  flushNow: () => flush(),

  // ---------- RSVP & ucapan ----------
  listRsvp(invId) { return S.rsvps[invId] || []; },
  async addRsvp(invId, d) {
    const pub = publicCache[invId] || S.invitations[invId];
    const entry = await api('addRsvp', { slug: pub ? pub.slug : '', name: d.name, attendance: d.attendance, pax: d.pax, message: d.message, website: d.website || '' });
    if (S.rsvps[invId]) S.rsvps[invId].unshift(entry);
    return entry;
  },
  updateRsvp(invId, id, patch) {
    const r = (S.rsvps[invId] || []).find((x) => x.id === id);
    if (!r) return Promise.resolve();
    Object.assign(r, patch);
    if ('hidden' in patch) {
      return api('setRsvpHidden', { id, hidden: !!patch.hidden }).catch((e) => { r.hidden = !patch.hidden; emit('save-error', { error: e }); emit('rsvp:' + invId); });
    }
    return Promise.resolve();
  },
  deleteRsvp(invId, id) {
    const list = S.rsvps[invId] || [];
    const i = list.findIndex((x) => x.id === id);
    if (i < 0) return Promise.resolve();
    const [r] = list.splice(i, 1);
    return api('deleteRsvp', { id }).catch((e) => { list.splice(i, 0, r); emit('save-error', { error: e }); emit('rsvp:' + invId); });
  },

  // ---------- Analitik ----------
  trackView(invId, guest) {
    const pub = publicCache[invId];
    if (!pub || pub.status !== 'published') return;
    api('trackView', { slug: pub.slug, guest: guest || '', visitor: visitorId(), ...clientInfo() }).catch(() => {});
  },
  getViews(invId) { return S.views[invId] || { total: 0, days: {}, guests: {} }; },

  // ---------- Log pengunjung web (dibaca admin di tab Pengunjung) ----------
  logVisit(page, path = '') {
    if (BOOT.settings && BOOT.settings.visitLogEnabled === false) return;
    api('logVisit', { page, path, visitor: visitorId(), ...clientInfo() }).catch(() => {});
  },

  // ---------- Ulasan pengunjung (rating, komentar, balasan admin) ----------
  async getReviews(offset = 0) {
    if (!offset && BOOT.reviews) { const r = BOOT.reviews; BOOT.reviews = null; return r; }
    return api('getReviews', { offset });
  },
  addReview(d) { return api('addReview', { ...d, visitor: visitorId() }); },

  // Perubahan dari luar: RSVP baru dari tamu (diperiksa berkala), pembaruan paket, dsb.
  onExternalChange(fn) {
    listeners.add(fn);
    startPolling();
  },

  // ---------- Halaman tamu ----------
  async loadPublic(slug) {
    let res = null;
    const b = BOOT.invite;
    if (b && String((BOOT.params || {}).u || '').toLowerCase() === slug) res = b;
    const ownerMayView = res && (res.draft === true && !res.invitation || res.expired) && tokenStore.get();
    if (!res || ownerMayView) {
      try { res = await api('getPublicInvitation', { slug }); } catch (e) { if (!res) throw e; }
    }
    if (!res || !res.invitation) return { notFound: !!(!res || res.notFound), draft: !!(res && res.draft), expired: !!(res && res.expired) };
    const inv = res.invitation;
    publicCache[inv.id] = inv;
    const plan = PLANS[res.ent.planId] || PLANS.free;
    const ent = { ...res.ent, plan, features: normFeatures(res.ent.features) };
    return { inv, ent, wishes: res.wishes || [], draft: !!res.draft };
  },
};
const publicCache = {};

let pollTimer = null;
function startPolling() {
  if (pollTimer || !tokenStore.get()) return;
  const tick = async () => {
    if (document.hidden || !S.user) return;
    try {
      const a = await api('activity');
      Object.keys(a.rsvps || {}).forEach((id) => {
        const before = (S.rsvps[id] || []).map((r) => r.id + (r.hidden ? 'h' : '')).join();
        const after = a.rsvps[id].map((r) => r.id + (r.hidden ? 'h' : '')).join();
        S.rsvps[id] = a.rsvps[id];
        if (before !== after) emit('rsvp:' + id);
      });
      Object.keys(a.views || {}).forEach((id) => {
        const changed = (S.views[id] || {}).total !== a.views[id].total;
        S.views[id] = a.views[id];
        if (changed) emit('views:' + id);
      });
    } catch { /* coba lagi di putaran berikutnya */ }
  };
  pollTimer = setInterval(tick, 60000);
}

// Hak fitur efektif (logika sama dengan server: entitlementsFor_ di Code.gs).
function entitlements(inv, account = store.getAccount()) {
  const now = Date.now();
  if (account && account.plan && PLANS[account.plan] && account.planExpiresAt > now) {
    const plan = PLANS[account.plan];
    return { planId: plan.id, plan, features: plan.features, expired: false, expiresAt: account.planExpiresAt, vendor: true, brand: plan.features.whiteLabel ? account.brandName || '' : '' };
  }
  const planId = inv && PLANS[inv.plan] && PLANS[inv.plan].target === 'b2c' ? inv.plan : 'free';
  const plan = PLANS[planId];
  const expiresAt = (inv && inv.planExpiresAt) || null;
  return { planId, plan, features: plan.features, expired: !!expiresAt && expiresAt < now, expiresAt, vendor: false, brand: '' };
}

function quota(account = store.getAccount()) {
  const e = entitlements(null, account);
  const list = store.listInvitations();
  if (e.vendor) return { vendor: true, used: list.length, max: e.features.maxInvitations, plan: e.plan };
  const used = list.filter((i) => !i.plan || i.plan === 'free').length;
  const max = Number((BOOT.settings || {}).maxFreeInvitations);
  return { vendor: false, used, max: Number.isFinite(max) ? max : 1, plan: PLANS.free };
}

// ---------------------------------------------------------------- media (Cloudflare D1 / R2)
const isId = (v) => typeof v === 'string' && (v.startsWith('cf:') || v.startsWith('gd:'));
const driveImageUrl = (fid) => `/media/${encodeURIComponent(fid)}`;
const driveThumbUrl = (fid) => `/media/${encodeURIComponent(fid)}`;

function blobToBase64(blob) {
  return new Promise((res, rej) => {
    const r = new FileReader();
    r.onload = () => res(String(r.result).split(',')[1] || '');
    r.onerror = () => rej(r.error);
    r.readAsDataURL(blob);
  });
}

const media = {
  isId,
  async put(blob, meta = {}) {
    const r = await uploadMediaFile(blob, {
      name: meta.name || '',
      invitationId: meta.invitationId || store.getActiveId() || '',
    });
    return r.id;
  },
  async get() { return null; },
  async del(id) {
    if (!isId(id)) return;
    api('deleteMedia', { id }).catch(() => {});
  },
  async preload() { return; },
  url(v) {
    if (!v) return '';
    if (isId(v)) return `/media/${encodeURIComponent(v)}`;
    return v;
  },
};

function mediaIdsOf(inv) {
  if (!inv) return [];
  return [
    inv.coverPhoto, inv.qris,
    inv.couple && inv.couple.groom && inv.couple.groom.photo,
    inv.couple && inv.couple.bride && inv.couple.bride.photo,
    inv.music && inv.music.customId,
    ...(inv.gallery || []),
  ].filter(isId);
}
return { normFeatures, session, store, entitlements, quota, driveImageUrl, driveThumbUrl, blobToBase64, media, mediaIdsOf };
});
__def('gas/upgrade', function (__req) {
// Pembayaran paket (versi Apps Script): QRIS GoPay Merchant (nominal otomatis) & kirim ke nomor GoPay.
// Alur: pilih paket -> server membuat tagihan (nominal + kode unik) -> pelanggan bayar -> unggah bukti
// -> status "menunggu verifikasi" -> admin menyetujui di panel Admin -> paket aktif.
// QRIS statis tidak punya notifikasi otomatis (webhook), jadi verifikasi dilakukan manual oleh admin.
const { PLANS, FEATURE_ROWS } = __req('config');
const { esc, rupiah, copyText, toast } = __req('util');
const { IC } = __req('icons');
const { qrSVG, qrisWithAmount, qrisInfo } = __req('qr');
const { compressImage, isImageFile } = __req('media');
const { pickFiles } = __req('ui');
const { api, BOOT } = __req('gas/platform');
const { session, store, blobToBase64 } = __req('gas/store');

const S = () => BOOT.settings || {};
const STATUS = {
  pending: ['Menunggu pembayaran', 'warn'], waiting: ['Menunggu verifikasi', 'brand'], paid: ['Lunas', 'ok'],
  rejected: ['Ditolak', 'err'], cancelled: ['Dibatalkan', ''], expired: ['Kedaluwarsa', ''],
};
const statusBadge = (st) => { const [t, c] = STATUS[st] || [st, '']; return `<span class="badge ${c}">${esc(t)}</span>`; };
const fmtGopay = (n) => String(n || '').replace(/^(\d{4})(\d{4})(\d+)$/, '$1-$2-$3');
const fmtTime = (ts) => new Date(ts).toLocaleString('id-ID', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });

function qrisFor(amount) {
  const s = S();
  if (!s.qrisPayload) return null;
  let payload = s.qrisPayload;
  let dynamic = false;
  if (s.qrisDynamic !== false && amount > 0) {
    try { payload = qrisWithAmount(s.qrisPayload, amount); dynamic = true; } catch (e) { console.warn('QRIS dinamis gagal', e); }
  }
  let info = {};
  try { info = qrisInfo(payload); } catch { info = {}; }
  return { payload, dynamic, info };
}

async function downloadQR(payload, name) {
  const svg = qrSVG(payload, { ecl: 'M', margin: 4 });
  const img = new Image();
  img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  await img.decode();
  const c = document.createElement('canvas');
  c.width = c.height = 900;
  const g = c.getContext('2d');
  g.imageSmoothingEnabled = false;
  g.fillStyle = '#fff';
  g.fillRect(0, 0, 900, 900);
  g.drawImage(img, 0, 0, 900, 900);
  const blob = await new Promise((r) => c.toBlob(r, 'image/png'));
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = name;
  document.body.appendChild(a);
  a.click();
  setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 2000);
}

// Buka modal pembelian paket. Signature sama dengan ../upgrade.js (prototipe).
function openUpgrade({ target = 'b2c', reason = '', preselect = null, onPaid, invitationId = null, order = null } = {}) {
  const plans = Object.values(PLANS).filter((p) => p.target === target && p.price > 0 && p.active !== false);
  if (!plans.length && !order) { toast('Belum ada paket yang dijual. Hubungi admin.', 'err'); return; }
  let plan = plans.find((p) => p.id === preselect) || plans.find((p) => p.badge) || plans[0];
  let step = order ? 'pay' : 'plan';
  let pay = order || null;
  let method = 'qris';
  let proof = null; // { blob, url, size }
  let busy = false, err = '', paidFired = false;
  let tick = null, poll = null;
  const invId = invitationId || store.getActiveId();

  const m = document.createElement('div');
  m.className = 'modal open';
  document.body.appendChild(m);
  const onKey = (e) => { if (e.key === 'Escape' && !busy) close(); };
  document.addEventListener('keydown', onKey);
  function close() {
    clearInterval(tick); clearInterval(poll);
    if (proof) URL.revokeObjectURL(proof.url);
    m.remove();
    document.removeEventListener('keydown', onKey);
  }
  if (pay) plan = PLANS[pay.planId] || { id: pay.planId, name: pay.planName, price: pay.baseAmount, period: '', features: {} };

  const qris = () => qrisFor(pay.amount);
  const hasQris = () => !!S().qrisPayload;
  const hasGopay = () => !!S().gopayNumber;

  function planStep() {
    return (reason ? `<p class="up-reason">${IC.lock}<span>${esc(reason)}</span></p>` : '') +
      `<div class="up-plans">${plans.map((p) => `<button type="button" class="up-plan${p.id === plan.id ? ' on' : ''}" data-plan="${p.id}">${p.badge ? `<span class="badge">${esc(p.badge)}</span>` : ''}<b>${esc(p.name)}</b><span class="up-price">${rupiah(p.price)}</span><small>${esc(p.period)}</small><span class="up-blurb">${esc(p.blurb)}</span></button>`).join('')}</div>` +
      `<ul class="feat-list">${FEATURE_ROWS.map(([l, f]) => { const v = f(plan.features); return `<li class="${v === false ? 'off' : ''}">${v === false ? IC.x : IC.check}<span>${esc(l)}${typeof v === 'string' ? `: <b>${esc(v)}</b>` : ''}</span></li>`; }).join('')}</ul>` +
      `<div class="pay-via">${hasQris() ? '<span>QRIS</span>' : ''}${hasGopay() ? '<span>GoPay</span>' : ''}<small>Bayar dari GoPay, OVO, DANA, ShopeePay, LinkAja atau m-banking apa pun</small></div>` +
      (err ? `<p class="form-err">${esc(err)}</p>` : '') +
      `<div class="modal-actions"><button type="button" class="b b-ghost" data-x="close">Nanti saja</button><button type="button" class="b" data-x="create"${busy ? ' disabled' : ''}>${busy ? 'Membuat tagihan…' : `Lanjut bayar — ${rupiah(plan.price)}`}</button></div>`;
  }

  function payStep() {
    const s = S();
    const q = hasQris() ? qris() : null;
    if (!hasQris() && method === 'qris') method = 'gopay';
    if (!hasGopay() && method === 'gopay') method = 'qris';
    const tabs = (hasQris() && hasGopay())
      ? `<div class="seg pay-tabs" role="tablist"><button type="button" role="tab" class="${method === 'qris' ? 'on' : ''}" data-m="qris" aria-selected="${method === 'qris'}">QRIS</button><button type="button" role="tab" class="${method === 'gopay' ? 'on' : ''}" data-m="gopay" aria-selected="${method === 'gopay'}">Kirim ke GoPay</button></div>` : '';
    const amountBox = `<div class="pay-amount"><small>Total bayar</small><b>${rupiah(pay.amount)}</b>
      <button type="button" class="b b-sm b-ghost" data-copy="${pay.amount}">${IC.copy}Salin nominal</button>
      ${pay.uniqueCode ? `<span class="hint">Termasuk kode unik <b>${pay.uniqueCode}</b> agar pembayaran Anda mudah dicocokkan. Bayar <b>tepat</b> sesuai nominal.</span>` : ''}</div>`;
    let body;
    if (method === 'qris' && q) {
      body = `<div class="qr-box qr-real">${qrSVG(q.payload, { ecl: 'M', margin: 3, title: 'QRIS ' + (q.info.merchant || '') })}
          <span class="qr-merchant"><b>${esc(q.info.merchant || 'QRIS')}</b>${q.info.nmid ? ` · NMID ${esc(q.info.nmid)}` : ''}</span>
          <button type="button" class="b b-sm b-ghost" data-x="dlqr">${IC.download}Simpan gambar QR</button></div>
        <ol class="pay-steps"><li>Buka aplikasi <b>GoPay</b>, OVO, DANA, ShopeePay, LinkAja, atau m-banking.</li>
          <li>Pilih <b>Bayar / Scan QR</b>, pindai kode di atas${window.matchMedia('(max-width:700px)').matches ? ' (atau simpan gambar lalu unggah dari galeri)' : ''}.</li>
          <li>${q.dynamic ? `Nominal <b>${rupiah(pay.amount)}</b> terisi otomatis — periksa lalu bayar.` : `Masukkan nominal <b>${rupiah(pay.amount)}</b> lalu bayar.`}</li>
          <li>Simpan bukti/tangkapan layar transaksi, lalu konfirmasi di bawah.</li></ol>`;
    } else {
      body = `<div class="va-box"><small>Kirim ke nomor GoPay</small><b>${esc(fmtGopay(s.gopayNumber))}</b>${s.gopayName ? `<small>a.n. ${esc(s.gopayName)}</small>` : ''}
          <button type="button" class="b b-sm b-ghost" data-copy="${esc(s.gopayNumber)}">${IC.copy}Salin nomor</button></div>
        <ol class="pay-steps"><li>Buka <b>GoPay</b> → <b>Bayar</b> / <b>Transfer</b> → ke nomor HP di atas.</li>
          <li>Isi nominal <b>tepat ${rupiah(pay.amount)}</b>. Di catatan tulis <code>${esc(pay.orderId)}</code>.</li>
          <li>Dari e-wallet lain/bank, pilih <b>Top up / Transfer ke GoPay</b> dengan nomor yang sama (biaya admin ditanggung pengirim).</li>
          <li>Simpan bukti transfer, lalu konfirmasi di bawah.</li></ol>`;
    }
    const rej = pay.status === 'rejected' ? `<div class="notice err">${IC.x}<div><b>Konfirmasi sebelumnya ditolak</b>${esc(pay.adminNote || 'Pembayaran belum kami temukan. Periksa nominal & bukti, lalu kirim ulang.')}</div></div>` : '';
    const exp = pay.status === 'pending' || pay.status === 'rejected' ? `<p class="pay-timer">Selesaikan sebelum <b id="payTimer">--:--</b></p>` : '';
    return `<div class="pay-sum"><span>${esc(pay.planName || plan.name)}${pay.invitationSlug ? ` · /${esc(pay.invitationSlug)}` : ''}<br><small class="muted">Tagihan <code>${esc(pay.orderId)}</code></small></span>${statusBadge(pay.status)}</div>
      ${rej}${amountBox}${tabs}${body}${exp}
      <section class="pay-confirm"><h4>Sudah bayar? Konfirmasi di sini</h4>
        <div class="proof-pick">${proof ? `<img src="${proof.url}" alt="Bukti pembayaran"><div><b>Bukti terlampir</b><small>${Math.round(proof.size / 1024)} KB</small><button type="button" class="b b-sm b-ghost" data-x="proof">Ganti</button></div>` : `<button type="button" class="b b-sm b-soft" data-x="proof">${IC.upload}Unggah bukti / tangkapan layar</button><small>JPG/PNG, dikompres otomatis</small>`}</div>
        <label class="fl"><span>Nama pengirim di aplikasi <small>(${proof ? 'opsional' : 'wajib bila tanpa bukti'})</small></span><input class="inp" id="payerName" maxlength="80" autocomplete="name" value="${esc(pay.payerName || '')}" placeholder="mis. Andi Pratama"></label>
        <label class="fl"><span>Catatan <small>(opsional)</small></span><input class="inp" id="payNote" maxlength="300" value="${esc(pay.note || '')}" placeholder="mis. dibayar dari DANA pukul 10.15"></label>
        ${err ? `<p class="form-err">${esc(err)}</p>` : ''}
        <div class="modal-actions"><button type="button" class="b b-ghost" data-x="later">Bayar nanti</button>
          <button type="button" class="b" data-x="submit"${busy ? ' disabled' : ''}>${busy ? 'Mengirim…' : `${IC.check}Saya sudah bayar`}</button></div>
      </section>
      ${pay.status === 'pending' ? '<p class="center" style="margin-top:6px"><button type="button" class="linkish" data-x="cancel">Batalkan tagihan ini</button></p>' : ''}
      <p class="demo-note">${IC.shield}<span>${esc(s.paymentNote || 'Paket aktif setelah pembayaran diverifikasi admin.')}</span></p>`;
  }

  function waitStep() {
    const s = S();
    const msg = `Halo Admin ${s.brandName || ''}, saya sudah membayar tagihan ${pay.orderId} (${pay.planName}) sebesar ${rupiah(pay.amount)} via ${pay.method === 'gopay' ? 'GoPay' : 'QRIS'}. Mohon diverifikasi. Terima kasih.`;
    const wa = s.adminWhatsApp ? `https://wa.me/${encodeURIComponent(s.adminWhatsApp)}?text=${encodeURIComponent(msg)}` : '';
    return `<div class="pay-wait"><div class="pay-clock">${IC.refresh}</div>
        <p class="center"><b>Konfirmasi diterima.</b><br>Admin sedang memeriksa pembayaran <code>${esc(pay.orderId)}</code> sebesar <b>${rupiah(pay.amount)}</b>.
        Paket <b>${esc(pay.planName)}</b> aktif otomatis setelah disetujui — halaman ini memeriksa status setiap 15 detik.</p></div>
      <div class="modal-actions" style="justify-content:center">${wa ? `<a class="b b-soft" href="${wa}" target="_blank" rel="noopener">${IC.wa}Kabari admin via WhatsApp</a>` : ''}
        <button type="button" class="b b-ghost" data-x="check"${busy ? ' disabled' : ''}>${IC.refresh}Cek status</button>
        <button type="button" class="b b-ghost" data-x="close">Tutup</button></div>
      <p class="demo-note">${IC.shield}<span>Anda boleh menutup jendela ini. Status tagihan juga terlihat di Dashboard → Tagihan & pembayaran.</span></p>`;
  }

  function doneStep() {
    return `<div class="pay-ok">${IC.check}</div><p class="center">Pembayaran <code>${esc(pay.orderId)}</code> sudah diverifikasi.<br>Paket <b>${esc(pay.planName)}</b> aktif sekarang.</p>
      <div class="modal-actions" style="justify-content:center"><button type="button" class="b" data-x="close">Selesai</button></div>`;
  }

  const TITLES = { plan: target === 'b2b' ? 'Langganan Vendor / WO' : 'Pilih Paket Undangan', pay: 'Pembayaran', wait: 'Menunggu Verifikasi', done: 'Pembayaran Berhasil' };
  function render() {
    if (pay && step !== 'plan') {
      if (pay.status === 'paid') step = 'done';
      else if (pay.status === 'waiting') step = 'wait';
      else if (pay.status === 'cancelled' || pay.status === 'expired') step = 'gone';
      else step = 'pay';
    }
    const body = step === 'plan' ? planStep() : step === 'pay' ? payStep() : step === 'wait' ? waitStep() : step === 'done' ? doneStep()
      : `<p class="center">Tagihan <code>${esc(pay.orderId)}</code> ${pay.status === 'expired' ? 'sudah kedaluwarsa' : 'dibatalkan'}.</p><div class="modal-actions" style="justify-content:center"><button type="button" class="b" data-x="again">Buat tagihan baru</button></div>`;
    const title = TITLES[step] || 'Tagihan';
    m.innerHTML = `<div class="modal-card up-card pay-card" role="dialog" aria-modal="true" aria-label="${esc(title)}">
      <button type="button" class="modal-x" data-x="close" aria-label="Tutup">${IC.x}</button>
      <p class="up-step">${step === 'plan' ? 'Langkah 1 dari 2' : step === 'pay' ? 'Langkah 2 dari 2' : esc(S().brandName || '')}</p>
      <h3 class="modal-title">${esc(title)}</h3>${body}</div>`;
    clearInterval(tick);
    if (step === 'pay') {
      const upd = () => {
        const el = m.querySelector('#payTimer');
        if (!el) return;
        const left = Math.max(0, Math.floor((pay.expiresAt - Date.now()) / 1000));
        const h = Math.floor(left / 3600), mm = Math.floor((left % 3600) / 60), ss = left % 60;
        el.textContent = left ? `${h ? h + ' jam ' : ''}${String(mm).padStart(2, '0')}:${String(ss).padStart(2, '0')}` : 'waktu habis';
      };
      upd();
      tick = setInterval(upd, 1000);
    }
    clearInterval(poll);
    if (step === 'wait') poll = setInterval(() => { if (!document.hidden) check(true); }, 15000);
    if (step === 'done' && !paidFired) {
      paidFired = true;
      session.refresh().catch(() => {}).then(() => { if (onPaid) onPaid(pay.planId, { orderId: pay.orderId, method: pay.method }); });
    }
  }

  async function check(silent = false) {
    if (busy) return;
    busy = !silent;
    if (!silent) render();
    try { pay = await api('getPayment', { orderId: pay.orderId }); } catch (e) { if (!silent) toast(e.message, 'err'); }
    busy = false;
    render();
  }

  m.addEventListener('click', async (e) => {
    if (e.target === m) { if (!busy) close(); return; }
    const p = e.target.closest('[data-plan]');
    if (p && step === 'plan') { plan = PLANS[p.dataset.plan]; err = ''; render(); return; }
    const t = e.target.closest('[data-m]');
    if (t) { method = t.dataset.m; render(); return; }
    const c = e.target.closest('[data-copy]');
    if (c) { if (await copyText(c.dataset.copy)) toast('Disalin', 'ok', 1400); return; }
    const x = e.target.closest('[data-x]');
    if (!x || busy) return;
    const a = x.dataset.x;
    if (a === 'close' || a === 'later') {
      if (a === 'later') toast('Tagihan disimpan. Lanjutkan kapan saja dari Dashboard.', 'info', 3500);
      close();
    } else if (a === 'create' || a === 'again') {
      if (a === 'again') { step = 'plan'; pay = null; render(); return; }
      if (target === 'b2c' && !invId) { err = 'Buka undangan yang ingin di-upgrade terlebih dahulu.'; render(); return; }
      busy = true; err = ''; render();
      try {
        pay = await api('createPayment', { planId: plan.id, invitationId: target === 'b2c' ? invId : '' });
        step = 'pay';
        session.refreshPayments().catch(() => {});
      } catch (e2) { err = e2.message; }
      busy = false; render();
    } else if (a === 'dlqr') {
      const q = qris();
      if (q) downloadQR(q.payload, `QRIS-${pay.orderId}.png`).catch(() => toast('Gagal menyimpan gambar', 'err'));
    } else if (a === 'proof') {
      const [f] = await pickFiles({ accept: 'image/*' });
      if (!f) return;
      if (!isImageFile(f)) { toast('Pilih file gambar (JPG/PNG).', 'err'); return; }
      try {
        const r = await compressImage(f, { maxSide: 1400, maxBytes: 420 * 1024 });
        if (proof) URL.revokeObjectURL(proof.url);
        proof = { blob: r.blob, url: URL.createObjectURL(r.blob), size: r.size };
        err = ''; render();
      } catch { toast('Gambar gagal diproses. Coba file lain.', 'err'); }
    } else if (a === 'submit') {
      const payerName = (m.querySelector('#payerName') || {}).value || '';
      const note = (m.querySelector('#payNote') || {}).value || '';
      if (!proof && payerName.trim().length < 2) { err = 'Unggah bukti pembayaran atau isi nama pengirim.'; render(); return; }
      busy = true; err = ''; render();
      try {
        const payload = { orderId: pay.orderId, method, payerName, note };
        if (proof) { payload.proof = await blobToBase64(proof.blob); payload.proofMime = proof.blob.type || 'image/jpeg'; }
        pay = await api('submitPayment', payload);
        session.refreshPayments().catch(() => {});
        toast('Konfirmasi terkirim. Terima kasih!', 'ok');
      } catch (e2) { err = e2.message; }
      busy = false; render();
    } else if (a === 'check') check(false);
    else if (a === 'cancel') {
      busy = true; render();
      try { pay = await api('cancelPayment', { orderId: pay.orderId }); session.refreshPayments().catch(() => {}); } catch (e2) { toast(e2.message, 'err'); }
      busy = false; render();
    }
  });
  render();
}

// Lanjutkan tagihan yang sudah ada (dari daftar di Dashboard).
async function openPayment(orderId, { onPaid } = {}) {
  try {
    const pay = await api('getPayment', { orderId });
    openUpgrade({ target: pay.target, order: pay, onPaid });
  } catch (e) { toast(e.message, 'err'); }
}

// Kartu daftar tagihan di Dashboard.
function paymentsHTML() {
  const list = session.payments() || [];
  if (!list.length) return '';
  const rows = list.slice(0, 8).map((p) => `<tr><td><code>${esc(p.orderId)}</code><br><small class="muted">${fmtTime(p.createdAt)}</small></td>
    <td>${esc(p.planName)}${p.invitationSlug ? `<br><small class="muted">/${esc(p.invitationSlug)}</small>` : ''}</td>
    <td><b>${rupiah(p.amount)}</b></td><td>${statusBadge(p.status)}</td>
    <td class="acts">${['pending', 'waiting', 'rejected'].includes(p.status) ? `<button type="button" class="b b-sm${p.status === 'waiting' ? ' b-ghost' : ''}" data-act="pay-open" data-order="${esc(p.orderId)}">${p.status === 'waiting' ? 'Lihat' : 'Bayar'}</button>` : ''}</td></tr>`).join('');
  return `<section class="group pay-list"><div class="group-title"><span>${IC.zap} Tagihan & pembayaran</span><small>QRIS · GoPay</small></div>
    <div class="tbl-wrap"><table class="tbl"><thead><tr><th>Tagihan</th><th>Paket</th><th>Nominal</th><th>Status</th><th></th></tr></thead><tbody>${rows}</tbody></table></div></section>`;
}
return { statusBadge, qrisFor, openUpgrade, openPayment, paymentsHTML };
});
__req('gas/main');
})();
