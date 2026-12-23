import * as THREE from 'three';

export type AvatarPoseMode =
  | 'STAND'
  | 'WALK'
  | 'RUN'
  | 'SIT_RELAX'
  | 'SIT_TYPING'
  | 'LIE_BED'
  | 'RECLINE_LOUNGER'
  | 'SWIMMING'
  | 'GEN_PULL';

export interface AvatarPoseTarget {
  mode: AvatarPoseMode;
  x: number;
  y: number;
  z: number;
  yaw: number;
  seatY?: number;
}

function damp(cur: number, tgt: number, alpha: number): number {
  return cur + (tgt - cur) * alpha;
}

/**
 * Smoothly animates an articulated `buildStylizedHuman` rig (stored inside `avatarContainer`)
 * between idle breathing, natural walking/running with knee + ankle articulation and hip sway,
 * sitting on chairs/sofas/stools, typing at a desk/laptop/PC, reclining, and lying supine on a bed.
 */
export function applyAvatarPose(
  avatarContainer: THREE.Object3D,
  human: THREE.Object3D | null | undefined,
  pose: AvatarPoseMode,
  t: number,
  dt: number,
  options?: {
    scale?: number;
    floorY?: number;
    seatY?: number;
    bedTopY?: number;
  }
): void {
  if (!human) return;
  const scale = options?.scale ?? 1.0;
  const floorY = options?.floorY ?? 0.04;
  const seatY = options?.seatY ?? 0.46;
  const bedTopY = options?.bedTopY ?? 0.68;

  const alpha = 1 - Math.exp(-12 * Math.max(0.001, dt));

  const leftLeg = human.userData.leftLeg as THREE.Object3D | undefined;
  const rightLeg = human.userData.rightLeg as THREE.Object3D | undefined;
  const leftKnee = human.userData.leftKnee as THREE.Object3D | undefined;
  const rightKnee = human.userData.rightKnee as THREE.Object3D | undefined;
  const leftAnkle = human.userData.leftAnkle as THREE.Object3D | undefined;
  const rightAnkle = human.userData.rightAnkle as THREE.Object3D | undefined;
  const leftArm = human.userData.leftArm as THREE.Object3D | undefined;
  const rightArm = human.userData.rightArm as THREE.Object3D | undefined;
  const leftElbow = human.userData.leftElbow as THREE.Object3D | undefined;
  const rightElbow = human.userData.rightElbow as THREE.Object3D | undefined;
  const torso = human.userData.torso as THREE.Object3D | undefined;
  const head = human.userData.head as THREE.Object3D | undefined;
  const footRing = human.userData.footRing as THREE.Object3D | undefined;
  const contactShadow = human.userData.contactShadow as THREE.Object3D | undefined;
  const isWoman = Boolean(human.userData.isWoman);

  if (footRing) {
    footRing.visible = pose === 'STAND' || pose === 'WALK' || pose === 'RUN';
  }
  if (contactShadow) {
    contactShadow.visible = pose !== 'LIE_BED' && pose !== 'SWIMMING';
  }

  let targetHumanRotX = 0;
  let targetContainerY = floorY;
  let legLx = 0;
  let legRx = 0;
  let legLz = 0;
  let legRz = 0;
  let kneeLx = 0;
  let kneeRx = 0;
  let ankleLx = 0;
  let ankleRx = 0;
  let armLx = 0;
  let armRx = 0;
  let armLz = isWoman ? -0.068 : -0.082;
  let armRz = isWoman ? 0.068 : 0.082;
  let elbowLx = -0.18;
  let elbowRx = -0.18;
  let torsoRotX = 0;
  let torsoRotY = 0;
  let torsoRotZ = 0;
  let headRotX = 0;
  let headRotY = 0;

  if (pose === 'WALK' || pose === 'RUN') {
    const isRun = pose === 'RUN';
    const freq = isRun ? 14.0 : 9.8;
    const phase = t * freq;
    const hipAmp = isRun ? 0.82 : 0.5;
    const swing = Math.sin(phase) * hipAmp;

    legLx = swing;
    legRx = -swing;
    // Knee flexes backward (+X) on the passing/recovery leg
    kneeLx = (isRun ? 0.08 : 0.03) + Math.max(0, -Math.cos(phase + 0.35)) * (isRun ? 1.1 : 0.62);
    kneeRx = (isRun ? 0.08 : 0.03) + Math.max(0, Math.cos(phase + 0.35)) * (isRun ? 1.1 : 0.62);
    // Natural heel-to-toe ankle lift & push-off
    ankleLx = Math.cos(phase) * (isRun ? 0.32 : 0.22);
    ankleRx = -Math.cos(phase) * (isRun ? 0.32 : 0.22);

    // Opposing arm swing with bent elbows pumping naturally during run
    const armRatio = isRun ? 0.94 : 0.72;
    armLx = -swing * armRatio;
    armRx = swing * armRatio;
    armLz = -(isRun ? 0.12 : 0.075);
    armRz = isRun ? 0.12 : 0.075;
    elbowLx = (isRun ? -1.05 : -0.24) - Math.max(0, Math.sin(phase)) * (isRun ? 0.44 : 0.26);
    elbowRx = (isRun ? -1.05 : -0.24) - Math.max(0, -Math.sin(phase)) * (isRun ? 0.44 : 0.26);

    const swayAmp = isWoman ? (isRun ? 0.055 : 0.044) : isRun ? 0.032 : 0.022;
    torsoRotX = isRun ? 0.2 : 0.045;
    torsoRotY = Math.sin(phase) * (isRun ? 0.12 : 0.07);
    torsoRotZ = Math.cos(phase) * swayAmp;
    headRotX = isRun ? -0.14 : -0.025;
    headRotY = -torsoRotY * 0.55;
    targetContainerY =
      floorY +
      (isRun
        ? Math.max(0, Math.cos(phase * 2)) * 0.042
        : Math.abs(Math.sin(phase)) * 0.028);
  } else if (pose === 'SIT_RELAX' || pose === 'SIT_TYPING') {
    targetContainerY = Math.max(floorY - 0.38 * scale, seatY - 0.77 * scale);
    legLx = -Math.PI / 2 + 0.08;
    legRx = -Math.PI / 2 + 0.08;
    kneeLx = Math.PI / 2 - 0.06;
    kneeRx = Math.PI / 2 - 0.06;
    if (pose === 'SIT_TYPING') {
      const typeWave = Math.sin(t * 13) * 0.055;
      armLx = -0.74 + typeWave;
      armRx = -0.74 - typeWave;
      armLz = -0.04;
      armRz = 0.04;
      elbowLx = -0.78;
      elbowRx = -0.78;
      torsoRotX = 0.06;
      headRotX = 0.14 + Math.sin(t * 2.1) * 0.03;
    } else {
      armLx = -0.42;
      armRx = -0.42;
      armLz = -0.11;
      armRz = 0.11;
      elbowLx = -0.78;
      elbowRx = -0.78;
      torsoRotX = -0.04;
      headRotX = Math.sin(t * 1.4) * 0.03;
    }
  } else if (pose === 'RECLINE_LOUNGER') {
    targetContainerY = seatY - 0.72 * scale;
    targetHumanRotX = -0.62;
    legLx = -0.92;
    legRx = -0.92;
    kneeLx = 0.18;
    kneeRx = 0.18;
    armLx = -0.18;
    armRx = -0.18;
    armLz = -0.14;
    armRz = 0.14;
    elbowLx = -0.35;
    elbowRx = -0.35;
    headRotX = 0.22;
  } else if (pose === 'SWIMMING') {
    // Horizontal prone freestyle swim with alternating arm strokes & flutter kicks
    targetHumanRotX = Math.PI / 2 - 0.14;
    targetContainerY = floorY - 0.28 * scale + Math.sin(t * 2.2) * 0.04;
    const stroke = t * 5.2;
    armLx = Math.sin(stroke) * 1.45 - 0.9;
    armRx = Math.sin(stroke + Math.PI) * 1.45 - 0.9;
    armLz = -0.32;
    armRz = 0.32;
    elbowLx = -0.35 - Math.max(0, Math.cos(stroke)) * 0.65;
    elbowRx = -0.35 - Math.max(0, Math.cos(stroke + Math.PI)) * 0.65;
    const kick = t * 11.5;
    legLx = Math.sin(kick) * 0.34;
    legRx = -Math.sin(kick) * 0.34;
    kneeLx = 0.16 + Math.max(0, -Math.sin(kick)) * 0.24;
    kneeRx = 0.16 + Math.max(0, Math.sin(kick)) * 0.24;
    torsoRotY = Math.sin(stroke) * 0.22;
    torsoRotZ = Math.cos(stroke) * 0.16;
    headRotX = -0.82;
    headRotY = Math.sin(stroke) * 0.18;
  } else if (pose === 'GEN_PULL') {
    // Crouching beside generator, pulling starter cord / flipping breaker switch
    targetContainerY = floorY - 0.08 * scale;
    const pullCycle = Math.sin(t * 9.5);
    torsoRotX = 0.48 + Math.max(0, -pullCycle) * 0.14;
    torsoRotY = pullCycle * 0.24;
    legLx = -0.35;
    legRx = -0.22;
    kneeLx = 0.52;
    kneeRx = 0.38;
    armLx = -0.78;
    armLz = -0.18;
    elbowLx = -0.45;
    armRx = -0.58 + pullCycle * 0.72;
    armRz = 0.22;
    elbowRx = -0.62 - Math.max(0, -pullCycle) * 0.85;
    headRotX = 0.28;
  } else if (pose === 'LIE_BED') {
    targetHumanRotX = -Math.PI / 2;
    targetContainerY = bedTopY + 0.115 * scale;
    legLx = 0.04;
    legRx = -0.02;
    kneeLx = 0.06;
    kneeRx = 0.04;
    armLx = 0.08;
    armRx = 0.08;
    armLz = -0.16;
    armRz = 0.16;
    elbowLx = -0.12;
    elbowRx = -0.12;
    torsoRotX = Math.sin(t * 1.6) * 0.018;
    headRotX = -0.08;
  } else {
    // STAND: relaxed breathing, subtle weight shift, gentle arm drift & micro head glance
    targetContainerY = floorY;
    const breath = Math.sin(t * 1.85);
    const weightShift = Math.sin(t * 0.72);
    torsoRotX = breath * 0.018;
    torsoRotZ = weightShift * (isWoman ? 0.028 : 0.018);
    legLz = -0.025 + weightShift * 0.014;
    legRz = 0.025 + weightShift * 0.014;
    armLx = -0.04 + breath * 0.022;
    armRx = -0.04 - breath * 0.022;
    armLz = -(isWoman ? 0.072 : 0.086) - breath * 0.012;
    armRz = (isWoman ? 0.072 : 0.086) + breath * 0.012;
    elbowLx = -0.2 - breath * 0.025;
    elbowRx = -0.2 - breath * 0.025;
    headRotX = breath * 0.016;
    headRotY = Math.sin(t * 0.45) * 0.095;
  }

  avatarContainer.position.y = damp(avatarContainer.position.y, targetContainerY, alpha);
  human.rotation.x = damp(human.rotation.x, targetHumanRotX, alpha);

  if (leftLeg) {
    leftLeg.rotation.x = damp(leftLeg.rotation.x, legLx, alpha);
    leftLeg.rotation.z = damp(leftLeg.rotation.z, legLz, alpha);
  }
  if (rightLeg) {
    rightLeg.rotation.x = damp(rightLeg.rotation.x, legRx, alpha);
    rightLeg.rotation.z = damp(rightLeg.rotation.z, legRz, alpha);
  }
  if (leftKnee) leftKnee.rotation.x = damp(leftKnee.rotation.x, kneeLx, alpha);
  if (rightKnee) rightKnee.rotation.x = damp(rightKnee.rotation.x, kneeRx, alpha);
  if (leftAnkle) leftAnkle.rotation.x = damp(leftAnkle.rotation.x, ankleLx, alpha);
  if (rightAnkle) rightAnkle.rotation.x = damp(rightAnkle.rotation.x, ankleRx, alpha);
  if (leftArm) {
    leftArm.rotation.x = damp(leftArm.rotation.x, armLx, alpha);
    leftArm.rotation.z = damp(leftArm.rotation.z, armLz, alpha);
  }
  if (rightArm) {
    rightArm.rotation.x = damp(rightArm.rotation.x, armRx, alpha);
    rightArm.rotation.z = damp(rightArm.rotation.z, armRz, alpha);
  }
  if (leftElbow) leftElbow.rotation.x = damp(leftElbow.rotation.x, elbowLx, alpha);
  if (rightElbow) rightElbow.rotation.x = damp(rightElbow.rotation.x, elbowRx, alpha);
  if (torso) {
    torso.rotation.x = damp(torso.rotation.x, torsoRotX, alpha);
    torso.rotation.y = damp(torso.rotation.y, torsoRotY, alpha);
    torso.rotation.z = damp(torso.rotation.z, torsoRotZ, alpha);
  }
  if (head) {
    head.rotation.x = damp(head.rotation.x, headRotX, alpha);
    head.rotation.y = damp(head.rotation.y, headRotY, alpha);
  }
}
