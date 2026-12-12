import * as THREE from "three";
import ConicPolygonGeometry from "three-conic-polygon-geometry";
import { feature } from "topojson-client";
import type { GeometryCollection, Topology } from "topojson-specification";
import landTopology from "world-atlas/land-110m.json";
import type { Stop } from "@/data/stops";

const COLORS = {
  water: "#4aa3d4",
  land: "#4f9f5f",
  ice: "#f4f9fb",
  pin: "#ff5430",
  pinActive: "#ffc531",
  stem: "#12332a",
};

const LAND_TOP = 1.035;
const PIN_HEIGHT = 0.15;
const PIN_SPACING = 0.095;
const FOV = 28;
const HIT_RADIUS_PX = 24;
const SPIN_DEG_PER_SEC = 5;

interface SceneOptions {
  container: HTMLElement;
  label: HTMLElement;
  stops: Stop[];
  onSelect: (id: string) => void;
}

export interface GlobeScene {
  setActive: (id: string | null) => void;
  dispose: () => void;
}

const toVector = (lat: number, lng: number, radius = 1) => {
  const phi = THREE.MathUtils.degToRad(lat);
  const theta = THREE.MathUtils.degToRad(lng);
  return new THREE.Vector3(
    radius * Math.cos(phi) * Math.sin(theta),
    radius * Math.sin(phi),
    radius * Math.cos(phi) * Math.cos(theta),
  );
};

// Antarctica, Greenland and the high Arctic islands, judged by average latitude.
const isIce = ([coastline]: number[][][]) => {
  const lat = coastline.reduce((sum, point) => sum + point[1], 0) / coastline.length;
  return lat > 70 || lat < -60;
};

function buildLand() {
  const topology = landTopology as unknown as Topology<{ land: GeometryCollection }>;
  const { features } = feature(topology, topology.objects.land);
  const land = new THREE.MeshLambertMaterial({ color: COLORS.land, side: THREE.DoubleSide });
  const ice = new THREE.MeshLambertMaterial({ color: COLORS.ice, side: THREE.DoubleSide });
  const group = new THREE.Group();
  for (const { geometry } of features) {
    const polygons =
      geometry.type === "MultiPolygon" ? geometry.coordinates
      : geometry.type === "Polygon" ? [geometry.coordinates]
      : [];
    for (const polygon of polygons) {
      const shape = new ConicPolygonGeometry(polygon, 0.99, LAND_TOP, false, true, true, 4);
      group.add(new THREE.Mesh(shape, isIce(polygon) ? ice : land));
    }
  }
  return group;
}

function buildWater() {
  return new THREE.Mesh(
    new THREE.SphereGeometry(1, 96, 64),
    new THREE.MeshLambertMaterial({ color: COLORS.water }),
  );
}

// Pins in neighbouring cities would overlap, so lean them apart: each point
// stays on its city while the heads keep at least PIN_SPACING between them.
function leanPins(stops: Stop[]) {
  const bases = stops.map((stop) => toVector(stop.lat, stop.lng, LAND_TOP - 0.01));
  const heads = bases.map((base) => base.clone().setLength(base.length() + PIN_HEIGHT));
  for (let pass = 0; pass < 30; pass++) {
    for (let a = 0; a < heads.length; a++) {
      for (let b = a + 1; b < heads.length; b++) {
        const apart = heads[a].clone().sub(heads[b]);
        const overlap = PIN_SPACING - apart.length();
        if (overlap <= 0) continue;
        apart.setLength(overlap / 2);
        heads[a].add(apart);
        heads[b].sub(apart);
      }
    }
    heads.forEach((head, i) => head.sub(bases[i]).setLength(PIN_HEIGHT).add(bases[i]));
  }
  return heads.map((head, i) => head.sub(bases[i]).normalize());
}

function buildPin(stop: Stop, direction: THREE.Vector3) {
  const pin = new THREE.Group();
  const stem = new THREE.Mesh(
    new THREE.CylinderGeometry(0.005, 0.005, PIN_HEIGHT, 8).translate(0, PIN_HEIGHT / 2, 0),
    new THREE.MeshLambertMaterial({ color: COLORS.stem }),
  );
  const headMaterial = new THREE.MeshLambertMaterial({ color: COLORS.pin });
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.034, 24, 16), headMaterial);
  head.position.y = PIN_HEIGHT;
  pin.add(stem, head);

  const normal = toVector(stop.lat, stop.lng);
  pin.position.copy(normal).multiplyScalar(LAND_TOP - 0.01);
  pin.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), direction);
  return { stop, pin, head, headMaterial, normal, scale: 1 };
}

