// 3D Midland "M": extruded from the logo SVG, lit with a soft studio environment.
// Turns with scroll progress (set from site.js) and idles gently. Falls back to the flat SVG.
import * as THREE from 'three';
import { SVGLoader } from './vendor/three/SVGLoader.js';
import { RoomEnvironment } from './vendor/three/RoomEnvironment.js';

const box = document.querySelector('.logo3d');
const canvas = box && box.querySelector('canvas');
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

function webglOK() {
  try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch { return false; }
}

if (box && canvas && webglOK()) init().catch(() => {});

async function init() {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(renderer), 0.04).texture;

  const camera = new THREE.PerspectiveCamera(28, 1, 10, 20000);
  camera.position.set(0, 0, 4200);

  const key = new THREE.DirectionalLight(0xffffff, 1.6); key.position.set(-800, 1200, 2000); scene.add(key);
  const rim = new THREE.DirectionalLight(0xff8a5c, 2.2); rim.position.set(1600, -300, -600); scene.add(rim);
  scene.add(new THREE.AmbientLight(0xffffff, 0.25));

  const text = await (await fetch('assets/logo/logo-mark.svg')).text();
  const data = new SVGLoader().parse(text);
  const face = new THREE.MeshPhysicalMaterial({ color: 0x0b2a55, metalness: 0.45, roughness: 0.26, clearcoat: 1, clearcoatRoughness: 0.12 });
  const side = new THREE.MeshPhysicalMaterial({ color: 0x14396e, metalness: 0.6, roughness: 0.32 });

  const group = new THREE.Group();
  for (const p of data.paths) {
    for (const shape of SVGLoader.createShapes(p)) {
      const geo = new THREE.ExtrudeGeometry(shape, { depth: 220, bevelEnabled: true, bevelThickness: 26, bevelSize: 14, bevelSegments: 8, curveSegments: 36 });
      group.add(new THREE.Mesh(geo, [face, side]));
    }
  }
  // centre the logo and flip SVG's downward y axis
  const bb = new THREE.Box3().setFromObject(group);
  const c = bb.getCenter(new THREE.Vector3());
  group.children.forEach(m => m.geometry.translate(-c.x, -c.y, -110));
  group.scale.set(1, -1, 1);
  const pivot = new THREE.Group(); pivot.add(group); scene.add(pivot);
  const width = bb.max.x - bb.min.x;

  function resize() {
    const w = box.clientWidth, h = canvas.clientHeight || w;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    // fit the logo to ~78% of the frame width
    const dist = (width / 0.78) / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * camera.aspect);
    camera.position.z = dist; camera.updateProjectionMatrix();
  }
  resize();
  new ResizeObserver(resize).observe(box);

  let progress = 0, visible = true, t0 = performance.now();
  window.midlandLogo = { setProgress: p => { progress = p; if (reduce) draw(); } };

  function draw(now = performance.now()) {
    const t = (now - t0) / 1000;
    const idle = reduce ? 0 : Math.sin(t * 0.8) * 0.08;
    const targetY = -0.45 + progress * Math.PI * 2 + idle;
    const targetX = -0.12 + (reduce ? 0 : Math.sin(t * 0.6) * 0.05);
    pivot.rotation.y += (targetY - pivot.rotation.y) * (reduce ? 1 : 0.08);
    pivot.rotation.x += (targetX - pivot.rotation.x) * (reduce ? 1 : 0.08);
    pivot.position.y = reduce ? 0 : Math.sin(t * 1.1) * 18;
    renderer.render(scene, camera);
  }
  function loop(now) { if (visible) draw(now); requestAnimationFrame(loop); }

  new IntersectionObserver(es => { visible = es[0].isIntersecting; }).observe(box);
  draw();
  box.classList.add('ready');
  if (!reduce) requestAnimationFrame(loop);
}
