import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { ActivityEvent, Project, ProjectStatus } from '../types/project';

export type SortOption = 'newest' | 'oldest' | 'name' | 'status';
export type WorkspaceView = 'all' | 'active' | 'completed' | 'activity';
export type LayoutMode = 'grid' | 'board' | 'list';
export type ThemeMode = 'light' | 'dark';
export type WsConnectionStatus = 'connecting' | 'connected' | 'disconnected';

export interface ProjectsState {
  items: Project[];
  activities: ActivityEvent[];
  searchQuery: string;
  statusFilter: 'All' | ProjectStatus;
  sortBy: SortOption;
  activeView: WorkspaceView;
  layoutMode: LayoutMode;
  theme: ThemeMode;
  selectedProjectId: string | null;
  wsStatus: WsConnectionStatus;
  simulationActive: boolean;
  lastUpdatedId: string | null;
  latestToast: ActivityEvent | null;
  isLoading: boolean;
  error: string | null;
}

const initialState: ProjectsState = {
  items: [],
  activities: [],
  searchQuery: '',
  statusFilter: 'All',
  sortBy: 'newest',
  activeView: 'all',
  layoutMode: 'grid',
  theme: 'light',
  selectedProjectId: null,
  wsStatus: 'connecting',
  simulationActive: true,
  lastUpdatedId: null,
  latestToast: null,
  isLoading: true,
  error: null,
};

const projectsSlice = createSlice({
  name: 'projects',
  initialState,
  reducers: {
    syncFromServer(
      state,
      action: PayloadAction<{
        projects: Project[];
        activities: ActivityEvent[];
        simulationActive: boolean;
      }>,
    ) {
      state.items = action.payload.projects;
      state.activities = action.payload.activities;
      state.simulationActive = action.payload.simulationActive;
      state.isLoading = false;
      state.error = null;
    },
    projectCreated(
      state,
      action: PayloadAction<{ project: Project; activity: ActivityEvent }>,
    ) {
      const exists = state.items.some((p) => p.id === action.payload.project.id);
      if (!exists) {
        state.items.unshift(action.payload.project);
      }
      if (!state.activities.some((a) => a.id === action.payload.activity.id)) {
        state.activities = [action.payload.activity, ...state.activities].slice(0, 40);
      }
      state.lastUpdatedId = action.payload.project.id;
    },
    projectUpdated(
      state,
      action: PayloadAction<{ project: Project; activity: ActivityEvent }>,
    ) {
      const index = state.items.findIndex((p) => p.id === action.payload.project.id);
      if (index !== -1) {
        state.items[index] = action.payload.project;
      } else {
        state.items.unshift(action.payload.project);
      }
      if (!state.activities.some((a) => a.id === action.payload.activity.id)) {
        state.activities = [action.payload.activity, ...state.activities].slice(0, 40);
      }
      state.lastUpdatedId = action.payload.project.id;
      if (action.payload.activity.source === 'websocket_stream') {
        state.latestToast = action.payload.activity;
      }
    },
    projectDeleted(
      state,
      action: PayloadAction<{ id: string; activity: ActivityEvent }>,
    ) {
      state.items = state.items.filter((p) => p.id !== action.payload.id);
      if (state.selectedProjectId === action.payload.id) {
        state.selectedProjectId = null;
      }
      if (!state.activities.some((a) => a.id === action.payload.activity.id)) {
        state.activities = [action.payload.activity, ...state.activities].slice(0, 40);
      }
    },
    setSearchQuery(state, action: PayloadAction<string>) {
      state.searchQuery = action.payload;
    },
    setStatusFilter(state, action: PayloadAction<'All' | ProjectStatus>) {
      state.statusFilter = action.payload;
    },
    setSortBy(state, action: PayloadAction<SortOption>) {
      state.sortBy = action.payload;
    },
    setActiveView(state, action: PayloadAction<WorkspaceView>) {
      state.activeView = action.payload;
      if (action.payload === 'completed') {
        state.statusFilter = 'Completed';
      } else if (action.payload === 'all') {
        state.statusFilter = 'All';
      }
    },
    setLayoutMode(state, action: PayloadAction<LayoutMode>) {
      state.layoutMode = action.payload;
    },
    setTheme(state, action: PayloadAction<ThemeMode>) {
      state.theme = action.payload;
    },
    toggleTheme(state) {
      state.theme = state.theme === 'light' ? 'dark' : 'light';
    },
    setSelectedProjectId(state, action: PayloadAction<string | null>) {
      state.selectedProjectId = action.payload;
    },
    setWsStatus(state, action: PayloadAction<WsConnectionStatus>) {
      state.wsStatus = action.payload;
    },
    setSimulationActive(state, action: PayloadAction<boolean>) {
      state.simulationActive = action.payload;
    },
    clearLastUpdated(state) {
      state.lastUpdatedId = null;
    },
    dismissToast(state) {
      state.latestToast = null;
    },
    setError(state, action: PayloadAction<string | null>) {
      state.error = action.payload;
      state.isLoading = false;
    },
  },
});

export const {
  syncFromServer,
  projectCreated,
  projectUpdated,
  projectDeleted,
  setSearchQuery,
  setStatusFilter,
  setSortBy,
  setActiveView,
  setLayoutMode,
  setTheme,
  toggleTheme,
  setSelectedProjectId,
  setWsStatus,
  setSimulationActive,
  clearLastUpdated,
  dismissToast,
  setError,
} = projectsSlice.actions;

export default projectsSlice.reducer;
