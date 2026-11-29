import * as THREE from "./vendor/three.module.min.js";
import { buildAvatar } from "./avatar-model.js";

const DEFAULT_TURN = -.15;
const LOOKS = {
  studio: { light: "#ffe5cf", fill: "#8ca8fd", body: "#774e41", collar: "#664139" },
  anime: { light: "#ffe7db", fill: "#eeacad", body: "#794957", collar: "#653b46" },
  race: { light: "#ffd9b3", fill: "#5789f9", body: "#263756", collar: "#141d33" },
};

export function mountAvatar(canvas, motion) {
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "low-power" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
  renderer.setClearColor(0x000000, 0);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.22;

  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-2.5, 2.5, 2.5, -2.5, .1, 40);
  camera.position.set(.04, 2.75, 9);
  camera.lookAt(0, 1.91, 0);

  const ambient = new THREE.HemisphereLight("#f6e6d4", "#5e638a", 2.06);
  const key = new THREE.DirectionalLight("#ffe5cf", 2.46);
  key.position.set(-3, 6, 5);
  const fill = new THREE.DirectionalLight("#8ca8fd", 1.56);
  fill.position.set(3, 3, -3);
  const frontFill = new THREE.DirectionalLight("#e3e6f6", .36);
  frontFill.position.set(1, 1, 4);
  scene.add(ambient, key, fill, frontFill);

  const { sculpt, materials, race } = buildAvatar();
  scene.add(sculpt);
  sculpt.rotation.y = DEFAULT_TURN;
  const ramp = new THREE.DataTexture(new Uint8Array([53, 87, 159, 230]), 4, 1, THREE.RedFormat);
  ramp.minFilter = THREE.NearestFilter;
  ramp.magFilter = THREE.NearestFilter;
  ramp.needsUpdate = true;

  const toonByOriginal = new Map();
  const modelMeshes = [];
  sculpt.traverse((mesh) => {
    if (!mesh.isMesh) return;
    const original = mesh.material;
    if (!toonByOriginal.has(original)) {
      toonByOriginal.set(original, new THREE.MeshToonMaterial({ color: original.color, gradientMap: ramp }));
    }
    modelMeshes.push({ mesh, original });
  });

  let desiredTurn = DEFAULT_TURN;
  let desiredTilt = 0;
  let frame = null;
  let pointer = null;

  function requestDraw() {
    if (frame === null) frame = requestAnimationFrame(draw);
  }

  function draw() {
    frame = null;
    const weight = motion.matches ? 1 : .32;
    sculpt.rotation.y = THREE.MathUtils.lerp(sculpt.rotation.y, desiredTurn, weight);
    sculpt.rotation.x = THREE.MathUtils.lerp(sculpt.rotation.x, desiredTilt, weight);
    renderer.render(scene, camera);
    const remaining = Math.abs(sculpt.rotation.y - desiredTurn) + Math.abs(sculpt.rotation.x - desiredTilt);
    if (remaining > .0015) requestDraw();
  }

  function measure() {
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    if (!width || !height) return;
    const aspect = width / height;
    const vertical = Math.max(4.78, 3.43 / aspect);
    camera.left = -vertical * aspect / 2;
    camera.right = vertical * aspect / 2;
    camera.top = vertical / 2;
    camera.bottom = -vertical / 2;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height, false);
    renderer.render(scene, camera);
  }

  function turn(step) {
    if (step === 0) {
      const current = sculpt.rotation.y;
      const nearest = DEFAULT_TURN + Math.round((current - DEFAULT_TURN) / (Math.PI * 2)) * Math.PI * 2;
      desiredTurn = nearest;
      desiredTilt = 0;
    } else {
      desiredTurn += step * Math.PI / 6;
    }
    requestDraw();
  }

  function setMode(mode) {
    const look = LOOKS[mode];
    key.color.set(look.light);
    fill.color.set(look.fill);
    materials["Ribbed shirt"].color.set(look.body);
    materials["Collar trim"].color.set(look.collar);
    race.visible = mode === "race";
    ambient.intensity = mode === "anime" ? 1.10 : mode === "race" ? 1.43 : 2.06;
    key.intensity = mode === "anime" ? 2.00 : 2.46;
    for (const { mesh, original } of modelMeshes) {
      if (mode === "anime") {
        const toon = toonByOriginal.get(original);
        toon.color.copy(original.color);
        mesh.material = toon;
      } else {
        mesh.material = original;
      }
    }
    requestDraw();
  }

  canvas.addEventListener("pointerdown", (event) => {
    if (pointer || (event.pointerType === "mouse" && event.button !== 0)) return;
    pointer = { id: event.pointerId, x: event.clientX, y: event.clientY };
    canvas.setPointerCapture(event.pointerId);
  });
  canvas.addEventListener("pointermove", (event) => {
    if (pointer?.id !== event.pointerId) return;
    desiredTurn += (event.clientX - pointer.x) * .012;
    if (event.pointerType === "mouse") {
      desiredTilt = THREE.MathUtils.clamp(desiredTilt + (event.clientY - pointer.y) * .004, -.18, .18);
    }
    pointer.x = event.clientX;
    pointer.y = event.clientY;
    requestDraw();
  });
  for (const type of ["pointerup", "pointercancel", "lostpointercapture"]) {
    canvas.addEventListener(type, (event) => {
      if (pointer?.id === event.pointerId) pointer = null;
    });
  }
  canvas.addEventListener("keydown", (event) => {
    const steps = { ArrowLeft: -1, ArrowRight: 1, Home: 0 };
    if (!Object.hasOwn(steps, event.key)) return;
    event.preventDefault();
    turn(steps[event.key]);
  });

  new ResizeObserver(measure).observe(canvas);
  return { measure, setMode, turn };
}
