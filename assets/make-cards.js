// 강화 카드 미리보기. 실행: node assets/make-cards.js
// 방을 깬 뒤 뜨는 화면을 흉내 낸다: 어두워진 판 위에 카드 3장, 가운데 카드가 골라진 상태
const P = require(process.env.CODIXEL || "C:/Users/reojh/.claude/skills/codixel/core/pixel.js");
const hex = (s) => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16));
const FONT = { // index.html의 글꼴 + 새로 필요한 P, F, +
  R: "##.#.###.#.##.#", E: "####..##.#..###", L: "#..#..#..#..###", O: "####.##.##.####", A: ".#.#.#####.##.#",
  1: ".#.##..#..#.###", 2: "###..#####..###", 3: "###..####..####", " ": "...............",
  C: "####..#..#..###", H: "#.##.#####.##.#", S: "####..###..####", T: "###.#..#..#..#.", U: "#.##.##.##.####",
  M: "#...###.###.#.##...##...#", D: "##.#.##.##.###.", I: "###.#..#..#.###", N: "#.########.##.#",
  P: "####.#####..#..", F: "####..##.#..#..", "+": "....#.###.#....",
};
const gw = (ch) => FONT[ch].length / 5, tw = (s) => [...s].reduce((w, ch) => w + gw(ch) + 1, -1);
function text(b, s, left, top, col) {
  for (const ch of s) { [...FONT[ch]].forEach((c, i) => c === "#" && b.pset(left + i % gw(ch), top + (i / gw(ch) | 0), col)); left += gw(ch) + 1; }
}
const box = (b, x, y, w, h, c) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) b.pset(x + i, y + j, c); };
const rows = (b, r, x, y, cols) => r.forEach((row, j) => [...row].forEach((ch, i) => cols[ch] && b.pset(x + i, y + j, hex(cols[ch]))));
const stamp = (b, file, x, y) => { const s = P.load(`${__dirname}/${file}`); for (let j = 0; j < s.h; j++) for (let i = 0; i < s.w; i++) { const c = s.get(i, j); if (c >>> 24) b.pset(x + i, y + j, [c & 255, c >> 8 & 255, c >> 16 & 255]); } };

const BULLET = ["tt.......", "ttst.....", ".ttst....", ".Ttthb...", "..Tbbhb..", "...dbbrr.", "....drrhb", ".....rbb.", "......d.."];
const BCOL = { t: "#d9774a", s: "#ffc8a0", T: "#9c4a2c", b: "#d8a84a", h: "#fff2c0", d: "#9a6c2a", r: "#6e4a20" };
const ARROW = [".......o....", "...ooooOo...", "..oOOOOOOo..", ".oOoooOoo...", "oOo...o...o.", "oOo......oOo", "oOo......oOo", "oOo......oOo", ".oOo....oOo.", "..oOooooOo..", "...oOOOOo...", "....oooo...."];
const ICONS = [ // 카드 안 18x14 자리에 그린다
  (b, x, y) => [1, 8].forEach((d) => rows(b, BULLET, x + d, y + 2, BCOL)), // 총알 두 발
  (b, x, y) => { stamp(b, "pistol.png", x + 6, y + 4); stamp(b, "muzzle_flash.png", x + 12, y); [[0, 6, 4], [1, 9, 3], [0, 12, 4]].forEach(([i, j, n]) => box(b, x + i, y + j, n, 1, hex("#fff2c0"))); }, // 권총 + 섬광 + 속도선
  (b, x, y) => rows(b, ARROW, x + 3, y + 1, { o: "#6e4a20", O: "#f0c85a" }), // 도는 화살표
];
const CARDS = [
  { name: "AMMO", desc: ["+2", "ROUNDS"], lv: 0 },
  { name: "RAPID FIRE", desc: ["SHOOT", "FASTER"], lv: 1 },
  { name: "RELOAD", desc: ["RELOAD", "FASTER"], lv: 2 },
];

const W = 160, H = 197, CW = 48, CH = 66, b = new P.Buf(W, H);
for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) b.pset(x, y, y < 16 || y >= 176 ? hex("#0e080c") : ((x >> 4) + (y >> 4)) % 2 ? hex("#2e1219") : hex("#4a4444")); // 어두워진 판
text(b, "CHOOSE", (W - tw("CHOOSE")) / 2 | 0, 40, hex("#fff2c0"));
CARDS.forEach((c, i) => {
  const x = 4 + i * 52, y = 54 - (i === 1 ? 2 : 0), sel = i === 1; // 골라진 카드는 2도트 떠오른다
  box(b, x, y, CW, CH, hex(sel ? "#f0c85a" : "#54444c")); box(b, x + 1, y + 1, CW - 2, CH - 2, hex("#1a1218"));
  [[0, 0], [CW - 1, 0], [0, CH - 1], [CW - 1, CH - 1]].forEach(([i2, j]) => b.pset(x + i2, y + j, hex(i2 ? "#2e1219" : "#2e1219"))); // 모서리 한 도트 깎기
  box(b, x + 4, y + 4, CW - 8, 22, hex("#2a1c24"));
  ICONS[i](b, x + 15, y + 8);
  text(b, c.name, x + ((CW - tw(c.name)) / 2 | 0), y + 31, hex(sel ? "#fff2c0" : "#f0c85a"));
  c.desc.forEach((d, j) => text(b, d, x + ((CW - tw(d)) / 2 | 0), y + 41 + j * 7, hex("#a89aa0")));
  [0, 1, 2].forEach((k) => box(b, x + 16 + k * 6, y + 58, 4, 3, hex(k < c.lv ? "#f0c85a" : "#54444c"))); // 지금까지 고른 횟수 (최대 3)
});
P.save(b.scaled(5), `${__dirname}/cards_preview.png`);
console.log("preview saved");
