// 나이트의 유탄 발사기. 미리보기: node assets/make-launcher.js / 내보내기: node assets/make-launcher.js export
const P = require(process.env.CODIXEL || "C:/Users/reojh/.claude/skills/codixel/core/pixel.js");

const LINE = [16, 14, 24]; // 권총과 같은 색: 쇠 h L d, 나무 G g, 총구 구멍 o. 황동 b B는 총구 테
const COLS = { h: [214, 220, 236], L: [140, 146, 176], d: [78, 80, 110], g: [132, 84, 60], G: [176, 118, 82], o: [44, 44, 66], b: [240, 200, 90], B: [170, 110, 50] };

// 굵은 총열과 네 발이 들어가는 둥근 약실, 나무 개머리판. 살짝 위에서 내려다본 모습이라 방향마다 따로 그린다 (왼쪽은 오른쪽을 뒤집는다)
const RIGHT = [
  "....hhhh.......",
  "...hhhhhh......",
  ".GGhddhddhhhhbo",
  "GGGhLLhLLhhhhbo",
  "Gg.LddLddLLLLBo",
  "...dLLdLLddddBo",
  "....dddd.......",
  "...gg..........",
];
const UP = [
  "..bbBB..",
  "..hhLL..",
  "..hhLL..",
  "..hhLL..",
  ".hhLLLd.",
  "hhdLLdLd",
  "hhdLLdLd",
  ".hLLLdd.",
  "..GGgg..",
  "...Gg...",
];
const DOWN = [
  "...Gg...",
  ".hhLLLd.",
  "hhdLLdLd",
  "hhdLLdLd",
  ".hLLLdd.",
  "..hhLL..",
  ".bbbbBB.",
  ".bbooBB.",
  ".bbooBB.",
  "..bBBB..",
];
const SHELL = [".gGy.", "gGGhy", "eGGGy", "eegGB", ".eeB."]; // 날아가는 유탄: 초록 몸통, 황동 띠
const SHELL_COLS = { g: [92, 132, 78], G: [128, 168, 92], h: [214, 232, 150], e: [54, 86, 66], y: [240, 200, 90], B: [170, 110, 50] };

function draw(rows, cols, flip) {
  const b = new P.Buf(rows[0].length, rows.length);
  rows.forEach((row, y) => [...row].forEach((ch, x) => cols[ch] && b.pset(flip ? row.length - 1 - x : x, y, cols[ch])));
  return P.outline(b, LINE);
}
const guns = { up: draw(UP, COLS), right: draw(RIGHT, COLS), down: draw(DOWN, COLS), left: draw(RIGHT, COLS, true) }, shell = draw(SHELL, SHELL_COLS);

if (process.argv[2] === "export") {
  for (const d of ["up", "right", "down"]) P.save(guns[d], `${__dirname}/launcher_${d}.png`);
  P.save(shell, `${__dirname}/shell.png`);
  process.exit();
}
const T = 16, LIFT = 2, WINE = [114, 47, 55], WHITE = [237, 228, 220];
const knight = P.load(`${__dirname}/white_knight.png`);
const knightR = new P.Buf(knight.w, knight.h); // 그림은 왼쪽을 본다. 오른쪽을 겨누면 뒤집는다
for (let y = 0; y < knight.h; y++) for (let x = 0; x < knight.w; x++) { const c = knight.get(knight.w - 1 - x, y); if (c) knightR.pset(x, y, c); }
const DIRS = { up: [0, -1], right: [1, 0], down: [0, 1], left: [-1, 0] };
function scene(name, k) { // k: 유탄이 날아간 정도. 없으면 들고만 있다
  const [fx, fy] = DIRS[name], n = 5, b = new P.Buf(T * n, T * n), hits = [fx ? [fx * 2, -1] : [1, fy * 2]];
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    let c = (x + y) % 2 ? WINE : WHITE;
    if (k !== undefined && hits.some(([dx, dy]) => dx + 2 === x && dy + 2 === y)) c = P.mix(c, [255, 230, 140], 0.5);
    b.rect(x * T, y * T, x * T + T, y * T + T, c);
  }
  const cx = 2 * T + 8, cy = 2 * T + 8, gun = guns[name], kick = k !== undefined && k < 0.3 ? 2 : 0;
  b.rect(cx - 6, cy + 4, cx + 6, cy + 7, P.mix(WHITE, [24, 8, 18], 0.4));
  const put = () => b.sprite(gun, Math.round(cx + fx * (8 - kick) - gun.w / 2), Math.round(cy + 2 - LIFT + fy * (fy < 0 ? 10 - kick : 5 - kick) - gun.h / 2));
  if (name === "up") put(); // 위를 겨눌 때는 총이 나이트 뒤에 있다
  b.sprite(fx > 0 ? knightR : knight, 2 * T, 2 * T - LIFT);
  if (name !== "up") put();
  if (k !== undefined) for (const [dx, dy] of hits) {
    const x = cx + dx * T * k, y = cy + dy * T * k;
    b.rect(Math.round(x) - 2, Math.round(y) + 2, Math.round(x) + 2, Math.round(y) + 4, [70, 36, 44]); // 바닥 그림자
    b.sprite(shell, Math.round(x - shell.w / 2), Math.round(y - shell.h / 2 - 4 - Math.sin(Math.PI * k) * 12));
  }
  return b;
}
const items = Object.keys(DIRS).map((d) => ({ buf: scene(d), label: d, scale: 3 }));
items.push(...Object.keys(DIRS).map((d, i) => ({ buf: scene(d, [0.55, 0.55, 0.55, 0.85][i]), label: `${d} fire`, scale: 3 })));
items.push({ buf: guns.right, label: "right", scale: 12 }, { buf: guns.up, label: "up", scale: 12 }, { buf: guns.down, label: "down", scale: 12 }, { buf: shell, label: "shell", scale: 12 }, { buf: scene("right"), label: "1x", scale: 1 });
P.save(P.sheet(items, { cols: 4 }), `${__dirname}/launcher_preview.png`);
