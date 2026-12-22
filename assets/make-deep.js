// 보스 "THE DEEP": 참고 그림(deep_ref_*.png)을 픽셀로 바꾼다 (codixel 방식). 실행: node assets/make-deep.js (미리보기)
// 순서: 배경 지우기 → 물 지우기 → 가장 큰 덩어리만 남기기 → 원본 크기에서 색 줄이기 → 줄이기 → 가장자리 다듬기 → 외곽선
const P = require(process.env.CODIXEL || "C:/Users/reojh/.claude/skills/codixel/core/pixel.js");
const LINE = [26, 18, 24], TENT_H = 64, EYE_W = [48, 64];

function cut(file) { // 회색 배경과 청록색 물을 지우고 가장 큰 덩어리만 남긴다
  const src = P.removeBg(P.load(`${__dirname}/${file}`), { tol: 40, erode: 1 }), n = src.w * src.h;
  for (let i = 0; i < n; i++) { const v = src.px[i], r = v & 255, g = v >> 8 & 255, b = v >> 16 & 255; if (g > r + 4 && b > r) src.px[i] = 0; } // 물: 초록과 파랑이 빨강보다 센 점. 보라와 노랑은 빨강이 세다
  const id = new Int32Array(n), sizes = [0];
  for (let i = 0; i < n; i++) {
    if (!(src.px[i] >>> 24) || id[i]) continue;
    const k = sizes.length, todo = [i]; id[i] = k; sizes.push(0);
    while (todo.length) {
      const j = todo.pop(), x = j % src.w; sizes[k]++;
      for (const m of [j - 1, j + 1, j - src.w, j + src.w]) if (m >= 0 && m < n && src.px[m] >>> 24 && !id[m] && Math.abs(m % src.w - x) <= 1) { id[m] = k; todo.push(m); }
    }
  }
  const best = sizes.indexOf(Math.max(...sizes));
  for (let i = 0; i < n; i++) if (id[i] !== best) src.px[i] = 0;
  return src;
}
const finish = (b) => P.outline(P.smoothEdge(P.cleanup(b, { tol: 20 })), LINE);

// 촉수
const tentFull = P.trim(cut("deep_ref_tentacle.png"), 0);
const tq = P.quantize(tentFull, 7);
const tent = finish(P.resize(tq.buf, Math.round(TENT_H * tentFull.w / tentFull.h), TENT_H, { mode: true }));

// 눈: 뜬 눈과 감은 눈을 같은 틀로 잘라 같은 색으로 줄인다. 겹쳐서 깜빡임을 만들기 때문
const openAll = cut("deep_ref_eye.png"), shutAll = cut("deep_ref_eye_closed.png");
const bo = P.bounds(openAll), bs = P.bounds(shutAll);
const x0 = Math.min(bo.x, bs.x), y0 = Math.min(bo.y, bs.y), x1 = Math.max(bo.x + bo.w, bs.x + bs.w), y1 = Math.max(bo.y + bo.h, bs.y + bs.h);
const eyeOpen = P.crop(openAll, x0, y0, x1 - x0, y1 - y0), eyeShut = P.crop(shutAll, x0, y0, x1 - x0, y1 - y0);
const eq = P.quantize(eyeOpen, 10), sq = P.quantize(eyeShut, 10, { palette: eq.palette });
const eyes = EYE_W.map((w) => { const h = Math.round(w * eyeOpen.h / eyeOpen.w); return [finish(P.resize(eq.buf, w, h, { mode: true })), finish(P.resize(sq.buf, w, h, { mode: true }))]; });

