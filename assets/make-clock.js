// 보스 "THE CLOCK": 참고 그림(clock_ref_*.png)을 픽셀로 바꾸고 톱니와 바늘을 얹는다 (codixel 방식). 실행: node assets/make-clock.js (미리보기), node assets/make-clock.js export (게임용 그림)
// 참고 그림의 외곽선은 벗겨 내고 색을 정해진 팔레트로 나눈 뒤, 한 도트가 덮는 칸에서 가장 많은 색을 고른다. 안쪽 검은 줄은 조금만 덮어도 살린다
const P = require(process.env.CODIXEL || "C:/Users/reojh/.claude/skills/codixel/core/pixel.js");
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const LINE = hex("#1a1218");
const BRASS = ["#3a1418", "#7a2e22", "#a85a28", "#d8943a", "#f0c85a", "#fff0b0"].map(hex); // 어두움 → 밝음
const HEAD = [...BRASS.slice(1), ...["#f4e6c8", "#c8a68c"].map(hex)], GLOVE = [...["#ffffff", "#c6c8dc"].map(hex), ...BRASS.slice(1, 5)];

function pixelate(name, [bx, by, bw, bh], w, cols, lineShare, turn = 0, [px, py] = [0, 0], q = 1) { // turn: 원본의 (px, py)를 축으로 돌리는 각도. q: 위아래로 누르는 비율. 작은 도트를 돌리면 깨지므로 원본에서 돌린다
  const src = P.erode(P.removeBg(P.load(`${__dirname}/clock_ref_${name}.png`), { tol: 130, flood: false, erode: 1 }), 11), k = bw / w, ky = k / q, h = Math.round(bh / ky), out = new P.Buf(w, h), co = Math.cos(turn), si = Math.sin(turn);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const n = cols.map(() => 0); let dark = 0, all = 0, solid = 0;
    for (let j = Math.floor(by + y * ky); j < by + (y + 1) * ky; j++) for (let i = Math.floor(bx + x * k); i < bx + (x + 1) * k; i++) {
      all++; const X = Math.round(px + (i - px) * co + (j - py) * si), Y = Math.round(py - (i - px) * si + (j - py) * co), v = X < 0 || Y < 0 || X >= src.w || Y >= src.h ? 0 : src.px[Y * src.w + X];
      if (!(v >>> 24)) continue;
      solid++; const [r, g, b] = P.unpack(v);
      if (r + g + b < 190) { dark++; continue; }
      let best = 0, d = 1e9; cols.forEach((c, q) => { const e = (c[0] - r) ** 2 + (c[1] - g) ** 2 + (c[2] - b) ** 2; if (e < d) { d = e; best = q; } }); n[best]++;
    }
    if (solid < all * 0.5) continue;
    out.pset(x, y, dark > solid * lineShare ? LINE : cols[n.indexOf(Math.max(...n))]);
  }
  return out;
}
const edge = (b) => P.outline(P.smoothEdge(b), LINE);

