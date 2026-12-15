import { io, Socket } from 'socket.io-client';
import { getLagosSectorId, shouldEmitTransformDelta } from './spatialSectors';
import { create } from 'zustand';
import type {
  CoopConductorActionPayload,
  CoopDriverSyncPayload,
  CoopRole,
  CoopRoomSnapshot,
  JoinCoopCrewAck,
  JoinCoopCrewPayload,
  JoinServerAck,
  JoinServerPayload,
  MultiplayerChatMessage,
  MultiplayerCompetitionMode,
  MultiplayerDirectSmsEvent,
  MultiplayerInteractionEvent,
  MultiplayerInteractionKind,
  MultiplayerPhoneCoopInviteEvent,
  MultiplayerPhoneTransferEvent,
  MultiplayerRoomSnapshot,
  MultiplayerServerSummary,
  PhoneLookupAck,
  PlayerTelemetryPayload,
  StopClaimedEvent,
} from '../../types/multiplayer';
import { useCoopMatchStore } from './coopMatchEngine';

interface MultiplayerStoreState {
  connected: boolean;
  connecting: boolean;
  connectionError: string | null;
  servers: MultiplayerServerSummary[];
  serversLoading: boolean;
  serversError: string | null;
  activeServerId: string | null;
  localPlayerId: string | null;
  roomSnapshot: MultiplayerRoomSnapshot | null;
  chatMessages: MultiplayerChatMessage[];
  interactions: MultiplayerInteractionEvent[];
  latestInteraction: MultiplayerInteractionEvent | null;
  latestStopClaimed: StopClaimedEvent | null;
  lastJoinError: string | null;
  connect: (force?: boolean) => Socket;
  refreshServers: () => Promise<void>;
  joinServer: (payload: JoinServerPayload) => Promise<JoinServerAck>;
  leaveServer: () => void;
  sendTelemetry: (payload: PlayerTelemetryPayload) => void;
  claimStopPassengers: (stopUid: string, count?: number) => void;
  dismissStopClaimed: () => void;
  setCompetitionMode: (mode: MultiplayerCompetitionMode) => void;
  startRace: (targetMeters?: number, mode?: MultiplayerCompetitionMode) => void;
  sendInteraction: (targetPlayerId: string, kind: MultiplayerInteractionKind, amountNaira?: number) => void;
  dismissLatestInteraction: () => void;
  sendChat: (text: string) => void;
  clearJoinError: () => void;
  coopSnapshot: CoopRoomSnapshot | null;
  coopCrewId: string | null;
  coopRole: CoopRole | null;
  fetchCoopState: (serverId?: string) => void;
  joinCoopCrew: (payload: JoinCoopCrewPayload) => Promise<JoinCoopCrewAck>;
  leaveCoopCrew: () => void;
  startCoopMatch: (serverId?: string) => void;
  sendCoopDriverSync: (payload: CoopDriverSyncPayload) => void;
  sendCoopConductorAction: (payload: Omit<CoopConductorActionPayload, 'eventId'>) => void;
  directSmsEvents: MultiplayerDirectSmsEvent[];
  incomingPhoneTransfers: MultiplayerPhoneTransferEvent[];
  incomingPhoneInvites: MultiplayerPhoneCoopInviteEvent[];
  lookupPlayerByPhone: (phoneNumber: string) => Promise<PhoneLookupAck>;
  sendDirectPhoneSms: (toPhone: string, fromPhone: string, fromName: string, text: string) => Promise<{ ok: boolean; error?: string }>;
  sendPhoneNairaTransfer: (toPhone: string, fromPhone: string, fromName: string, amountNaira: number) => Promise<{ ok: boolean; error?: string }>;
  sendPhoneCoopInvite: (toPhone: string, fromPhone: string, fromName: string, inviteKind: 'COOP_RUN' | 'LAGOS_SPACE') => Promise<{ ok: boolean; error?: string }>;
  consumeIncomingPhoneTransfer: (id: string) => void;
  consumeIncomingPhoneInvite: (id: string) => void;
}