// 판 위에 올려 본 모습: 16도트 칸과 크기 비교
function onBoard(sprite, cols, rows) {
  const b = new P.Buf(cols * 16, rows * 16);
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) b.rect(x * 16, y * 16, x * 16 + 16, y * 16 + 16, (x + y) % 2 ? [114, 47, 55] : [237, 228, 220]);
  b.sprite(sprite, Math.round((b.w - sprite.w) / 2), b.h - sprite.h);
  return b;
}
console.log("촉수", tent.w, tent.h, "색", P.colorCount(tent).length, "| 눈", eyes.map(([o]) => `${o.w}x${o.h}`).join(" "), "색", P.colorCount(eyes[0][0]).length, "| 틀", bo, bs);
console.log("가장자리", P.edgeCheck(tent), P.edgeCheck(eyes[0][0]), P.edgeCheck(eyes[0][1]));
P.save(P.sheet([
  { buf: tentFull, label: "CUT", scale: 0.33 }, { buf: tent, label: `TENTACLE ${tent.w}X${tent.h}`, scale: 5 }, { buf: onBoard(tent, 4, 5), label: "ON BOARD", scale: 3 },
  { buf: eyes[0][0], label: `EYE ${eyes[0][0].w}`, scale: 5 }, { buf: eyes[0][1], label: "SHUT", scale: 5 }, { buf: onBoard(eyes[0][0], 5, 2), label: "3 CELLS", scale: 3 },
  { buf: eyes[1][0], label: `EYE ${eyes[1][0].w}`, scale: 5 }, { buf: eyes[1][1], label: "SHUT", scale: 5 }, { buf: onBoard(eyes[1][0], 5, 2), label: "4 CELLS", scale: 3 },
], { cols: 3, gap: 12 }), `${__dirname}/deep_preview.png`);

