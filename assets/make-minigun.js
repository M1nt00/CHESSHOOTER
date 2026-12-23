// 퀸의 미니건. 미리보기: node assets/make-minigun.js / 내보내기: node assets/make-minigun.js export
const P = require(process.env.CODIXEL || "C:/Users/reojh/.claude/skills/codixel/core/pixel.js");

const LINE = [16, 14, 24]; // 총열 h L D, 붉은 몸통 r R q Q, 황동 띠 b B, 총열 사이의 틈 o, 탄통 G g
const COLS = { h: [224, 228, 244], L: [146, 152, 184], D: [66, 66, 98], r: [226, 92, 100], R: [170, 42, 66], q: [116, 26, 54], Q: [76, 20, 46], b: [246, 206, 96], B: [172, 112, 50], o: [30, 24, 40], G: [120, 88, 70], g: [80, 56, 56] };
const SPIN = 2; // 총열이 도는 그림 수: 총열과 틈이 자리를 바꾼다

// 옆에서 본 총을 길이 u, 폭 v로 적어 두고 방향마다 옮겨 그린다. f: 총열이 돈 만큼. 총열과 어두운 틈이 한 줄씩 번갈아 있다
function part(u, v, f) {
  if (u < 0 || u > 16) return;
  if (u <= 4) { const hw = [2, 3, 3, 3, 3][u]; return Math.abs(v) > hw ? undefined : v <= -2 ? "r" : v <= 0 ? "R" : v <= 1 ? "q" : "Q"; }
  if (u === 5 || u === 9 || u === 14) { const hw = u === 5 ? 3 : 3 - (u === 14 ? 0 : 1); return Math.abs(v) > hw ? undefined : v <= 0 ? "b" : "B"; }
  if (Math.abs(v) > 2) return;
  const gap = (v + 2 + f) % 2;
  if (u > 14) return gap ? undefined : u === 16 ? "D" : v < 1 ? "h" : "L"; // 총구: 총열이 따로따로 튀어나와 있다
  return gap ? "o" : v < 1 ? "h" : "L";
}
const DRUM = ["bBbB", "GGGg", "GGgg", ".gg."]; // 몸통 옆에 달린 탄통. 위쪽에 총알 띠가 보인다
const GRIP = [".bbB", "b..B"]; // 몸통 위의 손잡이

function make(dir, f) {
  const b = new P.Buf(24, 24); b.ox = -4; b.oy = -12; // (0, 0)이 총의 뒤 끝 가운데
  const put = (x, y, ch) => COLS[ch] && b.pset(x, y, COLS[ch]);
  const stamp = (rows, x, y) => rows.forEach((row, j) => [...row].forEach((ch, i) => put(x + i, y + j, ch)));
  if (dir === "right") { stamp(DRUM, 1, 4); stamp(GRIP, 1, -5); for (let u = 0; u <= 16; u++) for (let v = -3; v <= 3; v++) put(u, v, part(u, v, f)); }
  if (dir === "up" || dir === "down") { // 위아래는 비스듬히 내려다보여 짧다
    b.ox = -10; b.oy = dir === "up" ? -20 : -4;
    const keep = [0, 1, 2, 3, 5, 6, 8, 9, 11, 13, 14, 15, 16], s = dir === "up" ? -1 : 1;
    stamp(DRUM, 4, dir === "up" ? -4 : 0);
    keep.forEach((u, i) => { for (let v = -3; v <= 3; v++) put(v, s * i, part(u, v, f)); });
  }
  if (dir === "upright" || dir === "downright") { // 대각선: 도트의 대각선 줄을 그대로 쓴다
    const s = dir === "upright" ? -1 : 1;
    b.ox = -6; b.oy = s < 0 ? -18 : -6;
    stamp(DRUM, s < 0 ? 2 : -3, s < 0 ? 1 : 3);
    for (let y = -20; y <= 20; y++) for (let x = -6; x <= 17; x++) {
      const d = x + s * y, w = y - s * x, u = Math.round(d * 0.72); // d: 총을 따라, w: 총을 가로질러 (둘 다 대각선 한 줄이 1)
      if (d < 8) { put(x, y, part(u, Math.round(w * 0.75), f)); continue; }
      if (d > 23 || w < -5 || w > 4) continue;
      if (d === 12 || d === 13 || d === 19 || d === 20 || d === 8) { put(x, y, w < 0 ? "b" : "B"); continue; }
      if (w < -4 || w > 3) continue;
      const gap = (w + 4 + f) % 3 === 2; // 총열 한 가닥은 대각선 두 줄, 틈은 한 줄
      put(x, y, gap ? d > 20 ? "" : "o" : d > 22 ? "D" : w < 1 ? "h" : "L");
    }
  }
  return b;
}
function cut(list) { // 도는 그림끼리 크기와 자리가 같게 함께 잘라 낸다
  let x0 = 99, y0 = 99, x1 = -1, y1 = -1;
  for (const b of list) b.px.forEach((c, i) => { if (!(c >>> 24)) return; const x = i % b.w, y = i / b.w | 0; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); });
  return list.map((b) => { b.ox = b.oy = 0; return P.outline(P.crop(b, x0, y0, x1 - x0 + 1, y1 - y0 + 1), LINE); });
}
const flip = (a) => { const b = new P.Buf(a.w, a.h); for (let y = 0; y < a.h; y++) for (let x = 0; x < a.w; x++) b.px[y * a.w + x] = a.px[y * a.w + a.w - 1 - x]; return b; };
const guns = {};
for (const d of ["up", "upright", "right", "downright", "down"]) guns[d] = cut(Array.from({ length: SPIN }, (_, f) => make(d, f)));
for (const d of ["upright", "right", "downright"]) guns[d.replace("right", "left")] = guns[d].map(flip);

