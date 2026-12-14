import * as THREE from "three";

// 藏式矿物岩彩色盘（与林芝版画视觉体系高度统一）
const PAL = {
  gold: 0xdfbe76,
  goldBright: 0xf6de9f,
  goldDeep: 0x9b7128,
  cinnabar: 0xb23a2e,
  cinnabarDark: 0x7c2219,
  turquoise: 0x2a8f9a,
  turquoiseBright: 0x4ce0db,
  lapis: 0x1e4d7b,
  forest: 0x1d4736,
  pine: 0x2b5d44,
  meadow: 0x628c4a,
  ochre: 0xc28a42,
  rock: 0x6e583b,
  rockDark: 0x423526,
  snow: 0xf7f5ef,
  paper: 0xf5efe2,
  peach: 0xf08ea8,
  peachLight: 0xffc4d4,
  trunk: 0x5c3c24,
  ink: 0x16241e
};

const PRAYER_COLORS = [0x246eb9, 0xf6f3ea, 0xc93b2b, 0x2d8a4e, 0xe8b931];

function flatMat(color, opts = {}) {
  return new THREE.MeshStandardMaterial({
    color,
    flatShading: true,
    roughness: opts.roughness ?? 0.72,
    metalness: opts.metalness ?? 0.08,
    emissive: opts.emissive ?? 0x000000,
    emissiveIntensity: opts.emissiveIntensity ?? 0,
    transparent: opts.transparent ?? false,
    opacity: opts.opacity ?? 1,
    side: opts.side ?? THREE.FrontSide
  });
}

// 绘制清晰高辨识度的藏式金边 3D 悬浮标签牌
export function makeTibetanLabelSprite(title, subtitle = "", accentHex = "#B23A2E") {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 148;
  const ctx = canvas.getContext("2d");

  // 圆角底牌
  const r = 24;
  ctx.beginPath();
  ctx.moveTo(r + 8, 12);
  ctx.lineTo(504 - r, 12);
  ctx.quadraticCurveTo(504, 12, 504, 12 + r);
  ctx.lineTo(504, 136 - r);
  ctx.quadraticCurveTo(504, 136, 504 - r, 136);
  ctx.lineTo(r + 8, 136);
  ctx.quadraticCurveTo(8, 136, 8, 136 - r);
  ctx.lineTo(8, 12 + r);
  ctx.quadraticCurveTo(8, 12, r + 8, 12);
  ctx.closePath();

  // 颊红偏白冰川玻璃渐变底牌（半透明流光，绝非纯色）
  const grad = ctx.createLinearGradient(0, 12, 512, 136);
  grad.addColorStop(0, "rgba(255, 251, 250, 0.88)");
  grad.addColorStop(0.52, "rgba(249, 218, 210, 0.84)");
  grad.addColorStop(1, "rgba(224, 242, 249, 0.82)");
  ctx.fillStyle = grad;
  ctx.fill();

  // 顶部冰川折射高光带
  const gloss = ctx.createLinearGradient(0, 12, 0, 62);
  gloss.addColorStop(0, "rgba(255, 255, 255, 0.72)");
  gloss.addColorStop(1, "rgba(255, 255, 255, 0)");
  ctx.fillStyle = gloss;
  ctx.fillRect(20, 14, 472, 46);

  // 颊红 × 茶花淡霞顶边条
  ctx.fillStyle = "rgba(238, 134, 128, 0.88)";
  ctx.fillRect(46, 15, 420, 5);

  // 冰晶高光白描边
  ctx.strokeStyle = "rgba(255, 255, 255, 0.92)";
  ctx.lineWidth = 4;
  ctx.stroke();

  // 左右石绿/秋波冰晶菱形花点
  ctx.fillStyle = "#57C3C2";
  [34, 478].forEach((cx) => {
    ctx.beginPath();
    ctx.moveTo(cx, 62);
    ctx.lineTo(cx + 10, 74);
    ctx.lineTo(cx, 86);
    ctx.lineTo(cx - 10, 74);
    ctx.closePath();
    ctx.fill();
  });

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#3E1F25";
  const titleFontSize = title.length > 10 ? 28 : title.length > 7 ? 34 : 42;
  ctx.font = `bold ${titleFontSize}px 'Microsoft YaHei', 'PingFang SC', sans-serif`;
  ctx.fillText(title, 256, subtitle ? 58 : 74, 412);

  if (subtitle) {
    ctx.fillStyle = "#7A4C52";
    ctx.font = "600 22px 'Microsoft YaHei', 'PingFang SC', sans-serif";
    ctx.fillText(subtitle, 256, 106, 412);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false });
  const sprite = new THREE.Sprite(mat);
  sprite.scale.set(1.52, 0.44, 1);
  sprite.renderOrder = 20;
  return sprite;
}

// 通用：藏式莲花法轮圆盘基座（带旋转金环与虚线游览环路）
function createTibetanBase(radius = 1.45, ringColor = PAL.cinnabar, showRoad = true) {
  const base = new THREE.Group();

  // 底层深墨基座
  const bottomDisc = new THREE.Mesh(
    new THREE.CylinderGeometry(radius * 1.03, radius * 1.09, 0.14, 32),
    flatMat(PAL.ink, { roughness: 0.85 })
  );
  bottomDisc.position.y = 0.07;
  base.add(bottomDisc);

  // 中层矿物色描边台面
  const midDisc = new THREE.Mesh(
    new THREE.CylinderGeometry(radius * 0.96, radius * 1.0, 0.12, 32),
    flatMat(ringColor, { roughness: 0.6 })
  );
  midDisc.position.y = 0.17;
  base.add(midDisc);

  // 顶层暖草/地形承托面
  const topDisc = new THREE.Mesh(
    new THREE.CylinderGeometry(radius * 0.88, radius * 0.91, 0.08, 32),
    flatMat(0x284e3d, { roughness: 0.82 })
  );
  topDisc.position.y = 0.24;
  base.add(topDisc);

  // 外圈藏金莲瓣刻点
  const petalGroup = new THREE.Group();
  const petalCount = 16;
  const petalGeo = new THREE.ConeGeometry(0.085, 0.16, 4);
  const goldMat = flatMat(PAL.gold, { metalness: 0.42, roughness: 0.35, emissive: 0x3b2a0a, emissiveIntensity: 0.25 });
  for (let i = 0; i < petalCount; i++) {
    const a = (i / petalCount) * Math.PI * 2;
    const p = new THREE.Mesh(petalGeo, goldMat);
    p.position.set(Math.cos(a) * (radius * 1.04), 0.14, Math.sin(a) * (radius * 1.04));
    p.rotation.z = -Math.PI / 2;
    p.rotation.y = -a;
    petalGroup.add(p);
  }
  base.add(petalGroup);

  // 悬浮旋转藏金能量环
  const haloRing = new THREE.Mesh(
    new THREE.TorusGeometry(radius * 1.14, 0.025, 8, 48),
    flatMat(PAL.goldBright, { metalness: 0.5, roughness: 0.3, emissive: 0x705118, emissiveIntensity: 0.45 })
  );
  haloRing.rotation.x = Math.PI / 2;
  haloRing.position.y = 0.05;
  base.add(haloRing);

  // 虚线观光环路（致敬参考视频的圆环公路+小车）
  if (showRoad) {
    const roadMat = flatMat(0x3a4742, { roughness: 0.9 });
    const road = new THREE.Mesh(new THREE.RingGeometry(radius * 0.67, radius * 0.84, 36), roadMat);
    road.rotation.x = -Math.PI / 2;
    road.position.y = 0.285;
    base.add(road);

    const dashMat = flatMat(PAL.goldBright, { emissive: 0x4f380d, emissiveIntensity: 0.3 });
    const dashCount = 18;
    for (let i = 0; i < dashCount; i++) {
      const a = (i / dashCount) * Math.PI * 2;
      const dash = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.01, 0.03), dashMat);
      dash.position.set(Math.cos(a) * (radius * 0.755), 0.292, Math.sin(a) * (radius * 0.755));
      dash.rotation.y = -a + Math.PI / 2;
      base.add(dash);
    }
  }

  return { base, haloRing, petalGroup };
}