// ── 촉수 내려치기, 먹물 뿌리기 ── 실행: node assets/make-deep.js slam 또는 ink
// 등뼈를 따라 구부린다. 작은 그림을 구부리면 선이 깨지므로 세 배 크기에서 구부린 뒤 장면마다 줄인다
if (["slam", "ink"].includes(process.argv[2])) {
  const K = 3, MS = 40, W = 144, H = 96, EDGE = 97, BX = 107, BY = 88, TOP = 70, BEND = 10; // 판 끝, 밑동이 물에 잠기는 자리(판보다 낮다), 판 위에 누운 몸통의 높이, 모서리에서 꺾이는 반지름
  const big = P.resize(tq.buf, Math.round(TENT_H * tentFull.w / tentFull.h) * K, TENT_H * K, { mode: true });
  const RAW = [[12, 64], [11.5, 56], [11.5, 48], [13, 40], [15.5, 32], [17.5, 24], [19.5, 16], [20, 10], [17.5, 5], [13, 2.5], [8, 4], [4.5, 8], [1.5, 11]]; // 눈금 그림에서 읽은 등뼈, 밑동 → 끝
  const N = 28, lens = RAW.slice(1).map((p, i) => Math.hypot(p[0] - RAW[i][0], p[1] - RAW[i][1])), LEN = lens.reduce((a, b) => a + b, 0), SEG = LEN / (N - 1);
  const rest = Array.from({ length: N }, (_, i) => { // 같은 간격으로 다시 찍는다
    let d = i * SEG, k = 0;
    while (k < lens.length - 1 && d > lens[k]) d -= lens[k++];
    const f = Math.min(1, d / lens[k]);
    return [RAW[k][0] + (RAW[k + 1][0] - RAW[k][0]) * f, RAW[k][1] + (RAW[k + 1][1] - RAW[k][1]) * f];
  });
  const restA = []; // 마디마다 위쪽 기준 각도. 음수가 왼쪽(판 쪽). 한 바퀴 넘게 말려도 이어지도록 푼다
  for (let i = 0; i < N - 1; i++) {
    let a = Math.atan2(rest[i + 1][0] - rest[i][0], rest[i][1] - rest[i + 1][1]);
    while (i && a - restA[i - 1] > Math.PI) a -= 2 * Math.PI;
    while (i && a - restA[i - 1] < -Math.PI) a += 2 * Math.PI;
    restA.push(a);
  }
  const D = Math.PI / 180, clamp = (v) => Math.max(0, Math.min(1, v)), mix = (a, b, k) => a + (b - a) * k;
  const back = (i, u) => restA[i] * 0.3 + (16 + 34 * u) * D;                         // 뒤로 젖힌 자세: 말린 끝이 조금 풀린다
  const LONG = (BX - BEND - 33 + BY - TOP - BEND + BEND * Math.PI / 2) / LEN; // 누웠을 때 끝이 x 33(네 칸째)에 닿도록 조금 늘어난다
  const flat = (i, d = 0) => -Math.PI / 2 * clamp(((i + 0.5) * SEG * LONG - d - (BY - TOP - BEND)) / (BEND * Math.PI / 2)); // 누운 자세: 물에서 곧게 올라와 판 모서리에서 ㄱ자로 꺾여 판 위에 눕는다. d: 이 길을 따라 물속으로 끌려 들어간 길이
  const T = { rise: 320, idle: 280, wind: 500, slam: 110, lie: 700, slide: 720, sink: 300 };
  const at = {}; let sum = 0; for (const k in T) { at[k] = sum; sum += T[k]; }
  const pulled = (t) => { const k = clamp((t - at.slide) / T.slide); return LEN * LONG * k * k * (3 - 2 * k); }; // index.html의 tentShift와 같은 식
  function angles(t) {
    return restA.map((r, i) => {
      const u = i / (N - 2), sway = Math.sin(t / 260 + u * 2) * 3 * D * u;
      if (t < at.wind) return r + sway;
      if (t < at.slam) return mix(r + sway, back(i, u), P.ease.io((t - at.wind) / T.wind));
      if (t < at.slide) { // 밑동이 먼저 넘어가고 끝이 뒤따라 채찍처럼 감긴다. 닿은 뒤 끝이 한 번 튄다
        const k = clamp((t - at.slam - 45 * u) / (T.slam - 45)), since = t - at.slam - T.slam;
        const bounce = since > 0 ? Math.exp(-since / 90) * Math.sin(since / 35) * 14 * D * u * u : 0;
        return mix(back(i, u), flat(i), k * k) + bounce;
      }
      if (t < at.sink) return flat(i, pulled(t));
      return r;
    });
  }
  if (process.argv[2] === "ink") return inkFrames({ K, MS, W, H, BX, BY, N, SEG, D, big, rest, restA, clamp, mix });
  const frames = [], marks = [], bare = []; // bare: 판 없이 촉수만 (게임용)
  for (let t = 0; t < sum; t += MS) {
    const A = angles(t), sliding = t >= at.slide && t < at.sink, long = t < at.slam || t >= at.sink ? 1 : mix(1, LONG, clamp((t - at.slam) / T.slam)), pose = [[BX * K, BY * K]];
    for (let i = 0; i < N - 1; i++) pose.push([pose[i][0] + Math.sin(A[i]) * SEG * long * K, pose[i][1] - Math.cos(A[i]) * SEG * long * K]);
    const dip = t < at.idle ? (1 - P.ease.out(t / T.rise)) * 70 : t >= at.sink ? P.ease.in((t - at.sink) / T.sink) * 70 : sliding ? pulled(t) : 0; // 물속에 잠긴 깊이
    const hi = new P.Buf(W * K, H * K);
    P.bend(hi, big, rest.map(([x, y]) => [x * K, y * K]), pose.map(([x, y]) => [x, y + dip * K]));
    let small = P.smoothEdge(P.cleanup(P.resize(hi, W, H, { mode: true }), { tol: 20 }));
    if (dip) for (let x = 0; x < W; x++) for (let y = BY - 3 + Math.round(4 * Math.sqrt(Math.max(0, 1 - ((x - BX) / 11) ** 2))); y < H; y++) small.px[y * W + x] = 0; // 물 밑은 안 보인다
    const f = new P.Buf(W, H);
    for (let y = 0; y < H / 16; y++) for (let x = 0; x < W / 16; x++) f.rect(x * 16, y * 16, x * 16 + 16, y * 16 + 16, x * 16 >= EDGE - 1 ? [22, 14, 30] : (x + y) % 2 ? [114, 47, 55] : [237, 228, 220]);
    if (t >= at.wind && t < at.slam + T.slam && Math.floor(t / 125) % 2 === 0) for (let c = 2; c <= 5; c++) { // 경고: 내려칠 줄
      const x = c * 16, y = 64; f.rect(x + 1, y + 1, x + 15, y + 2, [214, 64, 84]); f.rect(x + 1, y + 14, x + 15, y + 15, [214, 64, 84]); f.rect(x + 1, y + 1, x + 2, y + 15, [214, 64, 84]); f.rect(x + 14, y + 1, x + 15, y + 15, [214, 64, 84]);
    }
    const rip = 5 + Math.round(Math.sin(t / 200)); // 밑동의 물결
    f.rect(BX - rip - 4, BY + 1, BX + rip + 5, BY + 2, [70, 48, 96]); f.rect(BX - rip, BY + 3, BX + rip + 1, BY + 4, [48, 32, 66]);
    f.sprite(P.outline(small, LINE), -1, -1);
    const only = new P.Buf(W, H); only.sprite(P.outline(small, LINE), -1, -1); bare.push(only);
    const hit = t - at.slam - T.slam; // 닿은 순간: 흰 번쩍임과 위아래로 튀는 먼지
    if (hit >= 0 && hit < 80) for (let i = 1; i < N; i += 3) f.rect(pose[i][0] / K - 3, 62, pose[i][0] / K + 3, 64, [255, 255, 255]);
    if (hit >= 0 && hit < 280) for (let i = 2; i < N; i += 2) { const d = hit / 20, x = pose[i][0] / K + (i % 3 - 1) * d; f.pset(x, 62 - d, [200, 190, 180]); f.pset(x + 2, 81 + d * 0.6, [200, 190, 180]); }
    frames.push(f); marks.push(t);
  }
  const pick = frames.map((f, i) => i).filter((i) => i % 4 === 0 || (marks[i] >= at.slam - MS && marks[i] <= at.slam + T.slam + 2 * MS));
  P.save(P.sheet(pick.map((i) => ({ buf: frames[i], label: `${marks[i]}`, scale: 2 })), { cols: 5, gap: 8 }), `${__dirname}/deep_slam_preview.png`);
  require("fs").writeFileSync(`${__dirname}/deep_slam_preview.gif`, P.gif(frames, { delay: MS, scale: 4 }));
  if (process.argv[3] === "export") { const sheet = P.pack(bare, { cols: 13 }); P.save(sheet, `${__dirname}/deep_tentacle.png`); console.log("내보냄", sheet.frame, at); }
  console.log("장면", frames.length, "길이", sum, "ms", "촉수 길이", Math.round(LEN), "도트");
}