// 톱니바퀴 옆모습. r: 이 끝까지의 반지름, a: 돌아간 각도. hot: 튕겨 나가며 달아오른 색
function gear(buf, cx, cy, r, teeth, a, { hot, dim, q = 1, qx = 1 } = {}) {
  const cols = hot ? ["#a85a28", "#d8943a", "#f0c85a", "#fff0b0", "#ffffff", "#ffffff"].map(hex) : dim ? BRASS.slice(0, 5) : BRASS, S = 4, tooth = Math.max(1.6, r * 0.2), body = r - tooth, hub = r * 0.24, hole = r > 10;
  const inside = (x, y) => { const d = Math.hypot(x, y), q = Math.cos((Math.atan2(y, x) - a) * teeth); if (d > (q > 0.05 ? r : body)) return 0; if (hole && d > r * 0.36 && d < r * 0.6 && Math.cos((Math.atan2(y, x) - a) * 5) < 0.62) return 2; return 1; };
  for (let y = Math.floor(cy - r - 1); y <= cy + r + 1; y++) for (let x = Math.floor(cx - r - 1); x <= cx + r + 1; x++) {
    let n = 0, h = 0;
    for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) { const v = inside((x + (i + 0.5) / S - cx) / qx, (y + (j + 0.5) / S - cy) / q); if (v) n++; if (v === 2) h++; }
    if (n < S * S * (r < 8 ? 0.38 : 0.5)) continue; // 작은 톱니는 대각선의 이가 사라지지 않게 너그럽게 센다
    const dx = (x + 0.5 - cx) / qx, dy = (y + 0.5 - cy) / q, d = Math.hypot(dx, dy), lit = -(dx * 0.6 + dy * 0.8) / (d || 1); // 빛은 왼쪽 위에서
    if (h >= S * S / 2) { buf.pset(x, y, hole && !dim ? hex("#2a1016") : BRASS[0]); continue; }
    let v = 3;
    if (d > body - 1) v = lit > 0.35 ? 4 : lit > -0.45 ? 3 : 2; // 이와 테두리
    else if (d > body - 2.4 && r > 6) v = 2; // 테두리 안쪽의 홈
    else if (d < hub) v = d < hub * 0.45 ? 1 : lit > 0 ? 5 : 3; // 축
    else v = lit > 0.5 ? 4 : lit > -0.5 ? 3 : 2;
    buf.pset(x, y, cols[Math.min(v, cols.length - 1)]);
  }
}
// 굴러오는 톱니: 구르는 바퀴를 위에서 내려다본 모양. 이가 가로줄로 보이고, k가 커지면 아래로 흐른다
function wheelFront(w, h, k, { hot } = {}) {
  const b = new P.Buf(w - 2, h - 2), H = h - 2, W = w - 2, teeth = 8, C = hot ? ["#a85a28", "#d8943a", "#f0c85a", "#fff0b0", "#ffffff", "#ffffff"].map(hex) : BRASS;
  for (let y = 0; y < H; y++) {
    const t = Math.asin(Math.max(-1, Math.min(1, (y + 0.5 - H / 2) / (H / 2)))), up = Math.cos((t - k) * teeth) > 0.05, lit = -Math.sin(t);
    if ((y < 1 || y > H - 2) && !up) continue;
    for (let x = up ? 0 : 1; x < (up ? W : W - 1); x++) b.pset(x, y, C[up ? (lit > 0.4 ? 5 : lit > -0.3 ? 4 : 3) - (x > W * 0.7 ? 1 : 0) : lit > 0 ? 2 : 1]);
  }
  return P.outline(b, LINE);
}
// 시계는 앞으로 숙여 플레이어를 내려다본다: 시계판을 위아래로 TILT만큼 누르고, 위쪽에 몸통의 두께가 DEEP 도트 보인다
const TILT = 0.88, DEEP = 5, TOP = DEEP + 1, HC = [26, 29.85 * TILT + TOP], WIN = 12; // HC, WIN: 시계판 가운데와 톱니가 보이는 구멍의 반지름 (외곽선을 두르기 전 좌표)
const base = (() => {
  const flat = pixelate("head", [80, 48, 866, 928], 52, HEAD, 0.45, 0, [0, 0], TILT), b = new P.Buf(flat.w, flat.h + TOP), R = 25.8;
  const disc = (x, y) => Math.hypot(x + 0.5 - HC[0], (y + 0.5 - HC[1]) / TILT) <= R;
  const each = (fn) => { for (let y = 0; y < b.h; y++) for (let x = 0; x < b.w; x++) fn(x, y, y < TOP ? 0 : flat.px[(y - TOP) * b.w + x]); };
  ["_yywyoo_", "ywyyoobb", "yoybobob", "yoybobob", "__kkkk__", "__yoob__", "__yoob__"].forEach((row, y) => [...row].forEach((ch, x) => { if (ch !== "_") b.pset(HC[0] - 4 + x, y, { k: BRASS[1], w: BRASS[5], y: BRASS[4], o: BRASS[3], b: BRASS[2] }[ch]); })); // 용두: 참고 그림의 것은 줄이면 뭉개져 직접 그린다
  for (let up = DEEP; up > 0; up--) each((x, y) => { if (disc(x, y)) { const u = (x - HC[0]) / R; b.pset(x, y - up, up === 1 ? BRASS[1] : BRASS[up >= DEEP - 1 ? (u < 0.3 ? 4 : 3) : u < -0.55 ? 3 : u < 0.35 ? 3 : 2]); } }); // 몸통 옆면. 맨 앞 줄은 시계판 테두리와 나누는 홈
  each((x, y, c) => { if (c && disc(x, y)) b.pset(x, y, P.unpack(c)); });
  return b;
})();
function hand(buf, len, w, a) { // 바늘: 축에서 a 쪽으로. 금빛에 어두운 테두리
  const b = new P.Buf(buf.w, buf.h), ux = Math.sin(a), uy = -Math.cos(a);
  for (let y = 0; y < b.h; y++) for (let x = 0; x < b.w; x++) { const dx = x + 0.5 - HC[0], dy = (y + 0.5 - HC[1]) / TILT, u = dx * ux + dy * uy, v = dx * uy - dy * ux, wide = u < len * 0.62 ? w * (0.55 + 0.45 * Math.max(0, u) / (len * 0.62)) : w * (1 - (u - len * 0.62) / (len * 0.38)); if (u > -4 && u < len && (Math.abs(v) <= wide || v > -0.499 && v < 0.501)) b.pset(x, y, BRASS[5]); } // 끝은 어느 각도에서나 한 도트로 모인다
  const o = P.outline(b, LINE);
  for (let y = 0; y < b.h; y++) for (let x = 0; x < b.w; x++) { const c = o.px[(y + 1) * o.w + x + 1]; if (c) buf.pset(x, y, P.unpack(c)); }
}
function head(turn, hour, minute) { // turn: 톱니가 돈 각도. hour, minute: 바늘 각도 (minute가 null이면 뽑혀 나간 상태)
  const b = new P.Buf(base.w, base.h); b.px.set(base.px);
  const w = new P.Buf(b.w, b.h);
  gear(w, HC[0], HC[1], 10.6, 10, turn, { dim: true, q: TILT }); // 구멍이 작아 톱니 여럿은 뭉개진다. 굴러오는 톱니와 같은 모양 하나만 크게
  for (let y = 0; y < b.h; y++) for (let x = 0; x < b.w; x++) if (Math.hypot(x + 0.5 - HC[0], (y + 0.5 - HC[1]) / TILT) < WIN - 0.6) b.pset(x, y, w.px[y * w.w + x] || hex("#2a1016"));
  hand(b, 12.5, 1.1, hour); if (minute !== null) hand(b, 19.5, 0.9, minute);
  ["_kkk_", "kywok", "kwyok", "kooOk", "_kkk_"].forEach((row, y) => [...row].forEach((ch, x) => { if (ch !== "_") b.pset(Math.floor(HC[0]) - 2 + x, Math.floor(HC[1]) - 2 + y, { k: LINE, w: BRASS[5], y: BRASS[4], o: BRASS[3], O: BRASS[2] }[ch]); })); // 바늘을 꽂은 축
  return edge(b);
}
function unspeck(b) { // 줄이다가 점으로 남은 안쪽 검은 줄(여섯 점 이하)을 옆 점의 색으로 지운다. 바깥과 닿은 손가락 틈은 남긴다
  const dark = P.col(LINE), seen = new Set();
  for (let i = 0; i < b.px.length; i++) {
    if (b.px[i] !== dark || seen.has(i)) continue;
    const part = [i]; let rim = false; seen.add(i);
    for (const q of part) for (const [x, y] of [[-1, -1], [0, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [0, 1], [1, 1]]) { const n = q + y * b.w + x; if (!b.px[n]) rim = true; else if (b.px[n] === dark && !seen.has(n)) { seen.add(n); part.push(n); } }
    if (!rim && part.length < 7) for (const q of part) b.px[q] = [q - 1, q + 1, q - b.w, q + b.w].map((n) => b.px[n]).find((c) => c !== dark) ?? P.col(GLOVE[0]);
  }
  return b;
}
// 장갑: 소매의 황동 띠(원본 505, 280)가 늘 그림의 (WRIST, WRIST)에 온다. 유령이 손을 내민 것처럼 늘어뜨리고 손끝을 살짝 안쪽으로 오므린다. 오른쪽 장갑은 뒤집어 쓴다
const WRIST = 25, DOT = 23.1, glove = (n, deg) => edge(unspeck(pixelate(n, [505 - 24 * DOT, 280 - 24 * DOT, 60 * DOT, 60 * DOT], 60, GLOVE, 0.33, deg * Math.PI / 180, [505, 280])));
const gloves = { open: glove("open", -12), point: glove("point", -10), fist: glove("fist", -12) };

// 뽑아 든 분침: 쥔 곳이 그림의 가운데(BLADE / 2)에 오고 a 쪽으로 뻗는다 (0이 위, 시계 방향)
const BLADE = 108;
function blade(a, tail = 7) { // tail: 쥔 곳 뒤로 나온 자루의 길이
  const b = new P.Buf(BLADE - 2, BLADE - 2), c = b.w / 2, ux = Math.sin(a), uy = -Math.cos(a), len = 48;
  for (let y = 0; y < b.h; y++) for (let x = 0; x < b.w; x++) {
    const dx = x + 0.5 - c, dy = y + 0.5 - c, u = dx * ux + dy * uy, v = dx * -uy + dy * ux, wide = u < 0 ? 1.2 : u < 34 ? 1.3 + 2.6 * u / 34 : 3.9 * (1 - (u - 34) / 14);
    if (u > -tail && u < len && Math.abs(v) <= Math.max(0.6, wide)) b.pset(x, y, BRASS[Math.abs(v) < 0.7 && u > 4 && u < 38 ? 2 : (v < 0) === (ux - uy > 0) ? 5 : 4]); // 가운데 홈과 밝은 날
  }
  return P.outline(b, LINE);
}
// 분침을 쥔 오른손. 쥔 곳이 가운데(BLADE / 2). 자루는 손가락이 덮고, 날은 엄지와 검지 사이로 나와 엄지를 덮는다. deg: 손이 기운 각도 (시계 방향)
const GRIP = 255, FINGERS = [[-7.4, 13.8, -6.3, 18.4], [-3.2, 14.2, -1.9, 20], [1.7, 14.2, 2.9, 20]]; // GRIP: 손이 똑바로일 때 날의 각도. FINGERS: 손가락 사이의 선 (손목에서 잰 도트)
function held(deg) { // 왼손으로 그리면서 뒤집어 찍는다
  const s = glove("fist", -deg), k = deg * Math.PI / 180, c = Math.cos(k), n = -Math.sin(k), line = new Uint8Array(s.w * s.h), b = blade(GRIP * Math.PI / 180 + k, 17);
  for (const [x0, y0, x1, y1] of FINGERS) for (let q = 0; q <= 1; q += 0.04) { const x = x0 + (x1 - x0) * q, y = y0 + (y1 - y0) * q; line[Math.round(WRIST + x * c - y * n) + Math.round(WRIST + x * n + y * c) * s.w] = 1; }
  P.pixelPerfect(line, s.w, s.h).forEach((on, i) => { if (on && s.px[i]) s.pset(i % s.w, i / s.w | 0, [143, 143, 174]); });
  const ox = Math.round(BLADE / 2 - (0.5 * c - 12 * n) - WRIST), oy = Math.round(BLADE / 2 - (0.5 * n + 12 * c) - WRIST); // 손목에서 12도트 아래를 쥔다
  for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) {
    const v = s.px[y * s.w + x], u = x - WRIST, w = y - WRIST, side = u * c + w * n, X = BLADE - 1 - x - ox, Y = y + oy; if (!v) continue;
    if (side > 7.2 && w * c - u * n > 7 && b.get(X, Y)) { if (side < 8.2) b.pset(X, Y, LINE); } // 엄지 위로는 날이 보인다. 검지와 닿는 곳에 어두운 선
    else b.pset(X, Y, P.unpack(v));
  }
  return b;
}
function crack() { // 2단계: 유리에 간 금. 흰 줄 옆에 어두운 줄을 붙여 어느 색 위에서도 보이게 한다
  const b = new P.Buf(base.w + 2, base.h + 2), mask = (list, dx, col) => list.forEach((l) => l.slice(1).forEach(([x, y], i) => b.line(l[i][0] + dx, l[i][1], x + dx, y, hex(col))));
  const lines = [[[37, 21], [32, 25], [33, 30], [26, 34], [22, 41], [16, 43]], [[37, 21], [43, 26], [42, 32], [46, 36]], [[37, 21], [35, 16], [38, 12]], [[37, 21], [30, 19], [25, 21], [19, 17]], [[33, 30], [38, 35], [37, 42], [40, 46]], [[26, 34], [20, 32], [14, 34]]];
  mask(lines, 1, "#3a1418"); mask(lines, 0, "#ffffff");
  return b;
}
module.exports = { P, head, glove, gloves, WRIST, wheelFront, blade, BLADE, held, GRIP, LINE, BRASS };
if (require.main === module && process.argv[2] === "export") {
  // clock_head.png: 가로 12칸이 분침의 자리. 0~3줄은 한 번 째깍하는 네 장면, 4줄은 분침이 뽑힌 모습(톱니 자리 3 x 장면 4), 5줄 첫 칸은 금
  const SUB = [0.3, 0.6, 0.85, 1], frames = [], at = (tick, k) => [(tick - 1 + k) * Math.PI / 15, (tick - 1 + k + Math.sin(k * Math.PI) * 0.25) * Math.PI / 6];
  for (const k of SUB) for (let i = 0; i < 12; i++) { const [turn, a] = at(i, k); frames.push(head(turn, -1.05, a)); }
  for (let i = 0; i < 12; i++) frames.push(head(at(i / 4 | 0, SUB[i % 4])[0], -1.05, null));
  frames.push(crack());
  const save = (list, cols, name) => { const o = P.pack(list, { cols }); P.save(o, `${__dirname}/${name}.png`); console.log(name, o.w, o.h, JSON.stringify(o.frame)); };
  save(frames, 12, "clock_head");
  save([gloves.open, gloves.point, gloves.fist], 3, "clock_gloves");
  save([false, true].flatMap((hot) => [0, 1, 2, 3].map((i) => wheelFront(12, 16, i * Math.PI / 16, { hot }))), 8, "clock_gear"); // 구르는 네 장면, 달아오른 네 장면
  const tilt = Array.from({ length: 17 }, (_, i) => i * 7.5 - 97.5); // 손이 기운 각도
  save([...tilt.map(held), ...tilt.map((d) => blade((GRIP + d) * Math.PI / 180, 17))], 17, "clock_blade"); // 쥔 손, 잔상에 쓰는 분침만
} else if (require.main === module) {
  const items = [0, 1, 2].map((i) => ({ buf: head(i * 0.2, -1.05, 0.5 + i * 0.52), label: "HEAD " + (i + 1), scale: 5 }));
  P.save(P.sheet([...items, ...Object.entries(gloves).map(([n, buf]) => ({ buf: P.trim(buf, 1), label: n.toUpperCase(), scale: 6 })),
    ...[0, 1, 2, 3].map((i) => ({ buf: wheelFront(12, 16, i * Math.PI / 16), label: "GEAR " + (i + 1), scale: 8 })), { buf: wheelFront(12, 16, 0, { hot: true }), label: "HOT", scale: 8 },
    { buf: head(0, -1.05, 0.5), label: "1X", scale: 1 }, { buf: P.trim(gloves.open, 1), label: "1X", scale: 1 }, { buf: wheelFront(12, 16, 0), label: "1X", scale: 1 }], { cols: 3 }), __dirname + "/clock_preview.png");
  // 판 위에 놓은 모습: 실제 게임과 같은 비율 (한 칸 16도트, 10x8칸)
  const T = 16, OX = 50, OY = 66, W = 260, H = 210, pawn = P.load(__dirname + "/white_pawn.png"), N = 100, MS = 60;
  const put = (d, b, x, y) => { x = Math.round(x); y = Math.round(y); for (let j = 0; j < b.h; j++) for (let i = 0; i < b.w; i++) { const c = b.px[j * b.w + i]; if (c >>> 24) d.pset(x + i, y + j, P.unpack(c)); } };
  const flip = (b) => { const o = new P.Buf(b.w, b.h); for (let y = 0; y < b.h; y++) for (let x = 0; x < b.w; x++) o.px[y * b.w + b.w - 1 - x] = b.px[y * b.w + x]; return o; };
  const shade = (d, x, y, w) => { for (let j = 0; j < 4; j++) for (let i = j % 3 ? 0 : 2; i < w - (j % 3 ? 0 : 2); i++) { const c = P.unpack(d.get(x + i, y + j)); d.pset(x + i, y + j, c.map((v) => Math.round(v * 0.62))); } };
  const frames = [], BLUE = ["#2b4a8f", "#4f8fe0", "#a8e0ff", "#ffffff"].map(hex);
  const mix = (d, x, y, c, k) => { x = Math.round(x); y = Math.round(y); if (x < 0 || y < 0 || x >= W || y >= H) return; const o = P.unpack(d.get(x, y)); d.pset(x, y, o.map((v, i) => Math.round(v + (c[i] - v) * k))); };
  const PX = OX + 4 * T + 8, PY = OY + 6 * T + 6; // 말의 가운데
  const tip = (() => { const g = gloves.point, bb = P.bounds(g), y = bb.y + bb.h - 1; let a = 0, n = 0; for (let x = 0; x < g.w; x++) if (g.get(x, y)) { a += x; n++; } return [a / n - WRIST, y - WRIST]; })(); // 소매에서 손끝까지
  const span = (v, a, b) => Math.max(0, Math.min(1, (v - a) / (b - a))), io = (k) => k * k * (3 - 2 * k);
  const FLY = 1.08, AIM = 1.32, POW = 1.5, BACK = 2.2, HOME = 2.68, SLOW = 2.52, END = 5.52; // 둔화: 날아옴 → 날면서 손가락을 폄 → 닿자마자 팟, 시계판 생김 → 손은 돌아감 → 시계판이 다 돌면 느려짐 → 끝 (초)
  for (let n = 0; n < N; n++) {
    const d = new P.Buf(W, H), t = n / N, sec = n * MS / 1000, tick = Math.floor(sec / 0.5 + 1e-6), into = Math.min(1, (sec / 0.5 - tick) / 0.25);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const c = Math.floor((x - OX) / T), r = Math.floor((y - OY) / T), on = c >= 0 && r >= 0 && c < 10 && r < 8; d.pset(x, y, hex((c + r) & 1 ? on ? "#722f37" : "#2a1118" : on ? "#ede4dc" : "#33272c")); }
    const age = sec - POW, slowed = sec >= SLOW && sec < END;
    if (age >= 0 && sec < SLOW + 0.4) { // 팟 하는 순간 퍼지는 푸른 시계판(3x3칸): 바늘이 한 바퀴 돌면 번쩍이며 안에 있는 말이 느려진다
      const k = span(sec, POW, SLOW), R = age < 0.05 ? 14 : age < 0.11 ? 27 : 24, fade = 1 - span(sec, SLOW + 0.12, SLOW + 0.4), hit = age < 0.11 || (sec >= SLOW && sec < SLOW + 0.12);
      for (let y = -28; y <= 28; y++) for (let x = -28; x <= 28; x++) {
        const q = Math.hypot(x, y), turn = (Math.atan2(x, -y) / (Math.PI * 2) + 1) % 1; if (q > R) continue;
        const ring = q > R - 1.6, mark = q > R - 6 && q < R - 3 && Math.abs(Math.sin(turn * Math.PI * 12)) < 0.16;
        mix(d, PX + x, PY + y, hit ? BLUE[2] : ring || mark ? BLUE[2] : BLUE[turn < k ? 1 : 0], (hit ? 0.85 : ring || mark ? 0.95 : turn < k ? 0.62 : 0.4) * fade);
      }
      if (!hit && sec < SLOW) for (let q = 0; q < R - 7; q++) mix(d, PX + Math.sin(k * 2 * Math.PI) * q, PY - Math.cos(k * 2 * Math.PI) * q, BLUE[3], 0.95);
    }
    const bob = Math.sin(t * 2 * Math.PI * 3) * 2.5, lag = Math.sin(t * 2 * Math.PI * 3 - 0.7) * 2.5, hx = W / 2 - 27, a = (tick - 1 + into + Math.sin(into * Math.PI) * 0.25) * Math.PI / 6;
    put(d, head((tick + into) * Math.PI / 15, -1.05, a), hx, 3 + bob);
    const home = [W / 2 - 40, 45 + lag], R = flip(gloves.open); put(d, R, W / 2 + 40 - (R.w - 1 - WRIST), 45 + lag - WRIST);
    const roll = (col, y, turn) => { shade(d, OX + col * T + 2, Math.round(y) + 13, 12); put(d, wheelFront(12, 16, turn), OX + col * T + 2, y); };
    for (const [col, lag] of [[1, 0], [8, 0.35]]) { const s = (t * 2 + lag) % 1; roll(col, OY - 20 + s * (8 * T + 30), s * (8 * T + 30) / 10); } // 한 칸 0.3초쯤
    shade(d, OX + 4 * T + 2, OY + 6 * T + 11, 12); put(d, pawn, OX + 4 * T, OY + 6 * T - 2);
    if (slowed) for (let y = 0; y < pawn.h; y++) for (let x = 0; x < pawn.w; x++) if (pawn.get(x, y)) mix(d, OX + 4 * T + x, OY + 6 * T - 2 + y, BLUE[1], 0.5);
    // 왼손: 움츠렸다가 날아와 말 바로 앞(위)에서 멈추지 않고 바로 가리킨다
    const near = [PX - tip[0], PY - 12 - tip[1]], at = (v) => { const go = span(v, FLY, POW) ** 1.6 * (1 - io(span(v, BACK, HOME))), back = Math.sin(span(v, FLY - 0.25, FLY + 0.05) * Math.PI) * -5 + (v >= POW && v < POW + 0.08 ? 3 : 0); return [home[0] + (near[0] - home[0]) * go, home[1] + (near[1] - home[1]) * go + back]; };
    const pose = sec >= AIM && sec < BACK ? gloves.point : sec > FLY - 0.25 && sec < AIM ? gloves.fist : gloves.open, flying = (sec > FLY + 0.05 && sec < POW) || (sec > BACK && sec < HOME);
    if (flying) for (const [e, k] of [[0.12, 0.25], [0.06, 0.45]]) { const [x, y] = at(sec - e); for (let j = 0; j < pose.h; j++) for (let i = 0; i < pose.w; i++) if (pose.get(i, j)) mix(d, x - WRIST + i, y - WRIST + j, BLUE[2], k); } // 잔상
    const [gx, gy] = at(sec); put(d, pose, gx - WRIST, gy - WRIST);
    if (age >= 0 && age < 0.24) { // 팟!: 손끝에서 끝이 가늘어지는 빛줄기가 퍼진다
      const k = age / 0.24, cx = gx + tip[0], cy = gy + tip[1] + 2;
      for (let i = 0; i < 10; i++) { const w = i / 10 * 2 * Math.PI + 0.31, long = i % 2 ? 13 : 20; for (let q = 5 + k * long * 0.8; q < 6 + long * Math.min(1, 0.55 + k); q += 0.5) { const x = cx + Math.cos(w) * q, y = cy + Math.sin(w) * q; d.pset(x, y, BLUE[k < 0.5 ? 3 : 2]); if (k < 0.5 && q < long * 0.6) d.pset(x + 1, y, BLUE[2]); } }
      if (k < 0.3) for (let y = -4; y <= 4; y++) for (let x = -4; x <= 4; x++) if (Math.abs(x) + Math.abs(y) <= 4) d.pset(cx + x, cy + y, BLUE[3]);
    }
    frames.push(d);
  }
  P.save(P.sheet([18, 20, 21, 22, 24, 25, 36, 38].map((n) => ({ buf: frames[n], label: "F" + n, scale: 2 })), { cols: 2 }), __dirname + "/clock_scene_preview.png");
  require("fs").writeFileSync(__dirname + "/clock_preview.gif", P.gif(frames, { delay: MS, scale: 3 }));
}
