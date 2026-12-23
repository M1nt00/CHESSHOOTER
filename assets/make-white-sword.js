// 백킹의 검 스프라이트 생성. 미리보기: node assets/make-white-sword.js / 내보내기: node assets/make-white-sword.js export
const P = require(process.env.CODIXEL || "C:/Users/reojh/.claude/skills/codixel/core/pixel.js");

// 흑킹의 강철검과 같은 굵기의 상앗빛 날에, 날 쪽으로 휜 금빛 가로대. 외곽선과 금빛은 백킹의 색에 맞춘다
const LINE = [42, 26, 36];
const COLS = { w: [255, 253, 240], m: [222, 204, 166], d: [168, 136, 104], Y: [255, 214, 102], y: [226, 162, 58], o: [160, 96, 40], r: [150, 36, 58], q: [98, 22, 42], R: [236, 72, 92] };

// s: 축을 따라간 자리 (자루 끝 -12 ~ 날 끝 12), d: 축에서 벗어난 거리 (음수가 빛을 받는 왼쪽 위)
function part(s, d) {
  const a = Math.abs(d);
  if (s === -12) return "R";
  if (s === -11 && a === 1) return d < 0 ? "Y" : "o";
  if (s === -10 && a === 0) return "y";
  if (s >= -9 && s <= -5) return a === 0 ? "r" : a === 1 && s > -9 ? (d < 0 ? "r" : "q") : 0;
  if (a <= 5 && s === (a < 3 ? -4 : a - 6)) return d < 0 ? "Y" : d === 0 ? "R" : a >= 4 ? "o" : "y"; // 끝이 날 쪽으로 휜 가로대
  if (a === 1 && s === -3) return d < 0 ? "Y" : "o";
  if (s >= -2 && a <= Math.min(1, 12 - s)) return d < 0 ? "w" : d === 0 ? "m" : "d"; // 빛 받는 면, 가운데, 그늘. 끝은 흑킹의 검과 같다
  return 0;
}
const flat = () => { const b = new P.Buf(13, 13); for (let y = 0; y < 13; y++) for (let x = 0; x < 13; x++) { const c = part(x - y, x + y - 12); if (c) b.pset(x, y, COLS[c]); } return b; };
const sword = () => { const b = P.outline(flat(), LINE); b.pset(b.w - 1, 0, LINE); return b; };
{ const b = flat(); for (let y = 0; y < 13; y++) for (let x = 0; x < 13; x++) console.assert(!b.get(x, y) === !b.get(12 - y, 12 - x), "asymmetric at", x, y); }
console.assert(sword().w === 15 && sword().h === 15, "sword size");

if (process.argv[2] === "export") { P.save(sword(), `${__dirname}/white_sword.png`); console.log("exported white_sword.png"); }
else { // 미리보기: 3x3칸 체스판 가운데에 백킹, 네 방향으로 든 검. 맨 앞은 흑킹의 검과 나란히
  const T = 16, LIFT = 2, WINE = [114, 47, 55], WHITE = [237, 228, 220], king = P.load(`${__dirname}/white_king.png`), old = P.load(`${__dirname}/sword.png`);
  const turned = (dx, dy) => { const s = sword(), b = new P.Buf(15, 15); for (let y = 0; y < 15; y++) for (let x = 0; x < 15; x++) { const c = s.get(dx > 0 ? x : 14 - x, dy < 0 ? y : 14 - y); if (c) b.px[y * 15 + x] = s.px[(dy < 0 ? y : 14 - y) * 15 + (dx > 0 ? x : 14 - x)]; } return b; };
  const scene = (dx, dy) => {
    const b = new P.Buf(T * 3, T * 3);
    for (let y = 0; y < 3; y++) for (let x = 0; x < 3; x++) b.rect(x * T, y * T, x * T + T, y * T + T, (x + y) % 2 ? WINE : WHITE);
    const s = turned(dx, dy), put = () => b.sprite(s, Math.round(24 + dx * 9 - 7), Math.round(24 - LIFT + dy * 6 - 7));
    if (dy < 0) put(); b.sprite(king, T, T - LIFT); if (dy > 0) put();
    return b;
  };
  const items = [{ buf: old, label: "black king", scale: 14 }, { buf: sword(), label: "white king", scale: 14 }, { buf: sword(), label: "1x", scale: 1 }, { buf: scene(1, -1), label: "1x", scale: 1 }];
  for (const [dx, dy] of [[1, -1], [1, 1], [-1, 1], [-1, -1]]) items.push({ buf: scene(dx, dy), label: `${dx > 0 ? "right" : "left"} ${dy < 0 ? "up" : "down"}`, scale: 5 });
  P.save(P.sheet(items, { cols: 4 }), `${__dirname}/white_sword_preview.png`);
  console.log("saved white_sword_preview.png");
}