let socketInstance: Socket | null = null;
let lastJoinPayload: JoinServerPayload | null = null;
let lastTelemetrySentAt = 0;
let lastSentX = 0;
let lastSentZ = 0;
let lastSentYaw = 0;
if (typeof document !== 'undefined') {
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible' && socketInstance && !socketInstance.connected && lastJoinPayload) {
      socketInstance.connect();
    }
  });
}
let lastCoopSyncSentAt = 0;

function mergeChatIdempotent(
  existing: MultiplayerChatMessage[],
  incoming: MultiplayerChatMessage[]
): MultiplayerChatMessage[] {
  const seen = new Set<string>();
  const out: MultiplayerChatMessage[] = [];
  for (const m of existing) {
    if (!seen.has(m.id)) {
      seen.add(m.id);
      out.push(m);
    }
  }
  for (const m of incoming) {
    if (!seen.has(m.id)) {
      seen.add(m.id);
      out.push(m);
    }
  }
  return out.slice(-50);
}

function formatSocketConnectError(err: unknown): string {
  const rawMsg =
    err && typeof err === 'object' && 'message' in err && typeof (err as { message?: unknown }).message === 'string'
      ? (err as { message: string }).message.trim()
      : '';
  if (!rawMsg) {
    return 'Unable to reach Lagos multiplayer server.';
  }
  if (rawMsg.toLowerCase() === 'server error') {
    return 'Multiplayer server is warming up or unavailable on this route. Tap Retry.';
  }
  return rawMsg;
}