// 通用：低多边形松树 / 桃树 / 白云 / 观光小车 / 五彩经幡
function makePineTree(scale = 1, tint = PAL.pine) {
  const g = new THREE.Group();
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.05, 0.22, 6), flatMat(PAL.trunk));
  trunk.position.y = 0.11;
  g.add(trunk);

  const c1 = new THREE.Mesh(new THREE.ConeGeometry(0.19, 0.34, 6), flatMat(tint));
  c1.position.y = 0.34;
  const c2 = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.28, 6), flatMat(tint + 0x0b150b));
  c2.position.y = 0.52;
  g.add(c1, c2);
  g.scale.setScalar(scale);
  return g;
}

function makePeachTree(scale = 1) {
  const g = new THREE.Group();
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.055, 0.26, 6), flatMat(PAL.trunk));
  trunk.position.y = 0.13;
  g.add(trunk);

  const matA = flatMat(PAL.peach, { emissive: 0x3b1320, emissiveIntensity: 0.18 });
  const matB = flatMat(PAL.peachLight, { emissive: 0x3b1522, emissiveIntensity: 0.14 });
  const blobs = [
    [0, 0.36, 0, 0.18, matA],
    [0.12, 0.32, 0.06, 0.13, matB],
    [-0.11, 0.33, -0.05, 0.14, matB],
    [0.03, 0.45, -0.05, 0.12, matA]
  ];
  blobs.forEach(([x, y, z, r, m]) => {
    const s = new THREE.Mesh(new THREE.DodecahedronGeometry(r, 0), m);
    s.position.set(x, y, z);
    g.add(s);
  });
  g.scale.setScalar(scale);
  return g;
}

function makeCloud(scale = 1) {
  const g = new THREE.Group();
  const mat = flatMat(0xf8f5ec, { roughness: 0.85, emissive: 0x2a251d, emissiveIntensity: 0.1 });
  const parts = [
    [0, 0, 0, 0.16],
    [-0.14, -0.03, 0.02, 0.12],
    [0.14, -0.02, -0.01, 0.13],
    [0.05, 0.07, 0.02, 0.11]
  ];
  parts.forEach(([x, y, z, r]) => {
    const m = new THREE.Mesh(new THREE.DodecahedronGeometry(r, 0), mat);
    m.position.set(x, y, z);
    g.add(m);
  });
  g.scale.setScalar(scale);
  return g;
}

function makeTourCar(bodyColor = PAL.goldBright) {
  const car = new THREE.Group();
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.08, 0.24), flatMat(bodyColor, { roughness: 0.4 }));
  body.position.y = 0.065;
  const roof = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.06, 0.13), flatMat(PAL.cinnabar));
  roof.position.set(0, 0.125, -0.01);
  const wheelMat = flatMat(0x1b1e1d);
  [[-0.07, 0.03, 0.07], [0.07, 0.03, 0.07], [-0.07, 0.03, -0.07], [0.07, 0.03, -0.07]].forEach(([x, y, z]) => {
    const w = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.025, 8), wheelMat);
    w.rotation.z = Math.PI / 2;
    w.position.set(x, y, z);
    car.add(w);
  });
  car.add(body, roof);
  return car;
}

function makePrayerFlagString(p1, p2, count = 10) {
  const g = new THREE.Group();
  const flags = [];
  for (let i = 0; i < count; i++) {
    const t = (i + 0.5) / count;
    const pos = new THREE.Vector3().lerpVectors(p1, p2, t);
    // 轻微弧度下垂
    pos.y -= Math.sin(t * Math.PI) * 0.14;
    const flag = new THREE.Mesh(
      new THREE.PlaneGeometry(0.095, 0.12),
      flatMat(PRAYER_COLORS[i % PRAYER_COLORS.length], { side: THREE.DoubleSide, roughness: 0.7 })
    );
    flag.position.copy(pos);
    flag.lookAt(p2.x, pos.y, p2.z);
    flag.rotateY(Math.PI / 2);
    flag.userData = { baseY: pos.y, phase: i * 0.55 };
    g.add(flag);
    flags.push(flag);
  }
  return { group: g, flags };
}

function makeTibetanHouse(scale = 1) {
  const g = new THREE.Group();
  const walls = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.24, 0.26), flatMat(PAL.paper));
  walls.position.y = 0.12;
  const trim = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.045, 0.28), flatMat(PAL.cinnabar));
  trim.position.y = 0.235;
  const roof = new THREE.Mesh(new THREE.ConeGeometry(0.25, 0.12, 4), flatMat(PAL.goldDeep));
  roof.rotation.y = Math.PI / 4;
  roof.position.y = 0.31;
  const winMat = flatMat(0x231a12);
  [-0.08, 0.08].forEach((wx) => {
    const w = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.06, 0.27), winMat);
    w.position.set(wx, 0.14, 0);
    g.add(w);
  });
  g.add(walls, trim, roof);
  g.scale.setScalar(scale);
  return g;
}

function makeBird(color = 0xffffff) {
  const bird = new THREE.Group();
  const mat = flatMat(color, { side: THREE.DoubleSide });
  const lw = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.015, 0.06), mat);
  lw.position.x = -0.07;
  const rw = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.015, 0.06), mat);
  rw.position.x = 0.07;
  bird.add(lw, rw);
  bird.userData = { lw, rw };
  return bird;
}

function makePlateauAirplane(scale = 1) {
  const plane = new THREE.Group();
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.025, 0.32, 8), flatMat(0xf8f6f0));
  body.rotation.x = Math.PI / 2;
  const nose = new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.09, 8), flatMat(PAL.cinnabar));
  nose.rotation.x = Math.PI / 2;
  nose.position.z = 0.2;
  const wing = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.015, 0.09), flatMat(PAL.goldBright));
  wing.position.z = 0.03;
  const tail = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.015, 0.05), flatMat(PAL.cinnabar));
  tail.position.set(0, 0.01, -0.14);
  const fin = new THREE.Mesh(new THREE.BoxGeometry(0.015, 0.08, 0.06), flatMat(PAL.cinnabar));
  fin.position.set(0, 0.05, -0.14);
  plane.add(body, nose, wing, tail, fin);
  plane.scale.setScalar(scale);
  return plane;
}

