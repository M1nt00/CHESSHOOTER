// 체스 말 6종 16x16 스프라이트 생성. 실행: node assets/make-pieces.js
const P = require(process.env.CODIXEL || "C:/Users/reojh/.claude/skills/codixel/core/pixel.js");

// 14x14 실루엣 (# 몸통, = 한 단계 어두운 홈). 외곽선 1px이 붙어 16x16이 된다.
const SHAPES = {
  pawn: [
    "..............",
    "..............",
    ".....####.....",
    "....######....",
    "....######....",
    ".....####.....",
    "....######....",
    ".....####.....",
    ".....####.....",
    "....######....",
    "....######....",
    "...========...",
    "..##########..",
    "..##########..",
  ],
  knight: [
    "......#.#.....",
    ".....#####....",
    "....#######...",
    "...#########..",
    "..###.######..",
    ".###########..",
    ".#####.#####..",
    "..###..#####..",
    "......######..",
    ".....######...",
    "....#######...",
    "...========...",
    "..##########..",
    "..##########..",
  ],
  bishop: [
    "......##......",
    ".....####.....",
    "....###.##....",
    "....##.###....",
    "....######....",
    ".....####.....",
    "....======....",
    ".....####.....",
    ".....####.....",
    "....######....",
    "...########...",
    "..==========..",
    ".############.",
    ".############.",
  ],
  // 칸을 위아래로 꽉 채운 14줄. 받침 폭은 폰과 같은 10
  rook: [
    "..##.####.##..",
    "..##.####.##..",
    "..##########..",
    "...========...",
    "....######....",
    "....######....",
    "....######....",
    "....######....",
    "....######....",
    "....######....",
    "...########...",
    "..==========..",
    "..##########..",
    "..##########..",
  ],
  // 끝이 뾰족한 삼각형 네 개가 부채처럼 벌어진다. 안쪽 둘이 높다. 끝 사이가 모두 3도트가 되도록 폭을 홀수(13)로 잡았다. 룩의 네모난 성벽과 헷갈리지 않게
  queen: [
    "....#...#.....",
    "....#...#.....",
    "#...##.##...#.",
    "##..##.##..##.",
    ".##.#####.##..",
    ".###########..",
    "..#########...",
    "...=======....",
    "....#####.....",
    "....#####.....",
    "...#######....",
    "..=========...",
    ".###########..",
    ".###########..",
  ],
  king: [
    "......##......",
    "....######....",
    "......##......",
    "..##.####.##..",
    ".############.",
    ".############.",
    "..##########..",
    "...========...",
    "....######....",
    "....######....",
    "...########...",
    "..==========..",
    ".############.",
    ".############.",
  ],
};

// [밝음, 중간, 어두움, 외곽선] 어두울수록 차가운 색으로 기운다
const TEAMS = {
  white: [[250, 240, 208], [214, 190, 140], [150, 118, 108], [58, 40, 58]],
  black: [[120, 124, 160], [72, 74, 108], [40, 40, 66], [12, 12, 24]],
};

function draw(rows, [light, mid, dark, line]) {
  const b = new P.Buf(14, 14);
  rows.forEach((row, y) => {
    const x0 = row.search(/[#=]/), x1 = Math.max(row.lastIndexOf("#"), row.lastIndexOf("="));
    for (let x = x0; x <= x1; x++) {
      if (row[x] === ".") continue;
      // 빛은 왼쪽 위: 행 폭의 왼쪽 1/4 밝음, 오른쪽 1/3 어두움
      const t = (x - x0 + 0.5) / (x1 - x0 + 1);
      // "=" 는 홈(테두리 선): 한 단계 어둡게
      const step = (t < 0.26 ? 0 : t < 0.67 ? 1 : 2) + (row[x] === "=" ? 1 : 0);
      b.pset(x, y, [light, mid, dark, dark][step]);
    }
  });
  return P.outline(b, line);
}

const sprites = {};
for (const team in TEAMS) for (const name in SHAPES) sprites[`${team}_${name}`] = draw(SHAPES[name], TEAMS[team]);

for (const k in sprites) console.assert(sprites[k].w === 16 && sprites[k].h === 16, k + " is not 16x16");

if (process.argv[2] === "export") {
  for (const k in sprites) P.save(sprites[k], `${__dirname}/${k}.png`);
  console.log("exported", Object.keys(sprites).length);
} else if (process.argv[2] === "export-queen") { // 퀸만 내보낸다
  for (const k of ["white_queen", "black_queen"]) P.save(sprites[k], `${__dirname}/${k}.png`);
  console.log("exported queens");
} else if (process.argv[2] === "promo") { // 새 퀸 미리보기: 전, 후, 폰, 판 색 위의 3배
  const cell = (c, s) => { const b = new P.Buf(16, 16); b.rect(0, 0, 16, 16, c); b.sprite(s, 0, 0); return b; };
  const row = (s) => { const b = new P.Buf(48, 16); [[237, 228, 220], [114, 47, 55]].forEach((c, i) => b.sprite(cell(c, s), i * 16 + (i ? 16 : 0), 0)); b.sprite(cell([114, 47, 55], sprites.white_pawn), 16, 0); return b; };
  P.save(P.sheet([{ buf: P.load(`${__dirname}/white_queen.png`), label: "before", scale: 10 }, { buf: sprites.white_queen, label: "after", scale: 10 },
    { buf: sprites.white_rook, label: "rook", scale: 10 }, { buf: sprites.white_bishop, label: "bishop", scale: 10 }, { buf: sprites.white_king, label: "king", scale: 10 }, { buf: sprites.black_queen, label: "black", scale: 10 }, { buf: row(sprites.white_queen), label: "3x", scale: 3 }], { cols: 4 }), `${__dirname}/promo_preview.png`);
} else if (process.argv[2] === "rook") {
  const cell = (c) => { const b = new P.Buf(16, 16); b.rect(0, 0, 16, 16, c); b.sprite(sprites.black_rook, 0, 0); return b; };
  P.save(P.sheet([{ buf: P.load(`${__dirname}/black_rook.png`), label: "before", scale: 8 }, { buf: sprites.black_rook, label: "after", scale: 8 },
    { buf: sprites.black_pawn, label: "pawn", scale: 8 }, { buf: cell([237, 228, 220]), label: "3x", scale: 3 }, { buf: cell([114, 47, 55]), label: "3x", scale: 3 }], { cols: 5 }), `${__dirname}/rook_preview.png`);
} else {
  // 미리보기: 8배 확대 + 체스판 색 위의 1배
  const board = new P.Buf(16 * 6, 16 * 2);
  Object.values(sprites).forEach((s, i) => {
    const x = (i % 6) * 16, y = Math.floor(i / 6) * 16;
    board.rect(x, y, x + 16, y + 16, (i + Math.floor(i / 6)) % 2 ? [118, 150, 86] : [238, 238, 210]);
    board.sprite(s, x, y);
  });
  const items = Object.entries(sprites).map(([label, buf]) => ({ buf, label: label.replace("_", " "), scale: 8 }));
  items.push({ buf: board, label: "1x on board", scale: 1 }, { buf: board, label: "3x on board", scale: 3 });
  P.save(P.sheet(items, { cols: 6 }), `${__dirname}/preview.png`);
  console.log("preview saved");
}
