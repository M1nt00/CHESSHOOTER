// 장애물 16x16 스프라이트 생성 (돌, 나무 상자). 사방 1px 여백을 두고 칸을 채우는 쿼터뷰. 실행: node assets/make-obstacles.js [export]
const P = require(process.env.CODIXEL || "C:/Users/reojh/.claude/skills/codixel/core/pixel.js");

// 14x14 그림 (k 외곽선 포함). 16x16 칸 가운데에 놓아 사방에 1px 여백이 남는다.
// 위에서 살짝 내려다본 모습: 위 3~4줄이 윗면, 그 아래가 앞면. 빛은 왼쪽 위
// 상자 앞면의 X자 보강목은 손으로 찍으면 비뚤어져서 계산한다: 테두리 안쪽 10x7칸의 두 대각선
const brace = Array.from({ length: 7 }, (_, y) => "kF" + Array.from({ length: 10 }, (_, x) =>
  Math.abs(x - y * 9 / 6) < 1.1 || Math.abs(9 - x - y * 9 / 6) < 1.1 ? "F" : x === 2 || x === 7 ? "s" : "P").join("") + "fk");
const ART = {
  // 돌: 각진 돌 블록. 윗면(h 반짝임, l)과 앞면(m, d 그늘, D 금·패인 곳) 사이에 밝은 모서리 선이 있고, 금이 윗면에서 앞면으로 이어진다
  stone: {
    cols: { k: [34, 30, 50], h: [226, 228, 230], l: [186, 188, 198], m: [142, 144, 162], d: [100, 100, 130], D: [70, 68, 100] },
    rows: [
      "kkkkkkkkkkkkkk",
      "kllllllllllllk",
      "klhhlllllllllk",
      "kllllllllllllk",
      "khhhhhhDhhhhhk",
      "kmmmmmmDmmmmdk",
      "kmlmmmmmDmmmdk",
      "kmmmmmmmmmmddk",
      "kmmmdmmmmmmmdk",
      "kmmmmmmmmlmddk",
      "kmDmmmmmmmmddk",
      "kmmDDmmmmmdddk",
      "kddddddddddddk",
      "kkkkkkkkkkkkkk",
    ],
  },
  // 나무 상자: 널빤지 윗면(t, 이음매 T) + 테두리(F 밝음, f 그늘)와 X자 보강목이 있는 앞면(P 널빤지, s 이음매)
  crate: {
    cols: { k: [48, 28, 36], t: [238, 198, 132], T: [200, 150, 92], F: [214, 164, 100], f: [168, 116, 72], P: [140, 92, 60], s: [104, 66, 52] },
    rows: [
      "kkkkkkkkkkkkkk",
      "kttttTtttTtttk",
      "kttttTtttTtttk",
      "kTTTTTTTTTTTTk",
      "kFFFFFFFFFFFfk",
      ...brace,
      "kffffffffffffk",
      "kkkkkkkkkkkkkk",
    ],
  },
};

const sprites = {};
for (const name in ART) {
  const { rows, cols } = ART[name], b = new P.Buf(16, 16);
  console.assert(rows.length === 14, name + " 행 수 " + rows.length);
  rows.forEach((row, y) => {
    console.assert(row.length === 14, `${name} ${y}행 길이 ${row.length}`);
    [...row].forEach((ch, x) => ch !== "." && b.pset(x + 1, y + 1, cols[ch]));
  });
  sprites[name] = b;
}

