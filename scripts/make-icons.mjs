// Génère les icônes de Skipper sans dépendance : PNG (16, 32, 48, 128) et logo SVG.
// Dessin : une touche de télécommande graphite, symbole « suivant » ambre, voyant allumé.
// Les formes sont décrites par champs de distance (SDF), ce qui donne un anticrénelage net à chaque taille.
import { deflateSync } from 'node:zlib';
import { mkdirSync, writeFileSync } from 'node:fs';

// ---------- Géométrie partagée (unités 0..1) ----------
const AMBER = [255, 176, 32];
const TILE_TOP = [62, 64, 71];
const TILE_BOTTOM = [26, 27, 30];
const RIM = [96, 99, 107];

// Symbole « suivant » : deux triangles et une barre, légèrement décalés à gauche pour le centrage optique.
const TRI_A = [[0.25, 0.31], [0.25, 0.69], [0.47, 0.5]];
const TRI_B = [[0.46, 0.31], [0.46, 0.69], [0.68, 0.5]];
const BAR = { x0: 0.685, y0: 0.31, x1: 0.765, y1: 0.69 };
const LED = { cx: 0.2, cy: 0.2, r: 0.045 };

// ---------- Champs de distance ----------
function sdRoundRect(px, py, x0, y0, x1, y1, r) {
  const cx = (x0 + x1) / 2;
  const cy = (y0 + y1) / 2;
  const qx = Math.abs(px - cx) - (x1 - x0) / 2 + r;
  const qy = Math.abs(py - cy) - (y1 - y0) / 2 + r;
  return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
}
function sdPolygon(px, py, v) {
  let d = Infinity;
  let s = 1;
  for (let i = 0, j = v.length - 1; i < v.length; j = i, i++) {
    const ex = v[j][0] - v[i][0];
    const ey = v[j][1] - v[i][1];
    const wx = px - v[i][0];
    const wy = py - v[i][1];
    const t = Math.min(1, Math.max(0, (wx * ex + wy * ey) / (ex * ex + ey * ey)));
    d = Math.min(d, Math.hypot(wx - ex * t, wy - ey * t));
    const c1 = py >= v[i][1];
    const c2 = py < v[j][1];
    const c3 = ex * wy > ey * wx;
    if ((c1 && c2 && c3) || (!c1 && !c2 && !c3)) s = -s;
  }
  return s * d;
}
const sdCircle = (px, py, cx, cy, r) => Math.hypot(px - cx, py - cy) - r;

// ---------- Rendu ----------
function png(size) {
  const raw = Buffer.alloc((size * 4 + 1) * size);
  const small = size <= 16;
  const pad = small ? 0 : 0.03;
  const radius = small ? 0.2 : 0.23;
  const round = small ? 0.02 : 0.03; // arrondi des triangles
  const px1 = 1 / size;

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const u = (x + 0.5) / size;
      const v = (y + 0.5) / size;
      const cov = (sd) => Math.min(1, Math.max(0, 0.5 - sd / px1));
      let rgb = [0, 0, 0];
      let a = 0;
      const over = (color, alpha) => {
        const na = alpha + a * (1 - alpha);
        if (na === 0) return;
        rgb = rgb.map((c, k) => (color[k] * alpha + c * a * (1 - alpha)) / na);
        a = na;
      };

      // Touche : dégradé vertical, bord clair d'un pixel (au-dessus de 16 px).
      const sdTile = sdRoundRect(u, v, pad, pad, 1 - pad, 1 - pad, radius);
      const t = Math.min(1, Math.max(0, (v - pad) / (1 - 2 * pad)));
      const body = TILE_TOP.map((c, k) => c + (TILE_BOTTOM[k] - c) * t);
      if (!small) over(RIM.map((c, k) => c * (1 - t) + body[k] * t), cov(sdTile));
      over(body, cov(small ? sdTile : sdTile + px1 * Math.max(1, size / 64)));

      // Symbole.
      const scale = small ? 1.12 : 1; // un peu plus grand à 16 px pour rester lisible
      const gu = 0.5 + (u - 0.5) / scale;
      const gv = 0.5 + (v - 0.5) / scale;
      const sdGlyph = Math.min(
        sdPolygon(gu, gv, TRI_A) - round,
        sdPolygon(gu, gv, TRI_B) - round,
        sdRoundRect(gu, gv, BAR.x0, BAR.y0, BAR.x1, BAR.y1, 0.025),
      ) * scale;
      over(AMBER, cov(sdGlyph));

      // Voyant et son halo (absent à 16 px).
      if (!small) {
        const d = sdCircle(u, v, LED.cx, LED.cy, LED.r);
        over(AMBER, Math.max(0, 0.35 * (1 - Math.max(0, d) / 0.08)) * cov(sdTile));
        over([255, 214, 140], cov(d));
      }

      const i = y * (size * 4 + 1) + 1 + x * 4;
      raw.set([...rgb.map(Math.round), Math.round(a * 255)], i);
    }
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0);
  ihdr.writeUInt32BE(size, 4);
  ihdr.set([8, 6, 0, 0, 0], 8);
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk('IHDR', ihdr),
    chunk('IDAT', deflateSync(raw)),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

