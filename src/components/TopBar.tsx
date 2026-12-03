import { Menu, Plus } from 'lucide-react';
import { useAppSelector } from '../store/hooks';

interface TopBarProps {
  onOpenMobileNav: () => void;
  onAddProject: () => void;
}

const VIEW_TITLES = {
  all: 'Portfolio Overview',
  active: 'Active Delivery',
  completed: 'Completed Projects',
  activity: 'Live WebSocket Activity',
} as const;

export function TopBar({ onOpenMobileNav, onAddProject }: TopBarProps) {
  const activeView = useAppSelector((state) => state.projects.activeView);

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-4 bg-white/90 dark:bg-[#111723]/90 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 px-4 sm:px-6 lg:px-8">
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileNav}
          aria-label="Open navigation menu"
          className="lg:hidden inline-flex h-11 w-11 items-center justify-center rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 shrink-0"
        >
          <Menu className="h-5 w-5" />
        </button>

        <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-sm min-w-0">
          <span className="text-slate-500 dark:text-slate-400 whitespace-nowrap hidden sm:inline">
            Projects
          </span>
          <span className="text-slate-300 dark:text-slate-700 hidden sm:inline" aria-hidden="true">
            /
          </span>
          <h1
            className="text-base font-semibold text-slate-900 dark:text-slate-100 truncate"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            {VIEW_TITLES[activeView]}
          </h1>
        </nav>
      </div>

      <button
        type="button"
        onClick={onAddProject}
        className="inline-flex items-center gap-2 px-4 py-2 min-h-[40px] text-sm font-medium text-white bg-blue-600 rounded-xl hover:bg-blue-700 active:bg-blue-800 transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
      >
        <Plus className="h-4 w-4" aria-hidden="true" />
        <span>New Project</span>
      </button>
    </header>
  );
}
