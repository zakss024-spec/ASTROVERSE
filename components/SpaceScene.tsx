"use client";
import { useEffect, useRef } from "react";
import * as THREE from "three";

const maps = [
  "2k_mercury.jpg", "2k_venus_surface.jpg", "2k_earth_daymap.jpg",
  "2k_mars.jpg", "2k_jupiter.jpg", "2k_saturn.jpg", "2k_uranus.jpg", "2k_neptune.jpg"
];
const labels = ["Merkurius","Venus","Bumi","Mars","Jupiter","Saturnus","Uranus","Neptunus"];
const base = "https://www.solarsystemscope.com/textures/download/";

export default function SpaceScene({ selected = 2 }: { selected?: number }) {
  const mount = useRef<HTMLDivElement>(null);
  const selectedRef = useRef(selected);
  useEffect(() => { selectedRef.current = selected; }, [selected]);
  useEffect(() => {
    const host = mount.current;
    if (!host) return;
    const scene = new THREE.Scene();
    scene.background = new THREE.Color("#030711");
    const camera = new THREE.PerspectiveCamera(42, host.clientWidth / Math.max(host.clientHeight, 1), 0.1, 300);
    camera.position.set(0, 8, 21);
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: "high-performance" });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.7));
    renderer.setSize(host.clientWidth, host.clientHeight);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    host.appendChild(renderer.domElement);

    scene.add(new THREE.AmbientLight(0x7890b5, 0.72));
    const sunLight = new THREE.PointLight(0xffd6a0, 115, 100, 1.45);
    sunLight.position.set(-8, 2, 0);
    scene.add(sunLight);
    const fill = new THREE.DirectionalLight(0x8ebdff, 0.7);
    fill.position.set(4, 5, 8);
    scene.add(fill);

    const starGeo = new THREE.BufferGeometry();
    const starPositions = new Float32Array(1700 * 3);
    for (let i = 0; i < 1700; i++) {
      starPositions[i*3] = (Math.random() - .5) * 100;
      starPositions[i*3+1] = (Math.random() - .5) * 70;
      starPositions[i*3+2] = (Math.random() - .5) * 90 - 20;
    }
    starGeo.setAttribute("position", new THREE.BufferAttribute(starPositions, 3));
    const stars = new THREE.Points(starGeo, new THREE.PointsMaterial({ color: 0xc9e4ff, size: 0.095, transparent: true, opacity: .82 }));
    scene.add(stars);

    const sun = new THREE.Mesh(
      new THREE.SphereGeometry(1.55, 64, 64),
      new THREE.MeshBasicMaterial({ color: 0xffbd65 })
    );
    sun.position.set(-8, 2, 0);
    scene.add(sun);
    const sunGlow = new THREE.Mesh(new THREE.SphereGeometry(1.9, 40, 40), new THREE.MeshBasicMaterial({ color: 0xffa34b, transparent: true, opacity: .10, side: THREE.BackSide }));
    sunGlow.position.copy(sun.position); scene.add(sunGlow);

    const loader = new THREE.TextureLoader();
    const spheres: THREE.Mesh[] = [];
    const orbitLines: THREE.Line[] = [];
    const sizes = [.34,.48,.53,.4,1.05,.88,.72,.69];
    const positions = [-5.1,-3.6,-1.8,.1,3.0,5.6,8.0,10.3];
    maps.forEach((file, i) => {
      const geo = new THREE.SphereGeometry(sizes[i], 64, 48);
      const fallback = new THREE.MeshStandardMaterial({ color: [0x9b9990,0xc9a46f,0x3d91d2,0xb95e43,0xc99b75,0xd7bd8a,0x76bfc9,0x476ad0][i], roughness: .9 });
      const mesh = new THREE.Mesh(geo, fallback);
      mesh.position.set(positions[i], i===2 ? .15 : 0, i===5 ? .25 : 0);
      mesh.userData.baseX = positions[i];
      mesh.userData.index = i;
      scene.add(mesh); spheres.push(mesh);
      loader.load(base + file, texture => {
        texture.colorSpace = THREE.SRGBColorSpace;
        const material = new THREE.MeshStandardMaterial({ map: texture, roughness: i===1 ? .62 : .96, metalness: 0 });
        mesh.material = material;
      }, undefined, () => {});
      if (i === 5) {
        const ring = new THREE.Mesh(
          new THREE.RingGeometry(1.03, 1.65, 96),
          new THREE.MeshBasicMaterial({ color: 0xb9a47d, side: THREE.DoubleSide, transparent: true, opacity: .72 })
        );
        ring.rotation.x = Math.PI / 2.35; ring.position.copy(mesh.position); scene.add(ring);
        mesh.userData.ring = ring;
      }
      const points: THREE.Vector3[] = [];
      const radius = Math.abs(positions[i] + 8);
      for (let n=0;n<=128;n++) { const a=n/128*Math.PI*2; points.push(new THREE.Vector3(-8+Math.cos(a)*radius, 0, Math.sin(a)*radius*.23)); }
      const line = new THREE.Line(new THREE.BufferGeometry().setFromPoints(points), new THREE.LineBasicMaterial({ color: 0x7191b8, transparent: true, opacity: .13 }));
      scene.add(line); orbitLines.push(line);
    });

    const ray = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let raf = 0;
    let running = true;
    const clock = new THREE.Clock();
    const onPointer = (event: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
      ray.setFromCamera(pointer, camera);
      const hit = ray.intersectObjects(spheres, false)[0];
      renderer.domElement.style.cursor = hit ? "pointer" : "grab";
    };
    renderer.domElement.addEventListener("pointermove", onPointer);
    const resize = () => {
      if (!host) return;
      camera.aspect = host.clientWidth / Math.max(host.clientHeight,1);
      camera.updateProjectionMatrix(); renderer.setSize(host.clientWidth,host.clientHeight);
    };
    const observer = new ResizeObserver(resize); observer.observe(host);
    const animate = () => {
      if (!running) return;
      raf = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();
      spheres.forEach((sphere, i) => {
        sphere.rotation.y += 0.0018 + i * .00018;
        sphere.position.z = Math.sin(t * .22 + i) * .16;
        const active = selectedRef.current === i;
        const scale = active ? 1.17 : 1;
        const s = THREE.MathUtils.damp(sphere.scale.x, scale, 3.4, 1/60);
        sphere.scale.setScalar(s);
        if (sphere.userData.ring) sphere.userData.ring.position.copy(sphere.position);
      });
      sun.rotation.y += .0008;
      stars.rotation.y = Math.sin(t * .025) * .025;
      renderer.render(scene,camera);
    };
    animate();
    return () => {
      running = false; cancelAnimationFrame(raf); observer.disconnect();
      renderer.domElement.removeEventListener("pointermove", onPointer);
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
