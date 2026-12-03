import { useEffect, useState, type FormEvent } from 'react';
import { X } from 'lucide-react';
import { useAppSelector } from '../store/hooks';

interface NewTaskModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (payload: { projectId: string; title: string; completed: boolean }) => void;
}

export function NewTaskModal({ isOpen, onClose, onSubmit }: NewTaskModalProps) {
  const { items, selectedProjectId } = useAppSelector((state) => state.projects);
  const [projectId, setProjectId] = useState('');
  const [title, setTitle] = useState('');
  const [completed, setCompleted] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    const defaultProject =
      items.find((p) => p.id === selectedProjectId) ??
      items.find((p) => p.status !== 'Completed') ??
      items[0];
    setProjectId(defaultProject?.id ?? '');
    setTitle('');
    setCompleted(false);
    setError('');
  }, [isOpen, items, selectedProjectId]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmedTitle = title.trim();
    if (!projectId) {
      setError('Select a target project.');
      return;
    }
    if (!trimmedTitle) {
      setError('Task title is required.');
      return;
    }
    if (trimmedTitle.length > 140) {
      setError('Task title must be 140 characters or fewer.');
      return;
    }

    onSubmit({ projectId, title: trimmedTitle, completed });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="new-task-modal-title"
    >
      <div
        className="fixed inset-0 bg-slate-900/45 dark:bg-black/65 backdrop-blur-[1px]"
        onClick={onClose}
        aria-hidden="true"
      />

      <div className="relative z-10 w-full max-w-md bg-white dark:bg-[#111723] border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 dark:border-slate-800">
          <h2
            id="new-task-modal-title"
            className="text-base font-semibold text-slate-900 dark:text-slate-100"
          >
            Add Project Task
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-100"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <div
              role="alert"
              className="px-3.5 py-2.5 text-xs font-medium text-rose-800 dark:text-rose-200 bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 rounded-xl"
            >
              {error}
            </div>
          )}

          <div>
            <label
              htmlFor="quick-task-project"
              className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
            >
              Target Project
            </label>
            <select
              id="quick-task-project"
              value={projectId}
              onChange={(e) => {
                setProjectId(e.target.value);
                if (error) setError('');
              }}
              disabled={items.length === 0}
              className="w-full min-h-[40px] px-3 py-2 text-sm text-slate-900 dark:text-slate-100 bg-white dark:bg-slate-900/70 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:border-blue-600 focus:ring-1 focus:ring-blue-600"
            >
              {items.length === 0 ? (
                <option value="">No projects available</option>
              ) : (
                items.map((project) => (
                  <option key={project.id} value={project.id} className="text-slate-900">
                    {project.code} — {project.name}
                  </option>
                ))
              )}
            </select>
          </div>

          <div>
            <label
              htmlFor="quick-task-title"
              className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
            >
              Task Title
            </label>
            <input
              id="quick-task-title"
              type="text"
              autoFocus
              required
              maxLength={140}
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                if (error) setError('');
              }}
              placeholder="e.g., Verify webhook retry backoff limits"
              className="w-full min-h-[40px] px-3 py-2 text-sm text-slate-900 dark:text-slate-100 bg-white dark:bg-slate-900/70 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:border-blue-600 focus:ring-1 focus:ring-blue-600"
            />
          </div>

          <div>
            <span className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              Initial State
            </span>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setCompleted(false)}
                className={`min-h-[40px] px-3 py-2 text-xs font-medium rounded-xl border transition-colors ${
                  !completed
                    ? 'bg-blue-50 dark:bg-blue-950/50 text-blue-700 dark:text-blue-300 border-blue-300 dark:border-blue-800'
                    : 'bg-white dark:bg-slate-900/50 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800'
                }`}
              >
                Open Task
              </button>
              <button
                type="button"
                onClick={() => setCompleted(true)}
                className={`min-h-[40px] px-3 py-2 text-xs font-medium rounded-xl border transition-colors ${
                  completed
                    ? 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 border-emerald-300 dark:border-emerald-800'
                    : 'bg-white dark:bg-slate-900/50 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800'
                }`}
              >
                Completed
              </button>
            </div>
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 min-h-[40px] text-sm font-medium text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={items.length === 0}
              className="px-4 py-2 min-h-[40px] text-sm font-medium text-white bg-blue-600 rounded-xl hover:bg-blue-700 disabled:opacity-50 transition-colors"
            >
              Add Task
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
