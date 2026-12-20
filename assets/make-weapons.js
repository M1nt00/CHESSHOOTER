// 무기 스프라이트 생성. 미리보기: node assets/make-weapons.js / 내보내기: node assets/make-weapons.js export
const P = require(process.env.CODIXEL || "C:/Users/reojh/.claude/skills/codixel/core/pixel.js");

const LINE = [16, 14, 24];
const COLS = { h: [214, 220, 236], L: [140, 146, 176], d: [78, 80, 110], g: [132, 84, 60], G: [176, 118, 82], o: [44, 44, 66] };

// 오른쪽 위 대각선을 겨눈 권총, 살짝 위에서 내려다본 쿼터뷰: 총열 윗면(h)이 넓게 보이고 옆면(L, d)은 얇으며,
// 총구 끝에 구멍(o)이 보이고 손잡이는 짧게 눌려 보인다. 외곽선이 붙어 7x8이 된다
const PISTOL = [
  "..hho",
  ".hhLd",
  "hhLd.",
  "hLdG.",
  ".dGg.",
  "..g..",
];

// 총구 섬광 (가운데가 총구 바로 앞)
const FLASH = [
  "..y..",
  ".ywy.",
  "ywwwy",
  ".ywy.",
  "..y..",
];
const FLASH_COLS = { y: [255, 214, 96], w: [255, 250, 224] };

// (dx, dy) 대각선을 겨누도록 돌린다. 아래를 겨눌 때는 뒤집지 않고 전치해서 손잡이가 항상 아래로 오게 한다
function draw(rows, cols, dx = 1, dy = -1) {
  if (dy > 0) { rows = [...rows[0]].map((_, x) => rows.map((r) => r[x]).join("")); dx = -dx; }
  if (dx < 0) rows = rows.map((r) => [...r].reverse().join(""));
  const b = new P.Buf(rows[0].length, rows.length);
  rows.forEach((row, y) => [...row].forEach((ch, x) => cols[ch] && b.pset(x, y, cols[ch])));
  return b;
}
const pistol = (dx, dy) => P.outline(draw(PISTOL, COLS, dx, dy), LINE);

console.assert(pistol(1, -1).w === 7 && pistol(1, -1).h === 8 && pistol(1, 1).w === 8, "pistol size");

if (process.argv[2] === "export") {
  P.save(pistol(1, -1), `${__dirname}/pistol.png`);
  P.save(draw(FLASH, FLASH_COLS), `${__dirname}/muzzle_flash.png`);
  console.log("exported pistol.png, muzzle_flash.png");
} else {
  // 미리보기: 바라보는 방향 4가지 × (대기, 발사). 3x3칸 체스판 가운데에 폰
  const T = 16, LIFT = 2, WINE = [114, 47, 55], WHITE = [237, 228, 220];
  const pawn = P.load(`${__dirname}/white_pawn.png`);
  const scene = ([fx, fy], fire) => {
    const b = new P.Buf(T * 3, T * 3);
    // 앞쪽 대각선 두 칸: 바라보는 방향 + 그 좌우
    const diags = [-1, 1].map((s) => (fx ? [fx, s] : [s, fy]));
    for (let y = 0; y < 3; y++)
      for (let x = 0; x < 3; x++) {
        let c = (x + y) % 2 ? WINE : WHITE;
        if (fire && diags.some(([dx, dy]) => dx + 1 === x && dy + 1 === y)) c = P.mix(c, [255, 230, 140], 0.55);
        b.rect(x * T, y * T, x * T + T, y * T + T, c);
      }
    const cx = T + T / 2, cy = T + T / 2;
    b.rect(cx - 6, cy + 4, cx + 6, cy + 7, P.mix(WINE, [24, 8, 18], 0.4));
    b.sprite(pawn, T, T - LIFT);
    for (const [dx, dy] of diags) {
      const kick = fire ? 1 : 0; // 발사 시 총이 몸 쪽으로 1px 밀린다
      const gun = pistol(dx, dy);
      const left = Math.round(cx + dx * (7 - kick) - gun.w / 2), top = Math.round(cy - LIFT + dy * (4 - kick) - gun.h / 2);
      b.sprite(gun, left, top);
      if (fire) {
        // 총구는 스프라이트에서 겨누는 쪽 모서리
        const mx = left + (dx > 0 ? gun.w : -1), my = top + (dy > 0 ? gun.h : -1);
        b.line(mx, my, cx + dx * (T - 2), cy + dy * (T - 2), [255, 240, 170]);
        b.sprite(draw(FLASH, FLASH_COLS), mx + dx - 2, my + dy - 2);
      }
    }
    return b;
  };
  const dirs = { up: [0, -1], right: [1, 0], down: [0, 1], left: [-1, 0] };
  const items = [];
  for (const fire of [false, true])
    for (const name in dirs) items.push({ buf: scene(dirs[name], fire), label: `${name} ${fire ? "fire" : "idle"}`, scale: 5 });
  items.push({ buf: pistol(1, -1), label: "pistol up", scale: 12 }, { buf: pistol(1, 1), label: "pistol down", scale: 12 }, { buf: scene(dirs.up, false), label: "1x", scale: 1 }, { buf: scene(dirs.up, true), label: "1x fire", scale: 1 });
  P.save(P.sheet(items, { cols: 4 }), `${__dirname}/weapons_preview.png`);
  console.log("preview saved");
}