// 먹물 뿌리기: 솟는다 → 뒤로 말리며 먹물을 끝에 모은다 → 판 쪽으로 채찍처럼 휘둘러 뿌린다 → 되돌아와 가라앉는다
function inkFrames({ K, MS, W, H, BX, BY, N, SEG, D, big, rest, restA, clamp, mix }) {
  const T = { rise: 320, idle: 160, gather: 640, flick: 120, back: 400, sink: 320 }, at = {}; let sum = 0; for (const k in T) { at[k] = sum; sum += T[k]; }
  const FREE = at.flick + 80, FLY = 520; // 먹물이 끝에서 떨어지는 때, 날아가는 시간
  const INK = [[22, 13, 36], [44, 27, 72], [92, 64, 146], [196, 168, 236]]; // 외곽, 몸, 밝은 결, 반짝임
  const near = new Uint8Array(big.w * big.h); // 도트마다 가장 가까운 등뼈 마디: 먹물이 몸속을 타고 오르는 어두운 띠에 쓴다
  for (let y = 0; y < big.h; y++) for (let x = 0; x < big.w; x++) { let m = 1e9; rest.forEach(([a, b], i) => { const d = Math.hypot(a * K - x, b * K - y); if (d < m) { m = d; near[y * big.w + x] = i; } }); }
  const coil = (i, u) => restA[i] * 1.12 + (14 + 34 * u) * D, whip = (i, u) => -(2 + 58 * u) * D, over = (i, u) => -(4 + 84 * u) * D; // 내려치기로 보이지 않게 판 위로 높이 휘두른다
  function angles(t) {
    return restA.map((r, i) => {
      const u = i / (N - 2), sway = Math.sin(t / 260 + u * 2) * 3 * D * u, calm = r + sway;
      if (t < at.gather) return calm;
      if (t < at.flick) { const k = (t - at.gather) / T.gather; return mix(calm, coil(i, u), P.ease.io(clamp(k * 1.3))) + Math.sin(t / 14) * 2.5 * D * u * clamp(k * 3 - 2); } // 다 모으면 부르르 떤다
      if (t < at.back) return mix(coil(i, u), whip(i, u), clamp((t - at.flick - 50 * u) / (T.flick - 50)) ** 1.6);
      const k = (t - at.back) / T.back;
      return k < 0.3 ? mix(whip(i, u), over(i, u), P.ease.out(k / 0.3)) : mix(over(i, u), calm, P.ease.io(clamp((k - 0.3) / 0.7)));
    });
  }
  const disc = (b, x, y, r, c) => { for (let j = -Math.ceil(r); j <= r; j++) for (let i = -Math.ceil(r); i <= r; i++) if (i * i + j * j <= r * r) b.pset(Math.round(x) + i, Math.round(y) + j, c); };
  const drop = (b, x, y, r) => { disc(b, x, y, r + 1, INK[0]); disc(b, x, y, r, INK[1]); if (r >= 2) { disc(b, x - r * 0.3, y - r * 0.35, r * 0.45, INK[2]); b.pset(Math.round(x - r * 0.4), Math.round(y - r * 0.5), INK[3]); } };
  function tentacle(t) { // 판 없이 촉수와 끝에 맺힌 먹물만 (게임용 한 장면)
    const A = angles(t), pose = [[BX * K, BY * K]], g = clamp((t - at.gather) / T.gather);
    for (let i = 0; i < N - 1; i++) pose.push([pose[i][0] + Math.sin(A[i]) * SEG * K, pose[i][1] - Math.cos(A[i]) * SEG * K]);
    const dip = t < at.idle ? (1 - P.ease.out(t / T.rise)) * 70 : t >= at.sink ? P.ease.in((t - at.sink) / T.sink) * 70 : 0;
    const dyed = new P.Buf(big.w, big.h); dyed.px.set(big.px);
    if (t >= at.gather && t < at.flick) for (let i = 0; i < dyed.px.length; i++) { // 먹물이 밑동에서 끝으로 타고 오른다
      const v = dyed.px[i], d = (g * 1.5 % 0.75) / 0.75 * 1.2 - near[i] / (N - 1); if (v >>> 24 && Math.abs(d - 0.05) < 0.1) dyed.px[i] = P.rgb((v & 255) * 0.5, (v >> 8 & 255) * 0.42, (v >> 16 & 255) * 0.62);
    }
    const hi = new P.Buf(W * K, H * K);
    P.bend(hi, dyed, rest.map(([x, y]) => [x * K, y * K]), pose.map(([x, y]) => [x, y + dip * K]));
    const small = P.smoothEdge(P.cleanup(P.resize(hi, W, H, { mode: true }), { tol: 20 }));
    if (dip) for (let x = 0; x < W; x++) for (let y = BY - 3 + Math.round(4 * Math.sqrt(Math.max(0, 1 - ((x - BX) / 11) ** 2))); y < H; y++) small.px[y * W + x] = 0;
    const only = new P.Buf(W, H), tip = [pose[N - 4][0] / K, pose[N - 4][1] / K]; // 그림의 끝은 등뼈 끝보다 조금 안쪽이다
    only.sprite(P.outline(small, LINE), -1, -1);
    if (t >= at.gather + 160 && t < FREE) drop(only, tip[0], tip[1], 1 + 4 * P.ease.out(clamp((t - at.gather - 160) / 420)));
    return { buf: only, tip };
  }
  function puddle(b, cx, cy, k, seed, t) { // 2x2칸 웅덩이. k: 0 없음 ~ 1 다 퍼짐
    const R = 14.5 * k; if (R < 1) return;
    const inside = (x, y) => { // 모서리가 둥근 네모(덮인 네 칸이 읽히게) + 가장자리의 완만한 물결 + 옆에 튄 작은 방울
      const a = Math.atan2(y, x), n = (Math.abs(x) ** 3.2 + Math.abs(y) ** 3.2) ** (1 / 3.2);
      if (n < R - 0.8 + Math.sin(a * 4 + seed) * 0.9 + Math.sin(a * 7 + seed * 3 + t / 500) * 0.5) return true;
      return [0.9, 2.7, 4.4].some((q, j) => Math.hypot(x - Math.cos(q + seed) * (R + 2.2), y - Math.sin(q + seed) * (R + 1.2)) < 1.6 - j * 0.3);
    };
    for (let y = -18; y < 18; y++) for (let x = -18; x < 18; x++) {
      const px = x + 0.5, py = y + 0.5; if (!inside(px, py)) continue;
      const edge = !inside(px, py + 1.2) || !inside(px + 1.2, py) || !inside(px - 1.2, py) || !inside(px, py - 1.2);
      const shine = [[-6, -7, 5, 1.6], [6 + Math.sin(t / 700) * 1.5, 4, 3.4, 1.1]].some(([a, b, w, h]) => ((px - a * k) / w) ** 2 + ((py - b * k) / h) ** 2 < 1); // 납작한 윤기 두 줄. 오른쪽 것은 천천히 흐른다
      b.pset(cx + x, cy + y, edge ? INK[0] : shine ? INK[2] : INK[1]);
    }
    if (k > 0.8) { b.pset(cx - 9, cy - 8, INK[3]); b.pset(cx - 8, cy - 8, INK[3]); }
    if (k > 0.9) for (let i = 0; i < 2; i++) { const f = (t / 900 + i * 0.5 + seed) % 1, a = seed * 7 + i * 2.6 + Math.floor(t / 900 + i * 0.5 + seed) * 1.9, x = Math.round(cx + Math.cos(a) * 7), y = Math.round(cy + Math.sin(a) * 7); if (f < 0.6) { const r = f < 0.3 ? 1 : 2; for (let q = 0; q < 12; q++) b.pset(x + Math.round(Math.cos(q / 2) * r), y + Math.round(Math.sin(q / 2) * r), INK[2]); b.pset(x - 1, y - 1, INK[3]); } } // 보글거리는 거품
  }
  const frames = [], marks = [], bare = [], tips = [], PAD = 48, TOPY = 32, SW = 128 + PAD * 2, SH = 96 + TOPY + 16, end = 3600, pawn = P.load(`${__dirname}/white_pawn.png`);
  for (let t = 0; t < sum; t += MS) { const f = tentacle(t); bare.push(f.buf); tips.push(f.tip); }
  const free = tips[Math.round(FREE / MS)];
  const shots = [{ side: 1, row: 3, cx: PAD + 96, cy: TOPY + 48, lag: 0, seed: 1.3 }, { side: -1, row: 4, cx: PAD + 32, cy: TOPY + 32, lag: 120, seed: 4.1 }]; // 2x2칸의 가운데
  for (let t = 0; t < end; t += MS) {
    const f = new P.Buf(SW, SH); f.rect(0, 0, SW, SH, [22, 14, 30]);
    for (let y = 0; y < 6; y++) for (let x = 0; x < 8; x++) f.rect(PAD + x * 16, TOPY + y * 16, PAD + x * 16 + 16, TOPY + y * 16 + 16, (x + y) % 2 ? [114, 47, 55] : [237, 228, 220]);
    for (const s of shots) { // 바닥: 예고 표시와 웅덩이
      const u = t - s.lag, land = FREE + FLY;
      if (u >= at.gather && u < land) { const o = 17 + Math.round(6 * (1 - clamp((u - at.gather) / 260)) ** 2), c = [150, 92, 224]; if (u < land - 300 || Math.floor(u / 60) % 2) for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) for (let i = 0; i < 9; i++) for (let w = 0; w < 2; w++) { f.pset(s.cx + a * (o - i) - (a > 0), s.cy + b * (o - w) - (b > 0), c); f.pset(s.cx + a * (o - w) - (a > 0), s.cy + b * (o - i) - (b > 0), c); } }
      if (u >= land) { const v = u - land, gone = end - 500 - s.lag - land; puddle(f, s.cx, s.cy, v < 140 ? P.ease.out(v / 140) * 1.08 : v < 240 ? 1.08 - 0.08 * (v - 140) / 100 : 1 - clamp((v - gone) / 440) ** 2, s.seed, t); }
    }
    f.sprite(pawn, shots[0].cx - 8 - (pawn.w >> 1), shots[0].cy + 7 - pawn.h);
    for (const s of shots) {
      const u = t - s.lag, i = Math.floor(u / MS), x0 = s.side > 0 ? PAD + 128 - 97 : PAD + 97 - W, y0 = TOPY + s.row * 16 - 67; // index.html과 같은 자리
      const bx = s.side > 0 ? PAD + 138 : PAD - 11, by = TOPY + s.row * 16 + 18, on = u >= 0 && u < sum;
      if (on) for (let a = 0; a < 40; a++) { const r = 11 + Math.floor(u / 90) % 5 * 2; f.pset(bx + Math.round(Math.cos(a) * r), by + Math.round(Math.sin(a) * r * 0.36), [78, 54, 120]); }
      if (on) for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const v = bare[i].px[y * W + x]; if (v >>> 24) f.pset(x0 + (s.side > 0 ? x : W - 1 - x), y0 + y, [v & 255, v >> 8 & 255, v >> 16 & 255]); }
      const k = (u - FREE) / FLY, sx = x0 + (s.side > 0 ? free[0] : W - 1 - free[0]), sy = y0 + free[1], where = (q) => [mix(sx, s.cx, q), mix(sy, s.cy, q) - Math.sin(q * Math.PI) * 26];
      if (k >= 0 && k < 1) { // 날아가는 먹물 덩어리: 꼬리 방울이 뒤따르고 바닥에 그림자가 커진다
        for (let q = -5 * k; q <= 5 * k; q++) for (let w = -1; w <= 1; w++) f.pset(Math.round(s.cx + q), s.cy + w, [60, 30, 50]);
        for (const [lag, r] of [[0.22, 0.7], [0.15, 1.4], [0.08, 2.4]]) if (k > lag) { const [x, y] = where(k - lag); drop(f, x + Math.sin(lag * 90) * 2, y + Math.cos(lag * 70) * 2, r); }
        const [x, y] = where(k); drop(f, x, y, 5);
      }
      const v = u - FREE - FLY; // 철퍽: 사방으로 튀었다 떨어지는 방울
      if (v >= 0 && v < 320) for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2 + s.seed, d = (9 + i * 5 % 9) * Math.sqrt(v / 320) * 1.5, z = Math.sin(v / 320 * Math.PI) * (8 + i * 7 % 9); drop(f, s.cx + Math.cos(a) * d, s.cy + Math.sin(a) * d * 0.8 - z, i % 3 ? 0.5 : 1.3); }
    }
    frames.push(f); marks.push(t);
  }
  const pick = marks.map((m, i) => i).filter((i) => marks[i] < 1840 && i % 4 === 0 || marks[i] >= at.flick && marks[i] <= at.back + 80 || marks[i] >= 1840 && i % 14 === 0);
  P.save(P.sheet(pick.map((i) => ({ buf: frames[i], label: `${marks[i]}`, scale: 2 })), { cols: 4, gap: 8 }), `${__dirname}/deep_ink_preview.png`);
  require("fs").writeFileSync(`${__dirname}/deep_ink_preview.gif`, P.gif(frames, { delay: MS, scale: 4 }));
  if (process.argv[3] === "export") { const sheet = P.pack(bare, { cols: 13 }); P.save(sheet, `${__dirname}/deep_ink.png`); console.log("내보냄", sheet.frame); }
  console.log("먹물 장면", bare.length, "길이", sum, "놓는 때", FREE, "놓는 자리", free.map(Math.round), at);
}

