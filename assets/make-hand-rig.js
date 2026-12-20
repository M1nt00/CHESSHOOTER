// 보스 "거대한 손": 편 손 큰 그림(hand_palm_full.png, make-hand-ref.js full 로 만든다)에 뼈대를 넣어 다른 자세를 만든다 (codixel P.Rig)
// 실행: node assets/make-hand-rig.js (뼈대와 담당 영역 미리보기)
const P = require(process.env.CODIXEL || "C:/Users/reojh/.claude/skills/codixel/core/pixel.js");
const full = P.load(`${__dirname}/hand_palm_full.png`);
// 관절 자리는 눈금 그림에서 읽었다 (큰 그림의 x, y). 손가락마다 뿌리 마디와 끝 마디 두 개
const FINGERS = { pinky: [55, 150, 36, 192, 16, 255], ring: [95, 165, 80, 222, 62, 312], middle: [135, 170, 140, 236, 140, 342], index: [176, 175, 196, 232, 213, 320], thumb: [200, 72, 252, 112, 312, 150] };
const rig = new P.Rig(full).bone("palm", null, 120, 8, 118, 150);
for (const k in FINGERS) { const [x, y, mx, my, tx, ty] = FINGERS[k]; rig.bone(k + "1", "palm", x, y, mx, my).bone(k + "2", k + "1", mx, my, tx, ty); }
rig.bind({ joint: 6, paint: { palm: [[30, 50], [88, 50], [88, 150], [60, 138], [30, 128]] } }); // 새끼손가락이 손등 옆구리까지 가져가서 손바닥에 돌려준다

const S = 2, bones = P.ruler(full, S, { step: 20 }), own = P.ruler(rig.ownerMap(), S, { step: 20 });
rig.drawBones(bones, 0, 0, {}, { scale: S }); rig.drawBones(own, 0, 0, {}, { scale: S });
P.save(P.sheet([{ buf: bones, label: "bones" }, { buf: own, label: "owners" }, rig.legend()], { cols: 3 }), `${__dirname}/hand_preview.png`);
console.log("preview saved");
