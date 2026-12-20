// 보스 "거대한 손": 참고 사진(hand_ref_*.png)을 픽셀로 바꾼다 (codixel 방식). 실행: node assets/make-hand-ref.js (미리보기) / node assets/make-hand-ref.js export
// 순서: 배경 지우기 → 팔 잘라내기 → 손가락이 아래를 향하게 돌리기 → 46px로 줄이기 → 색 줄이기 → 가장자리 다듬기 → 명암 정리 → 외곽선
const P = require(process.env.CODIXEL || "C:/Users/reojh/.claude/skills/codixel/core/pixel.js");
const SIZE = 46, COLORS = 4, LINE = [26, 18, 24];
// lines: 겹친 손가락 사이에 긋는 외곽선 색 꺾은선들 (48x48 그림의 x, y 쌍). 사진에서 자동으로 뽑으면 점선처럼 끊겨서 손으로 놓는다
// flip: 그림을 좌우로 뒤집는다 (편 손처럼 엄지가 오른쪽에 오게). wrist, axis, lines는 뒤집기 전 그림 기준으로 적고 코드가 함께 뒤집는다
// 자세마다: key 배경 지우는 법(white 흰 배경 / skin 살색만 남기기), wrist 손목의 한 점, axis 손목→손가락 방향, turn 손가락이 아래를 향하도록 돌리는 각도
const POSES = {
  palm: { key: "white", wrist: [175, 335], axis: [0.885, -0.465], turn: 117.7 },  // 내리치기: 쫙 편 손
  flick: { key: "white", flip: true, wrist: [512, 255], axis: [0, 1], turn: 0, lines: [[11, 16, 12, 22, 11, 27], [19, 27, 18, 35], [26, 27, 26, 33]] }, // 튕기기: 엄지에 건 가운뎃손가락 (나노 바나나로 만든 그림)
  pinch: { key: "white", flip: true, wrist: [450, 235], axis: [0.1, 0.995], turn: 0, lines: [[29, 24, 26, 33, 24, 38], [35, 23, 33, 37, 31, 41], [38, 26, 38, 34], [18, 37, 16, 41]] }, // 말 놓기: 엄지와 검지로 집는 손 (나노 바나나로 만든 그림. 말은 게임에서 따로 그린다)
};

function keySkin(src) { // 어두운 배경의 사진: 살색인 점만 남기고, 그중 가장 큰 덩어리만 쓴다
  const ok = new Uint8Array(src.w * src.h), id = new Int32Array(src.w * src.h), sizes = [0];
  for (let i = 0; i < ok.length; i++) { const v = src.px[i], r = v & 255, g = v >> 8 & 255, b = v >> 16 & 255; ok[i] = r > 70 && r > g + 12 && g > b && r - b > 30; }
  for (let i = 0; i < ok.length; i++) {
    if (!ok[i] || id[i]) continue;
    const n = sizes.length, todo = [i]; id[i] = n; sizes.push(0);
    while (todo.length) {
      const j = todo.pop(), x = j % src.w; sizes[n]++;
      for (const k of [j - 1, j + 1, j - src.w, j + src.w]) if (k >= 0 && k < ok.length && ok[k] && !id[k] && Math.abs(k % src.w - x) <= 1) { id[k] = n; todo.push(k); }
    }
  }
  const best = sizes.indexOf(Math.max(...sizes)), out = new P.Buf(src.w, src.h);
  for (let i = 0; i < ok.length; i++) if (id[i] === best) out.px[i] = src.px[i];
  return out;
}

