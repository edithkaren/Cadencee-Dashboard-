import { useEffect } from 'react';
import { X } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { dismissToast } from '../store/projectsSlice';
import { getStatusTextClass } from '../utils/projectFormatters';

export function LiveToast() {
  const dispatch = useAppDispatch();
  const latestToast = useAppSelector((state) => state.projects.latestToast);

  useEffect(() => {
    if (!latestToast) return;
    const timer = window.setTimeout(() => {
      dispatch(dismissToast());
    }, 4000);
    return () => window.clearTimeout(timer);
  }, [latestToast, dispatch]);

  if (!latestToast || !latestToast.toStatus) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed top-20 right-5 z-30 max-w-sm bg-white dark:bg-[#111723] border border-slate-200 dark:border-slate-800 rounded-xl shadow-lg px-4 py-3 flex items-start justify-between gap-3"
    >
      <div className="text-xs leading-relaxed">
        <div className="font-semibold text-slate-900 dark:text-slate-100">
          {latestToast.projectName}
        </div>
        <div className="text-slate-600 dark:text-slate-300 mt-0.5">
          Status updated to{' '}
          <span className={`font-semibold ${getStatusTextClass(latestToast.toStatus)}`}>
            {latestToast.toStatus}
          </span>{' '}
          <span className="text-slate-400 dark:text-slate-500">· WebSocket</span>
        </div>
      </div>
      <button
        type="button"
        onClick={() => dispatch(dismissToast())}
        aria-label="Dismiss notification"
        className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-700 dark:hover:text-slate-200"
      >
        <X className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}
