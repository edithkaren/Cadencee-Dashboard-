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
  getStatusBarClass,
  getStatusTextClass,
  PROJECT_STATUSES,
} from '../utils/projectFormatters';

interface ProjectTableProps {
  onAddProject: () => void;
  onEditProject: (project: Project) => void;
  onDeleteProject: (project: Project) => void;
}

export function ProjectTable({
  onAddProject,
  onEditProject,
  onDeleteProject,
}: ProjectTableProps) {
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
      <div className="bg-white dark:bg-[#111723] border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden">
        <div className="divide-y divide-slate-200 dark:divide-slate-800">
          {[0, 1, 2, 3, 4].map((row) => (
            <div key={row} className="flex items-center justify-between px-5 py-4 gap-4">
              <div className="space-y-2 flex-1">
                <div className="h-4 w-48 bg-slate-100 dark:bg-slate-800 rounded animate-pulse" />
                <div className="h-3 w-32 bg-slate-100 dark:bg-slate-800 rounded animate-pulse" />
              </div>
              <div className="h-4 w-24 bg-slate-100 dark:bg-slate-800 rounded animate-pulse" />
              <div className="h-4 w-24 bg-slate-100 dark:bg-slate-800 rounded animate-pulse hidden sm:block" />
            </div>
          ))}
        </div>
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
    <div className="bg-white dark:bg-[#111723] border border-slate-200/90 dark:border-slate-800 rounded-2xl overflow-hidden">
      {/* Desktop Table */}
      <div className="hidden md:block overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 text-xs font-medium text-slate-500 dark:text-slate-400">
              <th scope="col" className="py-3 pl-5 pr-4">
                Project
              </th>
              <th scope="col" className="py-3 px-4 w-36">
                Progress
              </th>
              <th scope="col" className="py-3 px-4 w-40">
                Status
              </th>
              <th scope="col" className="py-3 px-4 w-32">
                Created
              </th>
              <th scope="col" className="py-3 px-4 w-28">
                Updated
              </th>
              <th scope="col" className="py-3 pl-4 pr-5 text-right w-24">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 dark:divide-slate-800 text-sm">
            {filteredProjects.map((project) => {
              const isFlashing = lastUpdatedId === project.id;
              const isSelected = selectedProjectId === project.id;
              return (
                <tr
                  key={project.id}
                  onClick={() => dispatch(setSelectedProjectId(project.id))}
                  className={`group cursor-pointer transition-colors duration-150 ${
                    isSelected
                      ? 'bg-blue-50/50 dark:bg-blue-950/30'
                      : 'hover:bg-slate-50/80 dark:hover:bg-slate-800/40'
                  } ${isFlashing ? 'animate-row-flash' : ''}`}
                >
                  <td className="py-3.5 pl-5 pr-4">
                    <div className="font-medium text-slate-900 dark:text-slate-100 leading-snug">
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
                    </div>
                    <div className="mt-0.5 flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                      <span className="font-mono tabular-nums">{project.code}</span>
                      <span aria-hidden="true">·</span>
                      <span>{project.owner}</span>
                      {project.description && (
                        <>
                          <span aria-hidden="true" className="hidden xl:inline">
                            ·
                          </span>
                          <span className="hidden xl:inline truncate max-w-md">
                            {project.description}
                          </span>
                        </>
                      )}
                    </div>
                  </td>

                  <td className="py-3.5 px-4">
                    <div className="flex items-center gap-2">
                      <div className="h-1.5 w-16 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                        <div
                          className={`h-full ${getStatusBarClass(project.status)}`}
                          style={{ width: `${project.metrics.progress}%` }}
                        />
                      </div>
                      <span className="font-mono text-xs tabular-nums text-slate-600 dark:text-slate-300">
                        {project.metrics.progress}%
                      </span>
                    </div>
                  </td>

                  <td className="py-3.5 px-4" onClick={(e) => e.stopPropagation()}>
                    <select
                      aria-label={`Change status for ${project.name}`}
                      value={project.status}
                      onChange={(e) =>
                        handleInlineStatusChange(
                          project.id,
                          e.target.value as ProjectStatus,
                        )
                      }
                      className={`bg-transparent -ml-1.5 px-1.5 py-1 rounded-md text-sm font-medium cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-600 transition-colors ${getStatusTextClass(
                        project.status,
                      )}`}
                    >
                      {PROJECT_STATUSES.map((status) => (
                        <option key={status} value={status} className="text-slate-900">
                          {status}
                        </option>
                      ))}
                    </select>
                  </td>

                  <td className="py-3.5 px-4 font-mono text-xs tabular-nums text-slate-600 dark:text-slate-400 whitespace-nowrap">
                    {formatShortDate(project.createdAt)}
                  </td>

                  <td className="py-3.5 px-4 font-mono text-xs tabular-nums text-slate-500 dark:text-slate-400 whitespace-nowrap">
                    {formatRelativeTime(project.updatedAt)}
                  </td>

                  <td
                    className="py-3.5 pl-4 pr-5 text-right"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <div className="inline-flex items-center justify-end gap-1">
                      <button
                        type="button"
                        onClick={() => onEditProject(project)}
                        aria-label={`Edit ${project.name}`}
                        className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-blue-600"
                      >
                        <Pencil className="h-4 w-4" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteProject(project)}
                        aria-label={`Delete ${project.name}`}
                        className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 dark:text-slate-400 hover:text-rose-700 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/50 transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-rose-600"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Mobile List */}
      <div className="md:hidden divide-y divide-slate-200 dark:divide-slate-800">
        {filteredProjects.map((project) => {
          const isFlashing = lastUpdatedId === project.id;
          const isSelected = selectedProjectId === project.id;
          return (
            <div
              key={project.id}
              onClick={() => dispatch(setSelectedProjectId(project.id))}
              className={`p-4 space-y-3 cursor-pointer transition-colors ${
                isSelected ? 'bg-blue-50/50 dark:bg-blue-950/30' : ''
              } ${isFlashing ? 'animate-row-flash' : ''}`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="font-medium text-slate-900 dark:text-slate-100 leading-snug">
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
                  </div>
                  <div className="mt-1 flex flex-wrap items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                    <span className="font-mono tabular-nums">{project.code}</span>
                    <span aria-hidden="true">·</span>
                    <span>{project.owner}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">
                      {formatShortDate(project.createdAt)}
                    </span>
                  </div>
                </div>
              </div>

              {project.description && (
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed line-clamp-2">
                  {project.description}
                </p>
              )}

              <div
                className="flex items-center justify-between gap-3 pt-1"
                onClick={(e) => e.stopPropagation()}
              >
                <select
                  aria-label={`Change status for ${project.name}`}
                  value={project.status}
                  onChange={(e) =>
                    handleInlineStatusChange(project.id, e.target.value as ProjectStatus)
                  }
                  className={`min-h-[44px] px-2.5 py-2 text-sm font-medium bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 ${getStatusTextClass(
                    project.status,
                  )}`}
                >
                  {PROJECT_STATUSES.map((status) => (
                    <option key={status} value={status} className="text-slate-900">
                      {status}
                    </option>
                  ))}
                </select>

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => onEditProject(project)}
                    aria-label={`Edit ${project.name}`}
                    className="inline-flex h-11 w-11 items-center justify-center rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                  >
                    <Pencil className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteProject(project)}
                    aria-label={`Delete ${project.name}`}
                    className="inline-flex h-11 w-11 items-center justify-center rounded-lg text-slate-600 dark:text-slate-300 hover:bg-rose-50 dark:hover:bg-rose-950/50 hover:text-rose-700 dark:hover:text-rose-400"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="px-5 py-3 border-t border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/40 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
        <span className="tabular-nums">
          Showing {filteredProjects.length} of {items.length} projects
        </span>
        <span className="hidden sm:inline">
          Click any row to open project details
        </span>
      </div>
    </div>
  );
}
