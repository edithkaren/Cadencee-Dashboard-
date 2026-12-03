import { useEffect } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { Pencil, Trash2, X } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { setSelectedProjectId } from '../store/projectsSlice';
import { wsClient } from '../services/wsClient';
import type { Project, ProjectStatus } from '../types/project';
import {
  formatRelativeTime,
  formatShortDate,
  getInitials,
  getStatusBarClass,
  getStatusTextClass,
  PROJECT_STATUSES,
} from '../utils/projectFormatters';
import { Sparkline } from './Sparkline';

interface ProjectDrawerProps {
  onEditProject: (project: Project) => void;
  onDeleteProject: (project: Project) => void;
  suspendEscape?: boolean;
}

export function ProjectDrawer({
  onEditProject,
  onDeleteProject,
  suspendEscape = false,
}: ProjectDrawerProps) {
  const dispatch = useAppDispatch();
  const shouldReduceMotion = useReducedMotion();
  const { items, activities, selectedProjectId } = useAppSelector(
    (state) => state.projects,
  );

  const project = items.find((item) => item.id === selectedProjectId) ?? null;

  const projectActivities = project
    ? activities.filter((event) => event.projectId === project.id)
    : [];

  useEffect(() => {
    if (!project || suspendEscape) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        dispatch(setSelectedProjectId(null));
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [project, suspendEscape, dispatch]);

  const handleClose = () => {
    dispatch(setSelectedProjectId(null));
  };

  const handleStatusChange = (nextStatus: ProjectStatus) => {
    if (!project) return;
    wsClient.updateProject({ id: project.id, status: nextStatus });
  };

  return (
    <AnimatePresence>
      {project && (
        <div
          className="fixed inset-0 z-40 flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-labelledby="expanded-project-title"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: shouldReduceMotion ? 0 : 0.18 }}
            onClick={handleClose}
            className="fixed inset-0 bg-slate-900/40 dark:bg-black/60 backdrop-blur-[1px]"
            aria-hidden="true"
          />

          <motion.aside
            initial={shouldReduceMotion ? { opacity: 0 } : { x: '100%' }}
            animate={shouldReduceMotion ? { opacity: 1 } : { x: 0 }}
            exit={shouldReduceMotion ? { opacity: 0 } : { x: '100%' }}
            transition={{
              duration: shouldReduceMotion ? 0 : 0.22,
              ease: [0.16, 1, 0.3, 1],
            }}
            className="relative z-10 w-full max-w-xl h-full bg-white dark:bg-[#111723] border-l border-slate-200 dark:border-slate-800 shadow-2xl flex flex-col overflow-hidden"
          >
            {/* Header */}
            <div className="px-6 py-5 border-b border-slate-200 dark:border-slate-800 flex items-start justify-between gap-4">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                  <span className="font-mono tabular-nums">{project.code}</span>
                  <span aria-hidden="true">·</span>
                  <span>Created {formatShortDate(project.createdAt)}</span>
                  <span aria-hidden="true">·</span>
                  <span>Updated {formatRelativeTime(project.updatedAt)}</span>
                </div>

                <h2
                  id="expanded-project-title"
                  className="mt-1.5 text-xl font-semibold text-slate-900 dark:text-slate-50 leading-snug text-balance"
                  style={{ fontFamily: 'var(--font-display)' }}
                >
                  {project.name}
                </h2>

                <div className="mt-3 flex flex-wrap items-center gap-3 text-sm">
                  <select
                    aria-label={`Change status for ${project.name}`}
                    value={project.status}
                    onChange={(e) => handleStatusChange(e.target.value as ProjectStatus)}
                    className={`bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 px-2.5 py-1.5 min-h-[36px] rounded-lg text-sm font-medium cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-600 transition-colors ${getStatusTextClass(
                      project.status,
                    )}`}
                  >
                    {PROJECT_STATUSES.map((status) => (
                      <option key={status} value={status} className="text-slate-900">
                        {status}
                      </option>
                    ))}
                  </select>

                  <span className="text-xs text-slate-500 dark:text-slate-400">
                    Lead:{' '}
                    <span className="font-medium text-slate-800 dark:text-slate-200">
                      {project.owner}
                    </span>
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={() => onEditProject(project)}
                  aria-label={`Edit ${project.name}`}
                  className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-blue-600"
                >
                  <Pencil className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => onDeleteProject(project)}
                  aria-label={`Delete ${project.name}`}
                  className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-slate-500 dark:text-slate-400 hover:text-rose-700 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/50 transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-rose-600"
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={handleClose}
                  aria-label="Close project details"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-blue-600"
                >
                  <X className="h-5 w-5" aria-hidden="true" />
                </button>
              </div>
            </div>

            {/* Scrollable Body */}
            <div className="flex-1 overflow-y-auto px-6 py-6 space-y-7">
              {/* Overview */}
              <section aria-labelledby="drawer-overview-heading">
                <h3
                  id="drawer-overview-heading"
                  className="text-xs font-semibold text-slate-500 dark:text-slate-400"
                >
                  Scope & Summary
                </h3>
                <p className="mt-2 text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                  {project.description || 'No project summary provided.'}
                </p>
              </section>

              {/* Detailed Project Metrics */}
              <section
                aria-labelledby="drawer-metrics-heading"
                className="pt-6 border-t border-slate-200 dark:border-slate-800 space-y-4"
              >
                <div className="flex items-center justify-between">
                  <h3
                    id="drawer-metrics-heading"
                    className="text-xs font-semibold text-slate-500 dark:text-slate-400"
                  >
                    Delivery Metrics & 7-Day Velocity
                  </h3>
                  <Sparkline
                    data={project.metrics.velocity7d}
                    status={project.status}
                    width={120}
                    height={26}
                  />
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 border border-slate-200 dark:border-slate-800 rounded-xl divide-y sm:divide-y-0 divide-x divide-slate-200 dark:divide-slate-800 overflow-hidden">
                  <div className="px-4 py-3">
                    <span className="block text-xs text-slate-500 dark:text-slate-400">
                      Progress
                    </span>
                    <span className="mt-1 block text-lg font-semibold text-slate-900 dark:text-slate-100 tabular-nums">
                      {project.metrics.progress}%
                    </span>
                  </div>
                  <div className="px-4 py-3">
                    <span className="block text-xs text-slate-500 dark:text-slate-400">
                      Tasks
                    </span>
                    <span className="mt-1 block text-lg font-semibold text-slate-900 dark:text-slate-100 tabular-nums">
                      {project.metrics.tasksCompleted}/{project.metrics.tasksTotal}
                    </span>
                  </div>
                  <div className="px-4 py-3">
                    <span className="block text-xs text-slate-500 dark:text-slate-400">
                      Target Date
                    </span>
                    <span className="mt-1 block text-sm font-semibold text-slate-900 dark:text-slate-100 font-mono tabular-nums">
                      {formatShortDate(project.metrics.targetDate)}
                    </span>
                  </div>
                  <div className="px-4 py-3">
                    <span className="block text-xs text-slate-500 dark:text-slate-400">
                      Blockers
                    </span>
                    <span
                      className={`mt-1 block text-lg font-semibold tabular-nums ${
                        project.metrics.openBlockers > 0
                          ? 'text-rose-700 dark:text-rose-400'
                          : 'text-slate-900 dark:text-slate-100'
                      }`}
                    >
                      {project.metrics.openBlockers}
                    </span>
                  </div>
                </div>

                <div
                  className="h-1.5 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden"
                  role="progressbar"
                  aria-valuenow={project.metrics.progress}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-label="Project completion progress"
                >
                  <div
                    className={`h-full transition-all duration-300 ${getStatusBarClass(
                      project.status,
                    )}`}
                    style={{ width: `${project.metrics.progress}%` }}
                  />
                </div>
              </section>

              {/* Team Members */}
              <section
                aria-labelledby="drawer-team-heading"
                className="pt-6 border-t border-slate-200 dark:border-slate-800 space-y-3"
              >
                <div className="flex items-center justify-between">
                  <h3
                    id="drawer-team-heading"
                    className="text-xs font-semibold text-slate-500 dark:text-slate-400"
                  >
                    Team Members
                  </h3>
                  <span className="font-mono text-xs tabular-nums text-slate-500 dark:text-slate-400">
                    {project.team.length} assigned
                  </span>
                </div>

                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {project.team.map((member) => (
                    <li
                      key={member.id}
                      className="flex items-center gap-3 py-2.5 px-3 border border-slate-200 dark:border-slate-800 rounded-xl"
                    >
                      <span
                        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-slate-100 dark:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-300"
                        aria-hidden="true"
                      >
                        {getInitials(member.name)}
                      </span>
                      <div className="min-w-0">
                        <div className="text-sm font-medium text-slate-900 dark:text-slate-100 truncate">
                          {member.name}
                        </div>
                        <div className="text-xs text-slate-500 dark:text-slate-400 truncate">
                          {member.role}
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              </section>

              {/* Recent Activity */}
              <section
                aria-labelledby="drawer-activity-heading"
                className="pt-6 border-t border-slate-200 dark:border-slate-800 space-y-3"
              >
                <div className="flex items-center justify-between">
                  <h3
                    id="drawer-activity-heading"
                    className="text-xs font-semibold text-slate-500 dark:text-slate-400"
                  >
                    Recent Activity
                  </h3>
                  <span className="font-mono text-xs tabular-nums text-slate-500 dark:text-slate-400">
                    {projectActivities.length} events
                  </span>
                </div>

                {projectActivities.length === 0 ? (
                  <p className="text-sm text-slate-500 dark:text-slate-400 py-2">
                    No activity events recorded for this project in the current session.
                  </p>
                ) : (
                  <ul className="divide-y divide-slate-100 dark:divide-slate-800 border-t border-b border-slate-100 dark:border-slate-800">
                    {projectActivities.map((event) => (
                      <li
                        key={event.id}
                        className="py-3 flex items-start justify-between gap-3 text-sm"
                      >
                        <div className="min-w-0 text-slate-700 dark:text-slate-300">
                          {event.action === 'status_changed' &&
                            event.fromStatus &&
                            event.toStatus && (
                              <span>
                                Status moved from{' '}
                                <span
                                  className={`font-medium ${getStatusTextClass(
                                    event.fromStatus,
                                  )}`}
                                >
                                  {event.fromStatus}
                                </span>{' '}
                                to{' '}
                                <span
                                  className={`font-medium ${getStatusTextClass(
                                    event.toStatus,
                                  )}`}
                                >
                                  {event.toStatus}
                                </span>
                              </span>
                            )}
                          {event.action === 'created' && (
                            <span>
                              Project created as{' '}
                              <span
                                className={`font-medium ${
                                  event.toStatus
                                    ? getStatusTextClass(event.toStatus)
                                    : 'text-slate-900 dark:text-slate-100'
                                }`}
                              >
                                {event.toStatus}
                              </span>
                            </span>
                          )}
                          {event.action === 'updated' && (
                            <span>Project details updated</span>
                          )}
                          <div className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                            {event.source === 'websocket_stream'
                              ? 'WebSocket Stream'
                              : 'Manual Action'}
                          </div>
                        </div>
                        <span className="font-mono text-xs tabular-nums text-slate-500 dark:text-slate-400 shrink-0">
                          {formatRelativeTime(event.timestamp)}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            </div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
