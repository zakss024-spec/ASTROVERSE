"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";

const textureBase = "https://www.solarsystemscope.com/textures/download/";
const planetTextures = [
  "2k_mercury.jpg",
  "2k_venus_surface.jpg",
  "2k_earth_daymap.jpg",
  "2k_mars.jpg",
  "2k_jupiter.jpg",
  "2k_saturn.jpg",
  "2k_uranus.jpg",
  "2k_neptune.jpg",
];
const planetNames = [
  "Merkurius", "Venus", "Bumi", "Mars",
  "Jupiter", "Saturnus", "Uranus", "Neptunus",
];

// Educational display scale: orbital distances and planet sizes are intentionally
// compressed so every planet remains visible in the same interactive scene.
const orbitRadii = [2.15, 3.05, 4.05, 5.15, 6.85, 8.35, 9.85, 11.25];
const planetSizes = [.19, .27, .29, .23, .61, .53, .43, .42];
const orbitalSpeeds = [.34, .25, .19, .145, .082, .061, .043, .031];
const rotationSpeeds = [.42, .18, .72, .68, .92, .78, .55, .59];
const planetColors = [
  0x9b9990, 0xc9a46f, 0x3d91d2, 0xb95e43,
  0xc99b75, 0xd7bd8a, 0x76bfc9, 0x476ad0,
];