let shared = null;
function make(name, { key, wrist, axis, turn, lines = [], flip }) {
  const raw = P.load(`${__dirname}/hand_ref_${name}.png`);
  if (flip) {
    for (let y = 0; y < raw.h; y++) raw.px.subarray(y * raw.w, (y + 1) * raw.w).reverse();
    wrist = [raw.w - 1 - wrist[0], wrist[1]]; axis = [-axis[0], axis[1]];
    lines = lines.map((c) => c.map((v, i) => i % 2 ? v : 47 - v));
  }
  const src = key === "skin" ? keySkin(raw) : P.removeBg(raw, { tol: 40, erode: 1, flood: false }); // flood: false: 손가락으로 만든 고리 안의 흰 배경도 지운다
  let cut = src;
  if (wrist) { // 손목 선보다 팔 쪽은 버리되, 끝을 일자로 자르지 않고 납작한 반타원으로 둥글린다
    const along = (x, y) => (x - wrist[0]) * axis[0] + (y - wrist[1]) * axis[1], side = (x, y) => -(x - wrist[0]) * axis[1] + (y - wrist[1]) * axis[0];
    let lo = Infinity, hi = -Infinity; // 손목 선 위에서 팔이 차지하는 폭
    for (let y = 0; y < src.h; y++) for (let x = 0; x < src.w; x++)
      if (src.px[y * src.w + x] >>> 24 && Math.abs(along(x, y)) < 1.5) { lo = Math.min(lo, side(x, y)); hi = Math.max(hi, side(x, y)); }
    const mid = (lo + hi) / 2, half = (hi - lo) / 2, CAP = 0.3;
    cut = new P.Buf(src.w, src.h);
    for (let y = 0; y < src.h; y++) for (let x = 0; x < src.w; x++) {
      const a = along(x, y);
      if (a >= 0 || ((side(x, y) - mid) / half) ** 2 + (a / (half * CAP)) ** 2 < 1) cut.px[y * src.w + x] = src.px[y * src.w + x];
    }
  }
  const big = Math.ceil(Math.hypot(src.w, src.h)), rot = new P.Buf(big, big), c = Math.cos(turn * Math.PI / 180), s = Math.sin(turn * Math.PI / 180);
  for (let y = 0; y < big; y++) for (let x = 0; x < big; x++) { // 돌린 그림의 각 점을 원본에서 찾아온다
    const dx = x - big / 2, dy = y - big / 2, sx = Math.round(dx * c + dy * s + src.w / 2), sy = Math.round(-dx * s + dy * c + src.h / 2);
    if (sx >= 0 && sy >= 0 && sx < src.w && sy < src.h) rot.px[y * big + x] = cut.px[sy * src.w + sx];
  }
  const full = P.trim(rot, 0);
  const small = full.w >= full.h ? P.resize(full, SIZE) : P.resize(full, Math.round(SIZE * full.w / full.h), SIZE);
  const quant = P.quantize(small, COLORS, { dither: false }), q = P.smoothEdge(P.cleanup(quant.buf, { tol: 20 }));
  // 사진의 힘줄과 그늘은 조금만 남긴다: 안쪽은 바탕색에 사진의 어두운 자리만 한 단계 어둡게, 왼쪽 위 가장자리는 밝게, 오른쪽 아래 가장자리는 어둡게
  const tones = [...quant.palette].sort((a, b) => b[0] + b[1] + b[2] - a[0] - a[1] - a[2]), solid = (x, y) => x >= 0 && y >= 0 && x < q.w && y < q.h && q.px[y * q.w + x] >>> 24;
  const tone = (x, y) => { // 그 점의 사진 색이 밝은 순서로 몇 번째인가
    const v = q.px[y * q.w + x], d = tones.map(([r, g, b]) => (r - (v & 255)) ** 2 + (g - (v >> 8 & 255)) ** 2 + (b - (v >> 16 & 255)) ** 2);
    return d.indexOf(Math.min(...d));
  };
  shared = shared || tones; // 사진마다 살빛이 달라서, 칠할 때는 첫 자세(편 손)의 색을 모든 자세에 쓴다
  const pad = new P.Buf(SIZE, SIZE);
  for (let y = 0; y < q.h; y++) for (let x = 0; x < q.w; x++)
    if (solid(x, y)) pad.pset(x + ((SIZE - q.w) >> 1), y + ((SIZE - q.h) >> 1), shared[!solid(x + 1, y + 1) ? shared.length - 1 : !solid(x - 1, y - 1) ? 0 : tone(x, y) >= 2 ? 2 : 1]);
  const hand = P.outline(pad, LINE);
  for (const c of lines) for (let i = 0; i + 3 < c.length; i += 2) {
    const n = Math.max(Math.abs(c[i + 2] - c[i]), Math.abs(c[i + 3] - c[i + 1])) || 1;
    for (let k = 0; k <= n; k++) hand.pset(Math.round(c[i] + (c[i + 2] - c[i]) * k / n), Math.round(c[i + 1] + (c[i + 3] - c[i + 1]) * k / n), LINE);
  }
  console.assert(hand.w === 48 && hand.h === 48, name + " 손이 48x48이 아니다");
  return { raw, full, hand };
}