// =========================================================================
// 10 大巴宜景点专属 3D 藏韵浮空微缩岛工厂
// =========================================================================
export function buildSpotDiorama(spot) {
  const root = new THREE.Group();
  const anims = [];

  const accentColor = new THREE.Color(spot.accent).getHex();
  const showRoad = ["niyangge", "gala", "lulang", "walnut"].includes(spot.diorama);
  const { base, haloRing, petalGroup } = createTibetanBase(1.42, accentColor, showRoad);
  root.add(base);

  anims.push((t) => {
    haloRing.rotation.z = t * 0.45;
    petalGroup.rotation.y = -t * 0.14;
  });

  // 1) 尼洋阁 · 藏东南博物馆（核心建筑浮空岛：多层藏式飞檐金顶阁楼 + 绕行观光车 + 旋转法轮）
  if (spot.diorama === "niyangge") {
    const pav = new THREE.Group();
    // 白色藏式石砌高台
    const plinth = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.26, 0.72), flatMat(PAL.paper));
    plinth.position.y = 0.41;
    pav.add(plinth);
    const stair = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.18, 0.22), flatMat(PAL.gold));
    stair.position.set(0, 0.36, 0.42);
    pav.add(stair);

    // 三层递收藏式红墙飞檐金顶
    const tiers = [
      { y: 0.68, w: 0.74, h: 0.28, d: 0.56, roofW: 0.96, roofH: 0.14 },
      { y: 1.02, w: 0.56, h: 0.24, d: 0.44, roofW: 0.78, roofH: 0.14 },
      { y: 1.32, w: 0.38, h: 0.20, d: 0.32, roofW: 0.58, roofH: 0.20 }
    ];
    tiers.forEach((tr) => {
      const wall = new THREE.Mesh(new THREE.BoxGeometry(tr.w, tr.h, tr.d), flatMat(PAL.cinnabar));
      wall.position.y = tr.y;
      const goldTrim = new THREE.Mesh(new THREE.BoxGeometry(tr.w + 0.04, 0.04, tr.d + 0.04), flatMat(PAL.goldBright, { metalness: 0.45 }));
      goldTrim.position.y = tr.y + tr.h * 0.44;
      const roof = new THREE.Mesh(new THREE.ConeGeometry(tr.roofW * 0.72, tr.roofH, 4), flatMat(PAL.gold, { metalness: 0.45, roughness: 0.35 }));
      roof.rotation.y = Math.PI / 4;
      roof.position.y = tr.y + tr.h / 2 + tr.roofH / 2 - 0.01;
      pav.add(wall, goldTrim, roof);
    });
    // 宝顶金刹
    const finial = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.22, 8), flatMat(PAL.goldBright, { metalness: 0.65, emissive: 0x705115, emissiveIntensity: 0.4 }));
    finial.position.y = 1.66;
    pav.add(finial);
    root.add(pav);

    // 四角松树与桃树
    [[-0.68, 0.28, -0.52], [0.68, 0.28, -0.52]].forEach(([x, y, z]) => {
      const tr = makePineTree(0.72);
      tr.position.set(x, y, z);
      root.add(tr);
    });
    const pt = makePeachTree(0.75);
    pt.position.set(-0.7, 0.28, 0.52);
    root.add(pt);

    // 绕环路行驶的藏金观光小车
    const car = makeTourCar(PAL.goldBright);
    root.add(car);

    // 浮空旋转藏式法轮光环
    const wheel = new THREE.Mesh(
      new THREE.TorusGeometry(0.24, 0.03, 8, 16),
      flatMat(PAL.goldBright, { metalness: 0.6, emissive: 0x785214, emissiveIntensity: 0.5 })
    );
    wheel.position.set(0.78, 1.52, 0.2);
    root.add(wheel);

    const cloud = makeCloud(0.85);
    cloud.position.set(-0.85, 1.48, -0.15);
    root.add(cloud);

    anims.push((t) => {
      const a = t * 0.75;
      const r = 1.07;
      car.position.set(Math.cos(a) * r, 0.29, Math.sin(a) * r);
      car.rotation.y = -a;
      wheel.rotation.y = t * 1.4;
      wheel.position.y = 1.52 + Math.sin(t * 2.2) * 0.08;
      cloud.position.y = 1.48 + Math.cos(t * 1.6) * 0.06;
    });
  }

  // 2) 卡定沟 · 天佛瀑布（绝壁金崖 + 动态飞瀑水流 + 升腾水雾）
  else if (spot.diorama === "kading") {
    const cliffL = new THREE.Mesh(new THREE.ConeGeometry(0.62, 1.55, 5), flatMat(PAL.ochre));
    cliffL.position.set(-0.36, 1.02, -0.12);
    const cliffR = new THREE.Mesh(new THREE.ConeGeometry(0.56, 1.38, 5), flatMat(PAL.rock));
    cliffR.position.set(0.38, 0.94, -0.15);
    const cliffBack = new THREE.Mesh(new THREE.ConeGeometry(0.68, 1.72, 6), flatMat(0x8a6434));
    cliffBack.position.set(0.02, 1.12, -0.36);
    root.add(cliffL, cliffR, cliffBack);

    // 飞瀑白练 + 潭水
    const pool = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.6, 0.04, 24), flatMat(PAL.turquoiseBright, { emissive: 0x16555c, emissiveIntensity: 0.45 }));
    pool.position.set(0, 0.3, 0.36);
    root.add(pool);

    const drops = [];
    for (let i = 0; i < 14; i++) {
      const d = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.18, 0.05), flatMat(i % 2 ? 0xeefcff : PAL.turquoiseBright, { transparent: true, opacity: 0.88 }));
      d.userData = { offset: i / 14, x: (Math.random() - 0.5) * 0.08 };
      root.add(d);
      drops.push(d);
    }

    // 金色佛光光轮（隐喻天佛岩壁意象）
    const aura = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.022, 8, 24), flatMat(PAL.goldBright, { emissive: 0x8a6318, emissiveIntensity: 0.6 }));
    aura.position.set(0.02, 1.32, 0.14);
    root.add(aura);

    // 崖顶古松
    const p1 = makePineTree(0.75); p1.position.set(-0.56, 0.86, 0.24);
    const p2 = makePineTree(0.65); p2.position.set(0.58, 0.72, 0.26);
    root.add(p1, p2);

    anims.push((t) => {
      drops.forEach((d) => {
        const p = (t * 0.95 + d.userData.offset) % 1;
        d.position.set(d.userData.x, 1.48 - p * 1.15, 0.16 + p * 0.22);
        d.scale.y = 0.7 + p * 0.6;
      });
      aura.rotation.z = t * 0.8;
    });
  }

  // 3) 措木及日 · 冰碛圣湖（雪峰环抱 + 绿松石圣湖 + 经幡 + 飘云）
  else if (spot.diorama === "cuomu") {
    const lake = new THREE.Mesh(
      new THREE.CylinderGeometry(0.86, 0.86, 0.04, 28),
      flatMat(PAL.turquoise, { roughness: 0.22, metalness: 0.25, emissive: 0x0d3f4a, emissiveIntensity: 0.45 })
    );
    lake.position.y = 0.29;
    root.add(lake);

    const peaks = [
      [-0.74, -0.58, 0.48, 1.18],
      [-0.18, -0.78, 0.55, 1.42],
      [0.42, -0.68, 0.5, 1.24],
      [0.82, -0.22, 0.42, 0.95]
    ];
    peaks.forEach(([x, z, r, h]) => {
      const m = new THREE.Mesh(new THREE.ConeGeometry(r, h, 5), flatMat(PAL.rockDark));
      m.position.set(x, 0.28 + h / 2, z);
      const cap = new THREE.Mesh(new THREE.ConeGeometry(r * 0.56, h * 0.5, 5), flatMat(PAL.snow));
      cap.position.set(x, 0.28 + h * 0.76, z);
      root.add(m, cap);
    });

    for (let i = 0; i < 9; i++) {
      const a = 0.3 + i * 0.32;
      const tree = makePineTree(0.55 + (i % 3) * 0.12);
      tree.position.set(Math.cos(a) * 0.92, 0.28, Math.sin(a) * 0.92);
      root.add(tree);
    }

    const { group: flagG, flags } = makePrayerFlagString(new THREE.Vector3(-0.7, 0.75, 0.48), new THREE.Vector3(0.7, 0.72, 0.45), 9);
    root.add(flagG);

    const c1 = makeCloud(0.85); c1.position.set(-0.35, 1.65, -0.25);
    const c2 = makeCloud(0.68); c2.position.set(0.55, 1.48, 0.1);
    root.add(c1, c2);

    anims.push((t) => {
      c1.position.x = -0.35 + Math.sin(t * 0.5) * 0.24;
      c2.position.x = 0.55 + Math.cos(t * 0.45) * 0.2;
      flags.forEach((f) => {
        f.rotation.x = Math.sin(t * 4.2 + f.userData.phase) * 0.25;
      });
    });
  }

  // 4) 千年核桃王 · 古木长寿（藏式石座 + 苍劲金冠古树 + 绕行观光车 + 飘落金叶）
  else if (spot.diorama === "walnut") {
    const altar = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.54, 0.22, 8), flatMat(PAL.goldDeep));
    altar.position.y = 0.39;
    root.add(altar);

    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.28, 0.62, 7), flatMat(PAL.trunk));
    trunk.position.y = 0.75;
    root.add(trunk);

    const crownPts = [
      [0, 1.24, 0, 0.48, PAL.gold],
      [-0.32, 1.12, 0.16, 0.34, PAL.ochre],
      [0.32, 1.14, -0.14, 0.36, PAL.ochre],
      [0.14, 1.38, 0.18, 0.28, PAL.goldBright],
      [-0.18, 1.36, -0.18, 0.30, 0x8e7234]
    ];
    crownPts.forEach(([x, y, z, r, c]) => {
      const m = new THREE.Mesh(new THREE.DodecahedronGeometry(r, 0), flatMat(c));
      m.position.set(x, y, z);
      root.add(m);
    });

    const car = makeTourCar(PAL.peach);
    root.add(car);

    const leaves = [];
    for (let i = 0; i < 14; i++) {
      const lf = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.015, 0.05), flatMat(PAL.goldBright));
      lf.userData = { a: (i / 14) * Math.PI * 2, r: 0.45 + (i % 3) * 0.18, offset: i * 0.11 };
      root.add(lf);
      leaves.push(lf);
    }

    anims.push((t) => {
      const a = t * 0.7;
      car.position.set(Math.cos(a) * 1.07, 0.29, Math.sin(a) * 1.07);
      car.rotation.y = -a;
      leaves.forEach((lf) => {
        const p = (t * 0.35 + lf.userData.offset) % 1;
        const ang = lf.userData.a + t * 0.6;
        lf.position.set(Math.cos(ang) * lf.userData.r, 1.45 - p * 1.05, Math.sin(ang) * lf.userData.r);
        lf.rotation.set(t * 2, t * 1.5, 0);
      });
    });
  }

  // 5) 世界柏树王 · 巨柏圣境（2500年参天巨柏 + 八角白石护栏 + 放射状五彩经幡）
  else if (spot.diorama === "cypress") {
    const enclosure = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.62, 0.16, 8), flatMat(PAL.paper));
    enclosure.position.y = 0.36;
    const redBand = new THREE.Mesh(new THREE.CylinderGeometry(0.60, 0.60, 0.035, 8), flatMat(PAL.cinnabar));
    redBand.position.y = 0.43;
    root.add(enclosure, redBand);

    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.28, 0.85, 8), flatMat(0x6e4a2b));
    trunk.position.y = 0.78;
    root.add(trunk);

    const layers = [
      [0.82, 0.62, 0.56, 0x3b6334],
      [1.14, 0.52, 0.52, 0x527a3a],
      [1.42, 0.40, 0.46, 0x7b893d],
      [1.68, 0.26, 0.40, PAL.gold]
    ];
    layers.forEach(([y, r, h, c]) => {
      const cone = new THREE.Mesh(new THREE.ConeGeometry(r, h, 7), flatMat(c));
      cone.position.y = y;
      root.add(cone);
    });

    const allFlags = [];
    for (let k = 0; k < 4; k++) {
      const ang = (k / 4) * Math.PI * 2 + 0.4;
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.52, 6), flatMat(PAL.gold));
      pole.position.set(Math.cos(ang) * 1.08, 0.54, Math.sin(ang) * 1.08);
      root.add(pole);
      const { group: fg, flags } = makePrayerFlagString(
        new THREE.Vector3(Math.cos(ang) * 0.26, 0.96, Math.sin(ang) * 0.26),
        new THREE.Vector3(Math.cos(ang) * 1.06, 0.72, Math.sin(ang) * 1.06),
        7
      );
      root.add(fg);
      allFlags.push(...flags);
    }

    anims.push((t) => {
      allFlags.forEach((f) => {
        f.rotation.x = Math.sin(t * 4.5 + f.userData.phase) * 0.28;
      });
    });
  }

  // 6) 嘎拉桃花村 · 桃花节主会场（百亩粉桃林 + 藏式民居 + 满屏飘落3D桃花瓣 + 观光小车）
  else if (spot.diorama === "gala") {
    const hill = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.95, 0.2, 16), flatMat(PAL.meadow));
    hill.position.y = 0.36;
    root.add(hill);

    const h1 = makeTibetanHouse(0.95); h1.position.set(-0.22, 0.46, -0.2);
    const h2 = makeTibetanHouse(0.75); h2.position.set(0.32, 0.46, -0.32); h2.rotation.y = -0.5;
    root.add(h1, h2);

    const peachPositions = [
      [-0.52, 0.45, 0.16, 1.05],
      [0.48, 0.45, 0.12, 1.1],
      [0.06, 0.46, 0.36, 0.95],
      [-0.45, 0.45, -0.46, 0.85],
      [0.12, 0.46, -0.56, 0.9],
      [-0.14, 0.46, 0.12, 0.88]
    ];
    peachPositions.forEach(([x, y, z, s]) => {
      const pt = makePeachTree(s);
      pt.position.set(x, y, z);
      root.add(pt);
    });

    const car = makeTourCar(PAL.peachLight);
    root.add(car);

    // 漫天飞舞的 3D 桃花瓣粒子
    const petals = [];
    const pGeo = new THREE.BoxGeometry(0.055, 0.014, 0.04);
    for (let i = 0; i < 28; i++) {
      const m = new THREE.Mesh(pGeo, flatMat(i % 2 ? PAL.peach : PAL.peachLight, { emissive: 0x451220, emissiveIntensity: 0.25 }));
      m.userData = {
        a: Math.random() * Math.PI * 2,
        r: 0.2 + Math.random() * 0.95,
        speed: 0.25 + Math.random() * 0.22,
        offset: Math.random()
      };
      root.add(m);
      petals.push(m);
    }

    anims.push((t) => {
      const a = t * 0.65;
      car.position.set(Math.cos(a) * 1.07, 0.29, Math.sin(a) * 1.07);
      car.rotation.y = -a;
      petals.forEach((p) => {
        const prog = (t * p.userData.speed + p.userData.offset) % 1;
        const ang = p.userData.a + t * 0.55;
        p.position.set(Math.cos(ang) * p.userData.r, 1.65 - prog * 1.32, Math.sin(ang) * p.userData.r);
        p.rotation.set(t * 2.5 + p.userData.a, t * 1.8, t * 1.4);
      });
    });
  }

  // 7) 雅尼湿地 · 两江汇流（辫状碧水沙洲 + 木栈道 + 盘旋高原水鸟）
  else if (spot.diorama === "yani") {
    const water = new THREE.Mesh(
      new THREE.CylinderGeometry(1.18, 1.18, 0.04, 32),
      flatMat(PAL.turquoiseBright, { roughness: 0.25, metalness: 0.2, emissive: 0x104c56, emissiveIntensity: 0.35 })
    );
    water.position.y = 0.29;
    root.add(water);

    // 沙洲岛屿
    const islets = [
      [-0.42, 0.33, 0.16, 0.32, 0.14],
      [0.36, 0.33, -0.18, 0.36, 0.16],
      [0.04, 0.33, 0.42, 0.28, 0.12],
      [-0.25, 0.33, -0.45, 0.34, 0.14]
    ];
    islets.forEach(([x, y, z, rx, rz]) => {
      const is = new THREE.Mesh(new THREE.CylinderGeometry(rx, rx * 1.12, 0.07, 10), flatMat(PAL.gold));
      is.scale.set(1, 1, rz / rx + 0.5);
      is.position.set(x, y, z);
      root.add(is);
    });

    // 苯日神山远景
    const benri = new THREE.Mesh(new THREE.ConeGeometry(0.52, 0.95, 6), flatMat(0x2c5646));
    benri.position.set(0.52, 0.75, -0.58);
    root.add(benri);

    // 湿地观景栈道桥
    const bridge = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.04, 0.11), flatMat(PAL.cinnabar));
    bridge.position.set(0, 0.38, 0.12);
    bridge.rotation.y = 0.32;
    root.add(bridge);

    // 盘旋白鹤水鸟
    const birds = [];
    for (let i = 0; i < 4; i++) {
      const b = makeBird(0xfdfbf5);
      b.userData.orbitR = 0.65 + i * 0.14;
      b.userData.h = 1.05 + i * 0.16;
      b.userData.phase = i * 1.6;
      root.add(b);
      birds.push(b);
    }

    anims.push((t) => {
      birds.forEach((b) => {
        const a = t * 0.9 + b.userData.phase;
        b.position.set(Math.cos(a) * b.userData.orbitR, b.userData.h + Math.sin(t * 2 + b.userData.phase) * 0.06, Math.sin(a) * b.userData.orbitR);
        b.rotation.y = -a;
        const flap = Math.sin(t * 9 + b.userData.phase) * 0.45;
        b.userData.lw.rotation.z = flap;
        b.userData.rw.rotation.z = -flap;
      });
    });
  }

  // 8) 色季拉 · 鲁朗林海（层叠林海山脊 + G318 垭口五彩经幡拱门 + 远眺雪峰）
  else if (spot.diorama === "sejila") {
    const ridge1 = new THREE.Mesh(new THREE.ConeGeometry(0.65, 1.05, 6), flatMat(PAL.forest));
    ridge1.position.set(-0.46, 0.8, -0.22);
    const ridge2 = new THREE.Mesh(new THREE.ConeGeometry(0.6, 0.98, 6), flatMat(PAL.pine));
    ridge2.position.set(0.46, 0.76, -0.18);
    const farPeak = new THREE.Mesh(new THREE.ConeGeometry(0.48, 1.48, 5), flatMat(PAL.snow));
    farPeak.position.set(0, 1.02, -0.58);
    root.add(ridge1, ridge2, farPeak);

    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      const r = 0.55 + (i % 2) * 0.34;
      const tr = makePineTree(0.6 + (i % 3) * 0.12);
      tr.position.set(Math.cos(a) * r, 0.28, Math.sin(a) * r);
      root.add(tr);
    }

    // 垭口经幡阵
    const { group: fg1, flags: fl1 } = makePrayerFlagString(new THREE.Vector3(-0.78, 1.12, 0.22), new THREE.Vector3(0.78, 1.12, 0.22), 11);
    const { group: fg2, flags: fl2 } = makePrayerFlagString(new THREE.Vector3(-0.62, 0.92, 0.52), new THREE.Vector3(0.62, 0.92, 0.52), 9);
    root.add(fg1, fg2);

    const cloud = makeCloud(0.95);
    cloud.position.set(0, 1.48, -0.15);
    root.add(cloud);

    anims.push((t) => {
      [...fl1, ...fl2].forEach((f) => {
        f.rotation.x = Math.sin(t * 5.0 + f.userData.phase) * 0.3;
      });
      cloud.position.x = Math.sin(t * 0.5) * 0.45;
    });
  }

  // 9) 鲁朗小镇 · 扎西岗（高原田园牧场 + 藏式木屋群 + 圣洁湖泊 + 绕行观光车）
  else if (spot.diorama === "lulang") {
    const pond = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.04, 20), flatMat(PAL.turquoiseBright, { emissive: 0x0e444c, emissiveIntensity: 0.3 }));
    pond.position.set(0.24, 0.30, 0.16);
    root.add(pond);

    const h1 = makeTibetanHouse(0.9); h1.position.set(-0.36, 0.28, -0.18);
    const h2 = makeTibetanHouse(0.76); h2.position.set(0.14, 0.28, -0.42); h2.rotation.y = 0.4;
    const h3 = makeTibetanHouse(0.72); h3.position.set(-0.28, 0.28, 0.32); h3.rotation.y = -0.35;
    root.add(h1, h2, h3);

    [[-0.65, -0.4], [0.58, -0.35], [0.56, 0.42]].forEach(([x, z]) => {
      const tr = makePineTree(0.72, 0x3b6e42);
      tr.position.set(x, 0.28, z);
      root.add(tr);
    });

    const car = makeTourCar(PAL.goldBright);
    root.add(car);
    const cloud = makeCloud(0.8);
    cloud.position.set(0.25, 1.32, -0.2);
    root.add(cloud);

    anims.push((t) => {
      const a = t * 0.6;
      car.position.set(Math.cos(a) * 1.07, 0.29, Math.sin(a) * 1.07);
      car.rotation.y = -a;
      cloud.position.x = 0.25 + Math.sin(t * 0.6) * 0.28;
    });
  }

  // 10) 雅鲁藏布大峡谷 · 南迦巴瓦（7782m 日照金山主峰 + 碧江大拐弯 + 祥云金轮 + 盘旋神鹰）
  else {
    // 峡谷碧江弧带
    const riverArc = new THREE.Mesh(
      new THREE.TorusGeometry(0.78, 0.16, 6, 28, Math.PI * 1.25),
      flatMat(PAL.turquoiseBright, { emissive: 0x0f5662, emissiveIntensity: 0.4 })
    );
    riverArc.rotation.x = Math.PI / 2;
    riverArc.rotation.z = -0.35;
    riverArc.position.set(0, 0.29, 0.18);
    root.add(riverArc);

    // 南迦巴瓦 7782m 锐利金字塔雪峰（底部暗岩 + 顶峰日照金山暖光）
    const mountainBase = new THREE.Mesh(new THREE.ConeGeometry(0.82, 1.85, 5), flatMat(PAL.rockDark));
    mountainBase.position.set(0, 1.18, -0.14);
    const snowPeak = new THREE.Mesh(
      new THREE.ConeGeometry(0.49, 1.12, 5),
      flatMat(0xfff1d2, { emissive: 0xd9872b, emissiveIntensity: 0.35, roughness: 0.45 })
    );
    snowPeak.position.set(0, 1.62, -0.14);
    const subPeakL = new THREE.Mesh(new THREE.ConeGeometry(0.44, 1.15, 5), flatMat(0x52463a));
    subPeakL.position.set(-0.56, 0.84, -0.28);
    const subPeakR = new THREE.Mesh(new THREE.ConeGeometry(0.42, 1.08, 5), flatMat(0x5a4c3d));
    subPeakR.position.set(0.56, 0.80, -0.22);
    root.add(mountainBase, snowPeak, subPeakL, subPeakR);

    // 环绕雪峰腰际的金色祥云环
    const cloudRing = new THREE.Group();
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2;
      const cl = makeCloud(0.68);
      cl.position.set(Math.cos(a) * 0.78, 1.18 + (i % 2) * 0.16, Math.sin(a) * 0.78 - 0.12);
      cloudRing.add(cl);
    }
    root.add(cloudRing);

    // 日照金山光轮
    const sunHalo = new THREE.Mesh(
      new THREE.RingGeometry(0.46, 0.54, 32),
      flatMat(PAL.goldBright, { side: THREE.DoubleSide, emissive: 0xc97b22, emissiveIntensity: 0.65 })
    );
    sunHalo.position.set(0, 1.82, -0.52);
    root.add(sunHalo);

    // 高空盘旋飞鹰
    const eagle = makeBird(PAL.goldBright);
    root.add(eagle);

    anims.push((t) => {
      cloudRing.rotation.y = t * 0.32;
      snowPeak.material.emissiveIntensity = 0.28 + Math.sin(t * 2.0) * 0.18;
      sunHalo.rotation.z = -t * 0.4;
      const a = t * 0.85;
      eagle.position.set(Math.cos(a) * 0.95, 1.78 + Math.sin(t * 2) * 0.08, Math.sin(a) * 0.95);
      eagle.rotation.y = -a;
      const flap = Math.sin(t * 8) * 0.4;
      eagle.userData.lw.rotation.z = flap;
      eagle.userData.rw.rotation.z = -flap;
    });
  }

  // 顶部悬浮 3D 藏式景名牌（精准位于浮空岛上方、绝不与顶部栏冲突）
  const label = makeTibetanLabelSprite(spot.name, `${spot.grade} · ${spot.elev}`, spot.accent);
  label.position.set(0, 1.98, 0);
  root.add(label);

  anims.push((t) => {
    label.position.y = 1.98 + Math.sin(t * 2.1) * 0.05;
  });

  return {
    group: root,
    update(elapsed, dt) {
      for (const fn of anims) fn(elapsed, dt);
    }
  };
}

