import {
  Activity,
  CheckCircle2,
  FolderKanban,
  Layers,
  Moon,
  Pause,
  Play,
  Radio,
  Sun,
  X,
} from 'lucide-react';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { setActiveView, toggleTheme, type WorkspaceView } from '../store/projectsSlice';
import { wsClient } from '../services/wsClient';

interface SidebarProps {
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export function Sidebar({ mobileOpen, onCloseMobile }: SidebarProps) {
  const dispatch = useAppDispatch();
  const { items, activities, activeView, theme, wsStatus, simulationActive } =
    useAppSelector((state) => state.projects);

  const activeCount = items.filter(
    (p) => p.status === 'In Progress' || p.status === 'In Review' || p.status === 'At Risk',
  ).length;
  const completedCount = items.filter((p) => p.status === 'Completed').length;

  const navItems: Array<{
    id: WorkspaceView;
    label: string;
    count: number;
    icon: typeof FolderKanban;
  }> = [
    { id: 'all', label: 'All Projects', count: items.length, icon: FolderKanban },
    { id: 'active', label: 'Active Delivery', count: activeCount, icon: Layers },
    { id: 'completed', label: 'Completed', count: completedCount, icon: CheckCircle2 },
    { id: 'activity', label: 'Live Activity', count: activities.length, icon: Activity },
  ];

  const handleSelectView = (view: WorkspaceView) => {
    dispatch(setActiveView(view));
    onCloseMobile();
  };

  const wsLabel =
    wsStatus === 'connected'
      ? 'WebSocket Connected'
      : wsStatus === 'connecting'
        ? 'Connecting...'
        : 'Reconnecting...';

  const wsIndicatorColor =
    wsStatus === 'connected'
      ? 'bg-emerald-600'
      : wsStatus === 'connecting'
        ? 'bg-amber-500'
        : 'bg-rose-600';

  const sidebarContent = (
    <div className="flex h-full flex-col bg-white dark:bg-[#111723] border-r border-slate-200 dark:border-slate-800">
      <div className="flex h-16 items-center justify-between px-6 border-b border-slate-200 dark:border-slate-800">
        <a
          href="/"
          onClick={(e) => {
            e.preventDefault();
            handleSelectView('all');
          }}
          className="text-xl font-bold tracking-tight text-slate-900 dark:text-slate-50 whitespace-nowrap shrink-0"
          style={{ fontFamily: 'var(--font-display)' }}
        >
          Cadence
        </a>
        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Close navigation"
          className="lg:hidden inline-flex h-10 w-10 items-center justify-center rounded-lg text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <nav aria-label="Workspace navigation" className="flex-1 px-3 py-5 space-y-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeView === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleSelectView(item.id)}
              className={`w-full flex items-center justify-between px-3 py-2.5 text-sm font-medium rounded-xl transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${
                isActive
                  ? 'bg-slate-100 dark:bg-slate-800/80 text-slate-900 dark:text-slate-50'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/40 hover:text-slate-900 dark:hover:text-slate-100'
              }`}
            >
              <span className="flex items-center gap-2.5 whitespace-nowrap shrink-0">
                <Icon
                  className={`h-4 w-4 ${
                    isActive ? 'text-blue-600 dark:text-blue-400' : 'text-slate-400 dark:text-slate-500'
                  }`}
                  aria-hidden="true"
                />
                <span>{item.label}</span>
              </span>
              <span className="font-mono text-xs tabular-nums text-slate-500 dark:text-slate-400">
                {item.count}
              </span>
            </button>
          );
        })}
      </nav>

      <div className="p-4 border-t border-slate-200 dark:border-slate-800 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span
              className={`h-2 w-2 rounded-full ${wsIndicatorColor} ${
                wsStatus === 'connected' && simulationActive ? 'animate-pulse' : ''
              }`}
              aria-hidden="true"
            />
            <span className="text-xs font-medium text-slate-700 dark:text-slate-200 whitespace-nowrap">
              {wsLabel}
            </span>
          </div>
        </div>

        <p className="text-xs leading-relaxed text-slate-500 dark:text-slate-400">
          {simulationActive
            ? 'Live status updates stream automatically over WebSockets.'
            : 'Live status stream is paused. Manual edits still sync.'}
        </p>

        <div className="flex flex-col gap-2">
          <button
            type="button"
            onClick={() => wsClient.toggleSimulation(!simulationActive)}
            className="w-full inline-flex items-center justify-center gap-2 px-3 py-2 min-h-[40px] text-xs font-medium text-slate-700 dark:text-slate-200 bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/80 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
          >
            {simulationActive ? (
              <>
                <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Pause Live Stream</span>
              </>
            ) : (
              <>
                <Play className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Resume Live Stream</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => wsClient.triggerSimulation()}
            className="w-full inline-flex items-center justify-center gap-2 px-3 py-2 min-h-[40px] text-xs font-medium text-blue-700 dark:text-blue-300 bg-blue-50/70 dark:bg-blue-950/40 border border-blue-200/80 dark:border-blue-800/60 rounded-xl hover:bg-blue-100/70 dark:hover:bg-blue-900/40 transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
          >
            <Radio className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Push Status Update</span>
          </button>

          <button
            type="button"
            onClick={() => dispatch(toggleTheme())}
            className="w-full inline-flex items-center justify-center gap-2 px-3 py-2 min-h-[40px] text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/60 rounded-xl transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
          >
            {theme === 'dark' ? (
              <>
                <Sun className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Switch to Light Mode</span>
              </>
            ) : (
              <>
                <Moon className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Switch to Dark Mode</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden lg:block w-60 shrink-0">{sidebarContent}</aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-40 lg:hidden" role="dialog" aria-modal="true">
          <div
            className="fixed inset-0 bg-slate-900/45 transition-opacity"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative z-50 w-64 max-w-[80vw] h-full shadow-xl">
            {sidebarContent}
          </aside>
        </div>
      )}
    </>
  );
}
