import { useMemo } from 'react';
import { FolderPlus, Pencil, RotateCcw, Trash2 } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import {
  setSearchQuery,
  setSelectedProjectId,
  setStatusFilter,
} from '../store/projectsSlice';
import { wsClient } from '../services/wsClient';
import type { Project, ProjectStatus } from '../types/project';
import { filterAndSortProjects } from '../utils/projectFilters';
import {
  formatRelativeTime,
  formatShortDate,
  getInitials,
  getStatusBarClass,
  getStatusTextClass,
  PROJECT_STATUSES,
} from '../utils/projectFormatters';
import { Sparkline } from './Sparkline';

interface ProjectGridProps {
  onAddProject: () => void;
  onEditProject: (project: Project) => void;
  onDeleteProject: (project: Project) => void;
}

export function ProjectGrid({
  onAddProject,
  onEditProject,
  onDeleteProject,
}: ProjectGridProps) {
  const dispatch = useAppDispatch();
  const {
    items,
    searchQuery,
    statusFilter,
    sortBy,
    activeView,
    selectedProjectId,
    lastUpdatedId,
    isLoading,
  } = useAppSelector((state) => state.projects);

  const filteredProjects = useMemo(
    () =>
      filterAndSortProjects(items, {
        searchQuery,
        statusFilter,
        sortBy,
        activeView,
      }),
    [items, searchQuery, statusFilter, sortBy, activeView],
  );

  const handleInlineStatusChange = (projectId: string, nextStatus: ProjectStatus) => {
    wsClient.updateProject({ id: projectId, status: nextStatus });
  };

  const handleClearFilters = () => {
    dispatch(setSearchQuery(''));
    dispatch(setStatusFilter('All'));
  };

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {[0, 1, 2, 3, 4, 5].map((card) => (
          <div
            key={card}
            className="bg-white dark:bg-[#111723] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-4"
          >
            <div className="space-y-2">
              <div className="h-3 w-28 bg-slate-100 dark:bg-slate-800 rounded animate-pulse" />
              <div className="h-5 w-48 bg-slate-100 dark:bg-slate-800 rounded animate-pulse" />
              <div className="h-3.5 w-full bg-slate-100 dark:bg-slate-800 rounded animate-pulse" />
            </div>
            <div className="h-8 w-full bg-slate-50 dark:bg-slate-900 rounded animate-pulse" />
            <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
              <div className="h-4 w-24 bg-slate-100 dark:bg-slate-800 rounded animate-pulse" />
              <div className="h-4 w-20 bg-slate-100 dark:bg-slate-800 rounded animate-pulse" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="bg-white dark:bg-[#111723] border border-slate-200 dark:border-slate-800 rounded-2xl px-6 py-14 text-center">
        <FolderPlus className="mx-auto h-9 w-9 text-slate-400" aria-hidden="true" />
        <h2 className="mt-3 text-base font-semibold text-slate-900 dark:text-slate-100">
          No projects yet
        </h2>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400 max-w-sm mx-auto">
          Create your first project to start tracking delivery status and live WebSocket updates.
        </p>
        <button
          type="button"
          onClick={onAddProject}
          className="mt-5 inline-flex items-center gap-2 px-4 py-2 min-h-[40px] text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors"
        >
          Create First Project
        </button>
      </div>
    );
  }

  if (filteredProjects.length === 0) {
    return (
      <div className="bg-white dark:bg-[#111723] border border-slate-200 dark:border-slate-800 rounded-2xl px-6 py-12 text-center">
        <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
          No matching projects
        </h2>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Try adjusting your search query or clearing active status filters.
        </p>
        <button
          type="button"
          onClick={handleClearFilters}
          className="mt-4 inline-flex items-center gap-2 px-4 py-2 min-h-[40px] text-sm font-medium text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
        >
          <RotateCcw className="h-4 w-4" aria-hidden="true" />
          <span>Reset Filters</span>
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {filteredProjects.map((project) => {
          const isFlashing = lastUpdatedId === project.id;
          const isSelected = selectedProjectId === project.id;
          const velocitySum = project.metrics.velocity7d.reduce((sum, n) => sum + n, 0);

          return (
            <article
              key={project.id}
              onClick={() => dispatch(setSelectedProjectId(project.id))}
              className={`group flex flex-col justify-between bg-white dark:bg-[#111723] border rounded-2xl p-5 cursor-pointer transition-colors duration-150 ${
                isSelected
                  ? 'border-blue-600 ring-1 ring-blue-600/20'
                  : 'border-slate-200/90 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
              } ${isFlashing ? 'animate-row-flash' : ''}`}
            >
              <div>
                {/* Card Header: Code + Lead + Actions */}
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 min-w-0">
                    <span className="font-mono tabular-nums shrink-0">{project.code}</span>
                    <span aria-hidden="true">·</span>
                    <span className="truncate">{project.owner}</span>
                  </div>

                  <div
                    className="flex items-center gap-0.5 shrink-0"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <button
                      type="button"
                      onClick={() => onEditProject(project)}
                      aria-label={`Edit ${project.name}`}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-blue-600"
                    >
                      <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteProject(project)}
                      aria-label={`Delete ${project.name}`}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:text-rose-700 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/50 transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-rose-600"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>

                {/* Title & Summary */}
                <h2 className="mt-2 text-base font-semibold text-slate-900 dark:text-slate-100 leading-snug">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      dispatch(setSelectedProjectId(project.id));
                    }}
                    className="text-left hover:text-blue-700 dark:hover:text-blue-400 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 rounded"
                  >
                    {project.name}
                  </button>
                </h2>

                <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400 leading-relaxed line-clamp-2 min-h-[2.75rem]">
                  {project.description || 'No project summary provided.'}
                </p>

                {/* Delivery Progress Bar */}
                <div className="mt-4 space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-500 dark:text-slate-400 font-mono tabular-nums">
                      {project.metrics.tasksCompleted}/{project.metrics.tasksTotal} tasks
                      {project.metrics.openBlockers > 0 && (
                        <span className="text-rose-700 dark:text-rose-400">
                          {' '}
                          · {project.metrics.openBlockers} blocker
                          {project.metrics.openBlockers > 1 ? 's' : ''}
                        </span>
                      )}
                    </span>
                    <span className="font-mono tabular-nums font-medium text-slate-700 dark:text-slate-200">
                      {project.metrics.progress}%
                    </span>
                  </div>
                  <div className="h-1.5 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                    <div
                      className={`h-full transition-all duration-300 ${getStatusBarClass(
                        project.status,
                      )}`}
                      style={{ width: `${project.metrics.progress}%` }}
                    />
                  </div>
                </div>

                {/* Team & 7d Velocity Sparkline */}
                <div className="mt-4 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2 min-w-0">
                    <div className="flex items-center -space-x-1.5 shrink-0">
                      {project.team.slice(0, 3).map((member) => (
                        <span
                          key={member.id}
                          title={`${member.name} · ${member.role}`}
                          className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-slate-100 dark:bg-slate-800 border border-white dark:border-[#111723] text-[10px] font-semibold text-slate-700 dark:text-slate-300"
                        >
                          {getInitials(member.name)}
                        </span>
                      ))}
                      {project.team.length > 3 && (
                        <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-slate-100 dark:bg-slate-800 border border-white dark:border-[#111723] text-[10px] font-mono text-slate-600 dark:text-slate-300">
                          +{project.team.length - 3}
                        </span>
                      )}
                    </div>
                    <span className="text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums truncate">
                      {velocitySum} / 7d
                    </span>
                  </div>

                  <Sparkline
                    data={project.metrics.velocity7d}
                    status={project.status}
                  />
                </div>
              </div>

              {/* Card Footer: Inline Status + Dates */}
              <div
                className="mt-4 pt-3.5 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-3"
                onClick={(e) => e.stopPropagation()}
              >
                <select
                  aria-label={`Change status for ${project.name}`}
                  value={project.status}
                  onChange={(e) =>
                    handleInlineStatusChange(project.id, e.target.value as ProjectStatus)
                  }
                  className={`bg-transparent -ml-1.5 px-1.5 py-1 min-h-[36px] rounded-md text-sm font-medium cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-600 transition-colors ${getStatusTextClass(
                    project.status,
                  )}`}
                >
                  {PROJECT_STATUSES.map((status) => (
                    <option key={status} value={status} className="text-slate-900">
                      {status}
                    </option>
                  ))}
                </select>

                <div className="flex items-center gap-1.5 font-mono text-xs tabular-nums text-slate-500 dark:text-slate-400 whitespace-nowrap">
                  <span>{formatShortDate(project.createdAt)}</span>
                  <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">
                    /
                  </span>
                  <span>{formatRelativeTime(project.updatedAt)}</span>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      <div className="px-1 pt-1 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
        <span className="tabular-nums">
          Showing {filteredProjects.length} of {items.length} projects
        </span>
        <span className="hidden sm:inline">
          Click a card for full metrics or press / to search
        </span>
      </div>
    </div>
  );
}
