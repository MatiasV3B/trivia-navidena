import { useEffect, useRef } from 'react';
import * as THREE from 'three';

function createSoftCircleTexture(innerColor: string, outerColor: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(32, 32, 2, 32, 32, 30);
  grad.addColorStop(0, innerColor);
  grad.addColorStop(0.45, outerColor);
  grad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 64, 64);
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

function createChristmasTree3D(scale = 1): {
  group: THREE.Group;
  star: THREE.Mesh;
  ornaments: THREE.Mesh[];
} {
  const group = new THREE.Group();
  const ornaments: THREE.Mesh[] = [];

  // Tronco
  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.18, 0.25, 0.85, 10),
    new THREE.MeshStandardMaterial({ color: 0x5c3a21, roughness: 0.9 })
  );
  trunk.position.y = 0.42;
  group.add(trunk);

  // 4 niveles de ramas cónicas con nieve
  const tiers = [
    { r: 1.35, h: 1.35, y: 1.35, color: 0x0e4f31 },
    { r: 1.08, h: 1.25, y: 2.1, color: 0x146640 },
    { r: 0.82, h: 1.1, y: 2.75, color: 0x19784c },
    { r: 0.54, h: 0.9, y: 3.32, color: 0x1e8a58 },
  ];

  const ornamentColors = [0xe21b3c, 0xffd166, 0xffffff, 0x38bdf8];
  const snowMat = new THREE.MeshStandardMaterial({ color: 0xf4f8f6, roughness: 0.7 });

  tiers.forEach((t, tierIdx) => {
    const cone = new THREE.Mesh(
      new THREE.ConeGeometry(t.r, t.h, 14),
      new THREE.MeshStandardMaterial({ color: t.color, roughness: 0.75 })
    );
    cone.position.y = t.y;
    group.add(cone);

    // Borde sutil de nieve en la punta superior de cada nivel
    const snowCap = new THREE.Mesh(
      new THREE.ConeGeometry(t.r * 0.42, t.h * 0.36, 12),
      snowMat
    );
    snowCap.position.y = t.y + t.h * 0.33;
    group.add(snowCap);

    // Esferas metálicas brillantes alrededor del nivel
    const count = 6 - tierIdx;
    for (let i = 0; i < count; i++) {
      const angle = (i / count) * Math.PI * 2 + tierIdx * 0.6;
      const radius = t.r * 0.78;
      const c = ornamentColors[(i + tierIdx) % ornamentColors.length];
      const sphere = new THREE.Mesh(
        new THREE.SphereGeometry(0.11, 12, 12),
        new THREE.MeshStandardMaterial({
          color: c,
          emissive: c,
          emissiveIntensity: 0.45,
          metalness: 0.65,
          roughness: 0.2,
        })
      );
      sphere.position.set(
        Math.cos(angle) * radius,
        t.y - t.h * 0.25,
        Math.sin(angle) * radius
      );
      group.add(sphere);
      ornaments.push(sphere);
    }
  });

  // Estrella dorada 3D en la punta
  const star = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.24, 0),
    new THREE.MeshStandardMaterial({
      color: 0xffd166,
      emissive: 0xffc333,
      emissiveIntensity: 1.1,
      metalness: 0.7,
      roughness: 0.15,
    })
  );
  star.position.y = 3.92;
  group.add(star);

  group.scale.setScalar(scale);
  return { group, star, ornaments };
}

