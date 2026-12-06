import * as THREE from 'three';

export type TrafficLightState = 'GREEN' | 'YELLOW' | 'RED';

export interface TrafficLightJunction {
  id: string;
  name: string;
  worldZ: number;
  // Durations in seconds
  greenDuration: number;
  yellowDuration: number;
  redDuration: number;
  allRedDuration: number;
  // Dynamic state
  timer: number;
  state: TrafficLightState;
  stopLineZ: number; // Stop line Z coordinate for vehicles heading in +Z
  hasLastmaOfficer: boolean;
  // 3D Visual Meshes
  gantryGroup?: THREE.Group;
  redLens?: THREE.Mesh;
  yellowLens?: THREE.Mesh;
  greenLens?: THREE.Mesh;
  lastmaGroup?: THREE.Group;
}

export interface TrafficLightTelemetry {
  hasLightAhead: boolean;
  junctionId: string;
  junctionName: string;
  state: TrafficLightState;
  timeRemainingSec: number;
  distanceToStopLineM: number;
  hasLastmaWatching?: boolean;
}

/**
 * TrafficLightSystem
 * Governs all signalized 4-way crossroads and T-junctions along the Lagos corridor.
 * Enforces strict stopping rules for AI traffic NPCs and displays live HUD telemetry.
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
  }

  /**
   * Registers a signalized junction along the road corridor
   */
  public registerJunction(
    id: string,
    name: string,
    worldZ: number,
    greenDuration = 16,
    yellowDuration = 3,
    redDuration = 14
  ): TrafficLightJunction {
    if (this.junctions.has(id)) {
      return this.junctions.get(id)!;
    }

    const totalCycle = greenDuration + yellowDuration + redDuration;
    const initialTimer = (Math.abs(worldZ) * 0.1) % totalCycle;
    let initialState: TrafficLightState = 'GREEN';
    if (initialTimer >= greenDuration + yellowDuration) {
      initialState = 'RED';
    } else if (initialTimer >= greenDuration) {
      initialState = 'YELLOW';
    }

    const junction: TrafficLightJunction = {
      id,
      name,
      worldZ,
      greenDuration,
      yellowDuration,
      redDuration,
      allRedDuration: 1.5,
      timer: initialTimer,
      state: initialState,
      stopLineZ: worldZ - 13.5, // 13.5m before junction center
      hasLastmaOfficer: Math.random() < 0.3, // 70-30 in favor of player (LASTMA occasionally stationed)
    };

    // Build 3D Traffic Light Overhanging Gantry + optional LASTMA Officer
    const gantry = this.buildTrafficLightGantry(junction);
    junction.gantryGroup = gantry;
    const officer = this.buildLastmaOfficerMesh();
    officer.position.set(-14.6, 0.3, -1.6);
    officer.rotation.y = Math.PI * 0.65;
    officer.visible = junction.hasLastmaOfficer;
    gantry.add(officer);
    junction.lastmaGroup = officer;

    this.updateVisuals(junction);
    this.scene.add(gantry);

    this.junctions.set(id, junction);
    return junction;
  }

  /**
   * Builds a 3D LASTMA Traffic Officer wearing cream top + wine trousers + wine cap
   */
  private buildLastmaOfficerMesh(): THREE.Group {
    const grp = new THREE.Group();
    const skinMat = new THREE.MeshStandardMaterial({ color: 0x5c3a21, roughness: 0.72 });
    const creamTopMat = new THREE.MeshStandardMaterial({ color: 0xf5ecd5, roughness: 0.65 });
    const wineTrouserMat = new THREE.MeshStandardMaterial({ color: 0x7f1d1d, roughness: 0.68 });
    const shoeMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.5 });
    const sashMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.45 });
    const badgeMat = new THREE.MeshBasicMaterial({ color: 0xfacc15 });

    // Boots & Wine Trousers
    [-0.11, 0.11].forEach((lx) => {
      const boot = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.12, 0.24), shoeMat);
      boot.position.set(lx, 0.06, 0.03);
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.075, 0.78, 8), wineTrouserMat);
      leg.position.set(lx, 0.48, 0);
      grp.add(boot, leg);
    });

    // Cream Uniform Shirt + Belt + White Reflective Sash + Gold Chest Badge
    const torso = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.56, 0.24), creamTopMat);
    torso.position.set(0, 1.13, 0);
    const belt = new THREE.Mesh(new THREE.BoxGeometry(0.43, 0.06, 0.25), shoeMat);
    belt.position.set(0, 0.87, 0);
    const sash = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.56, 0.255), sashMat);
    sash.position.set(0.05, 1.13, 0);
    sash.rotation.z = 0.45;
    const badge = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 0.02), badgeMat);
    badge.position.set(-0.1, 1.24, 0.13);
    grp.add(torso, belt, sash, badge);

    // Cream Short Sleeves + Forearms (Right hand raised in stop/watch gesture)
    const armL = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.055, 0.48, 8), creamTopMat);
    armL.position.set(-0.27, 1.12, 0);
    const handL = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 8), skinMat);
    handL.position.set(-0.27, 0.86, 0);

    const armR = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.055, 0.48, 8), creamTopMat);
    armR.position.set(0.28, 1.28, 0.14);
    armR.rotation.x = -Math.PI * 0.38;
    const handR = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 8), skinMat);
    handR.position.set(0.28, 1.46, 0.31);
    grp.add(armL, handL, armR, handR);

    // Head & Wine Beret/Cap
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.145, 12, 12), skinMat);
    head.position.set(0, 1.56, 0);
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.155, 0.15, 0.09, 12), wineTrouserMat);
    cap.position.set(0, 1.67, 0);
    const visor = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.025, 0.12), wineTrouserMat);
    visor.position.set(0, 1.63, 0.13);
    grp.add(head, cap, visor);

    return grp;
  }

  public rerollLastmaOfficers() {
    this.junctions.forEach((junction) => {
      junction.hasLastmaOfficer = Math.random() < 0.3;
      if (junction.lastmaGroup) {
        junction.lastmaGroup.visible = junction.hasLastmaOfficer;
      }
    });
  }

  public getJunctions(): TrafficLightJunction[] {
    return Array.from(this.junctions.values());
  }

  /**
   * Creates a realistic Nigerian overhead mast-arm traffic light gantry
   */
  private buildTrafficLightGantry(junction: TrafficLightJunction): THREE.Group {
    const group = new THREE.Group();
    group.position.set(0, 0, junction.worldZ - 12);

    // 1. Vertical Steel Pole on curb/sidewalk well outside the 28m road (x = 15.4m)
    const poleHeight = 5.45;
    const mastPole = new THREE.Mesh(
      new THREE.CylinderGeometry(0.18, 0.22, poleHeight, 12),
      this.gantryMetalMat
    );
    mastPole.position.set(15.4, poleHeight / 2, 0);
    group.add(mastPole);

    // 2. Horizontal Cantilever Mast-Arm extending over 28m two-way lanes (from X = 15.4 to X = -10.6)
    const armLength = 26.0;
    const mastArm = new THREE.Mesh(
      new THREE.CylinderGeometry(0.12, 0.16, armLength, 10),
      this.gantryMetalMat
    );
    mastArm.rotation.z = Math.PI / 2;
    mastArm.position.set(15.4 - armLength / 2, poleHeight - 0.18, 0);
    group.add(mastArm);

    // 3. Traffic Light Signal Heads suspended over both oncoming & outbound lanes (bottom clearance ~3.75m)
    const headXPositions = [10.2, 5.2, -3.8, -9.8];
    let primaryHead: THREE.Group | null = null;

    headXPositions.forEach((hx, idx) => {
      const headGroup = this.buildSignalHead();
      headGroup.position.set(hx, poleHeight - 0.95, 0);
      group.add(headGroup);

      if (idx === 0) {
        primaryHead = headGroup;
      }
    });

    // 4. White Solid Stop Line across the widened 28m expressway tarmac
    const stopLine = new THREE.Mesh(
      new THREE.PlaneGeometry(27.0, 0.8),
      this.stopLineMat
    );
    stopLine.rotation.x = -Math.PI / 2;
    stopLine.position.set(0, 0.045, -1.5);
    group.add(stopLine);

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

    // Dark Signal Housing Box
    const housing = new THREE.Mesh(new THREE.BoxGeometry(0.68, 1.56, 0.44), this.hoodMat);
    head.add(housing);

    // 3 Circular Lenses with top sun hoods on BOTH -Z (approaching +Z traffic) and +Z (oncoming -Z traffic)
    const lensRadius = 0.21;
    const lensYOffsets = [0.48, 0.0, -0.48]; // Red (top), Yellow (mid), Green (bot)

    const lensesFront: THREE.Mesh[] = [];
    const lensesBack: THREE.Mesh[] = [];

    lensYOffsets.forEach((ly, i) => {
      // Front (-Z) top arch visor hood + outward-facing lens (rotation.y = Math.PI -> normal faces -Z)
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

      // Rear (+Z) top arch visor hood + outward-facing lens (normal faces +Z)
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

  /**
   * Updates all traffic light cycles and visuals
   */
  public update(dt: number) {
    this.junctions.forEach((junction) => {
      junction.timer += dt;
      const totalCycle = junction.greenDuration + junction.yellowDuration + junction.redDuration;
      const cycleTime = junction.timer % totalCycle;

      let newState: TrafficLightState = 'GREEN';
      if (cycleTime < junction.greenDuration) {
        newState = 'GREEN';
      } else if (cycleTime < junction.greenDuration + junction.yellowDuration) {
        newState = 'YELLOW';
      } else {
        newState = 'RED';
      }

      if (junction.state !== newState) {
        junction.state = newState;
        this.updateVisuals(junction);
      }
    });
  }

  private updateVisuals(junction: TrafficLightJunction) {
    if (!junction.gantryGroup) return;

    junction.gantryGroup.traverse((child: any) => {
      if (child.userData?.redLens && child.userData?.yellowLens && child.userData?.greenLens) {
        const { redLens, yellowLens, greenLens, redLensBack, yellowLensBack, greenLensBack } = child.userData;
        const rMat = junction.state === 'RED' ? this.redOnMat : this.redOffMat;
        const yMat = junction.state === 'YELLOW' ? this.yellowOnMat : this.yellowOffMat;
        const gMat = junction.state === 'GREEN' ? this.greenOnMat : this.greenOffMat;
        redLens.material = rMat;
        yellowLens.material = yMat;
        greenLens.material = gMat;
        if (redLensBack) redLensBack.material = rMat;
        if (yellowLensBack) yellowLensBack.material = yMat;
        if (greenLensBack) greenLensBack.material = gMat;
      }
    });
  }

  /**
   * Checks if an approaching NPC or player vehicle must stop for a red/amber light
   * Returns: { mustStop: boolean, targetStopZ: number, junction: TrafficLightJunction | null }
   */
  public getStoppingInstruction(
    vehicleZ: number,
    headingFwd = true
  ): { mustStop: boolean; targetStopZ: number; junction: TrafficLightJunction | null } {
    for (const junction of this.junctions.values()) {
      if (headingFwd) {
        const distToStopLine = junction.stopLineZ - vehicleZ;
        if (distToStopLine >= -1.8 && distToStopLine <= 50) {
          if (junction.state === 'RED' || junction.state === 'YELLOW') {
            return {
              mustStop: true,
              targetStopZ: junction.stopLineZ - 2.0,
              junction,
            };
          }
        }
      } else {
        const oppStopLineZ = junction.worldZ - 10.5;
        const distToStopLine = vehicleZ - oppStopLineZ;
        if (distToStopLine >= -1.8 && distToStopLine <= 50) {
          if (junction.state === 'RED' || junction.state === 'YELLOW') {
            return {
              mustStop: true,
              targetStopZ: oppStopLineZ + 2.0,
              junction,
            };
          }
        }
      }
    }

    return { mustStop: false, targetStopZ: 0, junction: null };
  }

  /**
   * Retrieves telemetry for HUD display based on player position
   */
  public getPlayerTelemetry(playerZ: number): TrafficLightTelemetry | null {
    let nearest: TrafficLightJunction | null = null;
    let nearestDist = Infinity;

    for (const junction of this.junctions.values()) {
      const dist = junction.stopLineZ - playerZ;
      if (dist > -8 && dist < 85 && dist < nearestDist) {
        nearestDist = dist;
        nearest = junction;
      }
    }

    if (!nearest) return null;

    const totalCycle = nearest.greenDuration + nearest.yellowDuration + nearest.redDuration;
    const cycleTime = nearest.timer % totalCycle;
    let timeRemaining = 0;

    if (nearest.state === 'GREEN') {
      timeRemaining = Math.max(0, nearest.greenDuration - cycleTime);
    } else if (nearest.state === 'YELLOW') {
      timeRemaining = Math.max(0, nearest.greenDuration + nearest.yellowDuration - cycleTime);
    } else {
      timeRemaining = Math.max(0, totalCycle - cycleTime);
    }

    return {
      hasLightAhead: true,
      junctionId: nearest.id,
      junctionName: nearest.name,
      state: nearest.state,
      timeRemainingSec: Math.ceil(timeRemaining),
      distanceToStopLineM: Math.round(nearestDist),
      hasLastmaWatching: nearest.hasLastmaOfficer,
    };
  }

  /**
   * Safely clears junctions outside active range
   */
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
    this.redOnMat.dispose();
    this.redOffMat.dispose();
    this.yellowOnMat.dispose();
    this.yellowOffMat.dispose();
    this.greenOnMat.dispose();
    this.greenOffMat.dispose();
    this.gantryMetalMat.dispose();
    this.hoodMat.dispose();
    this.stopLineMat.dispose();
  }
}
