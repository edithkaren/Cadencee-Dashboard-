import 'dotenv/config';
import express from 'express';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { randomUUID } from 'node:crypto';
import { WebSocketServer, WebSocket } from 'ws';
import type {
  ActivityEvent,
  Project,
  ProjectStatus,
  WsClientMessage,
  WsServerMessage,
} from './src/types/project.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const VALID_STATUSES: ReadonlyArray<ProjectStatus> = [
  'Planning',
  'In Progress',
  'In Review',
  'Completed',
  'At Risk',
];

function isValidStatus(value: unknown): value is ProjectStatus {
  return typeof value === 'string' && VALID_STATUSES.includes(value as ProjectStatus);
}

let projectCounter = 109;

let projects: Project[] = [
  {
    id: 'prj-101',
    code: 'PRJ-101',
    name: 'Core Billing Ledger Migration',
    description: 'Zero-downtime transition from legacy invoicing jobs to event-sourced ledger entries.',
    owner: 'Elena Vance',
    status: 'In Progress',
    createdAt: '2026-10-14T09:30:00.000Z',
    updatedAt: '2026-11-29T16:40:00.000Z',
    metrics: {
      progress: 62,
      tasksCompleted: 15,
      tasksTotal: 24,
      targetDate: '2026-12-19T00:00:00.000Z',
      openBlockers: 0,
      velocity7d: [2, 3, 1, 4, 2, 5, 4],
    },
    team: [
      { id: 'tm-101-1', name: 'Elena Vance', role: 'Engineering Lead' },
      { id: 'tm-101-2', name: 'Arjun Mehta', role: 'Backend Engineer' },
      { id: 'tm-101-3', name: 'Claire Dubois', role: 'Data Reliability' },
      { id: 'tm-101-4', name: 'Samir Patel', role: 'QA Automation' },
    ],
  },
  {
    id: 'prj-102',
    code: 'PRJ-102',
    name: 'Customer Portal SSO Rollout',
    description: 'SAML 2.0 and OIDC enterprise identity provisioning across regional tenants.',
    owner: 'Marcus Chen',
    status: 'In Review',
    createdAt: '2026-10-22T14:15:00.000Z',
    updatedAt: '2026-11-30T08:12:00.000Z',
    metrics: {
      progress: 88,
      tasksCompleted: 14,
      tasksTotal: 16,
      targetDate: '2026-12-08T00:00:00.000Z',
      openBlockers: 0,
      velocity7d: [1, 2, 3, 3, 4, 5, 6],
    },
    team: [
      { id: 'tm-102-1', name: 'Marcus Chen', role: 'Security Architect' },
      { id: 'tm-102-2', name: 'Nora Lindholm', role: 'Frontend Engineer' },
      { id: 'tm-102-3', name: 'Toby Wright', role: 'Solutions Engineer' },
    ],
  },
  {
    id: 'prj-103',
    code: 'PRJ-103',
    name: 'Warehouse Telemetry Pipeline',
    description: 'Real-time ingestion and alerting for cold-chain environmental sensors.',
    owner: 'Priya Nair',
    status: 'At Risk',
    createdAt: '2026-11-02T11:00:00.000Z',
    updatedAt: '2026-11-30T10:05:00.000Z',
    metrics: {
      progress: 41,
      tasksCompleted: 9,
      tasksTotal: 22,
      targetDate: '2026-12-14T00:00:00.000Z',
      openBlockers: 2,
      velocity7d: [4, 3, 3, 2, 1, 1, 0],
    },
    team: [
      { id: 'tm-103-1', name: 'Priya Nair', role: 'Systems Lead' },
      { id: 'tm-103-2', name: 'Mateo Silva', role: 'IoT Firmware' },
      { id: 'tm-103-3', name: 'Arjun Mehta', role: 'Backend Engineer' },
    ],
  },
  {
    id: 'prj-104',
    code: 'PRJ-104',
    name: 'Q4 Design System Tokens',
    description: 'Unified spacing, typography, and accessible contrast tokens for web surfaces.',
    owner: 'Jonas Lindqvist',
    status: 'Completed',
    createdAt: '2026-09-28T08:45:00.000Z',
    updatedAt: '2026-11-24T17:20:00.000Z',
    metrics: {
      progress: 100,
      tasksCompleted: 18,
      tasksTotal: 18,
      targetDate: '2026-11-25T00:00:00.000Z',
      openBlockers: 0,
      velocity7d: [2, 4, 5, 4, 3, 2, 1],
    },
    team: [
      { id: 'tm-104-1', name: 'Jonas Lindqvist', role: 'Design Lead' },
      { id: 'tm-104-2', name: 'Maya Lin', role: 'UI Engineer' },
    ],
  },
  {
    id: 'prj-105',
    code: 'PRJ-105',
    name: 'API Gateway Rate Limiter',
    description: 'Distributed token-bucket throttling for high-volume partner integrations.',
    owner: 'Hannah Brooks',
    status: 'In Progress',
    createdAt: '2026-11-10T13:20:00.000Z',
    updatedAt: '2026-11-30T11:45:00.000Z',
    metrics: {
      progress: 55,
      tasksCompleted: 11,
      tasksTotal: 20,
      targetDate: '2026-12-22T00:00:00.000Z',
      openBlockers: 1,
      velocity7d: [1, 1, 2, 2, 3, 2, 4],
    },
    team: [
      { id: 'tm-105-1', name: 'Hannah Brooks', role: 'Staff Engineer' },
      { id: 'tm-105-2', name: 'Marcus Chen', role: 'Security Architect' },
      { id: 'tm-105-3', name: 'Samir Patel', role: 'QA Automation' },
    ],
  },
  {
    id: 'prj-106',
    code: 'PRJ-106',
    name: 'Automated Compliance Exports',
    description: 'Scheduled SOC 2 audit trail snapshots with signed verification digests.',
    owner: 'David Okafor',
    status: 'Planning',
    createdAt: '2026-11-18T10:10:00.000Z',
    updatedAt: '2026-11-27T15:30:00.000Z',
    metrics: {
      progress: 15,
      tasksCompleted: 2,
      tasksTotal: 14,
      targetDate: '2027-01-12T00:00:00.000Z',
      openBlockers: 0,
      velocity7d: [0, 0, 1, 0, 1, 1, 2],
    },
    team: [
      { id: 'tm-106-1', name: 'David Okafor', role: 'Compliance Lead' },
      { id: 'tm-106-2', name: 'Elena Vance', role: 'Engineering Lead' },
      { id: 'tm-106-3', name: 'Nora Lindholm', role: 'Frontend Engineer' },
    ],
  },
  {
    id: 'prj-107',
    code: 'PRJ-107',
    name: 'Mobile Offline Sync Engine',
    description: 'Conflict-free local queue persistence for field inspection checklists.',
    owner: 'Sofia Alvarez',
    status: 'In Progress',
    createdAt: '2026-11-21T16:00:00.000Z',
    updatedAt: '2026-11-30T09:50:00.000Z',
    metrics: {
      progress: 48,
      tasksCompleted: 12,
      tasksTotal: 25,
      targetDate: '2026-12-30T00:00:00.000Z',
      openBlockers: 0,
      velocity7d: [1, 3, 2, 4, 3, 4, 5],
    },
    team: [
      { id: 'tm-107-1', name: 'Sofia Alvarez', role: 'Mobile Lead' },
      { id: 'tm-107-2', name: 'Owen Gallagher', role: 'iOS Engineer' },
      { id: 'tm-107-3', name: 'Maya Lin', role: 'UI Engineer' },
    ],
  },
  {
    id: 'prj-108',
    code: 'PRJ-108',
    name: 'Partner Webhook Diagnostics',
    description: 'Delivery replay inspector and exponential retry metrics for webhook endpoints.',
    owner: 'Liam Gallagher',
    status: 'Completed',
    createdAt: '2026-10-05T12:05:00.000Z',
    updatedAt: '2026-11-19T14:00:00.000Z',
    metrics: {
      progress: 100,
      tasksCompleted: 12,
      tasksTotal: 12,
      targetDate: '2026-11-20T00:00:00.000Z',
      openBlockers: 0,
      velocity7d: [3, 4, 3, 2, 2, 1, 2],
    },
    team: [
      { id: 'tm-108-1', name: 'Liam Gallagher', role: 'Developer Experience' },
      { id: 'tm-108-2', name: 'Chloe Laurent', role: 'Frontend Engineer' },
    ],
  },
];

