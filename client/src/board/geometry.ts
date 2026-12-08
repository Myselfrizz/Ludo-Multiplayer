// Board geometry. Everything here is plain data/maths so it can be shared by the
// board, the player cards and the tests without pulling in React.
//
// The SVG viewBox is the painted artwork's own 736×736 pixel space. The playable
// area is the 15×15 grid inside the ornamental frame (x/y 88 → 648). The painting is
// not a uniform grid: each yard is 6 cells of ~39.2px, but the 3‑wide cross arms are
// only 30px per cell, so cells in the arms are 39.2×30 rectangles. `edge()` maps a
// (fractional) cell index to artwork pixels so game logic can keep thinking in cells.

export const ART = 736;
export const HOME = 56; // progress value of a token that has finished

/** Token colours by seat: mustard, pink, maroon, green (lifted slightly from the lanes for contrast). */
export const COLORS = ["#e3a82f", "#e88ca2", "#a3203f", "#6f8431"];
export const NAMES = ["Mustard", "Pink", "Maroon", "Green"];
/** Painted lane colours sampled from the artwork. */
export const LANE = ["#dfab3b", "#e39d95", "#5a0d21", "#45461a"];
/** Pinwheel triangle colours sampled from the artwork. */
export const PINWHEEL = ["#e2a939", "#e8a29c", "#761c1b", "#46451b"];

const A = 88; // first playable pixel
const LONG = 235 / 6; // yard-side cell length
const SHORT = 30; // cross-arm cell width

/** Pixel position of each of the 16 grid lines (0 … 15). */
export const EDGES: number[] = [];
for (let i = 0; i <= 15; i++) {
  if (i <= 6) EDGES.push(A + i * LONG);
  else if (i <= 9) EDGES.push(A + 6 * LONG + (i - 6) * SHORT);
  else EDGES.push(A + 6 * LONG + 3 * SHORT + (i - 9) * LONG);
}

/** Map a fractional cell coordinate (0 … 15) to artwork pixels. */
export function edge(f: number): number {
  const i = Math.min(14, Math.max(0, Math.floor(f)));
  return EDGES[i] + (f - i) * (EDGES[i + 1] - EDGES[i]);
}

export const cellRect = (x: number, y: number) => ({
  x: EDGES[x], y: EDGES[y], w: EDGES[x + 1] - EDGES[x], h: EDGES[y + 1] - EDGES[y],
});
export const cellCenter = (x: number, y: number): [number, number] => [edge(x + 0.5), edge(y + 0.5)];

// ---- track (cell coordinates) -------------------------------------------------

/** The 52 shared cells in travel order, starting at the mustard start square. */
export const TRACK: [number, number][] = [[1, 6]];
for (const [dx, dy, n] of [
  [1, 0, 4], [1, -1, 1], [0, -1, 5], [1, 0, 2], [0, 1, 5], [1, 1, 1],
  [1, 0, 5], [0, 1, 2], [-1, 0, 5], [-1, 1, 1], [0, 1, 5], [-1, 0, 2],
  [0, -1, 5], [-1, -1, 1], [-1, 0, 5], [0, -1, 2],
] as [number, number, number][]) {
  for (let k = 0; k < n; k++) {
    const [x, y] = TRACK[TRACK.length - 1];
    TRACK.push([x + dx, y + dy]);
  }
}

const row = (xs: number[]): [number, number][] => xs.map((x) => [x, 7]);
const col = (ys: number[]): [number, number][] => ys.map((y) => [7, y]);
/** The five private home-column cells per seat. */
export const HOME_COLUMN = [row([1, 2, 3, 4, 5]), col([1, 2, 3, 4, 5]), row([13, 12, 11, 10, 9]), col([13, 12, 11, 10, 9])];
/** Top-left cell of each yard (6×6 cells). */
export const YARDS: [number, number][] = [[0, 0], [9, 0], [9, 9], [0, 9]];
export const START_IDX = [0, 13, 26, 39];
export const SAFE_IDX = [0, 8, 13, 21, 26, 34, 39, 47];

export const yardRect = (seat: number) => {
  const [cx, cy] = YARDS[seat];
  return { x: edge(cx), y: edge(cy), w: edge(cx + 6) - edge(cx), h: edge(cy + 6) - edge(cy) };
};

/** Which arm of the cross a cell sits in = the seat whose colour its hearts take. */
export const armOf = (x: number, y: number) => (x < 6 ? 0 : x > 8 ? 2 : y < 6 ? 1 : 3);
/** Heart rotation per arm so the point faces the centre. */
export const HEART_ROT = [-90, 0, 90, 180];

// ---- token positions ------------------------------------------------------------

/** Token position in cell coordinates. p: -1 yard, 0‥50 track, 51‥55 home column, 56 finished. */
function cellPos(seat: number, p: number, i: number): [number, number] {
  if (p === -1) return [YARDS[seat][0] + 1.8 + (i % 2) * 2.4, YARDS[seat][1] + 1.8 + (i >> 1) * 2.4];
  if (p <= 50) {
    const [x, y] = TRACK[(seat * 13 + p) % 52];
    return [x + 0.5, y + 0.5];
  }
  if (p <= 55) {
    const [x, y] = HOME_COLUMN[seat][p - 51];
    return [x + 0.5, y + 0.5];
  }
  // finished: stacked inside the seat's own pinwheel triangle
  const c = [[6.9, 7.5], [7.5, 6.9], [8.1, 7.5], [7.5, 8.1]][seat];
  const o = (i - 1.5) * 0.3;
  return seat % 2 === 0 ? [c[0], c[1] + o] : [c[0] + o, c[1]];
}

/** Token position in artwork pixels. */
export function tokenPoint(seat: number, p: number, i: number): [number, number] {
  const [cx, cy] = cellPos(seat, p, i);
  return [edge(cx), edge(cy)];
}

/** Where a token would land with `dice`, for the destination markers. */
export const targetOf = (p: number, dice: number) => (p === -1 ? 0 : p + dice);

/** Shorten a hex colour toward white (amount > 0) or black (amount < 0). */
export function shade(hex: string, amount: number): string {
  const n = parseInt(hex.slice(1), 16);
  const t = amount < 0 ? 0 : 255;
  const k = Math.abs(amount);
  const ch = (v: number) => Math.round(v + (t - v) * k);
  const r = ch((n >> 16) & 255), g = ch((n >> 8) & 255), b = ch(n & 255);
  return `#${((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1)}`;
}
