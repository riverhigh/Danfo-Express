import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';

export interface ChurchInterior2DProps {
  isOpen: boolean;
  onClose: () => void;
  dayNumber: number;
  karmaScore: number;
  bankBalanceNaira: number;
  lastPrayDay: number;
  onPrayAtAltar: () => { ok: boolean; msg: string };
  onGiveOffering: (amountNaira: number) => { ok: boolean; msg: string };
}

export const ChurchInterior2D: React.FC<ChurchInterior2DProps> = ({
  isOpen,
  onClose,
  dayNumber,
  karmaScore,
  bankBalanceNaira,
  lastPrayDay,
  onPrayAtAltar,
  onGiveOffering,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [feedback, setFeedback] = useState<string>('');
  const playerPosRef = useRef<{ x: number; z: number }>({ x: 0, z: 7.5 });
  const targetPosRef = useRef<{ x: number; z: number } | null>(null);
  const keysRef = useRef<Record<string, boolean>>({});
  const zoomRef = useRef<number>(1.0);
  const isSunday = dayNumber % 7 === 0;
  const npcCount = isSunday ? 24 : 5;

  useEffect(() => {
    if (!isOpen || !mountRef.current) return;
    const container = mountRef.current;
    const width = Math.max(320, container.clientWidth || 720);
    const height = Math.max(260, container.clientHeight || 420);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#0c0a1d');

    const aspect = width / height;
    const frustum = 17;
    const camera = new THREE.OrthographicCamera(
      (-frustum * aspect) / 2,
      (frustum * aspect) / 2,
      frustum / 2,
      -frustum / 2,
      0.5,
      100
    );
    camera.position.set(16, 18, 16);
    camera.lookAt(0, 1, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'default' });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    // Warm Cathedral Lighting
    scene.add(new THREE.AmbientLight(0xfef3c7, 0.72));
    const altarLight = new THREE.PointLight(0xfbbf24, 2.2, 22);
    altarLight.position.set(0, 6.2, -6.5);
    scene.add(altarLight);
    const sunDir = new THREE.DirectionalLight(0xfffbeb, 0.85);
    sunDir.position.set(8, 16, 6);
    scene.add(sunDir);

    // Marble Floor & Red Carpet Nave Aisle
    const marbleMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.35, metalness: 0.15 });
    const floor = new THREE.Mesh(new THREE.BoxGeometry(16, 0.3, 19), marbleMat);
    floor.position.y = -0.15;
    scene.add(floor);

    const carpet = new THREE.Mesh(
      new THREE.BoxGeometry(2.4, 0.04, 15.5),
      new THREE.MeshStandardMaterial({ color: 0x991b1b, roughness: 0.85 })
    );
    carpet.position.set(0, 0.02, 0.5);
    scene.add(carpet);

    // Cathedral Stone Walls & Stained Glass Windows
    const wallMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.78 });
    const trimMat = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.55 });
    const stainedGlassMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
    const backWall = new THREE.Mesh(new THREE.BoxGeometry(16, 5.2, 0.35), wallMat);
    backWall.position.set(0, 2.6, -9.3);
    const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.35, 5.2, 19), wallMat);
    leftWall.position.set(-7.85, 2.6, 0);
    const rightWall = new THREE.Mesh(new THREE.BoxGeometry(0.35, 5.2, 19), wallMat);
    rightWall.position.set(7.85, 2.6, 0);
    scene.add(backWall, leftWall, rightWall);

    // Stained Glass Rose & Side Windows
    const rose = new THREE.Mesh(new THREE.CircleGeometry(1.4, 20), stainedGlassMat);
    rose.position.set(0, 3.6, -9.1);
    scene.add(rose);
    [-5.5, -1.5, 2.5, 6.5].forEach((wz) => {
      [-7.62, 7.62].forEach((wx) => {
        const win = new THREE.Mesh(new THREE.BoxGeometry(0.08, 2.3, 1.1), stainedGlassMat);
        win.position.set(wx, 2.8, wz);
        scene.add(win);
      });
    });

    // High Altar, Pulpit & Golden Cross
    const altar = new THREE.Mesh(
      new THREE.BoxGeometry(5.2, 1.15, 2.2),
      new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.35 })
    );
    altar.position.set(0, 0.58, -7.2);
    const altarCloth = new THREE.Mesh(
      new THREE.BoxGeometry(3.2, 0.08, 2.26),
      new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.45 })
    );
    altarCloth.position.set(0, 1.16, -7.2);
    const goldMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.2, metalness: 0.85 });
    const crossV = new THREE.Mesh(new THREE.BoxGeometry(0.2, 2.0, 0.2), goldMat);
    crossV.position.set(0, 2.5, -8.7);
    const crossH = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.2, 0.2), goldMat);
    crossH.position.set(0, 2.9, -8.7);
    scene.add(altar, altarCloth, crossV, crossH);

    // Wooden Pews (6 rows x 2 sides)
    const pewCoords: Array<{ x: number; z: number }> = [];
    [-3.6, -1.6, 0.4, 2.4, 4.4, 6.4].forEach((pz) => {
      [-3.9, 3.9].forEach((px) => {
        const seat = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.45, 0.72), trimMat);
        seat.position.set(px, 0.25, pz);
        const back = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.95, 0.14), trimMat);
        back.position.set(px, 0.52, pz + 0.3);
        scene.add(seat, back);
        pewCoords.push({ x: px - 1.1, z: pz - 0.1 }, { x: px + 1.1, z: pz - 0.1 });
      });
    });

    // Congregation NPCs (24 on Sunday, 5 on Weekday)
    const npcPalette = [0x0ea5e9, 0xf59e0b, 0x10b981, 0xec4899, 0x8b5cf6, 0xf43f5e, 0xe2e8f0];
    const skinMat = new THREE.MeshStandardMaterial({ color: 0x5c341f, roughness: 0.8 });
    const priest = new THREE.Group();
    const pBody = new THREE.Mesh(
      new THREE.CylinderGeometry(0.28, 0.36, 1.25, 10),
      new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.5 })
    );
    pBody.position.y = 0.68;
    const pHead = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 10), skinMat);
    pHead.position.y = 1.48;
    priest.add(pBody, pHead);
    priest.position.set(0, 0, -5.8);
    scene.add(priest);

    for (let i = 0; i < npcCount; i++) {
      const slot = pewCoords[i % pewCoords.length];
      const npc = new THREE.Group();
      const torso = new THREE.Mesh(
        new THREE.BoxGeometry(0.45, 0.65, 0.28),
        new THREE.MeshStandardMaterial({ color: npcPalette[i % npcPalette.length], roughness: 0.6 })
      );
      torso.position.y = 0.72;
      const head = new THREE.Mesh(new THREE.SphereGeometry(0.18, 8, 8), skinMat);
      head.position.y = 1.22;
      npc.add(torso, head);
      npc.position.set(slot.x, 0.1, slot.z);
      scene.add(npc);
    }

    // Player Avatar
    const playerGrp = new THREE.Group();
    const plBody = new THREE.Mesh(
      new THREE.BoxGeometry(0.48, 0.78, 0.3),
      new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.5 })
    );
    plBody.position.y = 0.85;
    const plHead = new THREE.Mesh(new THREE.SphereGeometry(0.2, 10, 10), skinMat);
    plHead.position.y = 1.45;
    const plRing = new THREE.Mesh(
      new THREE.RingGeometry(0.42, 0.52, 20),
      new THREE.MeshBasicMaterial({ color: 0x38bdf8, side: THREE.DoubleSide })
    );
    plRing.rotation.x = -Math.PI / 2;
    plRing.position.y = 0.05;
    playerGrp.add(plBody, plHead, plRing);
    scene.add(playerGrp);

    const raycaster = new THREE.Raycaster();
    const ndc = new THREE.Vector2();
    const groundPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);

    const onPointerDown = (e: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      ndc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      ndc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(ndc, camera);
      const hit = new THREE.Vector3();
      if (raycaster.ray.intersectPlane(groundPlane, hit)) {
        targetPosRef.current = {
          x: Math.max(-7.0, Math.min(7.0, hit.x)),
          z: Math.max(-5.5, Math.min(8.4, hit.z)),
        };
      }
    };
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      zoomRef.current = Math.max(0.65, Math.min(2.4, zoomRef.current - e.deltaY * 0.0012));
      camera.zoom = zoomRef.current;
      camera.updateProjectionMatrix();
    };
    const onKeyDown = (e: KeyboardEvent) => {
      keysRef.current[e.key.toLowerCase()] = true;
    };
    const onKeyUp = (e: KeyboardEvent) => {
      keysRef.current[e.key.toLowerCase()] = false;
    };

    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('wheel', onWheel, { passive: false });
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);

    let rafId = 0;
    let lastMs = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - lastMs) / 1000);
      lastMs = now;
      const k = keysRef.current;
      let dx = 0;
      let dz = 0;
      if (k['w'] || k['arrowup']) dz -= 1;
      if (k['s'] || k['arrowdown']) dz += 1;
      if (k['a'] || k['arrowleft']) dx -= 1;
      if (k['d'] || k['arrowright']) dx += 1;
      if (dx !== 0 || dz !== 0) {
        targetPosRef.current = null;
        const len = Math.hypot(dx, dz) || 1;
        playerPosRef.current.x = Math.max(-7.0, Math.min(7.0, playerPosRef.current.x + (dx / len) * 5.2 * dt));
        playerPosRef.current.z = Math.max(-5.5, Math.min(8.4, playerPosRef.current.z + (dz / len) * 5.2 * dt));
      } else if (targetPosRef.current) {
        const tx = targetPosRef.current.x - playerPosRef.current.x;
        const tz = targetPosRef.current.z - playerPosRef.current.z;
        const d = Math.hypot(tx, tz);
        if (d < 0.15) {
          targetPosRef.current = null;
        } else {
          playerPosRef.current.x += (tx / d) * 5.2 * dt;
          playerPosRef.current.z += (tz / d) * 5.2 * dt;
        }
      }
      playerGrp.position.set(playerPosRef.current.x, 0, playerPosRef.current.z);
      renderer.render(scene, camera);
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('wheel', onWheel);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      renderer.dispose();
    };
  }, [isOpen, npcCount]);

  if (!isOpen) return null;

  const prayedToday = lastPrayDay >= dayNumber;

  return (
    <div className="fixed inset-0 z-[130] bg-black/85 backdrop-blur-md flex items-center justify-center p-2 sm:p-4">
      <div className="w-full max-w-3xl bg-slate-950 border border-indigo-400/40 rounded-2xl shadow-2xl overflow-hidden text-white">
        <div className="px-4 py-3 bg-gradient-to-r from-indigo-950 via-slate-900 to-purple-950 border-b border-white/10 flex items-center justify-between gap-2">
          <div>
            <h2 className="text-sm sm:text-base font-black text-indigo-300">⛪ CMS Cathedral Church of Christ (Marina)</h2>
            <p className="text-[11px] text-slate-300">
              {isSunday
                ? `🕊️ Sunday Service Active (${npcCount} worshippers in attendance)`
                : `🕯️ Quiet Weekday Chapel (${npcCount} worshippers)`}
              {' · '}Karma: <span className="font-black text-amber-300">{karmaScore >= 0 ? `+${karmaScore}` : karmaScore}</span>
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="px-3 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-bold cursor-pointer"
          >
            Exit Church
          </button>
        </div>

        <div className="p-3 sm:p-4 space-y-3">
          <div className="relative w-full h-[300px] sm:h-[360px] rounded-xl border border-white/15 overflow-hidden bg-slate-900">
            <div ref={mountRef} className="w-full h-full cursor-pointer" />
            <div className="pointer-events-none absolute bottom-2 left-2 px-2.5 py-1 rounded-lg bg-black/70 text-[10px] text-slate-300">
              Tap floor or use WASD / Arrows to walk · Scroll to zoom
            </div>
          </div>

          {feedback && (
            <div className="px-3 py-2 rounded-xl bg-indigo-500/20 border border-indigo-400/40 text-xs text-indigo-200 font-semibold">
              {feedback}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <button
              type="button"
              disabled={prayedToday}
              onClick={() => {
                const res = onPrayAtAltar();
                setFeedback(res.msg);
              }}
              className={`py-2.5 px-3 rounded-xl font-black text-xs transition cursor-pointer ${
                prayedToday
                  ? 'bg-slate-800 text-slate-500 cursor-not-allowed'
                  : 'bg-amber-400 hover:bg-amber-300 text-slate-950'
              }`}
            >
              {prayedToday ? '🙏 Prayed Today (1/day)' : '🙏 Pray at High Altar (+3 Karma)'}
            </button>

            <button
              type="button"
              disabled={bankBalanceNaira < 25000}
              onClick={() => {
                const res = onGiveOffering(25000);
                setFeedback(res.msg);
              }}
              className={`py-2.5 px-3 rounded-xl font-black text-xs transition cursor-pointer ${
                bankBalanceNaira < 25000
                  ? 'bg-slate-800 text-slate-500 cursor-not-allowed'
                  : 'bg-indigo-500 hover:bg-indigo-400 text-white'
              }`}
            >
              💝 Give Church Offering ₦25,000 (+4 Karma)
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
