// 문 16x16 스프라이트 생성 (닫힘, 열림). 판 위쪽 가장자리 바로 위 칸에 놓는다. 실행: node assets/make-door.js [export]
const P = require(process.env.CODIXEL || "C:/Users/reojh/.claude/skills/codixel/core/pixel.js");

// 돌 아치(l m d, 돌벽과 같은 색) 안에 8칸 폭의 문. 빛은 왼쪽 위. 맨 아랫줄은 판과 맞닿아 외곽선이 없다
const COLS = {
  k: [34, 30, 50], l: [186, 188, 198], m: [142, 144, 162], d: [100, 100, 130],              // 돌
  F: [214, 164, 100], P: [168, 116, 72], s: [104, 66, 52], i: [78, 72, 96], y: [246, 214, 110], // 나무 문짝, 이음매, 쇠띠, 손잡이
  o: [22, 14, 24], a: [96, 52, 58], b: [214, 150, 90], c: [255, 240, 190],                  // 열린 문 안: 어둠에서 바닥 쪽 빛으로
};
const arch = ["....kkkkkkkk....", "..kklllllllmkk..", ".kllmmkkkkmmmdk."]; // 아치 윗부분 (두 그림 공통)
const body = (top, rows) => [...arch, "kllmk" + top + "kmmdk", ...rows.map((r) => "klmk" + r + "kmdk")];
const ART = {
  // 닫힘: 두 짝 나무 문, 쇠띠 두 줄, 가운데 손잡이
  door_closed: body("FFssFF", [
    "PFFssFFP", "PFFssFFP", "iiiiiiii", "PFFssFFP", "PFFssFFP", "PFyssyFP",
    "PFFssFFP", "PFFssFFP", "iiiiiiii", "PFFssFFP", "PFFssFFP", "PFFssFFP",
  ]),
  // 열림: 문짝이 양옆으로 젖혀져 있고(F), 안쪽은 위가 어둡고 바닥으로 갈수록 빛이 샌다
  door_open: body("oooooo", [
    "FooooooF", "FooooooF", "FooooooF", "FoaaaaoF", "FaaaaaaF", "FaabbaaF",
    "FabbbbaF", "FbbbbbbF", "FbbccbbF", "FbccccbF", "FccccccF", "FccccccF",
  ]),
};

// 성배 방으로 가는 문: 흰 대리석 아치와 금띠, 푸른 문짝에 금 성배
const HEAL = { ...COLS,
  k: [48, 40, 62], l: [252, 248, 238], m: [220, 212, 214], d: [168, 160, 182], g: [240, 200, 90], G: [170, 110, 50],
  F: [74, 116, 168], P: [50, 82, 134], s: [32, 48, 88], r: [224, 72, 90], w: [255, 242, 192],
  o: [30, 40, 70], a: [70, 110, 150], b: [160, 212, 220], c: [246, 255, 246],
};
const healBody = (top, rows) => ["....kkkkkkkk....", "..kklllggllmkk..", ".kllmmkggkmmmdk.", "kllmk" + top + "kmmdk",
  ...rows.map((r, i) => i === 1 || i === 10 ? "kggk" + r + "kgGk" : "klmk" + r + "kmdk")];
