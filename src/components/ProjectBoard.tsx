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
  formatShortDate,
  getInitials,
  getStatusBarClass,
  getStatusTextClass,
  PROJECT_STATUSES,
} from '../utils/projectFormatters';

interface ProjectBoardProps {
  onAddProject: () => void;
  onEditProject: (project: Project) => void;
  onDeleteProject: (project: Project) => void;
}

export function ProjectBoard({
  onAddProject,
  onEditProject,
  onDeleteProject,
}: ProjectBoardProps) {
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

  const handleStatusChange = (projectId: string, nextStatus: ProjectStatus) => {
    wsClient.updateProject({ id: projectId, status: nextStatus });
  };

  const handleClearFilters = () => {
    dispatch(setSearchQuery(''));
    dispatch(setStatusFilter('All'));
  };

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-5 gap-4">
        {PROJECT_STATUSES.map((status) => (
          <div
            key={status}
            className="bg-slate-100/70 dark:bg-slate-900/50 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-3 space-y-3 min-h-[260px]"
          >
            <div className="h-4 w-24 bg-slate-200 dark:bg-slate-800 rounded animate-pulse" />
            <div className="h-28 bg-white dark:bg-[#111723] rounded-xl animate-pulse" />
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
          Create your first project to organize work across status columns.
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

  const columnsToRender =
    statusFilter === 'All'
      ? PROJECT_STATUSES
      : PROJECT_STATUSES.filter((status) => status === statusFilter);

  return (
    <div
      className={`grid grid-cols-1 md:grid-cols-2 ${
        columnsToRender.length >= 5
          ? 'xl:grid-cols-5'
          : columnsToRender.length >= 3
            ? 'xl:grid-cols-3'
            : 'xl:grid-cols-2'
      } gap-4 items-start`}
    >
      {columnsToRender.map((status) => {
        const columnProjects = filteredProjects.filter((p) => p.status === status);
        return (
          <section
            key={status}
            aria-label={`${status} column`}
            className="bg-slate-100/70 dark:bg-slate-900/50 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-3 space-y-3"
          >
            <div className="flex items-center justify-between px-1 pt-0.5">
              <div className="flex items-center gap-2">
                <span
                  className={`h-2 w-2 rounded-full ${getStatusBarClass(status)}`}
                  aria-hidden="true"
                />
                <h2 className={`text-xs font-semibold ${getStatusTextClass(status)}`}>
                  {status}
                </h2>
              </div>
              <span className="font-mono text-xs tabular-nums text-slate-500 dark:text-slate-400">
                {columnProjects.length}
              </span>
            </div>

            {columnProjects.length === 0 ? (
              <div className="py-8 px-3 text-center text-xs text-slate-400 dark:text-slate-500 border border-dashed border-slate-200 dark:border-slate-800 rounded-xl">
                No projects in {status}
              </div>
            ) : (
              <div className="space-y-2.5">
                {columnProjects.map((project) => {
                  const isFlashing = lastUpdatedId === project.id;
                  const isSelected = selectedProjectId === project.id;
                  return (
                    <article
                      key={project.id}
                      onClick={() => dispatch(setSelectedProjectId(project.id))}
                      className={`bg-white dark:bg-[#111723] border rounded-xl p-3.5 cursor-pointer transition-colors duration-150 ${
                        isSelected
                          ? 'border-blue-600 ring-1 ring-blue-600/20'
                          : 'border-slate-200/90 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                      } ${isFlashing ? 'animate-row-flash' : ''}`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-[11px] tabular-nums text-slate-500 dark:text-slate-400">
                          {project.code}
                        </span>
                        <div
                          className="flex items-center gap-0.5"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <button
                            type="button"
                            onClick={() => onEditProject(project)}
                            aria-label={`Edit ${project.name}`}
                            className="inline-flex h-7 w-7 items-center justify-center rounded-md text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                          >
                            <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeleteProject(project)}
                            aria-label={`Delete ${project.name}`}
                            className="inline-flex h-7 w-7 items-center justify-center rounded-md text-slate-400 hover:text-rose-700 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/50 transition-colors"
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        </div>
                      </div>

                      <h3 className="mt-1.5 text-sm font-semibold text-slate-900 dark:text-slate-100 leading-snug">
                        {project.name}
                      </h3>

                      <div className="mt-2.5 space-y-1.5">
                        <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
                          <span className="font-mono tabular-nums">
                            {project.metrics.tasksCompleted}/{project.metrics.tasksTotal} tasks
                          </span>
                          <span className="font-mono tabular-nums">
                            {project.metrics.progress}%
                          </span>
                        </div>
                        <div className="h-1 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                          <div
                            className={`h-full transition-all duration-300 ${getStatusBarClass(
                              project.status,
                            )}`}
                            style={{ width: `${project.metrics.progress}%` }}
                          />
                        </div>
                      </div>

                      <div
                        className="mt-3 pt-2.5 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <div className="flex items-center -space-x-1.5">
                          {project.team.slice(0, 3).map((member) => (
                            <span
                              key={member.id}
                              title={`${member.name} · ${member.role}`}
                              className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-slate-100 dark:bg-slate-800 border border-white dark:border-[#111723] text-[10px] font-semibold text-slate-700 dark:text-slate-300"
                            >
                              {getInitials(member.name)}
                            </span>
                          ))}
                        </div>

                        <select
                          aria-label={`Move ${project.name} status`}
                          value={project.status}
                          onChange={(e) =>
                            handleStatusChange(project.id, e.target.value as ProjectStatus)
                          }
                          className="text-[11px] font-medium text-slate-600 dark:text-slate-300 bg-transparent hover:bg-slate-100 dark:hover:bg-slate-800 rounded px-1 py-0.5 cursor-pointer focus:outline-none focus:ring-2 focus:ring-blue-600"
                        >
                          {PROJECT_STATUSES.map((s) => (
                            <option key={s} value={s} className="text-slate-900">
                              {s}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="mt-2 text-[11px] font-mono tabular-nums text-slate-400 dark:text-slate-500">
                        Due {formatShortDate(project.metrics.targetDate)}
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </section>
        );
      })}
    </div>
  );
}