let activities: ActivityEvent[] = [
  {
    id: randomUUID(),
    projectId: 'prj-102',
    projectName: 'Customer Portal SSO Rollout',
    projectCode: 'PRJ-102',
    action: 'status_changed',
    fromStatus: 'In Progress',
    toStatus: 'In Review',
    source: 'websocket_stream',
    timestamp: '2026-11-30T08:12:00.000Z',
  },
  {
    id: randomUUID(),
    projectId: 'prj-103',
    projectName: 'Warehouse Telemetry Pipeline',
    projectCode: 'PRJ-103',
    action: 'status_changed',
    fromStatus: 'In Progress',
    toStatus: 'At Risk',
    source: 'websocket_stream',
    timestamp: '2026-11-30T10:05:00.000Z',
  },
];

let simulationActive = true;

function pushActivity(event: ActivityEvent) {
  activities = [event, ...activities].slice(0, 40);
}

function getNextSimulatedStatus(current: ProjectStatus): ProjectStatus {
  switch (current) {
    case 'Planning':
      return 'In Progress';
    case 'In Progress':
      return Math.random() < 0.2 ? 'At Risk' : 'In Review';
    case 'At Risk':
      return 'In Progress';
    case 'In Review':
      return 'Completed';
    case 'Completed':
      return 'In Review';
  }
}

