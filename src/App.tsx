import { useEffect, useState } from 'react';
import { Provider } from 'react-redux';
import { store } from './store/store';
import { useAppSelector } from './store/hooks';
import { wsClient } from './services/wsClient';
import { Sidebar } from './components/Sidebar';
import { TopBar } from './components/TopBar';
import { DashboardBento } from './components/DashboardBento';
import { TeamWorkloadWidget } from './components/TeamWorkloadWidget';
import { FilterToolbar } from './components/FilterToolbar';
import { ProjectGrid } from './components/ProjectGrid';
import { ProjectBoard } from './components/ProjectBoard';
import { ProjectTable } from './components/ProjectTable';
import { ActivityView } from './components/ActivityView';
import { ProjectDrawer } from './components/ProjectDrawer';
import { ProjectModal } from './components/ProjectModal';
import { NewTaskModal } from './components/NewTaskModal';
import { DeleteModal } from './components/DeleteModal';
import { LiveToast } from './components/LiveToast';
import { QuickActionsFab } from './components/QuickActionsFab';
import type { Project, ProjectInput } from './types/project';

function DashboardShell() {
  const { activeView, layoutMode, theme, error } = useAppSelector(
    (state) => state.projects,
  );
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [isProjectModalOpen, setIsProjectModalOpen] = useState(false);
  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<Project | null>(null);
  const [deletingProject, setDeletingProject] = useState<Project | null>(null);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
  }, [theme]);

  useEffect(() => {
    wsClient.connect();
    return () => {
      wsClient.disconnect();
    };
  }, []);

  const handleOpenAdd = () => {
    setEditingProject(null);
    setIsProjectModalOpen(true);
  };

  const handleOpenEdit = (project: Project) => {
    setEditingProject(project);
    setIsProjectModalOpen(true);
  };

  const handleProjectSubmit = (input: ProjectInput) => {
    if (editingProject) {
      wsClient.updateProject({ id: editingProject.id, ...input });
    } else {
      wsClient.createProject(input);
    }
  };

  const handleTaskSubmit = (payload: {
    projectId: string;
    title: string;
    completed: boolean;
  }) => {
    wsClient.addTask(payload);
  };

  const handleConfirmDelete = (projectId: string) => {
    wsClient.deleteProject(projectId);
  };

  return (
    <div className="min-h-screen flex bg-[#F6F7F9] dark:bg-[#0B0F17] text-slate-900 dark:text-slate-100 transition-colors duration-150">
      <Sidebar
        mobileOpen={mobileNavOpen}
        onCloseMobile={() => setMobileNavOpen(false)}
      />

      <div className="flex-1 flex flex-col min-w-0">
        <TopBar
          onOpenMobileNav={() => setMobileNavOpen(true)}
          onAddProject={handleOpenAdd}
        />

        <main className="flex-1 w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-6 pb-20 space-y-6">
          {error && (
            <div
              role="alert"
              className="px-4 py-3 text-sm text-rose-800 dark:text-rose-200 bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 rounded-xl"
            >
              {error}
            </div>
          )}

          <DashboardBento />

          {activeView !== 'activity' && <TeamWorkloadWidget />}

          {activeView === 'activity' ? (
            <ActivityView />
          ) : (
            <div className="space-y-4">
              <FilterToolbar />
              {layoutMode === 'grid' ? (
                <ProjectGrid
                  onAddProject={handleOpenAdd}
                  onEditProject={handleOpenEdit}
                  onDeleteProject={(project) => setDeletingProject(project)}
                />
              ) : layoutMode === 'board' ? (
                <ProjectBoard
                  onAddProject={handleOpenAdd}
                  onEditProject={handleOpenEdit}
                  onDeleteProject={(project) => setDeletingProject(project)}
                />
              ) : (
                <ProjectTable
                  onAddProject={handleOpenAdd}
                  onEditProject={handleOpenEdit}
                  onDeleteProject={(project) => setDeletingProject(project)}
                />
              )}
            </div>
          )}
        </main>
      </div>

      <ProjectDrawer
        onEditProject={handleOpenEdit}
        onDeleteProject={(project) => setDeletingProject(project)}
        suspendEscape={
          isProjectModalOpen || isTaskModalOpen || deletingProject !== null
        }
      />

      <ProjectModal
        isOpen={isProjectModalOpen}
        editingProject={editingProject}
        onClose={() => setIsProjectModalOpen(false)}
        onSubmit={handleProjectSubmit}
      />

      <NewTaskModal
        isOpen={isTaskModalOpen}
        onClose={() => setIsTaskModalOpen(false)}
        onSubmit={handleTaskSubmit}
      />

      <DeleteModal
        project={deletingProject}
        onClose={() => setDeletingProject(null)}
        onConfirm={handleConfirmDelete}
      />

      <LiveToast />

      <QuickActionsFab
        onNewTask={() => setIsTaskModalOpen(true)}
        onNewProject={handleOpenAdd}
      />
    </div>
  );
}

export default function App() {
  return (
    <Provider store={store}>
      <DashboardShell />
    </Provider>
  );
}
