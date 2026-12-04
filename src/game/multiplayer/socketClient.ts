import { io, Socket } from 'socket.io-client';
import { create } from 'zustand';
import type {
  JoinServerAck,
  JoinServerPayload,
  MultiplayerChatMessage,
  MultiplayerCompetitionMode,
  MultiplayerInteractionEvent,
  MultiplayerInteractionKind,
  MultiplayerRoomSnapshot,
  MultiplayerServerSummary,
  PlayerTelemetryPayload,
} from '../../types/multiplayer';

interface MultiplayerStoreState {
  connected: boolean;
  connecting: boolean;
  connectionError: string | null;
  servers: MultiplayerServerSummary[];
  activeServerId: string | null;
  localPlayerId: string | null;
  roomSnapshot: MultiplayerRoomSnapshot | null;
  chatMessages: MultiplayerChatMessage[];
  interactions: MultiplayerInteractionEvent[];
  latestInteraction: MultiplayerInteractionEvent | null;
  lastJoinError: string | null;
  connect: () => Socket;
  refreshServers: () => Promise<void>;
  joinServer: (payload: JoinServerPayload) => Promise<JoinServerAck>;
  leaveServer: () => void;
  sendTelemetry: (payload: PlayerTelemetryPayload) => void;
  setCompetitionMode: (mode: MultiplayerCompetitionMode) => void;
  startRace: (targetMeters?: number, mode?: MultiplayerCompetitionMode) => void;
  sendInteraction: (targetPlayerId: string, kind: MultiplayerInteractionKind, amountNaira?: number) => void;
  dismissLatestInteraction: () => void;
  sendChat: (text: string) => void;
  clearJoinError: () => void;
}

let socketInstance: Socket | null = null;
let lastJoinPayload: JoinServerPayload | null = null;
let lastTelemetrySentAt = 0;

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

export const useMultiplayerStore = create<MultiplayerStoreState>((set, get) => {
  const ensureSocket = (): Socket => {
    if (socketInstance) {
      if (!socketInstance.connected && !socketInstance.active) {
        set({ connecting: true, connectionError: null });
        socketInstance.connect();
      }
      return socketInstance;
    }

    set({ connecting: true, connectionError: null });
    const socket = io({
      path: '/socket.io',
      transports: ['polling', 'websocket'],
      upgrade: true,
      rememberUpgrade: false,
      timeout: 20000,
      reconnection: true,
      reconnectionAttempts: Infinity,
      reconnectionDelay: 1000,
      reconnectionDelayMax: 4000,
    });

    socket.on('connect', () => {
      lastTelemetrySentAt = 0;
      set({
        connected: true,
        connecting: false,
        connectionError: null,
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
        connectionError: err?.message || 'Unable to reach multiplayer server.',
      });
    });

    socket.on('servers:list', (list: MultiplayerServerSummary[]) => {
      if (Array.isArray(list)) {
        set({ servers: list });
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

    socketInstance = socket;
    return socket;
  };

  return {
    connected: false,
    connecting: false,
    connectionError: null,
    servers: [],
    activeServerId: null,
    localPlayerId: null,
    roomSnapshot: null,
    chatMessages: [],
    interactions: [],
    latestInteraction: null,
    lastJoinError: null,

    connect: () => ensureSocket(),

    refreshServers: async () => {
      try {
        const res = await fetch('/api/multiplayer/servers');
        if (res.ok) {
          const data = await res.json();
          if (Array.isArray(data?.servers)) {
            set({ servers: data.servers });
          }
        }
      } catch {
        // Fallback to socket refresh if connected
      }
      if (socketInstance?.connected) {
        socketInstance.emit('servers:refresh');
      }
    },

    joinServer: (payload: JoinServerPayload) => {
      return new Promise<JoinServerAck>((resolve) => {
        const socket = ensureSocket();
        lastJoinPayload = payload;
        lastTelemetrySentAt = 0;
        set({ lastJoinError: null });

        if (!socket.connected) {
          set({ connecting: true });
          socket.connect();
        }

        const emitJoin = () => {
          socket.emit('server:join', payload, (ack: JoinServerAck) => {
            if (!ack || !ack.ok || !ack.snapshot) {
              const errMsg = ack?.error || 'Could not join server.';
              set({ lastJoinError: errMsg });
              resolve({ ok: false, error: errMsg });
              return;
            }
            lastTelemetrySentAt = 0;
            set({
              connected: true,
              connecting: false,
              connectionError: null,
              activeServerId: ack.snapshot.server.id,
              localPlayerId: ack.playerId || socket.id || null,
              roomSnapshot: ack.snapshot,
              chatMessages: ack.snapshot.chat || [],
              lastJoinError: null,
            });
            resolve(ack);
          });
        };

        if (socket.connected) {
          emitJoin();
        } else {
          const timeout = window.setTimeout(() => {
            socket.off('connect', onConnectOnce);
            const errMsg = 'Timed out connecting to Lagos multiplayer server. Tap Retry or check connection.';
            set({ lastJoinError: errMsg, connecting: false });
            resolve({ ok: false, error: errMsg });
          }, 12000);
          const onConnectOnce = () => {
            window.clearTimeout(timeout);
            emitJoin();
          };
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
        lastJoinError: null,
      });
    },

    sendTelemetry: (payload: PlayerTelemetryPayload) => {
      if (!socketInstance?.connected || !get().activeServerId) return;
      const now = performance.now();
      if (now - lastTelemetrySentAt < 80) return;
      lastTelemetrySentAt = now;
      socketInstance.emit('player:update', payload);
    },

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
  };
});