// 튕긴 후: 튕기는 손에서 접힌 가운뎃손가락만 곧게 편다. 사진이 없어서 48x48 그림에 직접 그린다 (자리는 눈금 그림에서 읽었다)
function flicked(src) {
  const b = new P.Buf(48, 48), [lit, base, dark] = shared; b.px.set(src.px);
  for (let y = 32; y <= 38; y++) b.px[y * 48 + 29] = 0;  // 접혀 있던 마디의 오른쪽 끝
  for (let y = 35; y <= 38; y++) b.px[y * 48 + 21] = 0;  // 약지와의 사이를 한 도트 띄운다
  for (let y = 27; y <= 45; y++) for (let x = 23; x <= 27; x++) b.pset(x, y, x === 23 && y >= 35 ? lit : x === 27 && y >= 32 ? dark : base);
  for (let y = 35; y <= 45; y++) b.pset(22, y, LINE);
  for (let y = 32; y <= 45; y++) b.pset(28, y, LINE);
  for (let x = 23; x <= 27; x++) { b.pset(x, 46, x === 23 || x === 27 ? LINE : dark); if (x > 23 && x < 27) b.pset(x, 47, LINE); }
  return b;
}
const show = (b, n) => { const k = n / Math.max(b.w, b.h); return P.resize(b, Math.round(b.w * k), Math.round(b.h * k)); }; // 미리보기에 넣을 크기로 줄인다
const made = Object.fromEntries(Object.keys(POSES).map((k) => [k, make(k, POSES[k])])); // palm이 맨 먼저여야 한다 (색의 기준)
made.flicked = { hand: flicked(made.flick.hand) };
if (process.argv[2] === "export") { for (const k in made) P.save(made[k].hand, `${__dirname}/hand_${k}.png`); console.log("exported", Object.keys(made).length); }
else if (process.argv[2] === "full") P.save(made.palm.full, `${__dirname}/hand_palm_full.png`); // 뼈대를 넣을 큰 그림 (make-hand-rig.js가 쓴다)
else if (process.argv[2] === "ruler") { // 줄을 놓을 자리를 읽으려고 눈금을 붙여 크게 본다
  P.save(P.sheet(["flick", "pinch"].flatMap((k) => [{ buf: show(made[k].full, 480), label: k }, P.ruler(made[k].hand, 10, { step: 4 })]), { cols: 2 }), `${__dirname}/hand_ruler.png`);
} else {
  const items = [];
  items.push({ buf: made.flick.hand, label: "flick (before)", scale: 8 }, { buf: made.flicked.hand, label: "flicked (after)", scale: 8 }, { buf: made.flicked.hand, label: "1x", scale: 1 });
  for (const k in made) if (made[k].raw) items.push({ buf: show(made[k].raw, 240), label: k + " reference" }, { buf: show(made[k].full, 240), label: "cut + turned" }, { buf: made[k].hand, label: "pixel", scale: 5 });
  P.save(P.sheet(items, { cols: 3 }), `${__dirname}/hand_preview.png`);
  console.log("preview saved");
}