export default function SpaceScene({
  selected = 2,
  onSelect,
}: {
  selected?: number;
  onSelect?: (index: number) => void;
}) {
  const mount = useRef<HTMLDivElement>(null);
  const selectedRef = useRef(selected);
  const onSelectRef = useRef(onSelect);

  useEffect(() => {
    selectedRef.current = selected;
    onSelectRef.current = onSelect;
  }, [selected, onSelect]);

  useEffect(() => {
    const host = mount.current;
    if (!host) return;

    let disposed = false;
    let raf = 0;
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(48, 1, .1, 260);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.setSize(host.clientWidth, host.clientHeight);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.18;
    renderer.domElement.style.display = "block";
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    renderer.domElement.style.touchAction = "none";
    host.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = .065;
    controls.enablePan = false;
    controls.minDistance = 13;
    controls.maxDistance = 65;
    controls.rotateSpeed = .62;
    controls.zoomSpeed = .8;
    controls.maxPolarAngle = Math.PI * .48;
    controls.minPolarAngle = Math.PI * .12;
    controls.target.set(0, 0, 0);

    const fitCamera = () => {
      const width = Math.max(host.clientWidth, 1);
      const height = Math.max(host.clientHeight, 1);
      const aspect = width / height;
      camera.aspect = aspect;
      // Keep the complete planetary system in frame on both portrait and landscape.
      const horizontalFactor = Math.max(.58, Math.min(1, aspect));
      const distance = 13.2 / (Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * horizontalFactor);
      camera.position.set(0, distance * .27, distance);
      camera.lookAt(0, 0, 0);
      controls.target.set(0, 0, 0);
      controls.update();
      renderer.setSize(width, height);
      camera.updateProjectionMatrix();
    };
    fitCamera();

    // A restrained star-free background keeps the planets and their textures clear.
    scene.add(new THREE.AmbientLight(0x9aabc0, .34));
    const sunlight = new THREE.PointLight(0xffe0b0, 360, 150, 1.45);
    sunlight.position.set(0, 0, 0);
    scene.add(sunlight);
    const softFill = new THREE.DirectionalLight(0x9fc8ff, .16);
    softFill.position.set(-8, 5, 12);
    scene.add(softFill);

    const loader = new THREE.TextureLoader();
    loader.setCrossOrigin("anonymous");
    const maxAnisotropy = renderer.capabilities.getMaxAnisotropy();

    const sun = new THREE.Mesh(
      new THREE.SphereGeometry(1.12, 72, 72),
      new THREE.MeshBasicMaterial({ color: 0xffbd65 }),
    );
    scene.add(sun);
    loader.load(
      textureBase + "2k_sun.jpg",
      (texture) => {
        if (disposed) {
          texture.dispose();
          return;
        }
        texture.colorSpace = THREE.SRGBColorSpace;
        texture.anisotropy = maxAnisotropy;
        sun.material = new THREE.MeshBasicMaterial({ map: texture });
      },
      undefined,
      () => {},
    );

    const sunCorona = new THREE.Mesh(
      new THREE.SphereGeometry(1.23, 48, 48),
      new THREE.MeshBasicMaterial({
        color: 0xffa34b,
        transparent: true,
        opacity: .075,
        side: THREE.BackSide,
        depthWrite: false,
      }),
    );
    scene.add(sunCorona);

    const orbitMaterial = new THREE.LineBasicMaterial({
      color: 0xa8bdce,
      transparent: true,
      opacity: .22,
      depthWrite: false,
    });
    orbitRadii.forEach((radius, index) => {
      const points = Array.from({ length: 240 }, (_, pointIndex) => {
        const angle = (pointIndex / 240) * Math.PI * 2;
        const point = new THREE.Vector3(
          Math.cos(angle) * radius,
          0,
          Math.sin(angle) * radius,
        );
        point.applyAxisAngle(new THREE.Vector3(1, 0, 0), (index - 3.5) * .008);
        return point;
      });
      const orbit = new THREE.LineLoop(
        new THREE.BufferGeometry().setFromPoints(points),
        orbitMaterial,
      );
      scene.add(orbit);
    });

    const planetPivots: THREE.Group[] = [];
    const planets: THREE.Mesh[] = [];

    planetTextures.forEach((file, index) => {
      const pivot = new THREE.Group();
      scene.add(pivot);
      planetPivots.push(pivot);

      const material = new THREE.MeshStandardMaterial({
        color: planetColors[index],
        roughness: index === 1 ? .72 : .94,
        metalness: 0,
      });
      const planet = new THREE.Mesh(
        new THREE.SphereGeometry(planetSizes[index], 64, 48),
        material,
      );
      planet.position.x = orbitRadii[index];
      planet.rotation.z = index === 6 ? THREE.MathUtils.degToRad(97) : .025;
      planet.userData.index = index;
      planet.userData.orbitRadius = orbitRadii[index];
      pivot.add(planet);
      planets.push(planet);

      loader.load(
        textureBase + file,
        (texture) => {
          if (disposed) {
            texture.dispose();
            return;
          }
          texture.colorSpace = THREE.SRGBColorSpace;
          texture.anisotropy = maxAnisotropy;
          const nextMaterial = new THREE.MeshStandardMaterial({
            map: texture,
            roughness: index === 1 ? .72 : .94,
            metalness: 0,
          });
          const previous = planet.material;
          planet.material = nextMaterial;
          previous.dispose();
        },
        undefined,
        () => {},
      );

      if (index === 5) {
        const ring = new THREE.Mesh(
          new THREE.RingGeometry(.72, 1.18, 160),
          new THREE.MeshStandardMaterial({
            color: 0xd5c4a1,
            roughness: 1,
            metalness: 0,
            side: THREE.DoubleSide,
            transparent: true,
            opacity: .82,
            depthWrite: false,
          }),
        );
        ring.rotation.x = -Math.PI / 2.35;
        ring.rotation.y = .08;
        ring.position.x = orbitRadii[index];
        pivot.add(ring);
      }
    });

    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let pointerDownX = 0;
    let pointerDownY = 0;
    let dragged = false;

    const onPointerDown = (event: PointerEvent) => {
      pointerDownX = event.clientX;
      pointerDownY = event.clientY;
      dragged = false;
    };
    const onPointerMove = (event: PointerEvent) => {
      if (Math.hypot(event.clientX - pointerDownX, event.clientY - pointerDownY) > 6) {
        dragged = true;
      }
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.set(
        ((event.clientX - rect.left) / rect.width) * 2 - 1,
        -((event.clientY - rect.top) / rect.height) * 2 + 1,
      );
      raycaster.setFromCamera(pointer, camera);
      const hit = raycaster.intersectObjects(planets, false)[0];
      renderer.domElement.style.cursor = hit ? "pointer" : "grab";
    };
    const onPointerUp = (event: PointerEvent) => {
      if (dragged) return;
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.set(
        ((event.clientX - rect.left) / rect.width) * 2 - 1,
        -((event.clientY - rect.top) / rect.height) * 2 + 1,
      );
      raycaster.setFromCamera(pointer, camera);
      const hit = raycaster.intersectObjects(planets, false)[0];
      if (hit) onSelectRef.current?.(hit.object.userData.index as number);
    };

    renderer.domElement.addEventListener("pointerdown", onPointerDown);
    renderer.domElement.addEventListener("pointermove", onPointerMove);
    renderer.domElement.addEventListener("pointerup", onPointerUp);

    const resizeObserver = new ResizeObserver(fitCamera);
    resizeObserver.observe(host);

    const clock = new THREE.Clock();
    const animate = () => {
      if (disposed) return;
      raf = requestAnimationFrame(animate);
      controls.update();
      const delta = Math.min(clock.getDelta(), .04);
      const elapsed = clock.elapsedTime;

      planetPivots.forEach((pivot, index) => {
        // Individual pivot rotation produces a clean, continuous orbit around the Sun.
        pivot.rotation.y = elapsed * orbitalSpeeds[index] + index * .47;
        const planet = planets[index];
        planet.rotation.y += rotationSpeeds[index] * delta;
        const active = selectedRef.current === index;
        const targetScale = active ? 1.16 : 1;
        const currentScale = THREE.MathUtils.damp(
          planet.scale.x,
          targetScale,
          4.2,
          delta,
        );
        planet.scale.setScalar(currentScale);
      });

      sun.rotation.y += .025 * delta;
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      resizeObserver.disconnect();
      renderer.domElement.removeEventListener("pointerdown", onPointerDown);
      renderer.domElement.removeEventListener("pointermove", onPointerMove);
      renderer.domElement.removeEventListener("pointerup", onPointerUp);
      controls.dispose();

      scene.traverse((object) => {
        if (object instanceof THREE.Mesh || object instanceof THREE.Line) {
          object.geometry.dispose();
          const material = object.material;
          if (Array.isArray(material)) material.forEach((item) => item.dispose());
          else material.dispose();
        }
      });
      renderer.dispose();
      if (host.contains(renderer.domElement)) host.removeChild(renderer.domElement);
    };
  }, []);

  return (
    <div
      ref={mount}
      className="space-canvas"
      aria-label={`Simulasi tiga dimensi Tata Surya. Planet dipilih: ${planetNames[selected] ?? planetNames[2]}.`}
    />
  );
}
