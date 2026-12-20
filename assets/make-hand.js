// 보스 "거대한 손" 48x48 스프라이트 생성. 실행: node assets/make-hand.js (미리보기) / node assets/make-hand.js export
// 손목 없이 떠 있는 손. 손목 쪽이 위, 손가락이 아래로 부채처럼 벌어지고 엄지는 손목 가까이에서 옆으로 뻗는다
const P = require(process.env.CODIXEL || "C:/Users/reojh/.claude/skills/codixel/core/pixel.js");

const SKIN = [[244, 206, 170], [222, 170, 132], [176, 118, 98]]; // 밝음, 중간, 어두움 (빛은 왼쪽 위)
const LINE = [26, 18, 24]; // 굵고 짙은 외곽선

// 굵은 선분 [ax, ay, bx, by, 시작 굵기, 끝 굵기] 안인가. 손은 이런 선분들을 합친 한 덩어리다
const inCap = (x, y, [ax, ay, bx, by, ra, rb]) => {
  const t = Math.max(0, Math.min(1, ((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / ((bx - ax) ** 2 + (by - ay) ** 2 || 1)));
  return Math.hypot(x - ax - (bx - ax) * t, y - ay - (by - ay) * t) <= ra + (rb - ra) * t;
};

// 자세마다 손목 한 점, 손가락 네 개의 [뿌리 x, y, 끝 x, y], 엄지의 [뿌리, 마디, 끝]. 46x46 안에 그리고 외곽선이 붙어 48x48이 된다
const POSES = {
  palm: { // 내리치기: 손가락을 쫙 편 손
    wrist: [24, 7],
    fingers: [[14.5, 23, 7.5, 38], [20.5, 25, 18, 43], [27, 25, 30, 42], [32.5, 22, 40, 33.5]],
    thumb: [19, 9, 10.5, 14, 3.5, 17.5],
  },
};

function caps({ wrist: [wx, wy], fingers, thumb: [ax, ay, bx, by, cx, cy] }) {
  return [
    [wx - 3.5, wy, wx + 3.5, wy, 4.6, 4.6],                      // 손목 끝: 뾰족하지 않게 옆으로 넓힌다
    ...fingers.map(([x, y]) => [wx, wy, x, y, 5, 3.6]),          // 손등: 손목에서 손가락 뿌리마다 뻗은 살 (손목 쪽이 좁다)
    ...fingers.map((f) => [...f, 3, 2.4]),                       // 손가락: 끝으로 갈수록 가늘다
    [ax, ay, bx, by, 4, 3.4], [bx, by, cx, cy, 3.4, 2.7],         // 엄지: 손목 옆의 두툼한 뿌리에서 꺾여 나간다
  ];
}

function draw(pose) {
  const list = caps(pose), b = new P.Buf(46, 46), inside = (x, y) => list.some((c) => inCap(x, y, c));
  for (let y = 0; y < 46; y++) for (let x = 0; x < 46; x++) {
    if (!inside(x + 0.5, y + 0.5)) continue;
    // 손 전체를 한 덩어리로 보고 왼쪽 위 가장자리는 밝게, 오른쪽 아래 가장자리는 어둡게 (안쪽에는 선을 넣지 않는다)
    b.pset(x, y, SKIN[!inside(x + 1.5, y + 1.5) ? 2 : !inside(x - 0.5, y - 0.5) ? 0 : 1]);
  }
  return P.outline(b, LINE);
}

const sprites = {};
for (const k in POSES) sprites["hand_" + k] = draw(POSES[k]);
for (const k in sprites) console.assert(sprites[k].w === 48 && sprites[k].h === 48, k + " is not 48x48");

if (process.argv[2] === "export") {
  for (const k in sprites) P.save(sprites[k], `${__dirname}/${k}.png`);
  console.log("exported", Object.keys(sprites).length);
} else { // 미리보기: 크게, 그리고 판 위에 폰과 나란히
  const board = new P.Buf(80, 64);
  for (let y = 0; y < 4; y++) for (let x = 0; x < 5; x++) board.rect(x * 16, y * 16, x * 16 + 16, y * 16 + 16, (x + y) % 2 ? [114, 47, 55] : [237, 228, 220]);
  board.sprite(sprites.hand_palm, 0, 8);
  board.sprite(P.load(`${__dirname}/white_pawn.png`), 56, 32);
  P.save(P.sheet([...Object.entries(sprites).map(([label, buf]) => ({ buf, label, scale: 6 })), { buf: board, label: "3x on board", scale: 3 }], { cols: 4 }), `${__dirname}/hand_preview.png`);
  console.log("preview saved");
}