// ---------- SVG (popup, README, visuels du store) ----------
function svg() {
  const n = (k) => Math.round(k * 1280) / 10; // unités 0..1 -> viewBox 128
  const hex = (c) => `#${c.map((k) => k.toString(16).padStart(2, '0')).join('')}`;
  const tri = (p) => p.map(([x, y]) => `${n(x)},${n(y)}`).join(' ');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128" role="img" aria-label="Skipper">
  <defs>
    <linearGradient id="sk-body" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="${hex(TILE_TOP)}"/><stop offset="1" stop-color="${hex(TILE_BOTTOM)}"/>
    </linearGradient>
    <linearGradient id="sk-rim" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="${hex(RIM)}"/><stop offset=".6" stop-color="${hex(TILE_BOTTOM)}"/>
    </linearGradient>
    <radialGradient id="sk-glow"><stop offset="0" stop-color="${hex(AMBER)}" stop-opacity=".5"/><stop offset="1" stop-color="${hex(AMBER)}" stop-opacity="0"/></radialGradient>
  </defs>
  <rect x="3.8" y="3.8" width="120.4" height="120.4" rx="29.4" fill="url(#sk-rim)"/>
  <rect x="5.8" y="5.8" width="116.4" height="116.4" rx="27.4" fill="url(#sk-body)"/>
  <g fill="${hex(AMBER)}" stroke="${hex(AMBER)}" stroke-width="7.7" stroke-linejoin="round">
    <polygon points="${tri(TRI_A)}"/><polygon points="${tri(TRI_B)}"/>
  </g>
  <rect x="${n(BAR.x0)}" y="${n(BAR.y0)}" width="${n(BAR.x1 - BAR.x0)}" height="${n(BAR.y1 - BAR.y0)}" rx="3.2" fill="${hex(AMBER)}"/>
  <circle cx="${n(LED.cx)}" cy="${n(LED.cy)}" r="${n(LED.r + 0.08)}" fill="url(#sk-glow)"/>
  <circle cx="${n(LED.cx)}" cy="${n(LED.cy)}" r="${n(LED.r)}" fill="#ffd68c"/>
</svg>
`;
}

// ---------- PNG bas niveau ----------
const crcTable = Array.from({ length: 256 }, (_, n) => {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});
function crc32(buf) {
  let c = 0xffffffff;
  for (const b of buf) c = crcTable[(c ^ b) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}
function chunk(type, data) {
  const body = Buffer.concat([Buffer.from(type), data]);
  const out = Buffer.alloc(body.length + 8);
  out.writeUInt32BE(data.length, 0);
  body.copy(out, 4);
  out.writeUInt32BE(crc32(body), body.length + 4);
  return out;
}

mkdirSync('icons', { recursive: true });
for (const s of [16, 32, 48, 128]) writeFileSync(`icons/icon${s}.png`, png(s));
writeFileSync('icons/logo.svg', svg());
console.log('Icônes générées : icons/icon{16,32,48,128}.png et icons/logo.svg');
