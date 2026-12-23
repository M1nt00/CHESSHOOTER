// 룩의 대포. 미리보기: node assets/make-cannon.js / 내보내기: node assets/make-cannon.js export
const P = require(process.env.CODIXEL || "C:/Users/reojh/.claude/skills/codixel/core/pixel.js");

const LINE = [16, 14, 24]; // 나이트의 은빛 발사기와 달리 검푸른 무쇠 h L d D, 황동 띠 b B, 포구 구멍 o, 나무 받침 G g
const COLS = { h: [158, 166, 196], L: [104, 110, 142], d: [70, 72, 102], D: [48, 46, 72], b: [240, 200, 90], B: [170, 110, 50], o: [30, 24, 40], G: [176, 118, 82], g: [132, 84, 60] };

// 뒤가 둥글고 포구가 벌어진 짧고 굵은 대포. 방향마다 따로 그린다 (왼쪽은 오른쪽을 뒤집는다)
const RIGHT = [
  "...hhh.....bb",
  "..hhLLbhhhhbB",
  ".hLLLLbLLLLbB",
  "bLLLLLbLLLLbB",
  ".LLLddBddddBB",
  "..dddDBDDDDBB",
  "..GGDD.....BB",
  "...Ggg.......",
];
const UP = [
  ".bbbbBB.",
  "..hLLd..",
  "..hLLd..",
  "..bbBB..",
  ".hLLLdd.",
  "hhLLLddD",
  "hLLLLddD",
  ".LLLddD.",
  "...bB...",
];
const DOWN = [
  "...bB...",
  ".hhLLdd.",
  "hhLLLddD",
  "hLLLLddD",
  "..bbBB..",
  ".bbbbBB.",
  "bbooooBB",
  "bbooooBB",
  "bbooooBB",
  ".bbBBBB.",
];

function draw(rows, flip) {
  const b = new P.Buf(rows[0].length, rows.length);
  rows.forEach((row, y) => [...row].forEach((ch, x) => COLS[ch] && b.pset(flip ? row.length - 1 - x : x, y, COLS[ch])));
  return P.outline(b, LINE);
}
const guns = { up: draw(UP), right: draw(RIGHT), down: draw(DOWN), left: draw(RIGHT, true) };

if (process.argv[2] === "export") {
  for (const d of ["up", "right", "down"]) P.save(guns[d], `${__dirname}/cannon_${d}.png`);
  process.exit();
}
const T = 16, LIFT = 2, WINE = [114, 47, 55], WHITE = [237, 228, 220], N = 5;
const rook = P.load(`${__dirname}/white_rook.png`), foe = P.load(`${__dirname}/black_knight.png`);
const BALL = ["..kkkk..", ".kLLddk.", "kLwLdddk", "kLLddddk", "kddddDDk", "kdddDDDk", ".kdDDDk.", "..kkkk.."], BC = { k: [16, 14, 24], w: [230, 235, 245], L: [140, 146, 176], d: [78, 80, 110], D: [48, 48, 74] };
const DIRS = { up: [0, -1], right: [1, 0], down: [0, 1], left: [-1, 0] };
const rng = P.rng(7), PUFFS = Array.from({ length: 9 }, () => [rng() * 2 - 1, rng(), 0.7 + rng() * 0.6]);

