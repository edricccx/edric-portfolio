import * as THREE from "./vendor/three.module.min.js";

const FULL_TURN = Math.PI * 2;
const HEAD = [
  [2.43, .015, .04, .02],
  [2.49, .29, .39, -.22],
  [2.60, .45, .52, -.34],
  [2.76, .57, .59, -.48],
  [2.95, .66, .61, -.59],
  [3.14, .695, .64, -.66],
  [3.32, .69, .637, -.70],
  [3.51, .68, .61, -.71],
  [3.70, .62, .555, -.69],
  [3.89, .49, .46, -.59],
  [4.03, .30, .28, -.46],
  [4.09, .017, -.065, -.092],
];
const SHIRT = [
  [0, 1.00, .48, -.44],
  [.06, 1.07, .56, -.5],
  [.34, 1.09, .60, -.56],
  [.75, 1.13, .64, -.57],
  [1.10, 1.20, .65, -.58],
  [1.43, 1.24, .63, -.55],
  [1.62, 1.17, .56, -.51],
  [1.76, 1.01, .45, -.46],
  [1.89, .76, .39, -.38],
  [1.98, .51, .36, -.33],
  [2.02, .37, .29, -.29],
];

function pointOnProfile(profile, y, angle, flatness = 1) {
  const upper = profile.findIndex((row) => row[0] >= y);
  const last = profile.length - 1;
  const lowerIndex = upper <= 0 ? (upper < 0 ? last - 1 : 0) : upper - 1;
  const nextIndex = lowerIndex + 1;
  const low = profile[lowerIndex];
  const high = profile[nextIndex];
  const t = THREE.MathUtils.clamp((y - low[0]) / (high[0] - low[0]), 0, 1);
  const mix = (i) => {
    const before = profile[Math.max(lowerIndex - 1, 0)][i];
    const after = profile[Math.min(nextIndex + 1, last)][i];
    const beforeY = profile[Math.max(lowerIndex - 1, 0)][0];
    const afterY = profile[Math.min(nextIndex + 1, last)][0];
    const slopeLow = (high[i] - before) * (high[0] - low[0]) / (high[0] - beforeY);
    const slopeHigh = (after - low[i]) * (high[0] - low[0]) / (afterY - low[0]);
    return (2 * t ** 3 - 3 * t ** 2 + 1) * low[i] + (t ** 3 - 2 * t ** 2 + t) * slopeLow
      + (-2 * t ** 3 + 3 * t ** 2) * high[i] + (t ** 3 - t ** 2) * slopeHigh;
  };
  const width = mix(1);
  const front = mix(2);
  const back = mix(3);
  const cosine = Math.cos(angle);
  const x = width * Math.sin(angle);
  const z = (front + back) * .5 + (front - back) * .5 * Math.sign(cosine) * Math.abs(cosine) ** flatness;
  return [x, y, z];
}

function facePoint(y, angle) {
  const position = pointOnProfile(HEAD, y, angle, .56);
  const [x] = position;
  if (Math.cos(angle) > 0) {
    const bridge = .120 * Math.exp(-((x / .104) ** 2) - (((y - 3.20) / .21) ** 2));
    const nose = .145 * Math.exp(-(((x - .018) / .15) ** 2) - (((y - 3.025) / .085) ** 2));
    const muzzle = .044 * Math.exp(-((x / .27) ** 2) - (((y - 2.845) / .095) ** 2));
    position[2] += bridge + nose + muzzle;
  }
  return position;
}

function faceDepth(x, y) {
  const width = pointOnProfile(HEAD, y, Math.PI / 2)[0];
  return facePoint(y, Math.asin(THREE.MathUtils.clamp(x / width, -.995, .995)))[2];
}