ART.door_heal_closed = healBody("FFssFF", [
  "PFFssFFP", "PFFssFFP", "PwggggGP", "PgrrrrGP", "PggrrgGP", "PFgggGFP",
  "PFFgGFFP", "PFFgGFFP", "PFgggGFP", "PFFssFFP", "PFFssFFP", "PFFssFFP",
]);
ART.door_heal_open = healBody("oooooo", ART.door_open.slice(4).map((r) => r.slice(4, 12)));
// 보스 방으로 가는 문: 뿔 달린 검은 쇠 아치. 닫힌 문짝은 이빨을 드러낸 얼굴이다. 문짝 자리는 보통 문과 같고 틀만 크다 (왼쪽으로 4, 위로 6)
const BOSS = { ...COLS,
  k: [18, 12, 26], l: [112, 100, 140], m: [72, 62, 98], d: [48, 40, 70], H: [226, 212, 200], h: [150, 126, 140], v: [190, 80, 240],
  F: [70, 50, 96], P: [50, 36, 72], s: [28, 18, 42], e: [200, 90, 255], E: [255, 226, 255], t: [236, 226, 210],
  o: [14, 8, 20], a: [66, 26, 96], b: [150, 60, 210], c: [236, 180, 255],
};
const bossBody = (top, rows) => [
  "..k..................k..", ".kHk................kHk.", ".kHk................kHk.", ".kHhk..kkkkkkkkkk..khHk.",
  "..kHhkkllllllllllkkhHk..", "...kHhlllmmmmmmllmhHk...", "...klllmmmkkkkmmmmddk...", "..klllmmmmmvvmmmmmdddk..",
  "..kllmmmmkkkkkkmmmmddk..", "..klmmmmk" + top + "kmmmddk..", ...rows.map((r) => "..klmmdk" + r + "kmmddk.."),
];
ART.door_boss_closed = bossBody("FFssFF", [
  "PFFssFFP", "eeFssFee", "PeEssEeP", "PFFssFFP", "PFFssFFP", "kkkkkkkk",
  "tktkktkt", "vvvvvvvv", "ktkttktk", "kkkkkkkk", "PFFssFFP", "PFFssFFP",
]);
ART.door_boss_open = bossBody("oooooo", ART.door_open.slice(4).map((r) => r.slice(4, 12)));
const colsOf = (name) => name.includes("heal") ? HEAL : name.includes("boss") ? BOSS : COLS;

const sprites = {};
for (const name in ART) {
  const w = ART[name][0].length, b = new P.Buf(w, ART[name].length);
  console.assert(ART[name].length === (w === 24 ? 22 : 16), name + " 행 수 " + ART[name].length);
  ART[name].forEach((row, y) => {
    console.assert(row.length === w, `${name} ${y}행 길이 ${row.length}`);
    [...row].forEach((ch, x) => ch !== "." && b.pset(x, y, colsOf(name)[ch]));
  });
  sprites[name] = b;
}

if (process.argv[2] === "export") {
  for (const k in sprites) P.save(sprites[k], `${__dirname}/${k}.png`);
  console.log("exported", Object.keys(sprites).length);
} else {
  // 미리보기: 닫힘/열림 확대, 판 위에 나란히 놓은 모습 (4배, 1배)
  const scene = (state) => {
    const b = new P.Buf(16 * 9, 16 * 4);
    for (let y = 0; y < 4; y++) for (let x = 0; x < 9; x++) {
      const odd = (x + y) % 2;
      b.rect(x * 16, y * 16, x * 16 + 16, y * 16 + 16, y < 2 ? odd ? [42, 18, 24] : [52, 40, 44] : odd ? [114, 47, 55] : [237, 228, 220]);
    }
    b.sprite(sprites["door_" + state], 16, 16);
    b.sprite(sprites["door_heal_" + state], 64, 16);
    b.sprite(sprites["door_boss_" + state], 112 - 4, 16 - 6);
    b.sprite(P.load(`${__dirname}/white_pawn.png`), 64, 32);
    return b;
  };
  const items = ["door_heal_closed", "door_heal_open", "door_boss_closed", "door_boss_open"].map((k) => ({ buf: sprites[k], label: k.replace("door_", "").replace("_", " "), scale: 12 }));
  for (const st of ["closed", "open"]) items.push({ buf: scene(st), label: st + " 4x", scale: 4 });
  for (const st of ["closed", "open"]) items.push({ buf: scene(st), label: st + " 1x", scale: 1 });
  P.save(P.sheet(items, { cols: 2 }), `${__dirname}/door_preview.png`);
  console.log("preview saved");
}