function scene(name, t) { // t: 쏜 뒤 지난 시간(ms). 없으면 들고만 있다
  const [fx, fy] = DIRS[name], b = new P.Buf(T * N, T * N), x0 = fx > 0 ? 0 : fx < 0 ? 4 : 2, y0 = fy > 0 ? 1 : fy < 0 ? 4 : 2;
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) b.rect(x * T, y * T, x * T + T, y * T + T, (x + y) % 2 ? WINE : WHITE);
  const fired = t !== undefined, kick = fired ? Math.round(5 * Math.max(0, 1 - t / 260) ** 2) : 0, cx = x0 * T + 8, cy = y0 * T + 8, gun = guns[name];
  const far = fy > 0 ? 3 : 4, n = fired ? 0.8 + t * 0.05 : 0, ex = x0 + fx * far, ey = y0 + fy * far, struck = n >= far;
  if (!struck || t < 120) b.sprite(foe, ex * T, ey * T - LIFT);
  b.rect(cx - 6, cy + 4, cx + 6, cy + 7, P.mix((x0 + y0) % 2 ? WINE : WHITE, [24, 8, 18], 0.4));
  const put = () => b.sprite(gun, Math.round(cx + fx * (9 - kick) - gun.w / 2), Math.round(cy + 2 - LIFT + fy * (fy < 0 ? 11 - kick : 6 - kick) - gun.h / 2));
  if (name === "up") put(); // 위를 겨눌 때는 대포가 룩 뒤에 있다
  b.sprite(rook, x0 * T - fx * (kick >> 2), y0 * T - LIFT - fy * (kick >> 2)); // 룩도 살짝 밀린다
  if (name !== "up") put();
  if (!fired) return b;
  const mx = cx + fx * 18, my = cy + fy * (fy < 0 ? 18 : 14);
  const spot = (d, w) => [Math.round(mx + fx * d + fy * w), Math.round(my + fy * d + fx * w)]; // 포구에서 앞으로 d, 옆으로 w
  const disc = (x, y, r, c) => { for (let j = -Math.ceil(r); j <= r; j++) for (let i = -Math.ceil(r); i <= r; i++) if (i * i + j * j <= r * r) b.pset(Math.round(x) + i, Math.round(y) + j, c); };
  if (t >= 40 && t < 460) { // 포구 연기: 양옆으로 갈라져 밀려 나가며 작은 뭉치들로 흩어진다
    const u = (t - 40) / 420, all = PUFFS.map(([side, k, big], i) => { const out = 1 - (1 - u) ** 3, [x, y] = spot(2 + (4 + 9 * k) * out, (i % 2 ? 1 : -1) * (1.5 + (3 + 5 * Math.abs(side)) * out)); return [x, y - 5 * u * u, 3.1 * big * (1 - u) ** 0.8]; }).filter((q) => q[2] > 0.7);
    for (const [x, y, r] of all) disc(x, y, r + 0.6, [150, 134, 144]);
    for (const [x, y, r] of all) disc(x, y - 0.6, r, [206, 194, 196]);
    for (const [x, y, r] of all) disc(x - r * 0.3, y - 0.6 - r * 0.35, r * 0.55, [250, 244, 236]);
  }
  if (t < 60) { // 섬광: 앞으로 길게 뻗고 양옆으로 짧게 갈라진 불꽃
    const k = t < 20 ? 1 : 0.7;
    for (const [len, side, w, c] of [[13, 8, 3, [255, 150, 60]], [10, 5, 2, [255, 214, 110]], [6, 3, 1.4, [255, 251, 232]]]) {
      for (let d = 0; d <= len * k; d += 0.5) disc(...spot(d - 1, 0), w * (1 - d / (len * k + 1)), c);
      for (const m of [-1, 1]) for (let d = 0; d <= side * k; d += 0.5) disc(...spot(d * 0.6, m * d), w * 0.7 * (1 - d / (side * k + 1)), c);
    }
  }
  if (!struck) {
    const x = Math.round(cx + fx * n * T), y = Math.round(cy - LIFT + fy * n * T);
    b.rect(x - 3, y + 6, x + 3, y + 8, [70, 36, 44]);
    BALL.forEach((row, j) => [...row].forEach((ch, i) => BC[ch] && b.pset(x - 4 + i, y - 4 + j, BC[ch])));
  }
  return b;
}
const items = Object.keys(DIRS).map((d) => ({ buf: scene(d), label: d, scale: 3 }));
items.push(...Object.keys(DIRS).map((d, i) => ({ buf: scene(d, [0, 0, 20, 100][i]), label: `${d} fire`, scale: 3 })));
items.push({ buf: guns.right, label: "right", scale: 12 }, { buf: guns.up, label: "up", scale: 12 }, { buf: guns.down, label: "down", scale: 12 }, { buf: scene("right"), label: "1x", scale: 1 });
P.save(P.sheet(items, { cols: 4 }), `${__dirname}/cannon_preview.png`);
const times = [undefined, undefined, ...Array.from({ length: 24 }, (_, i) => i * 20), undefined];
P.save(P.sheet([2, 3, 5, 8, 13, 19].map((i) => ({ buf: scene("right", times[i]), label: `${times[i]}ms`, scale: 3 })), { cols: 3 }), `${process.env.OUT || __dirname}/cannon_frames.png`);
require("fs").writeFileSync(`${__dirname}/cannon_preview.gif`, P.gif(["right", "down", "left", "up"].flatMap((d) => times.map((t) => scene(d, t))), { delay: ["right", "down", "left", "up"].flatMap(() => times.map((t) => t === undefined ? 300 : 30)), scale: 5 }));
