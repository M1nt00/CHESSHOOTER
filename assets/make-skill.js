// 특수 능력 대기시간 표시 후보 미리보기. 실행: node assets/make-skill.js
// 후보마다 왼쪽부터 대기 0%, 50%, 다 참. # 몸통(차오르는 부분), o 테두리, * 다 찼을 때만 켜지는 부분
const P = require(process.env.CODIXEL || "C:/Users/reojh/.claude/skills/codixel/core/pixel.js");
const BG = [26, 18, 24], EDGE = [20, 10, 16], OFF = [84, 68, 76], ON = [240, 200, 90], FULL = [255, 242, 192], LINE = [170, 110, 50];

const SHAPES = {
  "A bolt": { rows: [
    ".....oooo.", "....o###o.", "...o###o..", "..o###o...", ".o###oooo.", ".o######o.", ".oooo###o.", "...o###o..", "..o###o...", ".o###o....", ".o##o.....", ".ooo......"] },
  "B gem": { rows: [
    "....ooo....", "...o###o...", "..o#####o..", ".o#######o.", "o#########o", ".o#######o.", "..o#####o..", "...o###o...", "....ooo...."] },
  "C dial": { dial: true, rows: [
    "...ooooo...", "..o#####o..", ".o#######o.", "o#########o", "o#########o", "o#########o", "o#########o", "o#########o", ".o#######o.", "..o#####o..", "...ooooo..."] },
  "D bar": { side: true, rows: [
    "oooooooooooooooooooo", "o##################o", "o##################o", "o##################o", "oooooooooooooooooooo"] },
  "E slot": { rows: [
    "oooooooooooo", "o##########o", "o##########o", "o##########o", "o##########o", "o##########o", "o##########o", "o##########o", "o##########o", "o##########o", "o##########o", "oooooooooooo"] },
  "F mouse": { rows: [
    "..ooooooo..", ".o###o***o.", "o####o****o", "o####o****o", "o####o****o", "ooooooooooo", "o#########o", "o#########o", "o#########o", "o#########o", ".o#######o.", "..ooooooo.."] },
};

const items = [];
for (const name in SHAPES) {
  const { rows, dial, side } = SHAPES[name], w = rows[0].length, h = rows.length, gap = 4, b = new P.Buf((w + gap) * 3 + gap, h + 6);
  console.assert(rows.every((r) => r.length === w), name);
  b.rect(0, 0, b.w, b.h, BG);
  [0, 0.5, 1].forEach((f, i) => rows.forEach((r, y) => [...r].forEach((ch, x) => {
    if (ch === ".") return;
    const a = (Math.atan2(x - (w - 1) / 2, (h - 1) / 2 - y) / (Math.PI * 2) + 1) % 1; // 12시에서 시계 방향 0~1
    const lit = dial ? a < f : side ? (x - 1) / (w - 2) < f : (h - 1 - y) / h < f; // 다이얼은 시계 방향, 막대는 왼쪽부터, 나머지는 아래부터 찬다
    const c = ch === "o" ? (f === 1 ? LINE : EDGE) : ch === "*" ? (f === 1 ? FULL : OFF) : f === 1 ? (y < h / 3 ? FULL : ON) : lit ? ON : OFF;
    b.pset(gap + i * (w + gap) + x, 3 + y, c);
  })));
  items.push({ buf: b, label: name, scale: 6 });
}
P.save(P.sheet(items, { cols: 2 }), `${__dirname}/skill_preview.png`);
console.log("preview saved");
