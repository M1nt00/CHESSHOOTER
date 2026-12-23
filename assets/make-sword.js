// 킹의 검 스프라이트 생성. 미리보기: node assets/make-sword.js / 내보내기: node assets/make-sword.js export
const P = require(process.env.CODIXEL || "C:/Users/reojh/.claude/skills/codixel/core/pixel.js");

const LINE = [16, 14, 24];
// 흑킹과 같은 남빛 강철 톤. h: 날 끝의 밝은 선, L: 날 가운데, d: 날의 그늘, G: 가로대, g: 손잡이, R: 자루 끝의 붉은 보석
const COLS = { h: [196, 202, 230], L: [120, 124, 160], d: [72, 74, 108], G: [120, 124, 160], g: [40, 40, 66], R: [214, 64, 84] };

// 오른쪽 위 대각선을 겨눈 양날검. 권총과 같은 방향이라 같은 방식으로 돌려 쓴다. 외곽선이 붙어 15x15가 된다
// 대칭축은 오른쪽 위로 가는 대각선(x + y = 12)이다: 날 가운데(L), 손잡이, 보석이 그 위에 있고 h와 d, 가로대의 양 팔이 축에서 같은 거리에 있다
const SWORD = [
  "...........hL",
  "..........hLd",
  ".........hLd.",
  "........hLd..",
  ".......hLd...",
  "......hLd....",
  "..G..hLd.....",
  "...GhLd......",
  "....Gd.......",
  "...g.G.......",
  "..g...G......",
  ".g...........",
  "R............",
];
// 자기 점검: 색칠된 칸을 축에 대해 뒤집어도 색칠된 칸이어야 한다 (h와 d는 서로 짝)
SWORD.forEach((row, y) => [...row].forEach((ch, x) => { if (ch !== ".") console.assert(SWORD[12 - x][12 - y] !== ".", "asymmetric at", x, y); }));

// (dx, dy) 대각선을 겨누도록 돌린다 (make-weapons.js와 같은 방식)
function draw(rows, cols, dx = 1, dy = -1) {
  if (dy > 0) { rows = [...rows[0]].map((_, x) => rows.map((r) => r[x]).join("")); dx = -dx; }
  if (dx < 0) rows = rows.map((r) => [...r].reverse().join(""));
  const b = new P.Buf(rows[0].length, rows.length);
  rows.forEach((row, y) => [...row].forEach((ch, x) => cols[ch] && b.pset(x, y, cols[ch])));
  return b;
}
// 외곽선을 두른 뒤, 겨누는 쪽 모서리에 외곽선 색 도트를 하나 더 찍어 끝을 뾰족하게 한다
const sword = (dx, dy) => { const b = P.outline(draw(SWORD, COLS, dx, dy), LINE); b.pset(dx > 0 ? b.w - 1 : 0, dy < 0 ? 0 : b.h - 1, LINE); return b; };

console.assert(sword(1, -1).w === 15 && sword(1, -1).h === 15, "sword size");

if (process.argv[2] === "export") {
  P.save(sword(1, -1), `${__dirname}/sword.png`);
  console.log("exported sword.png");
} else {
  // 미리보기: 3x3칸 체스판 가운데에 흑킹, 그 옆에 검. 네 대각선 방향
  const T = 16, LIFT = 2, WINE = [114, 47, 55], WHITE = [237, 228, 220];
  const king = P.load(`${__dirname}/black_king.png`);
  const scene = (dx, dy) => {
    const b = new P.Buf(T * 3, T * 3);
    for (let y = 0; y < 3; y++) for (let x = 0; x < 3; x++) b.rect(x * T, y * T, x * T + T, y * T + T, (x + y) % 2 ? WINE : WHITE);
    const cx = T + T / 2, cy = T + T / 2, s = sword(dx, dy);
    b.rect(cx - 6, cy + 4, cx + 6, cy + 7, P.mix(WINE, [24, 8, 18], 0.4));
    const put = () => b.sprite(s, Math.round(cx + dx * 11 - s.w / 2), Math.round(cy - LIFT + dy * 7 - s.h / 2));
    if (dy < 0) put(); // 위쪽에 든 검은 킹 뒤에
    b.sprite(king, T, T - LIFT);
    if (dy > 0) put();
    return b;
  };
  const items = [{ buf: sword(1, -1), label: "sword", scale: 14 }, { buf: sword(1, -1), label: "1x", scale: 1 }];
  for (const [dx, dy] of [[1, -1], [1, 1], [-1, 1], [-1, -1]]) items.push({ buf: scene(dx, dy), label: `${dx > 0 ? "right" : "left"} ${dy < 0 ? "up" : "down"}`, scale: 5 });
  items.push({ buf: scene(1, -1), label: "1x", scale: 1 }, { buf: scene(-1, 1), label: "1x", scale: 1 });
  P.save(P.sheet(items, { cols: 4 }), `${__dirname}/sword_preview.png`);
  console.log("saved sword_preview.png");
}