// =========================================================================
// 模式二：桌面全息微缩立体岛（对标参考视频 01:14–01:22「漫游广航导览岛」）
// 先在木质桌面出现碧水涟漪平面，再逐层拔起完整林芝雪域江南 3D 立体导览岛 + 双飞机盘旋！
// =========================================================================
export function buildTabletopIsland() {
  const root = new THREE.Group();

  // 1) 碧蓝流动水盘（始终先出现，对应 01:16）
  const waterGeo = new THREE.PlaneGeometry(5.6, 3.8, 28, 20);
  const waterMat = flatMat(PAL.turquoiseBright, {
    roughness: 0.22,
    metalness: 0.18,
    emissive: 0x0f5763,
    emissiveIntensity: 0.42,
    transparent: true,
    opacity: 0.92
  });
  const waterMesh = new THREE.Mesh(waterGeo, waterMat);
  waterMesh.rotation.x = -Math.PI / 2;
  waterMesh.position.y = 0.04;
  root.add(waterMesh);

  // 金色藏式水盘边框
  const frameBorder = new THREE.Mesh(
    new THREE.BoxGeometry(5.76, 0.08, 3.96),
    flatMat(PAL.goldDeep, { metalness: 0.35 })
  );
  frameBorder.position.y = -0.02;
  root.add(frameBorder);

  // 2) 立体抬升的林芝岛屿主体（可从 y = -1.2 平滑升起！）
  const islandGroup = new THREE.Group();
  root.add(islandGroup);

  // 高原起伏台地
  const landBase = new THREE.Mesh(new THREE.CylinderGeometry(2.15, 2.35, 0.28, 12), flatMat(0x3a6442));
  landBase.scale.set(1.12, 1, 0.72);
  landBase.position.set(0, 0.16, 0);
  islandGroup.add(landBase);

  // 藏金沙洲河岸
  const sandBank = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.74, 0.12, 10), flatMat(PAL.gold));
  sandBank.position.set(-1.65, 0.11, 0.95);
  islandGroup.add(sandBank);

  // 东侧：7782m 南迦巴瓦主峰群
  const mainPeak = new THREE.Mesh(new THREE.ConeGeometry(0.86, 2.05, 5), flatMat(PAL.rockDark));
  mainPeak.position.set(1.42, 1.25, -0.35);
  const mainSnow = new THREE.Mesh(new THREE.ConeGeometry(0.52, 1.24, 5), flatMat(0xfff4dc, { emissive: 0xd48528, emissiveIntensity: 0.34 }));
  mainSnow.position.set(1.42, 1.72, -0.35);
  const westPeak = new THREE.Mesh(new THREE.ConeGeometry(0.62, 1.38, 5), flatMat(0x4a4236));
  westPeak.position.set(0.68, 0.92, -0.68);
  const westSnow = new THREE.Mesh(new THREE.ConeGeometry(0.36, 0.76, 5), flatMat(PAL.snow));
  westSnow.position.set(0.68, 1.26, -0.68);
  islandGroup.add(mainPeak, mainSnow, westPeak, westSnow);

  // 中央：微缩尼洋阁藏式红墙金顶阁楼
  const miniPav = new THREE.Group();
  const pBase = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.22, 0.44), flatMat(PAL.paper));
  pBase.position.y = 0.40;
  const pRed = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.26, 0.34), flatMat(PAL.cinnabar));
  pRed.position.y = 0.62;
  const pRoof = new THREE.Mesh(new THREE.ConeGeometry(0.46, 0.22, 4), flatMat(PAL.goldBright, { metalness: 0.45 }));
  pRoof.rotation.y = Math.PI / 4;
  pRoof.position.y = 0.85;
  miniPav.add(pBase, pRed, pRoof);
  miniPav.position.set(-0.32, 0, 0.12);
  islandGroup.add(miniPav);

  // 西北：巨柏王 + 鲁朗林海松树林
  const giantCypress = makePineTree(1.45, 0x2f633e);
  giantCypress.position.set(-1.12, 0.28, -0.45);
  islandGroup.add(giantCypress);
  [[-1.65, -0.15], [-0.85, -0.78], [0.22, -0.58], [0.52, 0.56], [-1.52, 0.82]].forEach(([x, z], idx) => {
    const tr = makePineTree(0.78 + (idx % 2) * 0.16);
    tr.position.set(x, 0.26, z);
    islandGroup.add(tr);
  });

  // 南侧：嘎拉桃花林 + 藏式民居
  [[-0.95, 0.52], [-0.45, 0.72], [0.12, 0.68], [0.64, 0.22]].forEach(([x, z], i) => {
    const pt = makePeachTree(0.85 + (i % 2) * 0.2);
    pt.position.set(x, 0.28, z);
    islandGroup.add(pt);
  });
  const houseA = makeTibetanHouse(0.82); houseA.position.set(-1.26, 0.28, 0.16);
  const houseB = makeTibetanHouse(0.72); houseB.position.set(0.28, 0.28, 0.08);
  islandGroup.add(houseA, houseB);

  // 贯穿岛屿的碧玉尼洋河缎带
  const river = new THREE.Mesh(new THREE.TorusGeometry(1.18, 0.11, 6, 28, Math.PI * 0.9), flatMat(PAL.turquoiseBright, { emissive: 0x0f5662, emissiveIntensity: 0.45 }));
  river.rotation.x = Math.PI / 2;
  river.rotation.z = 0.4;
  river.position.set(-0.18, 0.30, 0.22);
  islandGroup.add(river);

  // 经幡串
  const { group: flagG, flags } = makePrayerFlagString(new THREE.Vector3(-1.1, 0.95, -0.42), new THREE.Vector3(-0.32, 0.96, 0.12), 10);
  islandGroup.add(flagG);

  // 漂浮白云与双飞机绕岛飞行（致敬参考视频 01:19 两架白色卡通飞机盘旋）
  const clouds = [];
  [[-1.6, 1.82, -0.5, 1.05], [0.3, 2.02, -0.75, 0.9], [1.75, 1.65, 0.65, 0.8]].forEach(([x, y, z, s]) => {
    const cl = makeCloud(s);
    cl.position.set(x, y, z);
    islandGroup.add(cl);
    clouds.push({ mesh: cl, baseX: x, baseY: y });
  });

  const plane1 = makePlateauAirplane(1.05);
  const plane2 = makePlateauAirplane(0.85);
  islandGroup.add(plane1, plane2);

  // 岛屿顶部 3D 标题浮牌
  const bannerSprite = makeTibetanLabelSprite("漫游林芝 · 导览岛", "藏韵巴宜 3D 微缩全景", "#B23A2E");
  bannerSprite.scale.set(2.05, 0.59, 1);
  bannerSprite.position.set(0, 2.02, 0);
  islandGroup.add(bannerSprite);

  // 动态水波记录初始顶点的 z
  const posAttr = waterGeo.attributes.position;
  const origZ = new Float32Array(posAttr.count);
  for (let i = 0; i < posAttr.count; i++) origZ[i] = posAttr.getZ(i);

  let riseProgress = 0;

  return {
    group: root,
    resetRise() {
      riseProgress = 0;
      islandGroup.position.y = -1.6;
      islandGroup.scale.set(0.15, 0.01, 0.15);
    },
    update(elapsed, dt) {
      // 水面波纹起伏
      for (let i = 0; i < posAttr.count; i++) {
        const vx = posAttr.getX(i);
        const vy = posAttr.getY(i);
        posAttr.setZ(i, origZ[i] + Math.sin(vx * 1.9 + elapsed * 2.4) * 0.035 + Math.cos(vy * 2.1 - elapsed * 1.9) * 0.03);
      }
      posAttr.needsUpdate = true;

      // 前 0.85 秒只展示碧水波纹，随后岛屿优雅升起（完美复刻参考视频 01:16 -> 01:19！）
      riseProgress = Math.min(1, riseProgress + dt * 0.45);
      const lift = Math.max(0, (riseProgress - 0.25) / 0.75);
      const ease = 1 - Math.pow(1 - lift, 3);
      islandGroup.position.y = -1.4 * (1 - ease);
      const sc = 0.05 + 0.95 * ease;
      islandGroup.scale.set(sc, Math.max(0.02, ease), sc);

      // 双飞机绕岛盘旋
      const a1 = elapsed * 0.72;
      plane1.position.set(Math.cos(a1) * 2.1, 2.18 + Math.sin(elapsed * 2) * 0.1, Math.sin(a1) * 1.45);
      plane1.rotation.y = -a1;
      plane1.rotation.z = 0.22;

      const a2 = -elapsed * 0.58 + 2.1;
      plane2.position.set(Math.cos(a2) * 1.75, 1.88 + Math.cos(elapsed * 2.2) * 0.09, Math.sin(a2) * 1.25);
      plane2.rotation.y = -a2 + Math.PI;
      plane2.rotation.z = -0.18;

      clouds.forEach((c, idx) => {
        c.mesh.position.x = c.baseX + Math.sin(elapsed * 0.45 + idx * 1.7) * 0.28;
        c.mesh.position.y = c.baseY + Math.cos(elapsed * 0.8 + idx) * 0.06;
      });
      flags.forEach((f) => {
        f.rotation.x = Math.sin(elapsed * 4.4 + f.userData.phase) * 0.26;
      });
      bannerSprite.position.y = 2.02 + Math.sin(elapsed * 1.8) * 0.05;
    }
  };
}