function createChristmasCottage3D(scale = 1): {
  group: THREE.Group;
  smokePuffs: THREE.Mesh[];
} {
  const group = new THREE.Group();
  const smokePuffs: THREE.Mesh[] = [];

  // Cuerpo de la cabaña
  const body = new THREE.Mesh(
    new THREE.BoxGeometry(1.7, 1.15, 1.4),
    new THREE.MeshStandardMaterial({ color: 0x8b4513, roughness: 0.82 })
  );
  body.position.y = 0.58;
  group.add(body);

  // Techo a dos aguas con nieve gruesa
  const roof = new THREE.Mesh(
    new THREE.ConeGeometry(1.38, 0.95, 4),
    new THREE.MeshStandardMaterial({ color: 0xf4f8f6, roughness: 0.65 })
  );
  roof.position.y = 1.56;
  roof.rotation.y = Math.PI / 4;
  group.add(roof);

  // Chimenea
  const chimney = new THREE.Mesh(
    new THREE.BoxGeometry(0.26, 0.65, 0.26),
    new THREE.MeshStandardMaterial({ color: 0x7c2d12, roughness: 0.9 })
  );
  chimney.position.set(0.42, 1.78, -0.2);
  group.add(chimney);

  // Bolitas de humo 3D
  for (let i = 0; i < 4; i++) {
    const puff = new THREE.Mesh(
      new THREE.SphereGeometry(0.11 + i * 0.03, 10, 10),
      new THREE.MeshStandardMaterial({
        color: 0xffffff,
        transparent: true,
        opacity: 0.55 - i * 0.1,
        roughness: 1,
      })
    );
    puff.position.set(0.42, 2.15 + i * 0.34, -0.2);
    group.add(puff);
    smokePuffs.push(puff);
  }

  // Puerta + corona navideña
  const door = new THREE.Mesh(
    new THREE.BoxGeometry(0.36, 0.62, 0.06),
    new THREE.MeshStandardMaterial({ color: 0x4a2511, roughness: 0.85 })
  );
  door.position.set(0, 0.32, 0.71);
  group.add(door);

  const wreath = new THREE.Mesh(
    new THREE.TorusGeometry(0.11, 0.035, 8, 16),
    new THREE.MeshStandardMaterial({ color: 0x155d3b, roughness: 0.7 })
  );
  wreath.position.set(0, 0.44, 0.75);
  group.add(wreath);

  // Ventanas doradas iluminadas
  const windowMat = new THREE.MeshStandardMaterial({
    color: 0xffe082,
    emissive: 0xffc107,
    emissiveIntensity: 1.75,
    roughness: 0.2,
  });
  const winLeft = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.32, 0.06), windowMat);
  winLeft.position.set(-0.48, 0.68, 0.71);
  group.add(winLeft);

  const winRight = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.32, 0.06), windowMat);
  winRight.position.set(0.48, 0.68, 0.71);
  group.add(winRight);

  // Luz cálida proyectada desde la cabaña
  const warmLight = new THREE.PointLight(0xffcc55, 2.2, 5.5);
  warmLight.position.set(0, 0.9, 1.3);
  group.add(warmLight);

  group.scale.setScalar(scale);
  return { group, smokePuffs };
}

function createGift3D(color: number, ribbonColor: number, size = 0.38): THREE.Group {
  const group = new THREE.Group();
  const box = new THREE.Mesh(
    new THREE.BoxGeometry(size, size * 0.82, size),
    new THREE.MeshStandardMaterial({ color, roughness: 0.45 })
  );
  box.position.y = size * 0.41;
  group.add(box);

  const ribbonMat = new THREE.MeshStandardMaterial({
    color: ribbonColor,
    metalness: 0.4,
    roughness: 0.3,
  });
  const r1 = new THREE.Mesh(new THREE.BoxGeometry(size * 1.04, size * 0.85, size * 0.16), ribbonMat);
  r1.position.y = size * 0.41;
  group.add(r1);

  const r2 = new THREE.Mesh(new THREE.BoxGeometry(size * 0.16, size * 0.85, size * 1.04), ribbonMat);
  r2.position.y = size * 0.41;
  group.add(r2);

  return group;
}

function createTopLights3D(glowTex: THREE.CanvasTexture): {
  group: THREE.Group;
  bulbs: Array<{ mesh: THREE.Mesh; sprite: THREE.Sprite; phase: number }>;
} {
  const group = new THREE.Group();
  const bulbs: Array<{ mesh: THREE.Mesh; sprite: THREE.Sprite; phase: number }> = [];

  const curvePoints: THREE.Vector3[] = [];
  for (let i = 0; i <= 24; i++) {
    const t = i / 24;
    const x = (t - 0.5) * 14.5;
    const sag = Math.sin(((t * 3) % 1) * Math.PI) * 0.48;
    const y = 5.45 - sag;
    curvePoints.push(new THREE.Vector3(x, y, 2.2));
  }

  const curve = new THREE.CatmullRomCurve3(curvePoints);
  const wire = new THREE.Mesh(
    new THREE.TubeGeometry(curve, 48, 0.025, 6, false),
    new THREE.MeshStandardMaterial({ color: 0x0b2e1f, roughness: 0.8 })
  );
  group.add(wire);

  const bulbColors = [0xffd166, 0xff3b5c, 0x34d399, 0xfff8e7];
  const socketMat = new THREE.MeshStandardMaterial({ color: 0x1b4332, metalness: 0.5, roughness: 0.4 });

  for (let i = 0; i <= 20; i++) {
    const t = i / 20;
    const pt = curve.getPoint(t);
    const color = bulbColors[i % bulbColors.length];

    const socket = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.045, 0.09, 8), socketMat);
    socket.position.set(pt.x, pt.y - 0.04, pt.z);
    group.add(socket);

    const bulbMesh = new THREE.Mesh(
      new THREE.SphereGeometry(0.095, 12, 12),
      new THREE.MeshStandardMaterial({
        color,
        emissive: color,
        emissiveIntensity: 1.5,
        roughness: 0.15,
      })
    );
    bulbMesh.scale.set(0.85, 1.25, 0.85);
    bulbMesh.position.set(pt.x, pt.y - 0.15, pt.z);
    group.add(bulbMesh);

    const sprite = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: glowTex,
        color,
        transparent: true,
        opacity: 0.58,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    sprite.scale.set(0.75, 0.75, 1);
    sprite.position.copy(bulbMesh.position);
    group.add(sprite);

    bulbs.push({ mesh: bulbMesh, sprite, phase: i * 0.45 });
  }

  return { group, bulbs };
}