function syncMetricsForStatus(
  current: Project['metrics'],
  nextStatus: ProjectStatus,
): Project['metrics'] {
  const { tasksTotal, velocity7d } = current;
  const nextVelocity = [...velocity7d];
  const lastIndex = nextVelocity.length - 1;
  if (lastIndex >= 0) {
    nextVelocity[lastIndex] =
      nextStatus === 'At Risk'
        ? Math.max(0, nextVelocity[lastIndex] - 1)
        : Math.min(9, nextVelocity[lastIndex] + 1);
  }

  switch (nextStatus) {
    case 'Planning':
      return {
        ...current,
        progress: 15,
        tasksCompleted: Math.min(tasksTotal, Math.max(1, Math.round(tasksTotal * 0.15))),
        openBlockers: 0,
        velocity7d: nextVelocity,
      };
    case 'In Progress':
      return {
        ...current,
        progress: 58,
        tasksCompleted: Math.min(tasksTotal, Math.round(tasksTotal * 0.58)),
        openBlockers: 0,
        velocity7d: nextVelocity,
      };
    case 'In Review':
      return {
        ...current,
        progress: 88,
        tasksCompleted: Math.min(tasksTotal, Math.round(tasksTotal * 0.88)),
        openBlockers: 0,
        velocity7d: nextVelocity,
      };
    case 'Completed':
      return {
        ...current,
        progress: 100,
        tasksCompleted: tasksTotal,
        openBlockers: 0,
        velocity7d: nextVelocity,
      };
    case 'At Risk':
      return {
        ...current,
        progress: Math.min(current.progress, 45),
        openBlockers: Math.max(1, current.openBlockers),
        velocity7d: nextVelocity,
      };
  }
}

function nextStatusFromCompletion(
  current: ProjectStatus,
  tasksCompleted: number,
  tasksTotal: number,
): ProjectStatus {
  if (tasksTotal > 0 && tasksCompleted >= tasksTotal && current !== 'Completed') {
    return 'Completed';
  }
  if (current === 'Completed' && tasksCompleted < tasksTotal) {
    return 'In Review';
  }
  return current;
}