// 여러 칸짜리 돌벽: 한 칸짜리 돌과 같은 규칙으로 그린다. 세로로 긴 벽은 그만큼 윗면이 깊어진다 (앞면 높이는 같다).
// cracks: 금 (꺾인 선의 꼭짓점들), specks: 반짝임·패인 자국 [x, y, 색 글자]. 좌표는 외곽선을 포함한 그림 안 좌표
function wall(cw, ch, cracks, specks) {
  const c = ART.stone.cols, W = cw * 16 - 2, H = ch * 16 - 2, edge = 4 + (ch - 1) * 16; // edge: 윗면과 앞면 사이 밝은 모서리 선
  const b = new P.Buf(cw * 16, ch * 16), px = {};
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const shade = 1 + ((y - edge) * 3 / (H - 2 - edge) | 0); // 앞면은 아래로 갈수록 오른쪽 그늘이 넓어진다
      px[x + "," + y] = x === 0 || y === 0 || x === W - 1 || y === H - 1 ? "k"
        : y < edge ? "l" : y === edge ? "h" : y === H - 2 || x >= W - 1 - shade ? "d" : "m";
    }
  for (const line of cracks)
    for (let n = 1; n < line.length; n++) {
      const [x0, y0] = line[n - 1], [x1, y1] = line[n], steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0));
      for (let t = 0; t <= steps; t++) {
        const x = Math.round(x0 + (x1 - x0) * t / steps), y = Math.round(y0 + (y1 - y0) * t / steps);
        px[x + "," + y] = y < edge ? "m" : "D"; // 윗면의 금은 옅게, 모서리와 앞면의 금은 짙게
      }
    }
  for (const [x, y, ch] of specks) px[x + "," + y] = ch;
  for (const k in px) { const [x, y] = k.split(",").map(Number); b.pset(x + 1, y + 1, c[px[k]]); }
  return b;
}
sprites.stone_wide = wall(2, 1,
  [[[20, 3], [21, 4], [22, 7]]],
  [[2, 2, "h"], [3, 2, "h"], [2, 6, "l"], [16, 9, "l"], [5, 11, "D"], [6, 11, "D"]]);
sprites.stone_tall = wall(1, 2,
  [[[7, 15], [8, 20], [9, 23]]],
  [[2, 2, "h"], [3, 2, "h"], [2, 3, "h"], [10, 9, "h"], [2, 22, "l"], [3, 27, "D"], [4, 27, "D"]]);
sprites.stone_big = wall(2, 2,
  [[[11, 13], [13, 20], [14, 24]], [[22, 5], [21, 9]]],
  [[2, 2, "h"], [3, 2, "h"], [2, 3, "h"], [18, 3, "h"], [6, 14, "h"], [25, 16, "h"],
   [2, 22, "l"], [17, 23, "l"], [6, 27, "D"], [7, 27, "D"], [24, 24, "d"]]);

if (process.argv[2] === "export") {
  for (const k in sprites) P.save(sprites[k], `${__dirname}/${k}.png`);
  console.log("exported", Object.keys(sprites).length);
} else {
  // 미리보기: 6배 확대 + 게임 판 색 위에 말과 함께 놓은 모습 (말만 2px 올려 그린다)
  const WINE = [114, 47, 55], WHITE = [237, 228, 220];
  const pawn = P.load(`${__dirname}/white_pawn.png`), foe = P.load(`${__dirname}/black_pawn.png`);
  const board = new P.Buf(16 * 8, 16 * 5 + 4);
  for (let y = 0; y < 5; y++) for (let x = 0; x < 8; x++)
    board.rect(x * 16, y * 16 + 4, x * 16 + 16, y * 16 + 20, (x + y) % 2 ? WINE : WHITE);
  const put = (s, x, y, lift = 0) => board.sprite(s, x * 16, y * 16 + 4 - lift);
  put(sprites.stone_big, 0, 0); put(sprites.stone_wide, 3, 0); put(sprites.crate, 6, 0);
  put(sprites.stone_tall, 7, 1); put(sprites.stone, 3, 2); put(sprites.crate, 5, 2);
  put(sprites.stone_wide, 1, 3); put(sprites.stone, 4, 4); put(sprites.crate, 0, 4);
  put(pawn, 2, 2, 2); put(foe, 5, 3, 2);
  const items = Object.entries(sprites).map(([label, buf]) => ({ buf, label: label.replace("_", " "), scale: 6 }));
  items.push({ buf: board, label: "1x on board", scale: 1 }, { buf: board, label: "4x on board", scale: 4 });
  P.save(P.sheet(items, { cols: 3 }), `${__dirname}/obstacles_preview.png`);
  console.log("preview saved");
}