export const useMultiplayerStore = create<MultiplayerStoreState>((set, get) => {
  const ensureSocket = (forceReconnect = false): Socket => {
    if (socketInstance) {
      if (socketInstance.connected) {
        return socketInstance;
      }
      if (forceReconnect) {
        try {
          socketInstance.removeAllListeners();
          socketInstance.disconnect();
        } catch {
          // ignore cleanup errors
        }
        socketInstance = null;
      } else {
        if (!socketInstance.active || get().connectionError) {
          set({ connecting: true, connectionError: null });
          socketInstance.connect();
        }
        return socketInstance;
      }
    }

    set({ connecting: true, connectionError: null });
    const socket = io({
      path: '/socket.io',
      transports: ['polling', 'websocket'],
      tryAllTransports: true,
      upgrade: true,
      rememberUpgrade: false,
      withCredentials: true,
      timeout: 15000,
      reconnection: true,
      reconnectionAttempts: Infinity,
      reconnectionDelay: 800,
      reconnectionDelayMax: 4000,
    });

    socket.on('connect', () => {
      lastTelemetrySentAt = 0;
      set({
        connected: true,
        connecting: false,
        connectionError: null,
        serversError: null,
        localPlayerId: socket.id || null,
      });
      socket.emit('servers:refresh');

      // Re-join active server automatically after transient reconnect
      const currentActive = get().activeServerId;
      if (currentActive && lastJoinPayload && lastJoinPayload.serverId === currentActive) {
        socket.emit('server:join', lastJoinPayload, (ack: JoinServerAck) => {
          if (ack?.ok && ack.snapshot) {
            set({
              activeServerId: ack.snapshot.server.id,
              localPlayerId: ack.playerId || socket.id || null,
              roomSnapshot: ack.snapshot,
              chatMessages: ack.snapshot.chat,
              lastJoinError: null,
            });
          }
        });
      }
    });

    socket.io.on('reconnect_attempt', () => {
      set({ connecting: true });
    });

    socket.on('disconnect', () => {
      set({ connected: false, connecting: false });
    });

    socket.on('connect_error', (err) => {
      set({
        connected: false,
        connecting: false,
        connectionError: formatSocketConnectError(err),
      });
      if (get().servers.length === 0) {
        void get().refreshServers();
      }
    });

    socket.on('servers:list', (list: MultiplayerServerSummary[]) => {
      if (Array.isArray(list)) {
        set({
          servers: list,
          serversLoading: false,
          serversError: null,
          connectionError: null,
        });
      }
    });

    socket.on('room:state', (snapshot: MultiplayerRoomSnapshot) => {
      if (!snapshot || !snapshot.server) return;
      if (get().activeServerId !== snapshot.server.id) return;
      set((prev) => ({
        roomSnapshot: snapshot,
        chatMessages: mergeChatIdempotent(prev.chatMessages, snapshot.chat || []),
      }));
    });

    socket.on('chat:message', (msg: MultiplayerChatMessage) => {
      if (!msg || !msg.id) return;
      if (get().activeServerId && msg.serverId !== get().activeServerId) return;
      set((prev) => ({
        chatMessages: mergeChatIdempotent(prev.chatMessages, [msg]),
      }));
    });

    socket.on('player:interaction', (event: MultiplayerInteractionEvent) => {
      if (!event || !event.id) return;
      if (get().activeServerId && event.serverId !== get().activeServerId) return;
      set((prev) => ({
        interactions: [...prev.interactions, event].slice(-25),
        latestInteraction: event,
      }));
    });

    socket.on('stop:claimed', (ev: StopClaimedEvent) => {
      if (!ev || !ev.stopUid) return;
      if (get().activeServerId && ev.serverId !== get().activeServerId) return;
      set({ latestStopClaimed: ev });
    });

    socket.on('coop:state', (coopSnap: CoopRoomSnapshot) => {
      if (!coopSnap) return;
      set({ coopSnapshot: coopSnap });
      const st = get();
      if (st.coopCrewId && st.coopRole) {
        const myCrew = coopSnap.crews.find((c) => c.crewId === st.coopCrewId);
        if (myCrew) {
          useCoopMatchStore.getState().setOnlineCoopSnapshot({
            snapshot: coopSnap,
            crewId: st.coopCrewId,
            role: st.coopRole,
            playerName:
              st.coopRole === 'DRIVER' ? myCrew.driverName : myCrew.conductorName,
          });
        }
      }
    });

    socket.on('phone:direct_sms', (ev: MultiplayerDirectSmsEvent) => {
      if (!ev || !ev.id) return;
      set((prev) => ({
        directSmsEvents: [...prev.directSmsEvents, ev].slice(-50),
      }));
    });

    socket.on('phone:transfer_naira', (ev: MultiplayerPhoneTransferEvent) => {
      if (!ev || !ev.id) return;
      set((prev) => ({
        incomingPhoneTransfers: [...prev.incomingPhoneTransfers, ev].slice(-20),
      }));
    });

    socket.on('phone:invite_coop', (ev: MultiplayerPhoneCoopInviteEvent) => {
      if (!ev || !ev.id) return;
      set((prev) => ({
        incomingPhoneInvites: [...prev.incomingPhoneInvites, ev].slice(-20),
      }));
    });

    socketInstance = socket;
    return socket;
  };

  return {
    connected: false,
    connecting: false,
    connectionError: null,
    servers: [],
    serversLoading: false,
    serversError: null,
    activeServerId: null,
    localPlayerId: null,
    roomSnapshot: null,
    chatMessages: [],
    interactions: [],
    latestInteraction: null,
    latestStopClaimed: null,
    lastJoinError: null,
    coopSnapshot: null,
    coopCrewId: null,
    coopRole: null,
    directSmsEvents: [],
    incomingPhoneTransfers: [],
    incomingPhoneInvites: [],

    connect: (force?: boolean) => ensureSocket(Boolean(force)),

    refreshServers: async () => {
      set({ serversLoading: true });
      let httpError: string | null = null;
      try {
        const res = await fetch('/api/multiplayer/servers', {
          credentials: 'include',
          cache: 'no-store',
        });
        const contentType = res.headers.get('content-type') || '';
        if (res.ok && contentType.includes('application/json')) {
          const data = await res.json();
          if (Array.isArray(data?.servers)) {
            set({
              servers: data.servers,
              serversLoading: false,
              serversError: null,
            });
            if (socketInstance?.connected) {
              socketInstance.emit('servers:refresh');
            }
            return;
          }
          httpError = 'Unexpected server directory format.';
        } else if (contentType.includes('text/html')) {
          httpError =
            'Live multiplayer backend did not respond (received HTML page instead of server list). Tap Retry or reload.';
        } else {
          httpError = `Unable to reach Lagos servers (HTTP ${res.status}). Tap Retry.`;
        }
      } catch {
        httpError = 'Network error while fetching Lagos servers. Check connection and tap Retry.';
      }

      if (socketInstance?.connected) {
        socketInstance.emit('servers:refresh');
        set({ serversLoading: false });
        return;
      }

      set((prev) => ({
        serversLoading: false,
        serversError: prev.servers.length === 0 ? httpError : null,
      }));
    },

    joinServer: (payload: JoinServerPayload) => {
      return new Promise<JoinServerAck>((resolve) => {
        let socket = ensureSocket(false);
        lastJoinPayload = payload;
        lastTelemetrySentAt = 0;
        set({ lastJoinError: null });

        let settled = false;
        const finish = (ack: JoinServerAck) => {
          if (settled) return;
          settled = true;
          resolve(ack);
        };

        const emitJoin = (activeSocket: Socket) => {
          const ackTimeout = window.setTimeout(() => {
            const errMsg = 'Multiplayer server did not respond in time. Tap Retry to reconnect.';
            set({ lastJoinError: errMsg, connecting: false });
            finish({ ok: false, error: errMsg });
          }, 10000);

          activeSocket.emit('server:join', payload, (ack: JoinServerAck) => {
            window.clearTimeout(ackTimeout);
            if (!ack || !ack.ok || !ack.snapshot) {
              const errMsg = ack?.error || 'Could not join server.';
              set({ lastJoinError: errMsg });
              finish({ ok: false, error: errMsg });
              return;
            }
            lastTelemetrySentAt = 0;
            set({
              connected: true,
              connecting: false,
              connectionError: null,
              serversError: null,
              activeServerId: ack.snapshot.server.id,
              localPlayerId: ack.playerId || activeSocket.id || null,
              roomSnapshot: ack.snapshot,
              chatMessages: ack.snapshot.chat || [],
              lastJoinError: null,
            });
            finish(ack);
          });
        };

        if (socket.connected) {
          emitJoin(socket);
        } else {
          socket = ensureSocket(true);

          const onConnectOnce = () => {
            window.clearTimeout(timeout);
            emitJoin(socket);
          };
          const timeout = window.setTimeout(() => {
            socket.off('connect', onConnectOnce);
            const lastErr = get().connectionError;
            const errMsg = lastErr
              ? `Unable to connect to Lagos multiplayer server (${lastErr}).`
              : 'Timed out connecting to Lagos multiplayer server. Tap Retry or check connection.';
            set({ lastJoinError: errMsg, connecting: false });
            finish({ ok: false, error: errMsg });
          }, 12000);

          socket.once('connect', onConnectOnce);
        }
      });
    },

    leaveServer: () => {
      lastJoinPayload = null;
      if (socketInstance?.connected) {
        socketInstance.emit('server:leave');
      }
      set({
        activeServerId: null,
        roomSnapshot: null,
        chatMessages: [],
        interactions: [],
        latestInteraction: null,
        latestStopClaimed: null,
        lastJoinError: null,
      });
    },

    sendTelemetry: (payload: PlayerTelemetryPayload) => {
      if (!socketInstance?.connected || !get().activeServerId) return;
      const now = performance.now();
      const shouldSend = shouldEmitTransformDelta({
        lastEmitAtMs: lastTelemetrySentAt,
        nowMs: now,
        speedMps: (payload.speedKmh || 0) / 3.6,
        lastX: lastSentX,
        lastZ: lastSentZ,
        lastYaw: lastSentYaw,
        curX: payload.laneOffset || 0,
        curZ: payload.distanceTraveled || 0,
        curYaw: payload.headingYaw || 0,
      });
      if (!shouldSend) return;
      lastTelemetrySentAt = now;
      lastSentX = payload.laneOffset || 0;
      lastSentZ = payload.distanceTraveled || 0;
      lastSentYaw = payload.headingYaw || 0;
      const sectorId = getLagosSectorId(lastSentX, lastSentZ);
      socketInstance.emit('player:update', { ...payload, sectorId });
    },

    claimStopPassengers: (stopUid: string, count: number = 1) => {
      if (!socketInstance?.connected || !get().activeServerId || !stopUid) return;
      socketInstance.emit('stop:claim', { stopUid, count });
    },

    dismissStopClaimed: () => set({ latestStopClaimed: null }),

    setCompetitionMode: (mode: MultiplayerCompetitionMode) => {
      if (!socketInstance?.connected || !get().activeServerId) return;
      socketInstance.emit('competition:mode', mode);
    },

    startRace: (targetMeters?: number, mode?: MultiplayerCompetitionMode) => {
      if (!socketInstance?.connected || !get().activeServerId) return;
      socketInstance.emit('race:start', { targetMeters, mode });
    },

    sendInteraction: (targetPlayerId: string, kind: MultiplayerInteractionKind, amountNaira?: number) => {
      if (!socketInstance?.connected || !get().activeServerId) return;
      socketInstance.emit('player:interact', { targetPlayerId, kind, amountNaira });
    },

    dismissLatestInteraction: () => set({ latestInteraction: null }),

    sendChat: (text: string) => {
      if (!socketInstance?.connected || !get().activeServerId) return;
      const clean = text.trim();
      if (!clean) return;
      socketInstance.emit('chat:send', { text: clean });
    },

    clearJoinError: () => set({ lastJoinError: null }),

    fetchCoopState: (serverId?: string) => {
      const sock = ensureSocket(false);
      if (sock.connected) {
        sock.emit('coop:get_state', { serverId: serverId || get().activeServerId || 'server-1' });
      }
    },

    joinCoopCrew: (payload: JoinCoopCrewPayload) => {
      return new Promise<JoinCoopCrewAck>((resolve) => {
        let socket = ensureSocket(false);
        let settled = false;
        const finish = (ack: JoinCoopCrewAck) => {
          if (settled) return;
          settled = true;
          resolve(ack);
        };

        const emitCoopJoin = (s: Socket) => {
          const timer = window.setTimeout(() => {
            finish({ ok: false, error: 'Timed out pairing with Co-Op crew.' });
          }, 9000);
          s.emit('coop:join_crew', payload, (ack: JoinCoopCrewAck) => {
            window.clearTimeout(timer);
            if (ack?.ok && ack.snapshot && ack.crewId && ack.role) {
              set({
                activeServerId: ack.snapshot.serverId,
                localPlayerId: ack.playerId || s.id || null,
                coopSnapshot: ack.snapshot,
                coopCrewId: ack.crewId,
                coopRole: ack.role,
              });
              useCoopMatchStore.getState().setOnlineCoopSnapshot({
                snapshot: ack.snapshot,
                crewId: ack.crewId,
                role: ack.role,
                playerName: payload.playerName,
              });
            }
            finish(ack || { ok: false, error: 'Unable to join Co-Op crew.' });
          });
        };

        if (socket.connected) {
          emitCoopJoin(socket);
        } else {
          socket = ensureSocket(true);
          const onConn = () => {
            window.clearTimeout(connTimer);
            emitCoopJoin(socket);
          };
          const connTimer = window.setTimeout(() => {
            socket.off('connect', onConn);
            finish({ ok: false, error: 'Offline or server unreachable.' });
          }, 7000);
          socket.once('connect', onConn);
        }
      });
    },

    leaveCoopCrew: () => {
      if (socketInstance?.connected) {
        socketInstance.emit('coop:leave_crew');
      }
      set({ coopCrewId: null, coopRole: null, coopSnapshot: null });
    },

    startCoopMatch: (serverId?: string) => {
      if (!socketInstance?.connected) return;
      socketInstance.emit('coop:start_match', { serverId: serverId || get().activeServerId || 'server-1' });
    },

    sendCoopDriverSync: (payload: CoopDriverSyncPayload) => {
      if (!socketInstance?.connected || !get().coopCrewId) return;
      const now = performance.now();
      if (now - lastCoopSyncSentAt < 85) return;
      lastCoopSyncSentAt = now;
      socketInstance.emit('coop:driver_sync', payload);
    },

    sendCoopConductorAction: (payload: Omit<CoopConductorActionPayload, 'eventId'>) => {
      if (!socketInstance?.connected) return;
      const eventId = `ce-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      socketInstance.emit('coop:conductor_action', { ...payload, eventId });
    },

    lookupPlayerByPhone: (phoneNumber: string) => {
      return new Promise<PhoneLookupAck>((resolve) => {
        const sock = ensureSocket(false);
        const runLookup = (s: Socket) => {
          const timer = window.setTimeout(() => {
            resolve({ ok: false, found: false, error: 'Directory lookup timed out.' });
          }, 5000);
          s.emit('phone:lookup', { phoneNumber }, (ack: PhoneLookupAck) => {
            window.clearTimeout(timer);
            resolve(ack || { ok: false, found: false });
          });
        };
        if (sock.connected) {
          runLookup(sock);
        } else {
          const onConn = () => {
            window.clearTimeout(connTimer);
            runLookup(sock);
          };
          const connTimer = window.setTimeout(() => {
            sock.off('connect', onConn);
            resolve({ ok: false, found: false, error: 'Offline: connect to Lagos Spaces or server first.' });
          }, 4000);
          sock.once('connect', onConn);
        }
      });
    },

    sendDirectPhoneSms: (toPhone: string, fromPhone: string, fromName: string, text: string) => {
      return new Promise<{ ok: boolean; error?: string }>((resolve) => {
        const sock = ensureSocket(false);
        if (!sock.connected) {
          resolve({ ok: false, error: 'Not connected to Lagos network.' });
          return;
        }
        sock.emit('phone:direct_sms', { toPhone, fromPhone, fromName, text }, (ack: { ok: boolean; error?: string }) => {
          resolve(ack || { ok: false, error: 'No response.' });
        });
      });
    },

    sendPhoneNairaTransfer: (toPhone: string, fromPhone: string, fromName: string, amountNaira: number) => {
      return new Promise<{ ok: boolean; error?: string }>((resolve) => {
        const sock = ensureSocket(false);
        if (!sock.connected) {
          resolve({ ok: false, error: 'Not connected to Lagos network.' });
          return;
        }
        sock.emit('phone:transfer_naira', { toPhone, fromPhone, fromName, amountNaira }, (ack: { ok: boolean; error?: string }) => {
          resolve(ack || { ok: false, error: 'Transfer failed.' });
        });
      });
    },

    sendPhoneCoopInvite: (toPhone: string, fromPhone: string, fromName: string, inviteKind: 'COOP_RUN' | 'LAGOS_SPACE') => {
      return new Promise<{ ok: boolean; error?: string }>((resolve) => {
        const sock = ensureSocket(false);
        if (!sock.connected) {
          resolve({ ok: false, error: 'Not connected to Lagos network.' });
          return;
        }
        sock.emit(
          'phone:invite_coop',
          { toPhone, fromPhone, fromName, inviteKind, serverId: get().activeServerId || 'server-1' },
          (ack: { ok: boolean; error?: string }) => {
            resolve(ack || { ok: false, error: 'Invite failed.' });
          }
        );
      });
    },

    consumeIncomingPhoneTransfer: (id: string) => {
      set((prev) => ({
        incomingPhoneTransfers: prev.incomingPhoneTransfers.filter((item) => item.id !== id),
      }));
    },

    consumeIncomingPhoneInvite: (id: string) => {
      set((prev) => ({
        incomingPhoneInvites: prev.incomingPhoneInvites.filter((item) => item.id !== id),
      }));
    },
  };
});
