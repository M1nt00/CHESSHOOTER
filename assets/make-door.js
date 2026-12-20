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

const sprites = {};
for (const name in ART) {
  const b = new P.Buf(16, 16);
  console.assert(ART[name].length === 16, name + " 행 수 " + ART[name].length);
  ART[name].forEach((row, y) => {
    console.assert(row.length === 16, `${name} ${y}행 길이 ${row.length}`);
    [...row].forEach((ch, x) => ch !== "." && b.pset(x, y, COLS[ch]));
  });
  sprites[name] = b;
}

if (process.argv[2] === "export") {
  for (const k in sprites) P.save(sprites[k], `${__dirname}/${k}.png`);
  console.log("exported", Object.keys(sprites).length);
} else {
  // 미리보기: 8배 확대 + 게임처럼 어두운 위쪽 여백과 판 맨 윗줄 위에 놓은 모습
  const scene = (door) => {
    const b = new P.Buf(16 * 5, 16 * 3);
    b.rect(0, 0, 80, 16, [26, 18, 24]);
    for (let y = 0; y < 2; y++) for (let x = 0; x < 5; x++)
      b.rect(x * 16, 16 + y * 16, x * 16 + 16, 32 + y * 16, (x + y) % 2 ? [114, 47, 55] : [237, 228, 220]);
    b.sprite(door, 32, 0);
    b.sprite(P.load(`${__dirname}/white_pawn.png`), 32, 14);
    return b;
  };
  const items = Object.entries(sprites).map(([label, buf]) => ({ buf, label: label.replace("_", " "), scale: 8 }));
  for (const k in sprites) items.push({ buf: scene(sprites[k]), label: k.replace("door_", "") + " 4x", scale: 4 });
  for (const k in sprites) items.push({ buf: scene(sprites[k]), label: k.replace("door_", "") + " 1x", scale: 1 });
  P.save(P.sheet(items, { cols: 2 }), `${__dirname}/door_preview.png`);
  console.log("preview saved");
}