export function createGlobeScene({ container, label, stops, onSelect }: SceneOptions): GlobeScene {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  const canvas = renderer.domElement;
  canvas.setAttribute("aria-hidden", "true");
  container.prepend(canvas);

  const scene = new THREE.Scene();
  scene.add(new THREE.HemisphereLight("#ffffff", "#b9d6e6", 2.3));
  const sun = new THREE.DirectionalLight("#fff6e0", 1.8);
  sun.position.set(-3, 4, 5);
  scene.add(sun);

  const camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 50);
  const globe = new THREE.Group();
  scene.add(globe);
  globe.add(buildWater(), buildLand());
  const directions = leanPins(stops);
  const pins = stops.map((stop, i) => buildPin(stop, directions[i]));
  pins.forEach(({ pin }) => globe.add(pin));

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const view = { lat: 20, lng: -108, zoom: 1 };
  const target = { ...view };
  const size = { width: 1, height: 1 };
  let baseDistance = 5;
  let activeId: string | null = null;
  let hoveredId: string | null = null;
  let spinning = true;
  let drag: { x: number; y: number; moved: number } | null = null;
  let frame = 0;
  let lastTime = performance.now();

  const resize = () => {
    size.width = Math.max(1, container.clientWidth);
    size.height = Math.max(1, container.clientHeight);
    renderer.setSize(size.width, size.height);
    camera.aspect = size.width / size.height;
    camera.updateProjectionMatrix();
    baseDistance = 1.24 / Math.sin(THREE.MathUtils.degToRad(FOV / 2)) / Math.min(1, camera.aspect);
  };
  const observer = new ResizeObserver(resize);
  observer.observe(container);
  resize();

  const project = (entry: (typeof pins)[number]) => {
    const world = entry.head.getWorldPosition(new THREE.Vector3());
    const facing = entry.normal.clone().applyQuaternion(globe.quaternion)
      .dot(camera.position.clone().normalize());
    const ndc = world.project(camera);
    return {
      x: ((ndc.x + 1) / 2) * size.width,
      y: ((1 - ndc.y) / 2) * size.height,
      visible: facing > 0.12,
    };
  };

  const pinAt = (event: PointerEvent) => {
    const rect = canvas.getBoundingClientRect();
    let closest: string | null = null;
    let best = HIT_RADIUS_PX;
    for (const entry of pins) {
      const p = project(entry);
      const distance = Math.hypot(p.x - (event.clientX - rect.left), p.y - (event.clientY - rect.top));
      if (p.visible && distance < best) {
        best = distance;
        closest = entry.stop.id;
      }
    }
    return closest;
  };

  const onPointerDown = (event: PointerEvent) => {
    if (!event.isPrimary) return;
    drag = { x: event.clientX, y: event.clientY, moved: 0 };
    canvas.setPointerCapture(event.pointerId);
  };
  const onPointerMove = (event: PointerEvent) => {
    if (!event.isPrimary) return;
    if (!drag) {
      hoveredId = pinAt(event);
      canvas.style.cursor = hoveredId ? "pointer" : "grab";
      return;
    }
    const dx = event.clientX - drag.x;
    const dy = event.clientY - drag.y;
    drag.x = event.clientX;
    drag.y = event.clientY;
    drag.moved += Math.hypot(dx, dy);
    if (drag.moved < 5) return;
    canvas.style.cursor = "grabbing";
    const degreesPerPixel = 130 / Math.min(size.width, size.height);
    target.lng -= dx * degreesPerPixel;
    target.lat = THREE.MathUtils.clamp(target.lat + dy * degreesPerPixel, -70, 70);
  };
  const onPointerUp = (event: PointerEvent) => {
    if (drag && drag.moved < 5) {
      const id = pinAt(event);
      if (id) onSelect(id);
    }
    drag = null;
    canvas.style.cursor = "grab";
  };
  const onPointerCancel = () => {
    drag = null;
  };
  const onPointerLeave = () => {
    hoveredId = null;
  };
  canvas.addEventListener("pointerdown", onPointerDown);
  canvas.addEventListener("pointermove", onPointerMove);
  canvas.addEventListener("pointerup", onPointerUp);
  canvas.addEventListener("pointercancel", onPointerCancel);
  canvas.addEventListener("pointerleave", onPointerLeave);

  const tick = (time: number) => {
    frame = requestAnimationFrame(tick);
    const dt = Math.min((time - lastTime) / 1000, 0.05);
    lastTime = time;

    if (spinning && !drag && !hoveredId && !reducedMotion.matches) target.lng += SPIN_DEG_PER_SEC * dt;
    const ease = reducedMotion.matches ? 1 : 1 - Math.exp(-dt * (drag ? 18 : 4.5));
    view.lat += (target.lat - view.lat) * ease;
    view.lng += (target.lng - view.lng) * ease;
    view.zoom += (target.zoom - view.zoom) * ease;

    globe.rotation.set(THREE.MathUtils.degToRad(view.lat), THREE.MathUtils.degToRad(-view.lng), 0);
    camera.position.set(0, 0, baseDistance / view.zoom);

    for (const entry of pins) {
      const active = entry.stop.id === activeId;
      const scale = active ? 1.45 : entry.stop.id === hoveredId ? 1.25 : 1;
      entry.scale += (scale - entry.scale) * ease;
      entry.pin.scale.setScalar(entry.scale);
      entry.headMaterial.color.set(active ? COLORS.pinActive : COLORS.pin);
    }
    scene.updateMatrixWorld();
    camera.updateMatrixWorld();

    const labelled = pins.find(({ stop }) => stop.id === (hoveredId ?? activeId));
    const position = labelled && project(labelled);
    if (labelled && position?.visible) {
      if (label.textContent !== labelled.stop.city) label.textContent = labelled.stop.city;
      label.style.transform = `translate(${position.x}px, ${position.y}px) translate(-50%, calc(-100% - 22px))`;
      label.style.opacity = "1";
    } else {
      label.style.opacity = "0";
    }
    renderer.render(scene, camera);
  };
  frame = requestAnimationFrame(tick);

  return {
    setActive(id) {
      activeId = id;
      spinning = id === null;
      const stop = stops.find((s) => s.id === id);
      target.zoom = stop ? 1.06 : 1;
      if (!stop) return;
      // Look at the pin from an angle; dead centre it would read as a dot.
      target.lat = stop.lat + (stop.lat >= 0 ? -16 : 16);
      const delta = ((((stop.lng - view.lng) % 360) + 540) % 360) - 180;
      target.lng = view.lng + delta;
    },
    dispose() {
      cancelAnimationFrame(frame);
      observer.disconnect();
      scene.traverse((object) => {
        if (!(object instanceof THREE.Mesh)) return;
        object.geometry.dispose();
        [object.material].flat().forEach((material: THREE.Material) => material.dispose());
      });
      renderer.dispose();
      canvas.remove();
    },
  };
}
