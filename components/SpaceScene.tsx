"use client";
import { useEffect, useRef } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";

const maps = [
  "2k_mercury.jpg", "2k_venus_surface.jpg", "2k_earth_daymap.jpg",
  "2k_mars.jpg", "2k_jupiter.jpg", "2k_saturn.jpg", "2k_uranus.jpg", "2k_neptune.jpg"
];
const labels = ["Merkurius","Venus","Bumi","Mars","Jupiter","Saturnus","Uranus","Neptunus"];
const base = "https://www.solarsystemscope.com/textures/download/";
const radii = [2.0,2.8,3.7,4.7,6.2,7.6,9.0,10.4];
const speeds = [.34,.25,.19,.145,.082,.061,.043,.031];
const spinSpeeds = [.42,.18,.72,.68,.92,.78,.55,.59];

export default function SpaceScene({ selected = 2, onSelect }: { selected?: number; onSelect?: (index:number)=>void }) {
  const mount = useRef<HTMLDivElement>(null);
  const selectedRef = useRef(selected);
  const onSelectRef = useRef(onSelect);
  useEffect(() => { selectedRef.current = selected; onSelectRef.current = onSelect; }, [selected,onSelect]);
  useEffect(() => {
    const host = mount.current;
    if (!host) return;
    const scene = new THREE.Scene();
    scene.background = null;
    const camera = new THREE.PerspectiveCamera(38, host.clientWidth / Math.max(host.clientHeight, 1), 0.1, 300);
    const frameCamera = () => {
      const aspect = host.clientWidth / Math.max(host.clientHeight, 1);
      camera.aspect = aspect;
      const distance = Math.max(16, 8.8 / (Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * Math.max(aspect, .85)));
      camera.position.set(0, distance * .24, distance);
      camera.lookAt(0, 0, 0);
      camera.updateProjectionMatrix();
    };
    frameCamera();
    const controls = new OrbitControls(camera, host);
    controls.enableDamping = true;
    controls.dampingFactor = .075;
    controls.enablePan = true;
    controls.screenSpacePanning = true;
    controls.minDistance = 8;
    controls.maxDistance = 48;
    controls.maxPolarAngle = Math.PI * .49;
    controls.target.set(0,0,0);
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.7));
    renderer.setSize(host.clientWidth, host.clientHeight);
    renderer.domElement.style.touchAction = "none";
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.capabilities.getMaxAnisotropy();
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    host.appendChild(renderer.domElement);

    scene.add(new THREE.AmbientLight(0x71809b, 0.24));
    const sunLight = new THREE.PointLight(0xffd6a0, 220, 100, 1.35);
    sunLight.position.set(0,0,0); scene.add(sunLight);
    const fill = new THREE.DirectionalLight(0x8ebdff, 0.12);
    fill.position.set(4, 8, 10); scene.add(fill);

    const loader = new THREE.TextureLoader();
    const sun = new THREE.Mesh(new THREE.SphereGeometry(1.05, 64, 64), new THREE.MeshBasicMaterial({ color: 0xffbd65 }));
    scene.add(sun);
    loader.load(base+"2k_sun.jpg", texture => { texture.colorSpace=THREE.SRGBColorSpace; texture.anisotropy=renderer.capabilities.getMaxAnisotropy(); sun.material=new THREE.MeshBasicMaterial({map:texture}); }, undefined, () => {});
    const sunGlow = new THREE.Mesh(new THREE.SphereGeometry(1.35, 48, 48), new THREE.MeshBasicMaterial({ color: 0xffa34b, transparent: true, opacity: .11, side: THREE.BackSide }));
    scene.add(sunGlow);

    // Orbit guides follow the same XZ plane used by the planet positions.\n    const orbitMaterial = new THREE.LineBasicMaterial({ color: 0x8295ad, transparent: true, opacity: 0.2 });\n    radii.forEach(radius => {\n      const points = Array.from({ length: 181 }, (_, index) => {\n        const angle = (index / 180) * Math.PI * 2;\n        return new THREE.Vector3(Math.cos(angle) * radius, 0, Math.sin(angle) * radius * 0.34);\n      });\n      const orbit = new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(points), orbitMaterial);\n      scene.add(orbit);\n    });\n\n    const spheres: THREE.Mesh[] = [];
    const sizes = [.19,.28,.31,.24,.68,.58,.48,.46];
    maps.forEach((file, i) => {
      const geo = new THREE.SphereGeometry(sizes[i], 64, 48);
      const fallback = new THREE.MeshStandardMaterial({ color: [0x9b9990,0xc9a46f,0x3d91d2,0xb95e43,0xc99b75,0xd7bd8a,0x76bfc9,0x476ad0][i], roughness: .92 });
      const mesh = new THREE.Mesh(geo, fallback);
      mesh.position.set(radii[i], 0, 0);
      mesh.userData.index = i;
      mesh.userData.radius = radii[i];
      scene.add(mesh); spheres.push(mesh);
      loader.load(base + file, texture => {
        texture.colorSpace = THREE.SRGBColorSpace;
        mesh.material = new THREE.MeshStandardMaterial({ map: texture, roughness: i===1 ? .62 : .96, metalness: 0 });
      }, undefined, () => {});
      if (i === 5) {
        const ring = new THREE.Mesh(new THREE.RingGeometry(.72,1.12,112), new THREE.MeshBasicMaterial({ color: 0xb9a47d, side: THREE.DoubleSide, transparent: true, opacity: .72 }));
        ring.rotation.x = Math.PI / 2.35;\n        ring.material = new THREE.MeshStandardMaterial({ color: 0xc7b28c, roughness: 1, metalness: 0, side: THREE.DoubleSide, transparent: true, opacity: .68 });\n        mesh.add(ring); mesh.userData.ring=ring;
      }
    });
    const ray = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let raf = 0;
    let running = true;
    const clock = new THREE.Clock();
    let downX = 0, downY = 0, dragged = false;
    const onPointerDown = (event: PointerEvent) => { downX=event.clientX; downY=event.clientY; dragged=false; };
    const onPointer = (event: PointerEvent) => {
      if (Math.hypot(event.clientX-downX,event.clientY-downY)>5) dragged=true;
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
      ray.setFromCamera(pointer, camera);
      const hit = ray.intersectObjects(spheres, false)[0];
      renderer.domElement.style.cursor = hit ? "pointer" : "grab";
    };
    const onPointerUp = (event: PointerEvent) => {
      if (dragged) return;
      const rect=renderer.domElement.getBoundingClientRect();
      pointer.x=((event.clientX-rect.left)/rect.width)*2-1;
      pointer.y=-((event.clientY-rect.top)/rect.height)*2+1;
      ray.setFromCamera(pointer,camera);
      const hit=ray.intersectObjects(spheres,false)[0];
      if(hit) onSelectRef.current?.(hit.object.userData.index as number);
    };
    renderer.domElement.addEventListener("pointerdown",onPointerDown);
    renderer.domElement.addEventListener("pointerup",onPointerUp);
    renderer.domElement.addEventListener("pointermove", onPointer);
    const resize = () => {
      frameCamera();
      renderer.setSize(host.clientWidth,host.clientHeight);
    };
    const observer = new ResizeObserver(resize); observer.observe(host);
    const animate = () => {
      if (!running) return;
      raf = requestAnimationFrame(animate);
      controls.update();
      const delta = Math.min(clock.getDelta(), 0.05);\n      const t = clock.elapsedTime;
      spheres.forEach((sphere, i) => {
        const phase = i * .47;
        const angle = t * speeds[i] + phase;
        sphere.position.set(Math.cos(angle)*radii[i], Math.sin(angle*.37+i)*.08, Math.sin(angle)*radii[i]*.34);
        sphere.rotation.y += spinSpeeds[i] * delta;
        const active = selectedRef.current === i;
        const target = active ? 1.22 : 1;
        const scale = THREE.MathUtils.damp(sphere.scale.x,target,3.4,1/60);
        sphere.scale.setScalar(scale);
      });
      sun.rotation.y += 0.025 * delta;
      renderer.render(scene,camera);
    };
    animate();
    return () => {
      running = false; cancelAnimationFrame(raf); observer.disconnect();
      renderer.domElement.removeEventListener("pointerdown",onPointerDown);
      renderer.domElement.removeEventListener("pointerup",onPointerUp);
      renderer.domElement.removeEventListener("pointermove", onPointer);
      controls.dispose();
      scene.traverse(obj => {
        if (obj instanceof THREE.Mesh || obj instanceof THREE.Points || obj instanceof THREE.Line) {
          obj.geometry.dispose();
          const mat = obj.material;
          if (Array.isArray(mat)) mat.forEach(m=>m.dispose()); else mat.dispose();
        }
      });
      renderer.dispose();
      if (host.contains(renderer.domElement)) host.removeChild(renderer.domElement);
    };
  }, []);
  return <div ref={mount} className="space-canvas" aria-label={`Simulasi tiga dimensi Tata Surya. Planet dipilih: ${labels[selected] ?? labels[2]}.`} />;
}
