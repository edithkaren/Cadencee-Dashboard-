import { Radio } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { setSelectedProjectId } from '../store/projectsSlice';
import { wsClient } from '../services/wsClient';
import { formatRelativeTime, getStatusTextClass } from '../utils/projectFormatters';

export function ActivityView() {
  const dispatch = useAppDispatch();
  const { items, activities, simulationActive } = useAppSelector(
    (state) => state.projects,
  );

  return (
    <section
      aria-label="Live WebSocket activity feed"
      className="bg-white dark:bg-[#111723] border border-slate-200/90 dark:border-slate-800 rounded-2xl overflow-hidden"
    >
      <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            Real-Time Event Stream
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            {simulationActive
              ? 'Server-side WebSocket stream is actively broadcasting status transitions.'
              : 'Automatic status stream is paused. Trigger a manual broadcast or resume in the sidebar.'}
          </p>
        </div>
        <button
          type="button"
          onClick={() => wsClient.triggerSimulation()}
          className="inline-flex items-center justify-center gap-2 px-3.5 py-2 min-h-[40px] text-xs font-medium text-blue-700 dark:text-blue-300 bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800/60 rounded-xl hover:bg-blue-100 dark:hover:bg-blue-900/40 transition-colors whitespace-nowrap shrink-0"
        >
          <Radio className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Push Status Update</span>
        </button>
      </div>

      {activities.length === 0 ? (
        <div className="px-6 py-12 text-center text-sm text-slate-500 dark:text-slate-400">
          No WebSocket events recorded yet. Updates will appear here as they arrive.
        </div>
      ) : (
        <ul className="divide-y divide-slate-200 dark:divide-slate-800">
          {activities.map((event) => {
            const canOpen =
              event.action !== 'deleted' &&
              items.some((p) => p.id === event.projectId);
            return (
              <li
                key={event.id}
                onClick={() => {
                  if (canOpen) dispatch(setSelectedProjectId(event.projectId));
                }}
                className={`px-5 py-3.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1.5 text-sm transition-colors ${
                  canOpen
                    ? 'cursor-pointer hover:bg-slate-50/80 dark:hover:bg-slate-800/40'
                    : ''
                }`}
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                    <span className="font-mono text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                      {event.projectCode}
                    </span>
                    <span className="font-medium text-slate-900 dark:text-slate-100">
                      {event.projectName}
                    </span>
                    {event.action === 'status_changed' &&
                      event.fromStatus &&
                      event.toStatus && (
                        <span className="text-slate-600 dark:text-slate-300 text-xs sm:text-sm">
                          moved from{' '}
                          <span className={`font-medium ${getStatusTextClass(event.fromStatus)}`}>
                            {event.fromStatus}
                          </span>{' '}
                          to{' '}
                          <span className={`font-medium ${getStatusTextClass(event.toStatus)}`}>
                            {event.toStatus}
                          </span>
                        </span>
                      )}
                    {event.action === 'created' && (
                      <span className="text-slate-600 dark:text-slate-300 text-xs sm:text-sm">
                        created as{' '}
                        <span
                          className={`font-medium ${
                            event.toStatus
                              ? getStatusTextClass(event.toStatus)
                              : 'text-slate-800 dark:text-slate-200'
                          }`}
                        >
                          {event.toStatus}
                        </span>
                      </span>
                    )}
                    {event.action === 'updated' && (
                      <span className="text-slate-600 dark:text-slate-300 text-xs sm:text-sm">
                        details updated
                      </span>
                    )}
                    {event.action === 'deleted' && (
                      <span className="text-rose-700 dark:text-rose-400 text-xs sm:text-sm font-medium">
                        removed from portfolio
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 shrink-0">
                  <span>
                    {event.source === 'websocket_stream' ? 'WebSocket Stream' : 'Manual Action'}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono tabular-nums">
                    {formatRelativeTime(event.timestamp)}
                  </span>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
