/**
 * 2-Layer Online Architecture & Anti-Hang Spatial Networking Helpers
 * - Spatial sector rooms (never broadcast movement globally across all of Lagos)
 * - 12 Hz (83ms) transform emit throttle + idle suppression
 * - Smooth client-side linear interpolation + 20-entity visibility cap
 */

export type LagosSectorRoomId =
  | 'sector:mainland_north'
  | 'sector:oshodi'
  | 'sector:maryland_yaba'
  | 'sector:ojuelegba_surulere'
  | 'sector:3mb'
  | 'sector:ikoyi'
  | 'sector:vi_lekki'
  | 'sector:epe';

export const LAGOS_SPACES_AUDIO_ROOM = 'spaces:lagos_global_audio';
export const TRANSFORM_EMIT_INTERVAL_MS = 83; // ~12 Hz
export const MAX_NEARBY_REMOTE_ENTITIES = 20;
export const DB_BATCH_SAVE_INTERVAL_MS = 20_000;

export function getLagosSectorId(x: number, z: number): LagosSectorRoomId {
  if (x >= 40 && z >= 2100 && z <= 5550) return 'sector:3mb';
  if (z < 1400) return 'sector:mainland_north';
  if (z < 2600) return 'sector:oshodi';
  if (z < 4250) return 'sector:maryland_yaba';
  if (z < 5550) return 'sector:ojuelegba_surulere';
  if (z < 6450) return 'sector:ikoyi';
  if (z < 9400) return 'sector:vi_lekki';
  return 'sector:epe';
}

export function shouldEmitTransformDelta(params: {
  lastEmitAtMs: number;
  nowMs: number;
  speedMps: number;
  lastX: number;
  lastZ: number;
  lastYaw: number;
  curX: number;
  curZ: number;
  curYaw: number;
}): boolean {
  if (params.nowMs - params.lastEmitAtMs < TRANSFORM_EMIT_INTERVAL_MS) return false;
  const moved =
    Math.abs(params.curX - params.lastX) > 0.08 ||
    Math.abs(params.curZ - params.lastZ) > 0.08 ||
    Math.abs(params.curYaw - params.lastYaw) > 0.02;
  return Math.abs(params.speedMps) > 0.1 || moved;
}

export function lerpRemoteTransform(
  current: { x: number; z: number; yaw: number },
  target: { x: number; z: number; yaw: number },
  dt: number
): { x: number; z: number; yaw: number } {
  const alpha = Math.min(1, Math.max(0.05, dt * 12));
  return {
    x: current.x + (target.x - current.x) * alpha,
    z: current.z + (target.z - current.z) * alpha,
    yaw: current.yaw + (target.yaw - current.yaw) * alpha,
  };
}
