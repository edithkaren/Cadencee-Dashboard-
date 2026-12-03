export type ProjectStatus =
  | 'Planning'
  | 'In Progress'
  | 'In Review'
  | 'Completed'
  | 'At Risk';

export interface TeamMember {
  id: string;
  name: string;
  role: string;
}

export interface ProjectMetrics {
  progress: number;
  tasksCompleted: number;
  tasksTotal: number;
  targetDate: string;
  openBlockers: number;
  velocity7d: number[];
}

export interface Project {
  id: string;
  code: string;
  name: string;
  description: string;
  owner: string;
  status: ProjectStatus;
  createdAt: string;
  updatedAt: string;
  metrics: ProjectMetrics;
  team: TeamMember[];
}

export interface ProjectInput {
  name: string;
  description: string;
  owner: string;
  status: ProjectStatus;
}

export interface ActivityEvent {
  id: string;
  projectId: string;
  projectName: string;
  projectCode: string;
  action: 'created' | 'updated' | 'status_changed' | 'deleted';
  fromStatus?: ProjectStatus;
  toStatus?: ProjectStatus;
  source: 'user' | 'websocket_stream';
  timestamp: string;
}

export type WsClientMessage =
  | { type: 'project:create'; payload: ProjectInput }
  | { type: 'project:update'; payload: Partial<ProjectInput> & { id: string } }
  | { type: 'project:add_task'; payload: { projectId: string; title: string; completed: boolean } }
  | { type: 'project:delete'; payload: { id: string } }
  | { type: 'simulation:toggle'; payload: { active: boolean } }
  | { type: 'simulation:trigger' };

export type WsServerMessage =
  | {
      type: 'projects:sync';
      payload: {
        projects: Project[];
        activities: ActivityEvent[];
        simulationActive: boolean;
      };
    }
  | {
      type: 'project:created';
      payload: {
        project: Project;
        activity: ActivityEvent;
      };
    }
  | {
      type: 'project:updated';
      payload: {
        project: Project;
        activity: ActivityEvent;
      };
    }
  | {
      type: 'project:deleted';
      payload: {
        id: string;
        activity: ActivityEvent;
      };
    }
  | {
      type: 'simulation:state';
      payload: {
        simulationActive: boolean;
      };
    }
  | {
      type: 'error';
      payload: {
        message: string;
      };
    };
