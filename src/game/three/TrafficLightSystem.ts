import * as THREE from 'three';

import { createSignboardTexture } from './textures';

export type TrafficLightState = 'GREEN' | 'YELLOW' | 'RED';
export type TrafficLightJunctionKind = 'INTERSECTION' | 'T_JUNCTION' | 'UTURN' | 'STREET_TURN';

export interface TrafficLightJunctionOptions {
  roadCenterX?: number;
  roadWidth?: number;
  junctionKind?: TrafficLightJunctionKind;
  turnSide?: 'RIGHT' | 'LEFT' | 'BOTH';
  hasLastwaOfficer?: boolean;
}

export interface TrafficLightJunction {
  id: string;
  name: string;
  worldZ: number;
  roadCenterX: number;
  roadWidth: number;
  junctionKind: TrafficLightJunctionKind;
  turnSide?: 'RIGHT' | 'LEFT' | 'BOTH';
  // Durations in seconds
  greenDuration: number;
  oppGreenDuration: number;
  yellowDuration: number;
  redDuration: number;
  allRedDuration: number;
  wasInRange?: boolean;
  // Dynamic state (+Z Southbound = state, -Z Northbound = oppState)
  timer: number;
  state: TrafficLightState;
  oppState: TrafficLightState;
  stopLineZ: number; // Stop line Z coordinate for vehicles heading in +Z
  oppStopLineZ: number; // Stop line Z coordinate for vehicles heading in -Z
  hasLastwaOfficer: boolean;
  // 3D Visual Meshes
  gantryGroup?: THREE.Group;
  redLens?: THREE.Mesh;
  yellowLens?: THREE.Mesh;
  greenLens?: THREE.Mesh;
  lastwaGroup?: THREE.Group;
  needsVisualSync?: boolean;
}

export interface TrafficLightTelemetry {
  hasLightAhead: boolean;
  junctionId: string;
  junctionName: string;
  junctionKind: TrafficLightJunctionKind;
  roadCenterX: number;
  state: TrafficLightState;
  timeRemainingSec: number;
  distanceToStopLineM: number;
  hasLastwaWatching?: boolean;
}

/**
 * TrafficLightSystem
 * Governs all signalized 4-way crossroads, T-junctions, street-turn mouths, and U-turn bays
 * along both the Lagos Mainland (x=0) and Victoria Island / Lekki (x=88) corridors.
 */
export class TrafficLightSystem {
  private junctions: Map<string, TrafficLightJunction> = new Map();
  private scene: THREE.Scene;

  // Shared Materials for Light Lenses
  private redOnMat: THREE.MeshBasicMaterial;
  private redOffMat: THREE.MeshBasicMaterial;
  private yellowOnMat: THREE.MeshBasicMaterial;
  private yellowOffMat: THREE.MeshBasicMaterial;
  private greenOnMat: THREE.MeshBasicMaterial;
  private greenOffMat: THREE.MeshBasicMaterial;
  private gantryMetalMat: THREE.MeshStandardMaterial;
  private hoodMat: THREE.MeshStandardMaterial;
  private stopLineMat: THREE.MeshBasicMaterial;
  private plaqueMaterials: Map<string, THREE.MeshStandardMaterial> = new Map();
  private plaqueTextures: THREE.Texture[] = [];

  private lastwaSkinMat: THREE.MeshStandardMaterial;
  private lastwaCreamMat: THREE.MeshStandardMaterial;
  private lastwaWineMat: THREE.MeshStandardMaterial;
  private lastwaShoeMat: THREE.MeshStandardMaterial;
  private lastwaVestMat: THREE.MeshBasicMaterial;
  private lastwaBadgeMat: THREE.MeshBasicMaterial;
  private lastwaBatonMat: THREE.MeshBasicMaterial;
  private lastwaConeMat: THREE.MeshStandardMaterial;
  private lastwaBeaconMat: THREE.MeshBasicMaterial;
  private lastwaPickupGlassMat: THREE.MeshStandardMaterial;
  private lastwaPickupRedMat: THREE.MeshBasicMaterial;
  private lastwaPickupBlueMat: THREE.MeshBasicMaterial;
  private elapsedSec: number = 0;

