import * as THREE from 'three';

export type AvatarPoseMode = 'STAND' | 'WALK' | 'SIT_RELAX' | 'SIT_TYPING' | 'LIE_BED' | 'RECLINE_LOUNGER';

export interface AvatarPoseTarget {
  mode: AvatarPoseMode;
  x: number;
  y: number;
  z: number;
  yaw: number;
  seatY?: number;
}

function lerpVal(cur: number, tgt: number, alpha: number): number {
  return cur + (tgt - cur) * alpha;
}

/**
 * Smoothly animates an articulated `buildStylizedHuman` rig (stored inside `avatarContainer`)
 * between walking, standing, sitting on chairs/sofas/stools, typing at a desk/laptop/PC,
 * reclining on a sun lounger, and lying supine on a bed or sleeping mat.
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
  const leftArm = human.userData.leftArm as THREE.Object3D | undefined;
  const rightArm = human.userData.rightArm as THREE.Object3D | undefined;
  const leftElbow = human.userData.leftElbow as THREE.Object3D | undefined;
  const rightElbow = human.userData.rightElbow as THREE.Object3D | undefined;
  const torso = human.userData.torso as THREE.Object3D | undefined;
  const head = human.userData.head as THREE.Object3D | undefined;
  const footRing = human.userData.footRing as THREE.Object3D | undefined;

  if (footRing) {
    footRing.visible = pose === 'STAND' || pose === 'WALK';
  }

  let targetHumanRotX = 0;
  let targetContainerY = floorY;
  let legLx = 0;
  let legRx = 0;
  let kneeLx = 0;
  let kneeRx = 0;
  let armLx = 0;
  let armRx = 0;
  let armLz = 0.055;
  let armRz = -0.055;
  let elbowLx = -0.16;
  let elbowRx = -0.16;
  let torsoRotX = 0;
  let headRotX = 0;

  if (pose === 'WALK') {
    const swing = Math.sin(t * 11) * 0.5;
    legLx = swing;
    legRx = -swing;
    kneeLx = Math.max(0, -swing * 0.55);
    kneeRx = Math.max(0, swing * 0.55);
    armLx = -swing * 0.7;
    armRx = swing * 0.7;
    elbowLx = -0.24;
    elbowRx = -0.24;
    targetContainerY = floorY + Math.abs(Math.sin(t * 11)) * 0.035;
  } else if (pose === 'SIT_RELAX' || pose === 'SIT_TYPING') {
    // Lower pelvis to cushion height (hipY is 0.85, bottom of pelvis ~0.78 below hip)
    targetContainerY = Math.max(floorY - 0.38 * scale, seatY - 0.77 * scale);
    legLx = -Math.PI / 2 + 0.08;
    legRx = -Math.PI / 2 + 0.08;
    kneeLx = Math.PI / 2 - 0.06;
    kneeRx = Math.PI / 2 - 0.06;
    if (pose === 'SIT_TYPING') {
      const typeWave = Math.sin(t * 13) * 0.055;
      armLx = -0.74 + typeWave;
      armRx = -0.74 - typeWave;
      armLz = 0.04;
      armRz = -0.04;
      elbowLx = -0.78;
      elbowRx = -0.78;
      torsoRotX = 0.06;
      headRotX = 0.14 + Math.sin(t * 2.1) * 0.03;
    } else {
      armLx = -0.42;
      armRx = -0.42;
      armLz = 0.11;
      armRz = -0.11;
      elbowLx = -0.78;
      elbowRx = -0.78;
      torsoRotX = -0.04;
      headRotX = Math.sin(t * 1.4) * 0.03;
    }
  } else if (pose === 'RECLINE_LOUNGER') {
    targetContainerY = seatY - 0.72 * scale;
    targetHumanRotX = -0.62; // Lean torso back onto lounger cushion
    legLx = -0.92;
    legRx = -0.92;
    kneeLx = 0.18;
    kneeRx = 0.18;
    armLx = -0.18;
    armRx = -0.18;
    armLz = 0.14;
    armRz = -0.14;
    elbowLx = -0.35;
    elbowRx = -0.35;
    headRotX = 0.22;
  } else if (pose === 'LIE_BED') {
    // Rotate -90 deg on X so head points toward -Z (pillow/headboard) and face looks up (+Y)
    targetHumanRotX = -Math.PI / 2;
    targetContainerY = bedTopY + 0.115 * scale;
    legLx = 0.04;
    legRx = -0.02;
    kneeLx = 0.06;
    kneeRx = 0.04;
    armLx = 0.08;
    armRx = 0.08;
    armLz = 0.16;
    armRz = -0.16;
    elbowLx = -0.12;
    elbowRx = -0.12;
    torsoRotX = Math.sin(t * 1.6) * 0.015; // Gentle breathing
    headRotX = -0.08;
  } else {
    // STAND idle breathing
    targetContainerY = floorY;
    const breath = Math.sin(t * 2.0) * 0.02;
    armLx = breath;
    armRx = -breath;
  }

  avatarContainer.position.y = lerpVal(avatarContainer.position.y, targetContainerY, alpha);
  human.rotation.x = lerpVal(human.rotation.x, targetHumanRotX, alpha);

  if (leftLeg) leftLeg.rotation.x = lerpVal(leftLeg.rotation.x, legLx, alpha);
  if (rightLeg) rightLeg.rotation.x = lerpVal(rightLeg.rotation.x, legRx, alpha);
  if (leftKnee) leftKnee.rotation.x = lerpVal(leftKnee.rotation.x, kneeLx, alpha);
  if (rightKnee) rightKnee.rotation.x = lerpVal(rightKnee.rotation.x, kneeRx, alpha);
  if (leftArm) {
    leftArm.rotation.x = lerpVal(leftArm.rotation.x, armLx, alpha);
    leftArm.rotation.z = lerpVal(leftArm.rotation.z, armLz, alpha);
  }
  if (rightArm) {
    rightArm.rotation.x = lerpVal(rightArm.rotation.x, armRx, alpha);
    rightArm.rotation.z = lerpVal(rightArm.rotation.z, armRz, alpha);
  }
  if (leftElbow) leftElbow.rotation.x = lerpVal(leftElbow.rotation.x, elbowLx, alpha);
  if (rightElbow) rightElbow.rotation.x = lerpVal(rightElbow.rotation.x, elbowRx, alpha);
  if (torso) torso.rotation.x = lerpVal(torso.rotation.x, torsoRotX, alpha);
  if (head) head.rotation.x = lerpVal(head.rotation.x, headRotX, alpha);
}