function surface(sample, rows = 44, columns = 72) {
  const vertices = [];
  const indices = [];
  // Wrap the columns by index so the seam shares vertex normals.
  for (let row = 0; row <= rows; row++) {
    for (let column = 0; column < columns; column++) {
      vertices.push(...sample(row / rows, column / columns * FULL_TURN));
      if (row === rows) continue;
      const a = row * columns + column;
      const b = row * columns + (column + 1) % columns;
      indices.push(a, b, a + columns, b, b + columns, a + columns);
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(vertices, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

function makeMesh(parent, geometry, material, name) {
  const mesh = new THREE.Mesh(geometry, material);
  mesh.name = name;
  parent.add(mesh);
  return mesh;
}

function oval(parent, material, name, center, size) {
  const mesh = makeMesh(parent, new THREE.SphereGeometry(1, 24, 16), material, name);
  mesh.position.set(...center);
  mesh.scale.set(...size);
  return mesh;
}

function stroke(parent, material, name, points, radius) {
  const curve = new THREE.CatmullRomCurve3(points.map((point) => new THREE.Vector3(...point)));
  return makeMesh(parent, new THREE.TubeGeometry(curve, Math.max(points.length * 3, 16), radius, 6, false), material, name);
}

function faceStroke(parent, material, name, points, radius, offset = .014) {
  return stroke(parent, material, name, points.map(([x, y]) => [x, y, faceDepth(x, y) + offset]), radius);
}

function facePatch(parent, material, name, shape, offset) {
  const geometry = new THREE.ShapeGeometry(shape, 20);
  const coordinates = geometry.getAttribute("position");
  for (let i = 0; i < coordinates.count; i++) {
    const x = coordinates.getX(i);
    const y = coordinates.getY(i);
    coordinates.setZ(i, faceDepth(x, y) + offset);
  }
  geometry.computeVertexNormals();
  return makeMesh(parent, geometry, material, name);
}

function hairPoint(t, angle) {
  const front = Math.cos(angle);
  const sweep = Math.sin(angle);
  const signedAngle = Math.atan2(sweep, front);
  const fringe = .11 * Math.exp(-(((signedAngle + .45) / .28) ** 2));
  const edge = -.44 + .76 * THREE.MathUtils.smoothstep(front, -.6, .94) + .09 * sweep * Math.max(0, front) - fringe;
  const elevation = THREE.MathUtils.lerp(edge, Math.PI / 2 - .005, t);
  const bulge = 1 + .024 * Math.sin(angle * 9 + t * 4) * Math.sin(t * Math.PI);
  return [
    .765 * Math.sin(angle) * Math.cos(elevation) * bulge - .116 * t ** 1.4,
    3.43 + .846 * Math.sin(elevation) + .062 * Math.sin(t * Math.PI) * -sweep,
    -.047 + .795 * Math.cos(angle) * Math.cos(elevation) * bulge,
  ];
}

export function buildAvatar() {
  const sculpt = new THREE.Group();
  sculpt.name = "Edric Bijoy Paul — collectible bust";
  const materials = {};
  function material(name, color, roughness = .76, metalness = 0) {
    const value = new THREE.MeshStandardMaterial({ name, color, roughness, metalness });
    materials[name] = value;
    return value;
  }

  const skin = material("Skin", "#b67851", .78);
  const earShadow = material("Ear contours", "#96503a");
  const hair = material("Hair", "#181b25", .54);
  const hairShine = material("Swept hair ridges", "#212430", .61);
  const ink = material("Eye and brow contours", "#21171a", .72);
  const eyeWhite = material("Eye whites", "#ece4d8", .37);
  const iris = material("Warm brown irises", "#67412b", .41);
  const glint = material("Eye catchlights", "#fff5e9", .27);
  const lip = material("Lips", "#a76152");
  const smile = material("Smile", "#6e392f");
  const shirt = material("Ribbed shirt", "#774e41");
  const collar = material("Collar trim", "#664139");
  const base = material("Anodized navy base", "#202c47", .46, .27);
  const orange = material("Orange base stripe", "#f47834", .57);
  const raceFabric = material("Racing suit accents", "#ff7535", .52);

  makeMesh(sculpt, surface((t, angle) => {
    const [x, y, z] = pointOnProfile(SHIRT, t * 2.02, angle, .76);
    const pleat = Math.cos(angle * 56) * .004 * Math.sin(t * Math.PI) * Math.max(Math.cos(angle), 0);
    return [x, y, z + pleat];
  }, 36, 240), shirt, "Ribbed upper body");
  oval(sculpt, skin, "Neck", [0, 2.19, -.056], [.301, .41, .292]);
  const rim = [];
  for (let i = 0; i <= 48; i++) {
    const angle = i / 48 * FULL_TURN;
    rim.push([.36 * Math.sin(angle), 1.999 - .067 * Math.cos(angle) + .013 * Math.cos(2 * angle), -.012 + .32 * Math.cos(angle)]);
  }
  stroke(sculpt, collar, "Crew neck seam", rim, .038);
  for (const side of [-1, 1]) {
    const sleeveShape = [[0, -.31], [.300, -.31], [.327, -.28], [.371, -.05], [.362, .13], [.277, .31], [0, .37]];
    const sleeve = makeMesh(sculpt, new THREE.LatheGeometry(sleeveShape.map(([x, y]) => new THREE.Vector2(x, y)), 36), shirt, "Short sleeve");
    sleeve.position.set(side * 1.001, 1.272, .002);
    sleeve.rotation.z = side * .48;

    const arm = oval(sculpt, skin, "Forearm", [side * 1.127, .74, .075], [.252, .465, .247]);
    arm.rotation.z = side * .26;
    const rest = oval(sculpt, skin, "Folded forearm", [side * .511, side === 1 ? .465 : .36, side === 1 ? .55 : .58], [.632, .137, .231]);
    rest.rotation.z = side * .14;
  }

  const head = new THREE.Group();
  head.name = "Head";
  head.position.set(.03, 2.34, 0);
  const features = new THREE.Group();
  features.position.set(-.03, -2.58, 0);
  head.add(features);
  head.rotation.z = -.048;
  head.scale.setScalar(1.045);
  sculpt.add(head);

  makeMesh(features, surface((t, angle) => facePoint(THREE.MathUtils.lerp(2.43, 4.09, t), angle), 58, 84), skin, "Modeled facial profile");
  for (const side of [-1, 1]) {
    const ear = oval(features, skin, "Ear", [side * .661, 3.16, -.061], [.147, .225, .12]);
    ear.rotation.z = -side * .16;
    oval(features, earShadow, "Inner ear", [side * .730, 3.15, .028], [.056, .123, .036]);
    oval(features, skin, "Ear cartilage", [side * .727, 3.104, .057], [.042, .068, .027]);
  }
  makeMesh(features, surface(hairPoint, 43, 96), hair, "Side-swept hair");
  for (let i = 0; i < 11; i++) {
    const start = -.90 + i * .155;
    const curve = [];
    for (let j = 0; j < 14; j++) {
      const t = .14 + j / 13 * .71;
      const angle = start - .65 * Math.sin(t * Math.PI * .79);
      const [x, y, z] = hairPoint(t, angle);
      curve.push([x + .004 * Math.sin(angle), y + .003, z + .008 * Math.cos(angle)]);
    }
    stroke(features, hairShine, "Swept strand", curve, .006);
  }

  for (const side of [-1, 1]) {
    const centerX = side * .292;
    const centerY = side === -1 ? 3.30 : 3.321;
    const x = (delta) => centerX + delta * side;
    const y = (delta) => centerY + delta;
    const eyelid = new THREE.Shape();
    eyelid.moveTo(x(-.175), y(-.003));
    eyelid.quadraticCurveTo(x(-.034), y(.132), x(.168), y(.042));
    eyelid.quadraticCurveTo(x(.042), y(-.096), x(-.175), y(-.003));
    facePatch(features, ink, "Upper and lower lids", eyelid, .034);

    const white = new THREE.Shape();
    white.moveTo(x(-.151), y(0));
    white.quadraticCurveTo(x(-.011), y(.083), x(.142), y(.032));
    white.quadraticCurveTo(x(.038), y(-.070), x(-.151), y(0));
    facePatch(features, eyeWhite, "Almond-shaped eye", white, .057);

    const irisX = centerX - .026;
    const irisY = centerY + .017;
    const irisZ = faceDepth(irisX, irisY);
    oval(features, iris, "Iris", [irisX, irisY, irisZ + .061], [.054, .049, .017]);
    oval(features, ink, "Pupil", [irisX, irisY + .002, irisZ + .077], [.030, .034, .011]);
    oval(features, glint, "Catchlight", [irisX - .013, irisY + .015, irisZ + .086], [.013, .011, .004]);
    faceStroke(features, ink, "Brow", [[x(-.155), y(.136)], [x(-.074), y(.18)], [x(.031), y(.19)], [x(.122), y(.17)], [x(.167), y(.149)]], .022, .022);
  }

  faceStroke(features, earShadow, "Left nostril", [[-.113, 3.016], [-.088, 3.001], [-.062, 3.005]], .009);
  faceStroke(features, earShadow, "Right nostril", [[.075, 3.008], [.102, 3.008], [.129, 3.023]], .009);
  const mouth = new THREE.Shape();
  mouth.moveTo(-.239, 2.827);
  mouth.bezierCurveTo(-.118, 2.807, -.018, 2.847, .035, 2.832);
  mouth.bezierCurveTo(.109, 2.831, .199, 2.856, .253, 2.883);
  mouth.bezierCurveTo(.190, 2.783, .029, 2.746, -.078, 2.773);
  mouth.quadraticCurveTo(-.19, 2.779, -.239, 2.827);
  facePatch(features, lip, "Lower lip", mouth, .018);
  faceStroke(features, smile, "Side smile", [[-.239, 2.827], [-.143, 2.806], [-.012, 2.806], [.110, 2.824], [.192, 2.847], [.253, 2.883]], .012, .034);

  const pedestal = makeMesh(sculpt, new THREE.LatheGeometry([
    [0, -.28], [1.16, -.28], [1.25, -.255], [1.29, -.22], [1.29, -.115],
    [1.25, -.087], [1.18, -.077], [1.18, -.026], [1.13, .015], [0, .015],
  ].map(([x, y]) => new THREE.Vector2(x, y)), 84), base, "Turntable");
  const inset = makeMesh(sculpt, new THREE.TorusGeometry(1.286, .015, 8, 84), orange, "Orange turntable pinstripe");
  inset.rotation.x = Math.PI / 2;
  inset.position.y = -.157;
  pedestal.receiveShadow = true;

  const race = new THREE.Group();
  race.name = "Racing outfit trim";
  for (const side of [-1, 1]) {
    for (let ribbon = 0; ribbon < 2; ribbon++) {
      const points = [];
      for (let i = 0; i <= 12; i++) {
        const y = .45 + 1.40 * i / 12;
        const angle = side * (.89 - .21 * i / 12 + ribbon * .088);
        const [x, , z] = pointOnProfile(SHIRT, y, angle, .76);
        points.push([x, y, z + .021]);
      }
      stroke(race, raceFabric, "Racing suit stripe", points, .019);
    }
  }
  race.visible = false;
  sculpt.add(race);

  return { sculpt, materials, race };
}
