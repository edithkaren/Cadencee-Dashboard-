import { store } from '../store/store';
import {
  clearLastUpdated,
  projectCreated,
  projectDeleted,
  projectUpdated,
  setError,
  setSimulationActive,
  setWsStatus,
  syncFromServer,
} from '../store/projectsSlice';
import type { ProjectInput, WsClientMessage, WsServerMessage } from '../types/project';

class ProjectWebSocketClient {
  private socket: WebSocket | null = null;
  private reconnectTimer: number | null = null;
  private highlightTimer: number | null = null;
  private reconnectAttempts = 0;
  private pendingQueue: WsClientMessage[] = [];
  private isManuallyClosed = false;

  connect() {
    if (
      this.socket &&
      (this.socket.readyState === WebSocket.OPEN ||
        this.socket.readyState === WebSocket.CONNECTING)
    ) {
      return;
    }

    this.isManuallyClosed = false;
    store.dispatch(setWsStatus('connecting'));

    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const wsUrl = `${protocol}//${window.location.host}/ws`;
    const ws = new WebSocket(wsUrl);
    this.socket = ws;

    ws.onopen = () => {
      this.reconnectAttempts = 0;
      store.dispatch(setWsStatus('connected'));
      store.dispatch(setError(null));

      while (this.pendingQueue.length > 0 && ws.readyState === WebSocket.OPEN) {
        const queued = this.pendingQueue.shift();
        if (queued) {
          ws.send(JSON.stringify(queued));
        }
      }
    };

    ws.onmessage = (event) => {
      try {
        const message = JSON.parse(event.data) as WsServerMessage;
        this.handleMessage(message);
      } catch {
        store.dispatch(setError('Received malformed update from server.'));
      }
    };

    ws.onclose = () => {
      this.socket = null;
      store.dispatch(setWsStatus('disconnected'));
      if (!this.isManuallyClosed) {
        this.scheduleReconnect();
      }
    };

    ws.onerror = () => {
      // onclose handles reconnection gracefully
    };
  }

  disconnect() {
    this.isManuallyClosed = true;
    if (this.reconnectTimer !== null) {
      window.clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }
    if (this.highlightTimer !== null) {
      window.clearTimeout(this.highlightTimer);
      this.highlightTimer = null;
    }
    if (this.socket) {
      this.socket.close();
      this.socket = null;
    }
  }

  private scheduleReconnect() {
    if (this.reconnectTimer !== null) return;
    const delay = Math.min(1000 * 2 ** this.reconnectAttempts, 8000);
    this.reconnectAttempts += 1;
    this.reconnectTimer = window.setTimeout(() => {
      this.reconnectTimer = null;
      this.connect();
    }, delay);
  }

  private scheduleHighlightClear() {
    if (this.highlightTimer !== null) {
      window.clearTimeout(this.highlightTimer);
    }
    this.highlightTimer = window.setTimeout(() => {
      store.dispatch(clearLastUpdated());
      this.highlightTimer = null;
    }, 1600);
  }

  private handleMessage(message: WsServerMessage) {
    switch (message.type) {
      case 'projects:sync':
        store.dispatch(syncFromServer(message.payload));
        break;
      case 'project:created':
        store.dispatch(projectCreated(message.payload));
        this.scheduleHighlightClear();
        break;
      case 'project:updated':
        store.dispatch(projectUpdated(message.payload));
        this.scheduleHighlightClear();
        break;
      case 'project:deleted':
        store.dispatch(projectDeleted(message.payload));
        break;
      case 'simulation:state':
        store.dispatch(setSimulationActive(message.payload.simulationActive));
        break;
      case 'error':
        store.dispatch(setError(message.payload.message));
        break;
    }
  }

  private send(message: WsClientMessage) {
    if (this.socket && this.socket.readyState === WebSocket.OPEN) {
      this.socket.send(JSON.stringify(message));
    } else {
      this.pendingQueue.push(message);
      this.connect();
    }
  }

  createProject(payload: ProjectInput) {
    this.send({ type: 'project:create', payload });
  }

  updateProject(payload: Partial<ProjectInput> & { id: string }) {
    this.send({ type: 'project:update', payload });
  }

  addTask(payload: { projectId: string; title: string; completed: boolean }) {
    this.send({ type: 'project:add_task', payload });
  }

  deleteProject(id: string) {
    this.send({ type: 'project:delete', payload: { id } });
  }

  toggleSimulation(active: boolean) {
    this.send({ type: 'simulation:toggle', payload: { active } });
  }

  triggerSimulation() {
    this.send({ type: 'simulation:trigger' });
  }
}

export const wsClient = new ProjectWebSocketClient();
