import { useEffect, useRef } from 'react';
import { Columns3, Download, LayoutGrid, List, Search, X } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import {
  setLayoutMode,
  setSearchQuery,
  setSortBy,
  setStatusFilter,
  type LayoutMode,
  type SortOption,
} from '../store/projectsSlice';
import type { ProjectStatus } from '../types/project';
import { filterAndSortProjects } from '../utils/projectFilters';
import { PROJECT_STATUSES } from '../utils/projectFormatters';

export function FilterToolbar() {
  const dispatch = useAppDispatch();
  const searchInputRef = useRef<HTMLInputElement>(null);
  const { items, searchQuery, statusFilter, sortBy, activeView, layoutMode } =
    useAppSelector((state) => state.projects);

  const filterTabs: Array<'All' | ProjectStatus> = ['All', ...PROJECT_STATUSES];

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key !== '/' || e.metaKey || e.ctrlKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      const isTyping =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable);
      if (isTyping) return;
      e.preventDefault();
      searchInputRef.current?.focus();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const handleExportCsv = () => {
    const rows = filterAndSortProjects(items, {
      searchQuery,
      statusFilter,
      sortBy,
      activeView,
    });
    const escapeCell = (value: string | number) =>
      `"${String(value).replace(/"/g, '""')}"`;

    const headers = [
      'Code',
      'Project Name',
      'Status',
      'Lead',
      'Progress (%)',
      'Tasks Completed',
      'Tasks Total',
      'Created Date',
      'Target Date',
    ];
    const csvLines = [
      headers.join(','),
      ...rows.map((p) =>
        [
          escapeCell(p.code),
          escapeCell(p.name),
          escapeCell(p.status),
          escapeCell(p.owner),
          p.metrics.progress,
          p.metrics.tasksCompleted,
          p.metrics.tasksTotal,
          escapeCell(p.createdAt.slice(0, 10)),
          escapeCell(p.metrics.targetDate.slice(0, 10)),
        ].join(','),
      ),
    ];

    const blob = new Blob([csvLines.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `cadence-projects-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const layoutOptions: Array<{
    mode: LayoutMode;
    label: string;
    icon: typeof LayoutGrid;
  }> = [
    { mode: 'grid', label: 'Grid', icon: LayoutGrid },
    { mode: 'board', label: 'Board', icon: Columns3 },
    { mode: 'list', label: 'List', icon: List },
  ];

  return (
    <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
      <div className="flex flex-col sm:flex-row sm:items-center gap-3 flex-1 min-w-0">
        <div className="relative w-full sm:max-w-xs">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400"
            aria-hidden="true"
          />
          <input
            ref={searchInputRef}
            type="search"
            value={searchQuery}
            onChange={(e) => dispatch(setSearchQuery(e.target.value))}
            placeholder="Search projects or leads..."
            aria-label="Search projects"
            className="w-full min-h-[40px] pl-9 pr-9 py-2 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 bg-white dark:bg-[#111723] border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none focus:border-blue-600 focus:ring-1 focus:ring-blue-600 transition-colors"
          />
          {searchQuery ? (
            <button
              type="button"
              onClick={() => dispatch(setSearchQuery(''))}
              aria-label="Clear search"
              className="absolute right-2 top-1/2 -translate-y-1/2 inline-flex h-7 w-7 items-center justify-center rounded text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          ) : (
            <kbd
              aria-hidden="true"
              className="pointer-events-none hidden sm:inline-flex items-center justify-center absolute right-2.5 top-1/2 -translate-y-1/2 h-5 min-w-[20px] px-1 text-[11px] font-mono text-slate-400 dark:text-slate-500 border border-slate-200 dark:border-slate-700 rounded"
            >
              /
            </kbd>
          )}
        </div>

        <div
          role="tablist"
          aria-label="Filter projects by status"
          className="flex items-center gap-1 p-1 bg-slate-200/70 dark:bg-slate-800/70 rounded-xl overflow-x-auto"
        >
          {filterTabs.map((tab) => {
            const active = statusFilter === tab;
            return (
              <button
                key={tab}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => dispatch(setStatusFilter(tab))}
                className={`px-3 py-1.5 min-h-[32px] text-xs font-medium rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-blue-600 ${
                  active
                    ? 'bg-white dark:bg-[#111723] text-slate-900 dark:text-slate-100 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                }`}
              >
                {tab}
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between sm:justify-end gap-2.5 shrink-0">
        <div className="flex items-center gap-2">
          <label
            htmlFor="project-sort"
            className="text-xs font-medium text-slate-500 dark:text-slate-400 whitespace-nowrap"
          >
            Sort
          </label>
          <select
            id="project-sort"
            value={sortBy}
            onChange={(e) => dispatch(setSortBy(e.target.value as SortOption))}
            className="min-h-[40px] px-3 py-2 text-sm text-slate-800 dark:text-slate-200 bg-white dark:bg-[#111723] border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none focus:border-blue-600 focus:ring-1 focus:ring-blue-600"
          >
            <option value="newest">Newest Created</option>
            <option value="oldest">Oldest Created</option>
            <option value="name">Name (A–Z)</option>
            <option value="status">Status</option>
          </select>
        </div>

        <button
          type="button"
          onClick={handleExportCsv}
          className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] text-xs font-medium text-slate-700 dark:text-slate-200 bg-white dark:bg-[#111723] border border-slate-200 dark:border-slate-800 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800/70 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-blue-600"
        >
          <Download className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Export CSV</span>
        </button>

        <div
          role="group"
          aria-label="Project view layout"
          className="flex items-center gap-1 p-1 bg-slate-200/70 dark:bg-slate-800/70 rounded-xl shrink-0"
        >
          {layoutOptions.map(({ mode, label, icon: Icon }) => {
            const active = layoutMode === mode;
            return (
              <button
                key={mode}
                type="button"
                aria-pressed={active}
                onClick={() => dispatch(setLayoutMode(mode))}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 min-h-[32px] text-xs font-medium rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-blue-600 ${
                  active
                    ? 'bg-white dark:bg-[#111723] text-slate-900 dark:text-slate-100 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                }`}
              >
                <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
