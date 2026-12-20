// 제목 로고 후보. 실행: node assets/make-logo.js  (미리보기만 만든다)
const P = require(process.env.CODIXEL || "C:/Users/reojh/.claude/skills/codixel/core/pixel.js");

// 5x7 글자를 두 배로 키워 획 두께 2도트의 10x14 글자로 쓴다
const G = {
  C: [".###.", "#...#", "#....", "#....", "#....", "#...#", ".###."],
  H: ["#...#", "#...#", "#...#", "#####", "#...#", "#...#", "#...#"],
  E: ["#####", "#....", "#....", "####.", "#....", "#....", "#####"],
  S: [".####", "#....", "#....", ".###.", "....#", "....#", "####."],
  O: [".###.", "#...#", "#...#", "#...#", "#...#", "#...#", ".###."],
  T: ["#####", "..#..", "..#..", "..#..", "..#..", "..#..", "..#.."],
  R: ["####.", "#...#", "#...#", "####.", "#.#..", "#..#.", "#...#"],
};
const CREAM = [[255, 246, 214], [240, 214, 150], [196, 150, 104]]; // 위 밝음, 가운데, 아래 어두움
const RED = [[255, 120, 110], [226, 58, 72], [150, 30, 58]];
const LINE = [26, 18, 24], DEEP = [84, 22, 40];

// colors(i): i번째 글자의 색 세 단계. depth: 아래로 깔리는 두께(입체감)
function logo(text, colors, depth) {
  const w = text.length * 11 - 1, b = new P.Buf(w, 14 + depth);
  [...text].forEach((ch, i) => G[ch].forEach((row, y) => [...row].forEach((c, x) => {
    if (c !== "#") return;
    for (let sy = 0; sy < 2; sy++) for (let sx = 0; sx < 2; sx++) {
      const px = i * 11 + x * 2 + sx, py = y * 2 + sy;
      for (let d = depth; d > 0; d--) b.pset(px, py + d, DEEP);
    }
  })));
  [...text].forEach((ch, i) => G[ch].forEach((row, y) => [...row].forEach((c, x) => {
    if (c !== "#") return;
    for (let sy = 0; sy < 2; sy++) for (let sx = 0; sx < 2; sx++) {
      const py = y * 2 + sy;
      b.pset(i * 11 + x * 2 + sx, py, colors(i)[py < 4 ? 0 : py < 10 ? 1 : 2]);
    }
  })));
  return P.outline(b, LINE);
}

const T = "CHESSHOOTER";
const cands = {
  "A cream": logo(T, () => CREAM, 0),
  "B chess cream + hooter red": logo(T, (i) => (i < 5 ? CREAM : RED), 0),
  "C two tone + 3d": logo(T, (i) => (i < 5 ? CREAM : RED), 2),
  "D red + 3d": logo(T, () => RED, 2),
};
if (process.argv[2] === "export") {
  P.save(cands[process.argv[3]], `${__dirname}/logo.png`);
  console.log("exported", process.argv[3]);
} else {
  const items = Object.entries(cands).map(([label, buf]) => {
    const bg = new P.Buf(128, 24);
    bg.rect(0, 0, 128, 24, [26, 18, 24]);
    bg.sprite(buf, (128 - buf.w) >> 1, (24 - buf.h) >> 1);
    return { buf: bg, label, scale: 4 };
  });
  P.save(P.sheet(items, { cols: 1 }), `${__dirname}/logo_preview.png`);
  console.log("preview saved", Object.values(cands).map((b) => b.w + "x" + b.h).join(" "));
}