  constructor(scene: THREE.Scene) {
    this.scene = scene;

    this.redOnMat = new THREE.MeshBasicMaterial({ color: 0xff2b2b, side: THREE.DoubleSide, toneMapped: false });
    this.redOffMat = new THREE.MeshBasicMaterial({ color: 0x3b0d0d, side: THREE.DoubleSide });

    this.yellowOnMat = new THREE.MeshBasicMaterial({ color: 0xfde047, side: THREE.DoubleSide, toneMapped: false });
    this.yellowOffMat = new THREE.MeshBasicMaterial({ color: 0x3f2f0a, side: THREE.DoubleSide });

    this.greenOnMat = new THREE.MeshBasicMaterial({ color: 0x22ff66, side: THREE.DoubleSide, toneMapped: false });
    this.greenOffMat = new THREE.MeshBasicMaterial({ color: 0x063319, side: THREE.DoubleSide });

    this.gantryMetalMat = new THREE.MeshStandardMaterial({
      color: 0x475569,
      roughness: 0.6,
      metalness: 0.7,
    });

    this.hoodMat = new THREE.MeshStandardMaterial({
      color: 0x18181b,
      roughness: 0.75,
      side: THREE.DoubleSide,
    });

    this.stopLineMat = new THREE.MeshBasicMaterial({ color: 0xf8fafc });

    this.lastwaSkinMat = new THREE.MeshStandardMaterial({ color: 0x5c3a21, roughness: 0.72 });
    this.lastwaCreamMat = new THREE.MeshStandardMaterial({
      color: 0xfacc15,
      roughness: 0.48,
      emissive: 0x5c4200,
      emissiveIntensity: 0.28,
    });
    this.lastwaWineMat = new THREE.MeshStandardMaterial({
      color: 0x8b1d1d,
      roughness: 0.62,
      emissive: 0x260808,
      emissiveIntensity: 0.25,
    });
    this.lastwaShoeMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.5 });
    this.lastwaVestMat = new THREE.MeshBasicMaterial({ color: 0xecff3b, toneMapped: false });
    this.lastwaBadgeMat = new THREE.MeshBasicMaterial({ color: 0xfacc15, toneMapped: false });
    this.lastwaBatonMat = new THREE.MeshBasicMaterial({ color: 0xff4d1a, toneMapped: false });
    this.lastwaConeMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.45 });
    this.lastwaBeaconMat = new THREE.MeshBasicMaterial({ color: 0xfef08a, toneMapped: false });
    this.lastwaPickupGlassMat = new THREE.MeshStandardMaterial({
      color: 0x0f172a,
      roughness: 0.2,
      metalness: 0.65,
    });
    this.lastwaPickupRedMat = new THREE.MeshBasicMaterial({ color: 0xef4444, toneMapped: false });
    this.lastwaPickupBlueMat = new THREE.MeshBasicMaterial({ color: 0x3b82f6, toneMapped: false });
  }

  private getPlaqueMaterial(key: string, title: string, subtitle: string, bgColor: string): THREE.MeshStandardMaterial {
    const existing = this.plaqueMaterials.get(key);
    if (existing) return existing;
    const tex = createSignboardTexture(title, subtitle, bgColor);
    this.plaqueTextures.push(tex);
    const mat = new THREE.MeshStandardMaterial({
      map: tex,
      roughness: 0.35,
      emissive: 0x222222,
      emissiveIntensity: 0.25,
    });
    this.plaqueMaterials.set(key, mat);
    return mat;
  }

  /**
   * Registers a signalized junction, street turn, or U-turn bay along a road corridor
   */
  public registerJunction(
    id: string,
    name: string,
    worldZ: number,
    _greenDuration = 11,
    yellowDuration = 3,
    redDuration = 15,
    options?: TrafficLightJunctionOptions
  ): TrafficLightJunction {
    if (this.junctions.has(id)) {
      return this.junctions.get(id)!;
    }

    const roadCenterX = options?.roadCenterX ?? 0;
    const roadWidth = options?.roadWidth ?? 28;
    const junctionKind: TrafficLightJunctionKind = options?.junctionKind ?? 'INTERSECTION';
    let hash = 2166136261;
    const hashKey = `${id}:${Math.round(worldZ)}:${Math.round(roadCenterX)}`;
    for (let i = 0; i < hashKey.length; i++) {
      hash ^= hashKey.charCodeAt(i);
      hash = Math.imul(hash, 16777619);
    }
    const hU = hash >>> 0;
    const kindBaseGreen =
      junctionKind === 'INTERSECTION' ? 14 : junctionKind === 'UTURN' ? 10 : 12;
    const baseG = Math.max(8, Math.min(18, _greenDuration > 0 ? _greenDuration : kindBaseGreen));
    const effectiveGreen = baseG + (hU % 5); // 8..22s unique per junction
    const oppGreenDuration = Math.max(8, Math.min(20, (redDuration > 0 ? redDuration - 4 : baseG) + ((hU >>> 4) % 5)));
    const effectiveYellow = 2.5 + (((hU >>> 8) % 3) * 0.5); // 2.5s, 3.0s, or 3.5s
    const allRedDuration = 1.5; // Clear intersection/U-turn box before opposing direction turns green
    const totalCycle =
      effectiveGreen + effectiveYellow + allRedDuration + oppGreenDuration + effectiveYellow + allRedDuration;
    const phaseRatio = ((hU % 1000) / 1000 + 0.6180339887 * ((hU >>> 10) & 31)) % 1;
    const initialTimer = phaseRatio * totalCycle;
    const { fwdState, oppState } = this.computePhaseStates(
      initialTimer,
      effectiveGreen,
      oppGreenDuration,
      effectiveYellow,
      allRedDuration
    );

    const stopOffset = junctionKind === 'UTURN' ? 15.5 : 13.5;
    const junction: TrafficLightJunction = {
      id,
      name,
      worldZ,
      roadCenterX,
      roadWidth,
      junctionKind,
      turnSide: options?.turnSide,
      greenDuration: effectiveGreen,
      oppGreenDuration,
      yellowDuration: effectiveYellow,
      redDuration: oppGreenDuration + effectiveYellow + allRedDuration * 2,
      allRedDuration,
      timer: initialTimer,
      state: fwdState,
      oppState,
      stopLineZ: worldZ - stopOffset, // Stop line Z for +Z Southbound vehicles
      oppStopLineZ: worldZ + stopOffset, // Stop line Z for -Z Northbound vehicles
      hasLastwaOfficer: options?.hasLastwaOfficer ?? Math.random() < 0.3,
    };

    // Build 3D Traffic Light Overhanging Gantry + roadside LASTWA squad (2-3 officers + parked off-road pickup)
    const gantry = this.buildTrafficLightGantry(junction);
    junction.gantryGroup = gantry;
    const postGroup = new THREE.Group();
    const curbX = -(roadWidth * 0.5) + 0.65;
    let idHash = 0;
    for (let i = 0; i < id.length; i++) idHash = (idHash * 31 + id.charCodeAt(i)) | 0;
    const officerCount = Math.abs(idHash) % 2 === 0 ? 3 : 2;
    const armPivots: THREE.Object3D[] = [];
    const officerSpots = [
      { x: curbX, z: -1.9, rotY: Math.PI * 0.86 },
      { x: curbX - 1.35, z: -3.2, rotY: Math.PI * 0.94 },
      { x: curbX - 2.95, z: -1.4, rotY: Math.PI * 0.78 },
    ];
    for (let oi = 0; oi < officerCount; oi++) {
      const spot = officerSpots[oi];
      const officer = this.buildLastwaOfficerMesh();
      officer.position.set(spot.x, 0.04, spot.z);
      officer.rotation.y = spot.rotY;
      officer.scale.setScalar(1.22);
      postGroup.add(officer);
      if (officer.userData?.armPivot) {
        armPivots.push(officer.userData.armPivot as THREE.Object3D);
      }
    }
    const pickup = this.buildLastwaPickupMesh();
    pickup.position.set(curbX - 5.1, 0.04, -5.8);
    pickup.rotation.y = 0.14;
    postGroup.add(pickup);
    postGroup.userData.armPivots = armPivots;
    postGroup.visible = junction.hasLastwaOfficer;
    gantry.add(postGroup);
    junction.lastwaGroup = postGroup;

    this.updateVisuals(junction);
    this.scene.add(gantry);

    this.junctions.set(id, junction);
    return junction;
  }

  /**
   * Builds a 3D LASTWA Traffic Officer wearing golden yellow shirt + high-vis vest + wine trousers + glowing traffic baton + roadside cone
   */
  private buildLastwaOfficerMesh(): THREE.Group {
    const grp = new THREE.Group();

    // Boots & Wine Trousers
    [-0.11, 0.11].forEach((lx) => {
      const boot = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.12, 0.24), this.lastwaShoeMat);
      boot.position.set(lx, 0.06, 0.03);
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.075, 0.78, 8), this.lastwaWineMat);
      leg.position.set(lx, 0.48, 0);
      grp.add(boot, leg);
    });

    // Cream Uniform Shirt + Belt + High-Vis Reflective Vest Bands + Gold Chest Badge
    const torso = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.56, 0.25), this.lastwaCreamMat);
    torso.position.set(0, 1.13, 0);
    const belt = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.06, 0.26), this.lastwaShoeMat);
    belt.position.set(0, 0.87, 0);
    const vestBandF = new THREE.Mesh(new THREE.BoxGeometry(0.455, 0.09, 0.268), this.lastwaVestMat);
    vestBandF.position.set(0, 1.06, 0);
    const sash = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.57, 0.268), this.lastwaVestMat);
    sash.position.set(0.04, 1.13, 0);
    sash.rotation.z = 0.44;
    const badge = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 0.02), this.lastwaBadgeMat);
    badge.position.set(-0.11, 1.25, 0.135);
    grp.add(torso, belt, vestBandF, sash, badge);

    // Cream Left Arm
    const armL = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.055, 0.48, 8), this.lastwaCreamMat);
    armL.position.set(-0.28, 1.12, 0);
    const handL = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 8), this.lastwaSkinMat);
    handL.position.set(-0.28, 0.86, 0);
    grp.add(armL, handL);

    // Pivoting Right Arm holding Glowing Red-Orange LASTWA Traffic Wand
    const armPivot = new THREE.Group();
    armPivot.position.set(0.28, 1.34, 0.02);
    armPivot.rotation.x = -Math.PI * 0.42;
    const armR = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.055, 0.46, 8), this.lastwaCreamMat);
    armR.position.set(0, -0.22, 0);
    const handR = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 8), this.lastwaSkinMat);
    handR.position.set(0, -0.45, 0);
    const batonHandle = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.12, 8), this.lastwaShoeMat);
    batonHandle.rotation.x = Math.PI * 0.5;
    batonHandle.position.set(0, -0.46, 0.07);
    const batonGlow = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.34, 8), this.lastwaBatonMat);
    batonGlow.rotation.x = Math.PI * 0.5;
    batonGlow.position.set(0, -0.46, 0.28);
    armPivot.add(armR, handR, batonHandle, batonGlow);
    grp.add(armPivot);
    grp.userData.armPivot = armPivot;

    // Head & Wine Beret/Cap + Gold Crest
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.145, 12, 12), this.lastwaSkinMat);
    head.position.set(0, 1.56, 0);
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.15, 0.1, 12), this.lastwaWineMat);
    cap.position.set(0, 1.67, 0);
    const capCrest = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.05, 0.02), this.lastwaBadgeMat);
    capCrest.position.set(0, 1.68, 0.155);
    const visor = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.025, 0.12), this.lastwaWineMat);
    visor.position.set(0, 1.63, 0.13);
    grp.add(head, cap, capCrest, visor);

    // Roadside LASTWA Traffic Cone + Glowing Amber Beacon
    const coneBase = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.06, 0.42), this.lastwaWineMat);
    coneBase.position.set(0.62, 0.03, 0.24);
    const coneBody = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.19, 0.68, 10), this.lastwaConeMat);
    coneBody.position.set(0.62, 0.38, 0.24);
    const coneStripe = new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.145, 0.18, 10), this.lastwaVestMat);
    coneStripe.position.set(0.62, 0.4, 0.24);
    const coneBeacon = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 8), this.lastwaBeaconMat);
    coneBeacon.position.set(0.62, 0.75, 0.24);
    grp.add(coneBase, coneBody, coneStripe, coneBeacon);

    return grp;
  }

  /**
   * Builds a low-poly parked LASTWA golden-yellow & wine patrol pickup truck for off-road staging behind junction curbs.
   */
  private buildLastwaPickupMesh(): THREE.Group {
    const truck = new THREE.Group();
    const chassis = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.34, 4.7), this.lastwaShoeMat);
    chassis.position.set(0, 0.48, 0);
    const body = new THREE.Mesh(new THREE.BoxGeometry(1.86, 0.62, 4.5), this.lastwaCreamMat);
    body.position.set(0, 0.92, 0);
    const sideStripe = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.14, 4.46), this.lastwaWineMat);
    sideStripe.position.set(0, 0.86, 0);
    const cab = new THREE.Mesh(new THREE.BoxGeometry(1.72, 0.72, 1.85), this.lastwaCreamMat);
    cab.position.set(0, 1.56, 0.25);
    const windshield = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.5, 0.1), this.lastwaPickupGlassMat);
    windshield.position.set(0, 1.58, 1.16);
    const rearGlass = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.42, 0.1), this.lastwaPickupGlassMat);
    rearGlass.position.set(0, 1.58, -0.66);
    const roofBar = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.1, 0.22), this.lastwaWineMat);
    roofBar.position.set(0, 1.97, 0.35);
    const lightR = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.1, 0.16), this.lastwaPickupRedMat);
    lightR.position.set(-0.36, 2.04, 0.35);
    const lightB = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.1, 0.16), this.lastwaPickupBlueMat);
    lightB.position.set(0.36, 2.04, 0.35);
    const bedFloor = new THREE.Mesh(new THREE.BoxGeometry(1.58, 0.18, 1.95), this.lastwaWineMat);
    bedFloor.position.set(0, 1.21, -1.25);
    truck.add(chassis, body, sideStripe, cab, windshield, rearGlass, roofBar, lightR, lightB, bedFloor);

    const wheelGeo = new THREE.CylinderGeometry(0.36, 0.36, 0.28, 10);
    [
      [-0.95, 1.4],
      [0.95, 1.4],
      [-0.95, -1.35],
      [0.95, -1.35],
    ].forEach(([wx, wz]) => {
      const wheel = new THREE.Mesh(wheelGeo, this.lastwaShoeMat);
      wheel.rotation.z = Math.PI * 0.5;
      wheel.position.set(wx, 0.36, wz);
      truck.add(wheel);
    });
    return truck;
  }

  public rerollLastwaOfficers() {
    this.junctions.forEach((junction) => {
      junction.hasLastwaOfficer = Math.random() < 0.3;
      if (junction.lastwaGroup) {
        junction.lastwaGroup.visible = junction.hasLastwaOfficer;
      }
    });
  }

  public getJunctions(): TrafficLightJunction[] {
    return Array.from(this.junctions.values());
  }

  /**
   * Creates an overhead mast-arm / portal traffic light gantry scaled to roadWidth & centered at roadCenterX
   */
  private buildTrafficLightGantry(junction: TrafficLightJunction): THREE.Group {
    const group = new THREE.Group();
    const stopOffset = junction.worldZ - junction.stopLineZ; // 13.5 or 15.5
    group.position.set(junction.roadCenterX, 0, junction.worldZ - 12);

    const halfW = junction.roadWidth * 0.5;
    const isWideHighway = junction.roadWidth > 34;
    const poleHeight = isWideHighway ? 6.15 : 5.65;
    const isLagoonEastClamped = Math.abs(junction.roadCenterX) < 1 && junction.worldZ >= 1980;
    const mastXRight = isLagoonEastClamped ? Math.min(halfW + 1.4, 14.4) : halfW + 1.4;
    const mastXLeft = -(halfW + 1.4);

    // 1. Unified Twin-Pole Overhead Portal Gantry (28m, 44m, and 94m corridors)
    const mastPoleRight = new THREE.Mesh(
      new THREE.CylinderGeometry(0.18, 0.22, poleHeight, 12),
      this.gantryMetalMat
    );
    mastPoleRight.position.set(mastXRight, poleHeight / 2, 0);
    group.add(mastPoleRight);

    const mastPoleLeft = new THREE.Mesh(
      new THREE.CylinderGeometry(0.18, 0.22, poleHeight, 12),
      this.gantryMetalMat
    );
    mastPoleLeft.position.set(mastXLeft, poleHeight / 2, 0);
    group.add(mastPoleLeft);

    const portalSpan = Math.abs(mastXRight - mastXLeft) + 0.4;
    const mastBeam = new THREE.Mesh(
      new THREE.CylinderGeometry(0.14, 0.14, portalSpan, 10),
      this.gantryMetalMat
    );
    mastBeam.rotation.z = Math.PI / 2;
    mastBeam.position.set((mastXLeft + mastXRight) * 0.5, poleHeight - 0.18, 0);
    group.add(mastBeam);

    // 2. Traffic Light Signal Heads suspended over lanes
    const baseHeadXPositions =
      junction.roadWidth >= 70
        ? [28.0, 14.0, 0, -14.0, -28.0]
        : isWideHighway
          ? [17.5, 11.2, 4.8, -4.8, -11.2, -17.5]
          : [10.2, 5.2, -3.8, -9.8];
    const headXPositions = baseHeadXPositions.map((hx) =>
      Math.max(mastXLeft + 1.5, Math.min(mastXRight - 1.5, hx))
    );
    let primaryHead: THREE.Group | null = null;

    headXPositions.forEach((hx, idx) => {
      const headGroup = this.buildSignalHead();
      headGroup.position.set(hx, poleHeight - 0.95, 0);
      group.add(headGroup);
      if (idx === 0) {
        primaryHead = headGroup;
      }
    });

    // 3. Dedicated U-Turn or Street-Turn Plaque & Median/Turn-Mouth Signal Post
    if (junction.junctionKind === 'UTURN' || junction.junctionKind === 'STREET_TURN') {
      const isUturn = junction.junctionKind === 'UTURN';
      const plaqueKey = isUturn ? 'plaque:uturn' : `plaque:street:${junction.turnSide || 'BOTH'}`;
      const plaqueTitle = isUturn ? '↩ SIGNALIZED U-TURN BAY' : '↪ STREET TURN SIGNAL';
      const plaqueSub = isUturn ? 'OBEY RED LIGHT BEFORE CROSSING MEDIAN' : 'YIELD & FOLLOW SIGNAL INTO / OUT OF STREET';
      const plaqueColor = isUturn ? '#b45309' : '#047857';
      const plaqueMat = this.getPlaqueMaterial(plaqueKey, plaqueTitle, plaqueSub, plaqueColor);
      const plaque = new THREE.Mesh(new THREE.BoxGeometry(isWideHighway ? 11.5 : 8.5, 1.35, 0.24), plaqueMat);
      plaque.position.set(0, poleHeight + 0.55, 0);
      group.add(plaque);

      // Eye-level median / turn-island auxiliary signal post
      const postX = isUturn ? 0 : (junction.turnSide === 'LEFT' ? halfW + 0.8 : -(halfW + 0.8));
      const postZ = isUturn ? 12.0 : 0;
      const auxPost = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 3.2, 8), this.gantryMetalMat);
      auxPost.position.set(postX, 1.6, postZ);
      const auxHead = this.buildSignalHead();
      auxHead.scale.setScalar(0.82);
      auxHead.position.set(postX, 3.45, postZ);
      group.add(auxPost, auxHead);
    }

    // 4. White Solid Stop Lines across both carriageways (+Z stop line & -Z stop line)
    const carriageW = halfW - 0.8;
    const fwdStopLocalZ = 12 - stopOffset; // worldZ - stopOffset - (worldZ - 12) = 12 - stopOffset
    const oppStopLocalZ = 12 + stopOffset; // worldZ + stopOffset - (worldZ - 12) = 12 + stopOffset

    const stopLineFwd = new THREE.Mesh(new THREE.PlaneGeometry(carriageW, 0.85), this.stopLineMat);
    stopLineFwd.rotation.x = -Math.PI / 2;
    stopLineFwd.position.set(-halfW * 0.5, 0.046, fwdStopLocalZ);
    group.add(stopLineFwd);

    const stopLineOpp = new THREE.Mesh(new THREE.PlaneGeometry(carriageW, 0.85), this.stopLineMat);
    stopLineOpp.rotation.x = -Math.PI / 2;
    stopLineOpp.position.set(halfW * 0.5, 0.046, oppStopLocalZ);
    group.add(stopLineOpp);

    if (primaryHead) {
      junction.redLens = (primaryHead as any).userData?.redLens;
      junction.yellowLens = (primaryHead as any).userData?.yellowLens;
      junction.greenLens = (primaryHead as any).userData?.greenLens;
    }

    return group;
  }

  /**
   * Builds an individual 3-lens signal head (Red, Yellow, Green) visible from both directions
   */
  private buildSignalHead(): THREE.Group {
    const head = new THREE.Group();

    const housing = new THREE.Mesh(new THREE.BoxGeometry(0.68, 1.56, 0.44), this.hoodMat);
    head.add(housing);

    const lensRadius = 0.21;
    const lensYOffsets = [0.48, 0.0, -0.48];
    const lensesFront: THREE.Mesh[] = [];
    const lensesBack: THREE.Mesh[] = [];

    lensYOffsets.forEach((ly, i) => {
      const visorFront = new THREE.Mesh(
        new THREE.CylinderGeometry(0.23, 0.23, 0.18, 12, 1, true, -Math.PI / 2, Math.PI),
        this.hoodMat
      );
      visorFront.rotation.x = -Math.PI / 2;
      visorFront.position.set(0, ly + 0.02, -0.31);
      head.add(visorFront);

      const mat = i === 0 ? this.redOffMat : i === 1 ? this.yellowOffMat : this.greenOnMat;
      const lensFront = new THREE.Mesh(new THREE.CircleGeometry(lensRadius, 18), mat);
      lensFront.rotation.y = Math.PI;
      lensFront.position.set(0, ly, -0.235);
      head.add(lensFront);
      lensesFront.push(lensFront);

      const visorBack = new THREE.Mesh(
        new THREE.CylinderGeometry(0.23, 0.23, 0.18, 12, 1, true, -Math.PI / 2, Math.PI),
        this.hoodMat
      );
      visorBack.rotation.x = -Math.PI / 2;
      visorBack.position.set(0, ly + 0.02, 0.31);
      head.add(visorBack);

      const lensBack = new THREE.Mesh(new THREE.CircleGeometry(lensRadius, 18), mat);
      lensBack.position.set(0, ly, 0.235);
      head.add(lensBack);
      lensesBack.push(lensBack);
    });

    head.userData = {
      redLens: lensesFront[0],
      yellowLens: lensesFront[1],
      greenLens: lensesFront[2],
      redLensBack: lensesBack[0],
      yellowLensBack: lensesBack[1],
      greenLensBack: lensesBack[2],
    };

    return head;
  }

  private computePhaseStates(
    timer: number,
    greenDuration: number,
    oppGreenDuration: number,
    yellowDuration: number,
    allRedDuration: number
  ): {
    fwdState: TrafficLightState;
    oppState: TrafficLightState;
    cycleTime: number;
    totalCycle: number;
  } {
    const p1 = greenDuration;
    const p2 = p1 + yellowDuration;
    const p3 = p2 + allRedDuration;
    const p4 = p3 + oppGreenDuration;
    const p5 = p4 + yellowDuration;
    const totalCycle = p5 + allRedDuration;
    const cycleTime = ((timer % totalCycle) + totalCycle) % totalCycle;

    let fwdState: TrafficLightState = 'RED';
    let oppState: TrafficLightState = 'RED';

    if (cycleTime < p1) {
      fwdState = 'GREEN';
      oppState = 'RED';
    } else if (cycleTime < p2) {
      fwdState = 'YELLOW';
      oppState = 'RED';
    } else if (cycleTime < p3) {
      fwdState = 'RED';
      oppState = 'RED';
    } else if (cycleTime < p4) {
      fwdState = 'RED';
      oppState = 'GREEN';
    } else if (cycleTime < p5) {
      fwdState = 'RED';
      oppState = 'YELLOW';
    } else {
      fwdState = 'RED';
      oppState = 'RED';
    }

    return { fwdState, oppState, cycleTime, totalCycle };
  }

  public update(dt: number, playerZ?: number, visibleRange: number = 340) {
    this.elapsedSec += dt;
    const usePlayerCull = typeof playerZ === 'number' && Number.isFinite(playerZ);
    this.junctions.forEach((junction) => {
      junction.timer += dt;
      const { fwdState, oppState } = this.computePhaseStates(
        junction.timer,
        junction.greenDuration,
        junction.oppGreenDuration || junction.greenDuration,
        junction.yellowDuration,
        junction.allRedDuration
      );

      if (junction.state !== fwdState || junction.oppState !== oppState) {
        junction.state = fwdState;
        junction.oppState = oppState;
        junction.needsVisualSync = true;
      }

      const inRange = !usePlayerCull || Math.abs(junction.worldZ - (playerZ as number)) <= visibleRange;
      if (junction.gantryGroup) {
        junction.gantryGroup.visible = inRange;
      }
      if (!inRange) {
        junction.wasInRange = false;
        return;
      }

      if (!junction.wasInRange || junction.needsVisualSync) {
        this.updateVisuals(junction);
        junction.needsVisualSync = false;
        junction.wasInRange = true;
      }

      if (junction.hasLastwaOfficer && junction.lastwaGroup?.visible) {
        const armPivots = junction.lastwaGroup.userData?.armPivots as THREE.Object3D[] | undefined;
        const list = armPivots && armPivots.length > 0
          ? armPivots
          : junction.lastwaGroup.userData?.armPivot
            ? [junction.lastwaGroup.userData.armPivot as THREE.Object3D]
            : [];
        for (let ai = 0; ai < list.length; ai++) {
          const phase = ai * 1.15;
          list[ai].rotation.x =
            junction.state === 'RED' || junction.oppState === 'RED'
              ? -Math.PI * 0.56 + Math.sin(this.elapsedSec * 6.0 + phase) * 0.14
              : -Math.PI * 0.34 + Math.sin(this.elapsedSec * 3.0 + phase) * 0.22;
        }
      }
    });
  }

  private updateVisuals(junction: TrafficLightJunction) {
    if (!junction.gantryGroup) return;

    junction.gantryGroup.traverse((child: any) => {
      if (child.userData?.redLens && child.userData?.yellowLens && child.userData?.greenLens) {
        const { redLens, yellowLens, greenLens, redLensBack, yellowLensBack, greenLensBack } = child.userData;
        redLens.material = junction.state === 'RED' ? this.redOnMat : this.redOffMat;
        yellowLens.material = junction.state === 'YELLOW' ? this.yellowOnMat : this.yellowOffMat;
        greenLens.material = junction.state === 'GREEN' ? this.greenOnMat : this.greenOffMat;
        if (redLensBack) redLensBack.material = junction.oppState === 'RED' ? this.redOnMat : this.redOffMat;
        if (yellowLensBack) yellowLensBack.material = junction.oppState === 'YELLOW' ? this.yellowOnMat : this.yellowOffMat;
        if (greenLensBack) greenLensBack.material = junction.oppState === 'GREEN' ? this.greenOnMat : this.greenOffMat;
      }
    });
  }

  /**
   * Checks if an approaching NPC or player vehicle must stop for a red/amber light in its corridor
   */
  public getStoppingInstruction(
    vehicleZ: number,
    headingFwd = true,
    vehicleX?: number
  ): { mustStop: boolean; targetStopZ: number; junction: TrafficLightJunction | null } {
    let bestJunction: TrafficLightJunction | null = null;
    let bestDist = Infinity;
    let bestStopZ = 0;

    for (const junction of this.junctions.values()) {
      if (Math.abs(junction.worldZ - vehicleZ) > 95) continue;
      if (
        typeof vehicleX === 'number' &&
        Math.abs(vehicleX - junction.roadCenterX) > junction.roadWidth * 0.6 + 6
      ) {
        continue;
      }

      if (headingFwd) {
        const distToStopLine = junction.stopLineZ - vehicleZ;
        if (distToStopLine >= -1.8 && distToStopLine <= 50 && distToStopLine < bestDist) {
          if (junction.state === 'RED' || junction.state === 'YELLOW') {
            bestDist = distToStopLine;
            bestJunction = junction;
            bestStopZ = junction.stopLineZ - 2.0;
          }
        }
      } else {
        const oppStopLineZ = junction.oppStopLineZ ?? junction.worldZ + 13.5;
        const distToStopLine = vehicleZ - oppStopLineZ;
        if (distToStopLine >= -1.8 && distToStopLine <= 50 && distToStopLine < bestDist) {
          if (junction.oppState === 'RED' || junction.oppState === 'YELLOW') {
            bestDist = distToStopLine;
            bestJunction = junction;
            bestStopZ = oppStopLineZ + 2.0;
          }
        }
      }
    }

    if (bestJunction) {
      return {
        mustStop: true,
        targetStopZ: bestStopZ,
        junction: bestJunction,
      };
    }

    return { mustStop: false, targetStopZ: 0, junction: null };
  }

  /**
   * Retrieves telemetry for HUD display based on player corridor X, Z & facing direction
   */
  public getPlayerTelemetry(
    playerZ: number,
    playerHeadingFwd = true,
    playerX?: number
  ): TrafficLightTelemetry | null {
    let nearest: TrafficLightJunction | null = null;
    let nearestDist = Infinity;

    for (const junction of this.junctions.values()) {
      if (Math.abs(junction.worldZ - playerZ) > 120) continue;
      if (
        typeof playerX === 'number' &&
        Math.abs(playerX - junction.roadCenterX) > junction.roadWidth * 0.6 + 6
      ) {
        continue;
      }
      const stopZ = playerHeadingFwd ? junction.stopLineZ : (junction.oppStopLineZ ?? junction.worldZ + 13.5);
      const dist = playerHeadingFwd ? stopZ - playerZ : playerZ - stopZ;
      if (dist > -8 && dist < 85 && dist < nearestDist) {
        nearestDist = dist;
        nearest = junction;
      }
    }

    if (!nearest) return null;

    const oppGreen = nearest.oppGreenDuration ?? nearest.greenDuration;
    const { cycleTime, totalCycle } = this.computePhaseStates(
      nearest.timer,
      nearest.greenDuration,
      oppGreen,
      nearest.yellowDuration,
      nearest.allRedDuration
    );
    const activeState = playerHeadingFwd ? nearest.state : nearest.oppState;
    const p1 = nearest.greenDuration;
    const p2 = p1 + nearest.yellowDuration;
    const p3 = p2 + nearest.allRedDuration;
    const p4 = p3 + oppGreen;
    const p5 = p4 + nearest.yellowDuration;

    let timeRemaining = 0;
    if (playerHeadingFwd) {
      if (activeState === 'GREEN') {
        timeRemaining = Math.max(0, p1 - cycleTime);
      } else if (activeState === 'YELLOW') {
        timeRemaining = Math.max(0, p2 - cycleTime);
      } else {
        timeRemaining = Math.max(0, totalCycle - cycleTime);
      }
    } else {
      if (activeState === 'GREEN') {
        timeRemaining = Math.max(0, p4 - cycleTime);
      } else if (activeState === 'YELLOW') {
        timeRemaining = Math.max(0, p5 - cycleTime);
      } else {
        timeRemaining = cycleTime < p3 ? Math.max(0, p3 - cycleTime) : Math.max(0, totalCycle - cycleTime + p3);
      }
    }

    return {
      hasLightAhead: true,
      junctionId: nearest.id,
      junctionName: nearest.name,
      junctionKind: nearest.junctionKind,
      roadCenterX: nearest.roadCenterX,
      state: activeState,
      timeRemainingSec: Math.ceil(timeRemaining),
      distanceToStopLineM: Math.round(nearestDist),
      hasLastwaWatching: nearest.hasLastwaOfficer,
    };
  }

  public removeJunction(id: string) {
    const j = this.junctions.get(id);
    if (j) {
      if (j.gantryGroup) {
        this.scene.remove(j.gantryGroup);
        j.gantryGroup.traverse((obj: any) => {
          if (obj.isMesh && obj.geometry) {
            obj.geometry.dispose();
          }
        });
      }
      this.junctions.delete(id);
    }
  }

  public dispose() {
    Array.from(this.junctions.keys()).forEach((id) => this.removeJunction(id));
    this.junctions.clear();
    this.plaqueMaterials.forEach((m) => m.dispose());
    this.plaqueMaterials.clear();
    this.plaqueTextures.forEach((t) => t.dispose());
    this.plaqueTextures = [];
    this.redOnMat.dispose();
    this.redOffMat.dispose();
    this.yellowOnMat.dispose();
    this.yellowOffMat.dispose();
    this.greenOnMat.dispose();
    this.greenOffMat.dispose();
    this.gantryMetalMat.dispose();
    this.hoodMat.dispose();
    this.stopLineMat.dispose();
    this.lastwaSkinMat.dispose();
    this.lastwaCreamMat.dispose();
    this.lastwaWineMat.dispose();
    this.lastwaShoeMat.dispose();
    this.lastwaVestMat.dispose();
    this.lastwaBadgeMat.dispose();
    this.lastwaBatonMat.dispose();
    this.lastwaConeMat.dispose();
    this.lastwaBeaconMat.dispose();
    this.lastwaPickupGlassMat.dispose();
    this.lastwaPickupRedMat.dispose();
    this.lastwaPickupBlueMat.dispose();
  }
}