// ── 눈동자 굴리기와 깜빡임 ── 실행: node assets/make-deep.js eye
// 원본 크기에서 눈동자만 떼어 옆으로 옮긴 뒤 장면마다 줄인다. 눈동자 위아래가 눈꺼풀에 잘려 있어서 좌우로만 움직인다
if (process.argv[2] === "eye") {
  const EW = 66, EH = Math.round(EW * eyeOpen.h / eyeOpen.w), w = eyeOpen.w, h = eyeOpen.h, RING = 7;
  const rgb = (v) => [v & 255, v >> 8 & 255, v >> 16 & 255];
  const isWhite = (v) => { const [r, g, b] = rgb(v); return v >>> 24 && r > 200 && g > 190 && b > 165 && r - b < 60; };
  const isYellow = (v) => { const [r, g, b] = rgb(v); return v >>> 24 && r > 190 && g > 180 && r - b >= 60; };
  const open = [], iris = []; let sum = [0, 0, 0], cnt = 0; // 줄마다 눈구멍과 눈동자가 차지하는 구간
  for (let y = 0; y < h; y++) {
    let o0 = w, o1 = -1, i0 = w, i1 = -1, n = 0;
    for (let x = 0; x < w; x++) {
      const v = eyeOpen.px[y * w + x], wh = isWhite(v), ye = isYellow(v);
      if (wh || ye) { o0 = Math.min(o0, x); o1 = x; n++; }
      if (ye) { i0 = Math.min(i0, x); i1 = x; }
      if (wh && !ye) { const c = rgb(v); sum[0] += c[0]; sum[1] += c[1]; sum[2] += c[2]; cnt++; }
    }
    open.push(n > 8 ? [o0, o1] : null); iris.push(i1 - i0 > 8 ? [i0 - RING, i1 + RING] : null);
  }
  const white = P.rgb(...sum.map((s) => Math.round(s / cnt)));
  const room = Math.max(...open.map((o, y) => o && iris[y] ? Math.min(iris[y][0] - o[0], o[1] - iris[y][1]) : 0)); // 가장 넓은 줄 기준. 좁은 줄에서는 눈구멍에 가려진다 // 눈동자가 눈구멍 끝에 닿기까지의 거리
  function look(k, lid = 0) { // k: -1 왼쪽 … 1 오른쪽, lid: 0 뜬 눈 … 1 감은 눈
    const b = new P.Buf(w, h); b.px.set(eyeOpen.px);
    const dx = Math.round(k * room * 0.9);
    for (let y = 0; y < h; y++) if (open[y]) for (let x = open[y][0]; x <= open[y][1]; x++) {
      const sx = x - dx, on = iris[y] && sx >= iris[y][0] && sx <= iris[y][1];
      b.px[y * w + x] = on ? eyeOpen.px[y * w + sx] : white;
    }
    const ys = open.map((o, y) => o ? y : -1).filter((y) => y >= 0), cut = ys[0] + (ys.at(-1) - ys[0] + 12) * lid; // 윗눈꺼풀이 이 줄까지 내려온다
    if (lid) for (let y = 0; y < cut && y < h; y++) b.px.set(eyeShut.px.subarray(y * w, (y + 1) * w), y * w);
    return finish(P.resize(P.quantize(b, 10, { palette: eq.palette }).buf, EW, EH, { mode: true }));
  }
  const keys = [[0, 0, 600], [-0.5, 0, 80], [-1, 0, 700], [-0.5, 0, 80], [0, 0, 80], [0.5, 0, 80], [1, 0, 700], [0.5, 0, 80], [0, 0, 500], [0, 0.4, 50], [0, 0.75, 50], [0, 1, 110], [0, 0.6, 50], [0, 0, 500]];
  const frames = keys.map(([k, lid]) => look(k, lid));
  P.save(P.sheet(frames.map((buf, i) => ({ buf, label: `${keys[i][0]} / ${keys[i][1]}`, scale: 4 })), { cols: 5, gap: 8 }), `${__dirname}/deep_eye_preview.png`);
  require("fs").writeFileSync(`${__dirname}/deep_eye_preview.gif`, P.gif(frames.map((f) => { const b = new P.Buf(f.w + 8, f.h + 8); b.rect(0, 0, b.w, b.h, [22, 14, 30]); b.sprite(f, 4, 4); return b; }), { delay: keys.map((k) => k[2]), scale: 5 }));
  if (process.argv[3] === "export") { // 가로: 눈동자 위치 아홉 단계, 세로: 눈꺼풀 네 단계
    const all = []; for (const lid of [0, 0.4, 0.75, 1]) for (let i = 0; i < 9; i++) all.push(look(i / 4 - 1, lid));
    const sheet = P.pack(all, { cols: 9 }); P.save(sheet, `${__dirname}/deep_eye.png`); console.log("내보냄", sheet.frame);
  }
  console.log("눈", EW, EH, "눈동자 여유", room, "원본 도트 →", (room * 0.9 * EW / w).toFixed(1), "도트");
}