// =========================================================================
// 模式三：景区实景打卡 AR 叠加（对标参考视频 00:54–01:09）
// 包含：两侧青金上升光箭柱（^）+ 中央3D渐变藏韵徽章 + 升腾气泡/桃花雨 + 底部3D盛放桃枝
// =========================================================================
export function buildOutdoorARScene() {
  const root = new THREE.Group();

  // 1) 左右两列向上流动的青金/藏金箭头光柱（精准适配竖屏 9:18.4 视野，致敬参考视频 01:02–01:04）
  const chevrons = [];
  function makeChevron(color) {
    const g = new THREE.Group();
    const mat = flatMat(color, { emissive: color, emissiveIntensity: 0.85, transparent: true, opacity: 0.95 });
    const l = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.055, 0.05), mat);
    l.position.x = -0.075; l.rotation.z = 0.62;
    const r = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.055, 0.05), mat);
    r.position.x = 0.075; r.rotation.z = -0.62;
    g.add(l, r);
    return g;
  }
  [-0.84, 0.84].forEach((colX, colIdx) => {
    for (let i = 0; i < 6; i++) {
      const ch = makeChevron(i % 2 === 0 ? PAL.turquoiseBright : PAL.goldBright);
      ch.userData = { colX, offset: i / 6, colIdx };
      root.add(ch);
      chevrons.push(ch);
    }
  });

  // 2) 中央 3D 旋转藏式光轮 + 悬浮炫彩「NYINGCHI · 林芝」立体字牌（致敬 01:09 GMU）
  const emblemGroup = new THREE.Group();
  emblemGroup.position.set(0, 0.22, 0);
  root.add(emblemGroup);

  const outerRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.64, 0.028, 10, 48),
    flatMat(PAL.goldBright, { metalness: 0.55, emissive: 0x8b6216, emissiveIntensity: 0.55 })
  );
  const innerRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.52, 0.02, 8, 36),
    flatMat(PAL.turquoiseBright, { emissive: 0x197a82, emissiveIntensity: 0.65 })
  );
  emblemGroup.add(outerRing, innerRing);

  const emblemSprite = makeTibetanLabelSprite("NYINGCHI · 林芝", "雪域江南 · 藏韵打卡", "#AD362D");
  emblemSprite.scale.set(1.88, 0.54, 1);
  emblemGroup.add(emblemSprite);

  // 3) 底部左右两侧 3D 绽放桃花丛（致敬 01:04 底部角花）
  const leftFlower = makePeachTree(0.95);
  leftFlower.position.set(-0.74, -1.42, 0.35);
  const rightFlower = makePeachTree(0.95);
  rightFlower.position.set(0.74, -1.42, 0.35);
  root.add(leftFlower, rightFlower);

  // 4) 升腾水珠气泡与桃花祈福粒子（致敬 01:09 蓝色水泡 + 林芝桃花雨）
  const bubbles = [];
  const bGeo = new THREE.SphereGeometry(0.052, 10, 10);
  for (let i = 0; i < 24; i++) {
    const isPetal = i % 2 === 0;
    const mesh = new THREE.Mesh(
      isPetal ? new THREE.BoxGeometry(0.07, 0.016, 0.048) : bGeo,
      flatMat(isPetal ? PAL.peachLight : PAL.turquoiseBright, {
        transparent: true,
        opacity: isPetal ? 0.92 : 0.72,
        emissive: isPetal ? 0x6b1d33 : 0x1b7c88,
        emissiveIntensity: 0.45
      })
    );
    mesh.userData = {
      isPetal,
      x: (Math.random() - 0.5) * 1.9,
      z: (Math.random() - 0.5) * 0.9,
      speed: 0.22 + Math.random() * 0.25,
      offset: Math.random()
    };
    root.add(mesh);
    bubbles.push(mesh);
  }

  let burstBoost = 0;
  let chevronSpan = 0.84;

  return {
    group: root,
    setLandscape(isLandscape) {
      chevronSpan = isLandscape ? 1.72 : 0.84;
      chevrons.forEach((ch) => {
        ch.userData.colX = ch.userData.colIdx === 0 ? -chevronSpan : chevronSpan;
      });
      leftFlower.position.set(isLandscape ? -1.48 : -0.74, isLandscape ? -1.18 : -1.42, 0.35);
      rightFlower.position.set(isLandscape ? 1.48 : 0.74, isLandscape ? -1.18 : -1.42, 0.35);
      bubbles.forEach((b) => {
        b.userData.x = (Math.random() - 0.5) * (isLandscape ? 3.6 : 1.9);
      });
    },
    setEmblemText(title, sub) {
      const next = makeTibetanLabelSprite(title, sub, "#AD362D");
      emblemSprite.material.map.dispose();
      emblemSprite.material.map = next.material.map;
      emblemSprite.material.needsUpdate = true;
    },
    triggerBlossomBurst() {
      burstBoost = 1.6;
    },
    update(elapsed, dt) {
      burstBoost = Math.max(0, burstBoost - dt * 0.85);
      const mult = 1 + burstBoost * 1.4;

      chevrons.forEach((ch) => {
        const p = (elapsed * 0.48 * mult + ch.userData.offset) % 1;
        ch.position.set(ch.userData.colX, -1.45 + p * 3.1, -0.2);
        const fade = Math.sin(p * Math.PI);
        ch.scale.setScalar(0.75 + fade * 0.45);
      });

      outerRing.rotation.z = elapsed * 0.6;
      innerRing.rotation.z = -elapsed * 0.95;
      emblemGroup.position.y = 0.28 + Math.sin(elapsed * 1.9) * 0.08;
      leftFlower.rotation.y = Math.sin(elapsed * 1.1) * 0.14;
      rightFlower.rotation.y = -Math.sin(elapsed * 1.1) * 0.14;

      bubbles.forEach((b) => {
        const p = (elapsed * b.userData.speed * mult + b.userData.offset) % 1;
        if (b.userData.isPetal) {
          b.position.set(b.userData.x + Math.sin(elapsed * 2 + b.userData.offset * 10) * 0.22, 1.85 - p * 3.6, b.userData.z);
          b.rotation.set(elapsed * 2.4, elapsed * 1.9, elapsed * 1.3);
        } else {
          b.position.set(b.userData.x + Math.cos(elapsed * 1.8 + b.userData.offset * 8) * 0.14, -1.65 + p * 3.2, b.userData.z);
        }
      });
    }
  };
}
