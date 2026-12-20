// 회복 장치(성배) 미리보기. 실행: node assets/make-grail.js
// 왼쪽: 붉은 물이 찬 성배, 오른쪽: 쓰고 난 빈 성배
const P = require(process.env.CODIXEL || "C:/Users/reojh/.claude/skills/codixel/core/pixel.js");
const hex = (s) => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16));
const COLS = { k: "#1a1218", g: "#f0c85a", h: "#fff2c0", d: "#aa6e32", r: "#e0485a", R: "#ffb0b8", m: "#a02c48", e: "#4a3424", E: "#2e2018" };
// 위에서 내려다본 모습: 잔 입구가 넓은 타원으로 열려 붉은 물이 세 줄 보인다. 몸통에는 붉은 보석, 마디가 있는 짧은 줄기, 넓은 받침
const FULL = [
  "....kkkkkkk...",
  "..kkdddddddkk.",
  ".kddmrRRrrmddk",
  ".kgrhRrrrrrrgk",
  ".kggmrrrrrmggk",
  ".khhhhgggggddk",
  ".kghggrRrgdddk",
  "..kghggmggddk.",
  "...kghggggdk..",
  ".....kghdk....",
  "....kghhgdk...",
  ".....kghdk....",
  "....kkghdkk...",
  "..kkgghggddkk.",
  ".kghhggggggddk",
  "..kkkkkkkkkkk.",
];
const EMPTY = FULL.map((r, y) => ({ 2: ".kddEeeeeeEddk", 3: ".kgeeeeeeeeegk", 4: ".kggEEEEEEEggk" })[y] || r); // 물이 빠져 잔 안쪽이 보인다
console.assert([...FULL, ...EMPTY].every((r) => r.length === 14), "성배 줄 길이");
console.assert([...FULL, ...EMPTY].every((r) => r.search(/[^.]/) + r.replace(/\.+$/, "").length - 1 === 14), "성배 윤곽이 좌우 대칭이 아니다 (가운데는 7번 칸)");

const T = 16, b = new P.Buf(T * 5, T * 3);
for (let y = 0; y < b.h; y++) for (let x = 0; x < b.w; x++) b.pset(x, y, ((x >> 4) + (y >> 4)) % 2 ? hex("#722f37") : hex("#ede4dc"));
const put = (rows, x0, y0) => rows.forEach((row, y) => [...row].forEach((ch, x) => COLS[ch] && b.pset(x0 + x, y0 + y, hex(COLS[ch]))));
const shadow = (cx, cy) => { for (let x = -5; x <= 5; x++) for (let y = -1; y <= 1; y++) if (Math.abs(x) + Math.abs(y) * 3 <= 6) b.pset(cx + x, cy + y, hex("#3a1a22")); };
shadow(T + 8, T + 14); put(FULL, T + 1, T - 2);
shadow(T * 3 + 8, T + 14); put(EMPTY, T * 3 + 1, T - 2);
P.save(b.scaled(8), `${__dirname}/grail_preview.png`);
console.log("preview saved");