export function Snowfall() {
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let renderer: THREE.WebGLRenderer | null = null;
    let animId = 0;

    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    } catch {
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x092418, 0.028);

    const camera = new THREE.PerspectiveCamera(46, window.innerWidth / window.innerHeight, 0.1, 100);
    camera.position.set(0, 3.1, 11.5);
    camera.lookAt(0, 1.7, 0);

    // Luces
    scene.add(new THREE.HemisphereLight(0xbbe0ff, 0x16422c, 1.0));
    const dirLight = new THREE.DirectionalLight(0xfff2d6, 1.35);
    dirLight.position.set(5, 10, 7);
    scene.add(dirLight);

    // Terreno nevado 3D ondulado
    const groundGeo = new THREE.PlaneGeometry(42, 28, 36, 24);
    groundGeo.rotateX(-Math.PI / 2);
    const pos = groundGeo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const z = pos.getZ(i);
      const hill = Math.sin(x * 0.35) * 0.25 + Math.cos(z * 0.4) * 0.22 - Math.min(0, z) * 0.06;
      pos.setY(i, hill - 0.1);
    }
    groundGeo.computeVertexNormals();
    const ground = new THREE.Mesh(
      groundGeo,
      new THREE.MeshStandardMaterial({ color: 0xeef5f2, roughness: 0.78 })
    );
    scene.add(ground);

    // 8 Árboles de Navidad 3D decorados
    const treePlacements = [
      { x: -6.4, z: 0.8, s: 1.05 },
      { x: -4.4, z: -0.6, s: 0.9 },
      { x: -2.9, z: -2.8, s: 0.82 },
      { x: 6.4, z: 0.7, s: 1.08 },
      { x: 4.5, z: -0.7, s: 0.92 },
      { x: 2.9, z: -2.9, s: 0.84 },
      { x: -1.6, z: -4.8, s: 0.95 },
      { x: 1.9, z: -4.9, s: 0.9 },
    ];

    const trees = treePlacements.map((tp, idx) => {
      const t = createChristmasTree3D(tp.s);
      t.group.position.set(tp.x, 0, tp.z);
      t.group.userData = { baseScale: tp.s, delay: idx * 0.09 };
      if (!reducedMotion) {
        t.group.position.y = 4.5;
        t.group.scale.setScalar(0.01);
      }
      scene.add(t.group);
      return t;
    });

    // 3 Casitas Navideñas 3D iluminadas
    const cottagePlacements = [
      { x: -5.5, z: -1.8, ry: 0.38, s: 1.0 },
      { x: 5.5, z: -1.9, ry: -0.4, s: 1.0 },
      { x: 0.1, z: -5.6, ry: 0.04, s: 1.08 },
    ];

    const cottages = cottagePlacements.map((cp) => {
      const c = createChristmasCottage3D(cp.s);
      c.group.position.set(cp.x, 0, cp.z);
      c.group.rotation.y = cp.ry;
      scene.add(c.group);
      return c;
    });

    // Regalos 3D al pie de los árboles delanteros
    const gifts = [
      { x: -5.7, z: 1.5, c: 0xe21b3c, r: 0xffd166, s: 0.42 },
      { x: -5.2, z: 1.7, c: 0xffd166, r: 0x155d3b, s: 0.34 },
      { x: 5.7, z: 1.4, c: 0x155d3b, r: 0xffd166, s: 0.44 },
      { x: 5.2, z: 1.7, c: 0xe21b3c, r: 0xffffff, s: 0.34 },
    ];
    gifts.forEach((g) => {
      const mesh = createGift3D(g.c, g.r, g.s);
      mesh.position.set(g.x, 0, g.z);
      mesh.rotation.y = Math.random() * Math.PI;
      scene.add(mesh);
    });

    // Luces navideñas 3D en la parte superior
    const glowTex = createSoftCircleTexture('rgba(255,255,255,1)', 'rgba(255,255,255,0.2)');
    const topLights = createTopLights3D(glowTex);
    scene.add(topLights.group);

    // Nieve volumétrica 3D (650 copos)
    const snowCount = 650;
    const snowPos = new Float32Array(snowCount * 3);
    const snowSpeed = new Float32Array(snowCount);
    for (let i = 0; i < snowCount; i++) {
      snowPos[i * 3] = (Math.random() - 0.5) * 26;
      snowPos[i * 3 + 1] = Math.random() * 12;
      snowPos[i * 3 + 2] = (Math.random() - 0.5) * 18;
      snowSpeed[i] = 0.015 + Math.random() * 0.028;
    }
    const snowGeo = new THREE.BufferGeometry();
    snowGeo.setAttribute('position', new THREE.BufferAttribute(snowPos, 3));
    const snowMat = new THREE.PointsMaterial({
      size: 0.19,
      map: glowTex,
      transparent: true,
      opacity: 0.85,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const snowPoints = new THREE.Points(snowGeo, snowMat);
    scene.add(snowPoints);

    const onResize = () => {
      if (!renderer) return;
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    };
    window.addEventListener('resize', onResize);

    const startTime = performance.now();

    const animate = (now: number) => {
      const t = (now - startTime) / 1000;

      if (!reducedMotion) {
        // Movimiento cinematográfico suave de cámara
        camera.position.x = Math.sin(t * 0.22) * 0.45;
        camera.lookAt(0, 1.7, 0);

        // Entrada elástica de árboles y balanceo continuo
        trees.forEach((tree, idx) => {
          const { baseScale, delay } = tree.group.userData as { baseScale: number; delay: number };
          const localT = Math.max(0, t - delay);
          if (localT < 1.1) {
            const p = Math.min(1, localT / 0.85);
            const ease = 1 - Math.pow(1 - p, 3);
            tree.group.position.y = (1 - ease) * 4.5;
            tree.group.scale.setScalar(0.01 + ease * (baseScale - 0.01));
          } else {
            tree.group.position.y = 0;
            tree.group.scale.setScalar(baseScale);
            tree.group.rotation.z = Math.sin(t * 1.1 + idx) * 0.018;
          }
          tree.star.rotation.y = t * 1.4 + idx;
        });

        // Humo de chimeneas 3D subiendo
        cottages.forEach((c, cIdx) => {
          c.smokePuffs.forEach((puff, pIdx) => {
            const cycle = ((t * 0.45 + pIdx * 0.25 + cIdx * 0.3) % 1);
            puff.position.y = 2.05 + cycle * 1.35;
            puff.position.x = 0.42 + Math.sin(t * 1.6 + pIdx) * 0.08;
            const mat = puff.material as THREE.MeshStandardMaterial;
            mat.opacity = (1 - cycle) * 0.52;
          });
        });

        // Onda luminosa en las luces 3D superiores
        topLights.bulbs.forEach((b) => {
          const pulse = 0.72 + Math.sin(t * 2.8 + b.phase) * 0.28;
          (b.mesh.material as THREE.MeshStandardMaterial).emissiveIntensity = 1.0 + pulse * 0.8;
          b.sprite.material.opacity = 0.35 + pulse * 0.35;
        });

        // Nieve 3D cayendo
        const arr = snowGeo.attributes.position.array as Float32Array;
        for (let i = 0; i < snowCount; i++) {
          arr[i * 3 + 1] -= snowSpeed[i];
          arr[i * 3] += Math.sin(t * 0.8 + i) * 0.004;
          if (arr[i * 3 + 1] < -0.2) {
            arr[i * 3 + 1] = 11.5;
            arr[i * 3] = (Math.random() - 0.5) * 26;
          }
        }
        snowGeo.attributes.position.needsUpdate = true;
      }

      renderer!.render(scene, camera);
      animId = window.requestAnimationFrame(animate);
    };

    animId = window.requestAnimationFrame(animate);

    return () => {
      window.cancelAnimationFrame(animId);
      window.removeEventListener('resize', onResize);
      if (renderer) {
        renderer.dispose();
        if (renderer.domElement.parentNode === container) {
          container.removeChild(renderer.domElement);
        }
      }
    };
  }, []);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      style={{
        position: 'fixed',
        inset: 0,
        pointerEvents: 'none',
        zIndex: 0,
      }}
    />
  );
}
