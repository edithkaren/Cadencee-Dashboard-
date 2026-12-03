import { useEffect, useRef, useState } from 'react';
import {
  Check,
  FileText,
  FolderPlus,
  ListPlus,
  RefreshCw,
  X,
  Zap,
} from 'lucide-react';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { setError, syncFromServer } from '../store/projectsSlice';
import { wsClient } from '../services/wsClient';
import type { ActivityEvent, Project } from '../types/project';

interface QuickActionsFabProps {
  onNewTask: () => void;
  onNewProject: () => void;
}

export function QuickActionsFab({
  onNewTask,
  onNewProject,
}: QuickActionsFabProps) {
  const dispatch = useAppDispatch();
  const { items } = useAppSelector((state) => state.projects);
  const [menuOpen, setMenuOpen] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const feedbackTimerRef = useRef<number | null>(null);

  const showFeedback = (message: string) => {
    setFeedback(message);
    if (feedbackTimerRef.current !== null) {
      window.clearTimeout(feedbackTimerRef.current);
    }
    feedbackTimerRef.current = window.setTimeout(() => {
      setFeedback(null);
      feedbackTimerRef.current = null;
    }, 3000);
  };

  useEffect(() => {
    return () => {
      if (feedbackTimerRef.current !== null) {
        window.clearTimeout(feedbackTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (!menuOpen) return;

    const handlePointerDown = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMenuOpen(false);
      }
    };

    document.addEventListener('mousedown', handlePointerDown);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [menuOpen]);

  const handleSyncData = async () => {
    setMenuOpen(false);
    setIsSyncing(true);
    try {
      const response = await fetch('/api/projects');
      if (!response.ok) {
        throw new Error(`Sync request failed (${response.status})`);
      }
      const data = (await response.json()) as {
        projects: Project[];
        activities: ActivityEvent[];
        simulationActive: boolean;
      };
      dispatch(syncFromServer(data));
      wsClient.connect();
      showFeedback(`Synced ${data.projects.length} projects`);
    } catch {
      dispatch(setError('Unable to sync portfolio data right now.'));
    } finally {
      setIsSyncing(false);
    }
  };

  const handleGenerateReport = () => {
    setMenuOpen(false);
    const totalProjects = items.length;
    const totalTasks = items.reduce((acc, p) => acc + p.metrics.tasksTotal, 0);
    const completedTasks = items.reduce((acc, p) => acc + p.metrics.tasksCompleted, 0);
    const avgProgress =
      totalProjects > 0
        ? Math.round(items.reduce((acc, p) => acc + p.metrics.progress, 0) / totalProjects)
        : 0;

    const statusCounts = items.reduce<Record<string, number>>((acc, p) => {
      acc[p.status] = (acc[p.status] ?? 0) + 1;
      return acc;
    }, {});

    const now = new Date();
    const dateStamp = now.toISOString().slice(0, 10);

    const lines: string[] = [
      `# Cadence Portfolio Report (${dateStamp})`,
      '',
      `Generated: ${now.toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short' })}`,
      '',
      '## Executive Summary',
      `- Total Projects: ${totalProjects}`,
      `- Average Completion: ${avgProgress}%`,
      `- Tasks Completed: ${completedTasks} / ${totalTasks}`,
      `- Status Breakdown: ${Object.entries(statusCounts)
        .map(([status, count]) => `${status} (${count})`)
        .join(' · ') || 'None'}`,
      '',
      '## Project Breakdown',
      '| Code | Project | Status | Lead | Progress | Tasks | Target Date |',
      '| --- | --- | --- | --- | --- | --- | --- |',
      ...items.map(
        (p) =>
          `| ${p.code} | ${p.name.replace(/\|/g, '/')} | ${p.status} | ${p.owner.replace(/\|/g, '/')} | ${p.metrics.progress}% | ${p.metrics.tasksCompleted}/${p.metrics.tasksTotal} | ${p.metrics.targetDate.slice(0, 10)} |`,
      ),
      '',
    ];

    const blob = new Blob([lines.join('\n')], { type: 'text/markdown;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `cadence-portfolio-report-${dateStamp}.md`;
    link.click();
    URL.revokeObjectURL(url);

    showFeedback('Report downloaded');
  };

  const handleOpenNewTask = () => {
    setMenuOpen(false);
    onNewTask();
  };

  const handleOpenNewProject = () => {
    setMenuOpen(false);
    onNewProject();
  };

  return (
    <div
      ref={containerRef}
      className="fixed bottom-5 right-5 z-30 flex flex-col items-end gap-2.5"
    >
      {feedback && !menuOpen && (
        <div
          role="status"
          aria-live="polite"
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-emerald-700 dark:text-emerald-300 bg-white dark:bg-[#111723] border border-emerald-200 dark:border-emerald-800/80 rounded-xl shadow-md"
        >
          <Check className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span className="whitespace-nowrap">{feedback}</span>
        </div>
      )}

      {menuOpen && (
        <div
          role="menu"
          aria-label="Quick actions"
          className="w-64 bg-white dark:bg-[#111723] border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xl p-1.5 flex flex-col gap-0.5"
        >
          <button
            type="button"
            role="menuitem"
            onClick={handleOpenNewTask}
            className="w-full flex items-center gap-3 px-3 py-2.5 min-h-[44px] rounded-xl text-left hover:bg-slate-50 dark:hover:bg-slate-800/70 transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-blue-600"
          >
            <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400">
              <ListPlus className="h-4 w-4" aria-hidden="true" />
            </span>
            <span className="min-w-0">
              <span className="block text-sm font-medium text-slate-900 dark:text-slate-100">
                New Task
              </span>
              <span className="block text-xs text-slate-500 dark:text-slate-400 truncate">
                Log work on any project
              </span>
            </span>
          </button>

          <button
            type="button"
            role="menuitem"
            onClick={handleOpenNewProject}
            className="w-full flex items-center gap-3 px-3 py-2.5 min-h-[44px] rounded-xl text-left hover:bg-slate-50 dark:hover:bg-slate-800/70 transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-blue-600"
          >
            <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
              <FolderPlus className="h-4 w-4" aria-hidden="true" />
            </span>
            <span className="min-w-0">
              <span className="block text-sm font-medium text-slate-900 dark:text-slate-100">
                New Project
              </span>
              <span className="block text-xs text-slate-500 dark:text-slate-400 truncate">
                Create a tracked workstream
              </span>
            </span>
          </button>

          <button
            type="button"
            role="menuitem"
            onClick={handleSyncData}
            disabled={isSyncing}
            className="w-full flex items-center gap-3 px-3 py-2.5 min-h-[44px] rounded-xl text-left hover:bg-slate-50 dark:hover:bg-slate-800/70 disabled:opacity-60 transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-blue-600"
          >
            <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
              <RefreshCw
                className={`h-4 w-4 ${isSyncing ? 'animate-spin' : ''}`}
                aria-hidden="true"
              />
            </span>
            <span className="min-w-0">
              <span className="block text-sm font-medium text-slate-900 dark:text-slate-100">
                Sync Data
              </span>
              <span className="block text-xs text-slate-500 dark:text-slate-400 truncate">
                Refresh state from server
              </span>
            </span>
          </button>

          <button
            type="button"
            role="menuitem"
            onClick={handleGenerateReport}
            className="w-full flex items-center gap-3 px-3 py-2.5 min-h-[44px] rounded-xl text-left hover:bg-slate-50 dark:hover:bg-slate-800/70 transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-blue-600"
          >
            <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
              <FileText className="h-4 w-4" aria-hidden="true" />
            </span>
            <span className="min-w-0">
              <span className="block text-sm font-medium text-slate-900 dark:text-slate-100">
                Generate Report
              </span>
              <span className="block text-xs text-slate-500 dark:text-slate-400 truncate">
                Download Markdown summary
              </span>
            </span>
          </button>
        </div>
      )}

      <button
        type="button"
        onClick={() => setMenuOpen((prev) => !prev)}
        aria-expanded={menuOpen}
        aria-haspopup="menu"
        aria-label={menuOpen ? 'Close quick actions menu' : 'Open quick actions menu'}
        className="inline-flex items-center gap-2 h-11 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium shadow-lg shadow-blue-600/20 dark:shadow-black/40 transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
      >
        {menuOpen ? (
          <X className="h-4 w-4 shrink-0" aria-hidden="true" />
        ) : (
          <Zap className="h-4 w-4 shrink-0" aria-hidden="true" />
        )}
        <span>Quick Actions</span>
      </button>
    </div>
  );
}