async function startServer() {
  const app = express();
  app.use(express.json());

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, projectCount: projects.length, simulationActive });
  });

  app.get('/api/projects', (_req, res) => {
    res.json({ projects, activities, simulationActive });
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  const server = http.createServer(app);
  const wss = new WebSocketServer({ server, path: '/ws' });

  function broadcast(message: WsServerMessage) {
    const serialized = JSON.stringify(message);
    for (const client of wss.clients) {
      if (client.readyState === WebSocket.OPEN) {
        client.send(serialized);
      }
    }
  }

  function triggerSimulatedStatusUpdate() {
    if (projects.length === 0) return;

    const candidates = projects.filter((p) => p.status !== 'Completed');
    const pool = candidates.length > 0 ? candidates : projects;
    const target = pool[Math.floor(Math.random() * pool.length)];
    const nextStatus = getNextSimulatedStatus(target.status);

    if (nextStatus === target.status) return;

    const now = new Date().toISOString();
    const updated: Project = {
      ...target,
      status: nextStatus,
      updatedAt: now,
      metrics: syncMetricsForStatus(target.metrics, nextStatus),
    };

    projects = projects.map((p) => (p.id === updated.id ? updated : p));

    const activity: ActivityEvent = {
      id: randomUUID(),
      projectId: updated.id,
      projectName: updated.name,
      projectCode: updated.code,
      action: 'status_changed',
      fromStatus: target.status,
      toStatus: nextStatus,
      source: 'websocket_stream',
      timestamp: now,
    };
    pushActivity(activity);

    broadcast({
      type: 'project:updated',
      payload: { project: updated, activity },
    });
  }

  wss.on('connection', (ws) => {
    const syncPayload: WsServerMessage = {
      type: 'projects:sync',
      payload: { projects, activities, simulationActive },
    };
    ws.send(JSON.stringify(syncPayload));

    ws.on('message', (raw) => {
      let msg: WsClientMessage;
      try {
        msg = JSON.parse(raw.toString()) as WsClientMessage;
      } catch {
        ws.send(JSON.stringify({ type: 'error', payload: { message: 'Invalid JSON payload.' } }));
        return;
      }

      if (msg.type === 'project:create') {
        const name = typeof msg.payload?.name === 'string' ? msg.payload.name.trim() : '';
        if (!name || name.length > 120) {
          ws.send(
            JSON.stringify({
              type: 'error',
              payload: { message: 'Project name must be between 1 and 120 characters.' },
            }),
          );
          return;
        }
        const status: ProjectStatus = isValidStatus(msg.payload.status)
          ? msg.payload.status
          : 'Planning';
        const owner =
          typeof msg.payload.owner === 'string' && msg.payload.owner.trim()
            ? msg.payload.owner.trim().slice(0, 80)
            : 'Unassigned';
        const description =
          typeof msg.payload.description === 'string'
            ? msg.payload.description.trim().slice(0, 400)
            : '';

        const now = new Date().toISOString();
        const targetDate = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString();
        const code = `PRJ-${projectCounter++}`;
        const baseMetrics = syncMetricsForStatus(
          {
            progress: 15,
            tasksCompleted: 2,
            tasksTotal: 12,
            targetDate,
            openBlockers: 0,
            velocity7d: [0, 0, 0, 0, 1, 1, 2],
          },
          status,
        );
        const created: Project = {
          id: randomUUID(),
          code,
          name,
          description,
          owner,
          status,
          createdAt: now,
          updatedAt: now,
          metrics: baseMetrics,
          team: [{ id: randomUUID(), name: owner, role: 'Project Lead' }],
        };
        projects = [created, ...projects];

        const activity: ActivityEvent = {
          id: randomUUID(),
          projectId: created.id,
          projectName: created.name,
          projectCode: created.code,
          action: 'created',
          toStatus: created.status,
          source: 'user',
          timestamp: now,
        };
        pushActivity(activity);

        broadcast({
          type: 'project:created',
          payload: { project: created, activity },
        });
        return;
      }

      if (msg.type === 'project:update') {
        const targetId = msg.payload?.id;
        const existing = projects.find((p) => p.id === targetId);
        if (!existing) {
          ws.send(JSON.stringify({ type: 'error', payload: { message: 'Project not found.' } }));
          return;
        }

        const nextName =
          typeof msg.payload.name === 'string' ? msg.payload.name.trim() : existing.name;
        if (!nextName || nextName.length > 120) {
          ws.send(
            JSON.stringify({
              type: 'error',
              payload: { message: 'Project name must be between 1 and 120 characters.' },
            }),
          );
          return;
        }

        const nextStatus = isValidStatus(msg.payload.status)
          ? msg.payload.status
          : existing.status;
        const nextOwner =
          typeof msg.payload.owner === 'string'
            ? msg.payload.owner.trim().slice(0, 80) || 'Unassigned'
            : existing.owner;
        const nextDescription =
          typeof msg.payload.description === 'string'
            ? msg.payload.description.trim().slice(0, 400)
            : existing.description;

        const now = new Date().toISOString();
        const statusChanged = existing.status !== nextStatus;
        const updatedTeam =
          existing.team.length > 0 && existing.team[0].name === existing.owner
            ? [{ ...existing.team[0], name: nextOwner }, ...existing.team.slice(1)]
            : existing.team;
        const updated: Project = {
          ...existing,
          name: nextName,
          status: nextStatus,
          owner: nextOwner,
          description: nextDescription,
          updatedAt: now,
          metrics: statusChanged
            ? syncMetricsForStatus(existing.metrics, nextStatus)
            : existing.metrics,
          team: updatedTeam,
        };
        projects = projects.map((p) => (p.id === updated.id ? updated : p));

        const activity: ActivityEvent = {
          id: randomUUID(),
          projectId: updated.id,
          projectName: updated.name,
          projectCode: updated.code,
          action: statusChanged ? 'status_changed' : 'updated',
          fromStatus: statusChanged ? existing.status : undefined,
          toStatus: statusChanged ? updated.status : undefined,
          source: 'user',
          timestamp: now,
        };
        pushActivity(activity);

        broadcast({
          type: 'project:updated',
          payload: { project: updated, activity },
        });
        return;
      }

      if (msg.type === 'project:add_task') {
        const projectId = msg.payload?.projectId;
        const title = typeof msg.payload?.title === 'string' ? msg.payload.title.trim() : '';
        const completed = Boolean(msg.payload?.completed);

        const existing = projects.find((p) => p.id === projectId);
        if (!existing) {
          ws.send(JSON.stringify({ type: 'error', payload: { message: 'Project not found.' } }));
          return;
        }
        if (!title || title.length > 140) {
          ws.send(
            JSON.stringify({
              type: 'error',
              payload: { message: 'Task title must be between 1 and 140 characters.' },
            }),
          );
          return;
        }

        const nextTasksTotal = existing.metrics.tasksTotal + 1;
        const nextTasksCompleted = Math.min(
          nextTasksTotal,
          existing.metrics.tasksCompleted + (completed ? 1 : 0),
        );
        const nextProgress = Math.round((nextTasksCompleted / nextTasksTotal) * 100);
        const nextVelocity = [...existing.metrics.velocity7d];
        if (completed && nextVelocity.length > 0) {
          const lastIdx = nextVelocity.length - 1;
          nextVelocity[lastIdx] = Math.min(15, nextVelocity[lastIdx] + 1);
        }

        const nextStatus: ProjectStatus =
          existing.status === 'Planning' && nextTasksCompleted > 0
            ? 'In Progress'
            : nextStatusFromCompletion(existing.status, nextTasksCompleted, nextTasksTotal);

        const statusChanged = nextStatus !== existing.status;
        const now = new Date().toISOString();
        const updated: Project = {
          ...existing,
          status: nextStatus,
          updatedAt: now,
          metrics: {
            ...existing.metrics,
            tasksTotal: nextTasksTotal,
            tasksCompleted: nextTasksCompleted,
            progress: nextProgress,
            velocity7d: nextVelocity,
          },
        };
        projects = projects.map((p) => (p.id === updated.id ? updated : p));

        const activity: ActivityEvent = {
          id: randomUUID(),
          projectId: updated.id,
          projectName: updated.name,
          projectCode: updated.code,
          action: statusChanged ? 'status_changed' : 'updated',
          fromStatus: statusChanged ? existing.status : undefined,
          toStatus: statusChanged ? updated.status : undefined,
          source: 'user',
          timestamp: now,
        };
        pushActivity(activity);

        broadcast({
          type: 'project:updated',
          payload: { project: updated, activity },
        });
        return;
      }

      if (msg.type === 'project:delete') {
        const targetId = msg.payload?.id;
        const existing = projects.find((p) => p.id === targetId);
        if (!existing) {
          return;
        }
        projects = projects.filter((p) => p.id !== targetId);
        const now = new Date().toISOString();
        const activity: ActivityEvent = {
          id: randomUUID(),
          projectId: existing.id,
          projectName: existing.name,
          projectCode: existing.code,
          action: 'deleted',
          source: 'user',
          timestamp: now,
        };
        pushActivity(activity);

        broadcast({
          type: 'project:deleted',
          payload: { id: existing.id, activity },
        });
        return;
      }

      if (msg.type === 'simulation:toggle') {
        simulationActive = Boolean(msg.payload?.active);
        broadcast({
          type: 'simulation:state',
          payload: { simulationActive },
        });
        return;
      }

      if (msg.type === 'simulation:trigger') {
        triggerSimulatedStatusUpdate();
      }
    });
  });

  const SIMULATION_INTERVAL_MS = 8000;
  setInterval(() => {
    if (simulationActive && wss.clients.size > 0) {
      triggerSimulatedStatusUpdate();
    }
  }, SIMULATION_INTERVAL_MS);

  const port = Number(process.env.PORT) || 3000;
  server.listen(port, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${port}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