if (process.argv[2] === "export") { // 도는 그림 세 장을 가로로 이어 붙인다
  for (const d of ["up", "upright", "right", "downright", "down"]) P.save(P.pack(guns[d], { cols: SPIN }), `${__dirname}/minigun_${d}.png`);
  process.exit();
}
const T = 16, LIFT = 2, WINE = [114, 47, 55], WHITE = [237, 228, 220], N = 5;
const queen = P.load(`${__dirname}/white_queen.png`), foe = P.load(`${__dirname}/black_knight.png`);
const DIRS = { up: [0, -1], upright: [1, -1], right: [1, 0], downright: [1, 1], down: [0, 1], downleft: [-1, 1], left: [-1, 0], upleft: [-1, -1] };
const HOLD = { up: [0, -10], upright: [7, -7], right: [9, 2], downright: [6, 6], down: [0, 7], downleft: [-6, 6], left: [-9, 2], upleft: [-7, -7] }; // 퀸의 가운데에서 총의 가운데까지

function scene(d, t) { // t: 쏘기 시작한 뒤 지난 시간(ms). 0.25초마다 한 발
  const [fx, fy] = DIRS[d], b = new P.Buf(T * N, T * N), x0 = fx > 0 ? 0 : fx < 0 ? 4 : 2, y0 = fy > 0 ? 0 : fy < 0 ? 4 : 2;
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) b.rect(x * T, y * T, x * T + T, y * T + T, (x + y) % 2 ? WINE : WHITE);
  const on = t !== undefined, since = on ? t % 250 : 999, kick = since < 60 ? 2 : since < 120 ? 1 : 0, cx = x0 * T + 8, cy = y0 * T + 8;
  const g = guns[d][on ? (t / 40 | 0) % SPIN : 0], [hx, hy] = HOLD[d], n = fx && fy ? 0.7 : 1, back = fy < 0;
  const ex = x0 + fx * 4 * (fx || fy ? 1 : 0), ey = y0 + fy * 4;
  if (ex >= 0 && ey >= 0 && ex < N && ey < N) b.sprite(foe, ex * T + (since < 60 && on ? Math.round(fx) : 0), ey * T - LIFT);
  b.rect(cx - 6, cy + 4, cx + 6, cy + 7, P.mix((x0 + y0) % 2 ? WINE : WHITE, [24, 8, 18], 0.4));
  const put = () => b.sprite(g, Math.round(cx + hx - fx * n * kick - g.w / 2), Math.round(cy - LIFT + hy - fy * n * kick - g.h / 2));
  if (back) put();
  b.sprite(queen, x0 * T, y0 * T - LIFT);
  if (!back) put();
  if (since < 70) { // 총구 불꽃과 예광탄
    const mx = cx + hx + fx * n * 10, my = cy - LIFT + hy + fy * n * (fx ? 10 : 8), hot = since < 35;
    const len = (Math.max(Math.abs(ex - x0), Math.abs(ey - y0)) * T - 22) * (hot ? 0.6 : 1);
    if (len > 0) for (let i = hot ? 4 : len * 0.5; i < len; i++) b.pset(Math.round(mx + fx * i), Math.round(my + fy * i), i > len - 6 ? [255, 250, 226] : [246, 206, 96]);
    for (const [r, c] of hot ? [[3.4, [255, 150, 60]], [2.4, [255, 214, 110]], [1.3, [255, 251, 232]]] : [[1.6, [255, 190, 90]]]) for (let j = -4; j <= 4; j++) for (let i = -4; i <= 4; i++) if (i * i + j * j <= r * r) b.pset(Math.round(mx) + i, Math.round(my) + j, c);
  }
  return b;
}
const names = Object.keys(DIRS), out = process.env.OUT || __dirname;
const items = [...["right", "upright", "up", "downright", "down"].map((d) => ({ buf: guns[d][0], label: d, scale: 9 })), { buf: guns.right[1], label: "right spin 2", scale: 9 }, { buf: guns.upright[1], label: "upright spin 2", scale: 9 }, { buf: scene("right", 10), label: "1x", scale: 1 }];
items.push(...names.map((d) => ({ buf: scene(d), label: d, scale: 3 })), ...names.map((d) => ({ buf: scene(d, 10), label: `${d} fire`, scale: 3 })));
P.save(P.sheet(items, { cols: 8 }), `${out}/minigun_preview.png`);
const times = Array.from({ length: 25 }, (_, i) => i * 40);
require("fs").writeFileSync(`${out}/minigun_preview.gif`, P.gif(["right", "downright", "down", "downleft", "left", "upleft", "up", "upright"].flatMap((d) => [scene(d), ...times.map((t) => scene(d, t))]), { delay: names.flatMap(() => [300, ...times.map(() => 40)]), scale: 5 }));
