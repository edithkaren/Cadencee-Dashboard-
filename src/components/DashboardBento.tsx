import { useMemo } from 'react';
import { ArrowUpRight, Radio } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import {
  setActiveView,
  setSelectedProjectId,
  setStatusFilter,
} from '../store/projectsSlice';
import type { ProjectStatus } from '../types/project';
import {
  formatRelativeTime,
  getStatusBarClass,
  getStatusTextClass,
  PROJECT_STATUSES,
} from '../utils/projectFormatters';

const DAY_LABELS = ['D-6', 'D-5', 'D-4', 'D-3', 'D-2', 'Yesterday', 'Today'];

interface CircularProgressRingProps {
  percentage: number;
  strokeClass: string;
  label: string;
}

function CircularProgressRing({
  percentage,
  strokeClass,
  label,
}: CircularProgressRingProps) {
  const clamped = Math.max(0, Math.min(100, Math.round(percentage)));
  const size = 56;
  const strokeWidth = 5;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (clamped / 100) * circumference;

  return (
    <div
      className="relative flex items-center justify-center shrink-0"
      style={{ width: size, height: size }}
      role="progressbar"
      aria-label={label}
      aria-valuenow={clamped}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        className="-rotate-90"
        aria-hidden="true"
      >
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          strokeWidth={strokeWidth}
          className="stroke-slate-100 dark:stroke-slate-800"
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          className={`transition-[stroke-dashoffset] duration-500 ease-out motion-reduce:transition-none ${strokeClass}`}
        />
      </svg>
      <span className="absolute font-mono text-xs font-semibold tabular-nums text-slate-900 dark:text-slate-100">
        {clamped}%
      </span>
    </div>
  );
}

export function DashboardBento() {
  const dispatch = useAppDispatch();
  const { items, activities, statusFilter, activeView, wsStatus, simulationActive } =
    useAppSelector((state) => state.projects);

  const stats = useMemo(() => {
    const total = items.length;
    const inProgressItems = items.filter((p) => p.status === 'In Progress');
    const inReviewItems = items.filter((p) => p.status === 'In Review');
    const completedItems = items.filter((p) => p.status === 'Completed');
    const atRiskItems = items.filter((p) => p.status === 'At Risk');

    const totalTasks = items.reduce((sum, p) => sum + p.metrics.tasksTotal, 0);
    const doneTasks = items.reduce((sum, p) => sum + p.metrics.tasksCompleted, 0);
    const completionRate =
      totalTasks > 0 ? Math.round((doneTasks / totalTasks) * 100) : 0;

    const avgGroupCompletion = (group: typeof items) => {
      if (group.length === 0) return 0;
      const sum = group.reduce((acc, p) => acc + p.metrics.progress, 0);
      return Math.round(sum / group.length);
    };

    const inProgressTasksTotal = inProgressItems.reduce(
      (sum, p) => sum + p.metrics.tasksTotal,
      0,
    );
    const inProgressTasksDone = inProgressItems.reduce(
      (sum, p) => sum + p.metrics.tasksCompleted,
      0,
    );

    const inReviewTasksTotal = inReviewItems.reduce(
      (sum, p) => sum + p.metrics.tasksTotal,
      0,
    );
    const inReviewTasksDone = inReviewItems.reduce(
      (sum, p) => sum + p.metrics.tasksCompleted,
      0,
    );

    const completedProjectRate =
      total > 0 ? Math.round((completedItems.length / total) * 100) : 0;

    const dailyVelocity = [0, 0, 0, 0, 0, 0, 0];
    for (const p of items) {
      p.metrics.velocity7d.forEach((val, idx) => {
        if (idx < 7) dailyVelocity[idx] += val;
      });
    }
    const total7dTasks = dailyVelocity.reduce((sum, v) => sum + v, 0);
    const maxDay = Math.max(...dailyVelocity, 1);

    const statusCounts = PROJECT_STATUSES.map((status) => ({
      status,
      count: items.filter((p) => p.status === status).length,
    }));

    return {
      total,
      inProgress: inProgressItems.length,
      inProgressCompletion: avgGroupCompletion(inProgressItems),
      inProgressTasksDone,
      inProgressTasksTotal,
      inReview: inReviewItems.length,
      inReviewCompletion: avgGroupCompletion(inReviewItems),
      inReviewTasksDone,
      inReviewTasksTotal,
      completed: completedItems.length,
      completedProjectRate,
      atRisk: atRiskItems.length,
      totalTasks,
      doneTasks,
      completionRate,
      dailyVelocity,
      total7dTasks,
      maxDay,
      statusCounts,
    };
  }, [items]);

  const recentEvents = activities.slice(0, 4);

  const progressIndicators: Array<{
    label: string;
    percentage: number;
    metricLine: string;
    subtext: string;
    filter: 'All' | ProjectStatus;
    strokeClass: string;
  }> = [
    {
      label: 'Total Completion',
      percentage: stats.completionRate,
      metricLine: `${stats.doneTasks}/${stats.totalTasks} tasks`,
      subtext: `${stats.total} total projects`,
      filter: 'All',
      strokeClass: 'stroke-slate-900 dark:stroke-slate-100',
    },
    {
      label: 'In Progress',
      percentage: stats.inProgressCompletion,
      metricLine: `${stats.inProgress} active`,
      subtext: `${stats.inProgressTasksDone}/${stats.inProgressTasksTotal} tasks done`,
      filter: 'In Progress',
      strokeClass: 'stroke-blue-600 dark:stroke-blue-500',
    },
    {
      label: 'In Review',
      percentage: stats.inReviewCompletion,
      metricLine: `${stats.inReview} pending`,
      subtext: `${stats.inReviewTasksDone}/${stats.inReviewTasksTotal} tasks done`,
      filter: 'In Review',
      strokeClass: 'stroke-amber-500 dark:stroke-amber-400',
    },
    {
      label: 'Shipped Ratio',
      percentage: stats.completedProjectRate,
      metricLine: `${stats.completed}/${stats.total} shipped`,
      subtext:
        stats.atRisk > 0 ? `${stats.atRisk} project at risk` : 'Zero at-risk items',
      filter: 'Completed',
      strokeClass: 'stroke-emerald-600 dark:stroke-emerald-500',
    },
  ];

  const handleFilterClick = (filter: 'All' | ProjectStatus) => {
    if (activeView === 'activity') {
      dispatch(setActiveView('all'));
    }
    dispatch(setStatusFilter(filter));
  };

  return (
    <section
      aria-label="Portfolio dashboard overview"
      className="grid grid-cols-1 xl:grid-cols-12 gap-4"
    >
      {/* Left 8-col Bento Block: Circular Completion Indicators + Delivery Velocity & Status Mix */}
      <div className="xl:col-span-8 bg-white dark:bg-[#111723] border border-slate-200/90 dark:border-slate-800 rounded-2xl overflow-hidden flex flex-col">
        {/* Top Circular Progress Row */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-slate-200/80 dark:divide-slate-800 border-b border-slate-200/80 dark:border-slate-800">
          {progressIndicators.map((item) => {
            const isSelected = statusFilter === item.filter && activeView !== 'activity';
            return (
              <button
                key={item.label}
                type="button"
                onClick={() => handleFilterClick(item.filter)}
                className={`text-left px-4 py-4 flex items-center gap-3.5 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-blue-600 ${
                  isSelected
                    ? 'bg-blue-50/50 dark:bg-blue-950/30'
                    : 'hover:bg-slate-50/80 dark:hover:bg-slate-800/40'
                }`}
              >
                <CircularProgressRing
                  percentage={item.percentage}
                  strokeClass={item.strokeClass}
                  label={`${item.label} percentage`}
                />
                <div className="min-w-0">
                  <span className="block text-xs font-medium text-slate-500 dark:text-slate-400 truncate">
                    {item.label}
                  </span>
                  <span className="mt-0.5 block text-sm font-semibold text-slate-900 dark:text-slate-100 tabular-nums truncate">
                    {item.metricLine}
                  </span>
                  <span className="mt-0.5 block text-[11px] text-slate-500 dark:text-slate-400 truncate">
                    {item.subtext}
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        {/* Bottom Visualization Row: 7-Day Velocity Chart + Portfolio Mix */}
        <div className="grid grid-cols-1 md:grid-cols-12 divide-y md:divide-y-0 md:divide-x divide-slate-200/80 dark:divide-slate-800 flex-1">
          {/* 7-Day Portfolio Velocity Bar Chart */}
          <div className="md:col-span-7 p-5 flex flex-col justify-between gap-4">
            <div className="flex items-baseline justify-between gap-2">
              <div>
                <h2 className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                  7-Day Delivery Velocity
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Tasks completed across active workstreams
                </p>
              </div>
              <div className="text-right shrink-0">
                <span className="font-mono text-sm font-semibold tabular-nums text-slate-900 dark:text-slate-100">
                  {stats.total7dTasks}
                </span>
                <span className="ml-1 text-xs text-slate-500 dark:text-slate-400">
                  tasks / 7d
                </span>
              </div>
            </div>

            <div
              className="grid grid-cols-7 gap-2 items-end h-24 pt-2"
              aria-label="7 day task completion bars"
            >
              {stats.dailyVelocity.map((count, index) => {
                const heightPct = Math.max(12, Math.round((count / stats.maxDay) * 100));
                const isToday = index === 6;
                return (
                  <div
                    key={DAY_LABELS[index]}
                    className="flex flex-col items-center justify-end h-full gap-1.5"
                  >
                    <span className="font-mono text-[10px] tabular-nums text-slate-500 dark:text-slate-400">
                      {count}
                    </span>
                    <div className="w-full flex-1 flex items-end">
                      <div
                        className={`w-full rounded-t-md transition-all duration-300 ${
                          isToday
                            ? 'bg-blue-600 dark:bg-blue-500'
                            : 'bg-slate-200 dark:bg-slate-700/80 hover:bg-blue-300 dark:hover:bg-blue-600/60'
                        }`}
                        style={{ height: `${heightPct}%` }}
                        title={`${DAY_LABELS[index]}: ${count} tasks`}
                      />
                    </div>
                    <span className="text-[10px] text-slate-400 dark:text-slate-500 whitespace-nowrap">
                      {index === 6 ? 'Today' : index === 5 ? 'Yest' : DAY_LABELS[index]}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Status Distribution Breakdown */}
          <div className="md:col-span-5 p-5 flex flex-col justify-between gap-3">
            <div className="flex items-center justify-between">
              <h2 className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                Status Breakdown
              </h2>
              <span className="font-mono text-xs tabular-nums text-slate-500 dark:text-slate-400">
                {stats.completed}/{stats.total} done
              </span>
            </div>

            {/* Segmented Proportional Bar */}
            <div className="h-2 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden flex">
              {stats.total > 0 &&
                stats.statusCounts.map(({ status, count }) => {
                  if (count === 0) return null;
                  const widthPct = (count / stats.total) * 100;
                  return (
                    <div
                      key={status}
                      className={`h-full transition-all duration-300 ${getStatusBarClass(status)}`}
                      style={{ width: `${widthPct}%` }}
                      title={`${status}: ${count}`}
                    />
                  );
                })}
            </div>

            <div className="space-y-1.5">
              {stats.statusCounts.map(({ status, count }) => (
                <button
                  key={status}
                  type="button"
                  onClick={() => handleFilterClick(status)}
                  className="w-full flex items-center justify-between text-xs py-0.5 rounded hover:bg-slate-50 dark:hover:bg-slate-800/50 px-1 -mx-1 transition-colors"
                >
                  <span className={`font-medium ${getStatusTextClass(status)}`}>
                    {status}
                  </span>
                  <span className="font-mono tabular-nums text-slate-600 dark:text-slate-300">
                    {count}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Right 4-col Bento Block: Live WebSocket Feed */}
      <div className="xl:col-span-4 bg-white dark:bg-[#111723] border border-slate-200/90 dark:border-slate-800 rounded-2xl p-5 flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-100 dark:border-slate-800">
            <div className="flex items-center gap-2 min-w-0">
              <span
                className={`h-2 w-2 rounded-full shrink-0 ${
                  wsStatus === 'connected'
                    ? 'bg-emerald-600'
                    : wsStatus === 'connecting'
                      ? 'bg-amber-500'
                      : 'bg-rose-600'
                } ${wsStatus === 'connected' && simulationActive ? 'animate-pulse' : ''}`}
                aria-hidden="true"
              />
              <h2 className="text-xs font-semibold text-slate-700 dark:text-slate-200 truncate">
                Live WebSocket Stream
              </h2>
            </div>

            <button
              type="button"
              onClick={() => dispatch(setActiveView('activity'))}
              className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 whitespace-nowrap shrink-0"
            >
              <span>All activity</span>
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>

          {recentEvents.length === 0 ? (
            <div className="py-8 text-center text-xs text-slate-500 dark:text-slate-400">
              <Radio className="mx-auto h-5 w-5 text-slate-400 mb-2" aria-hidden="true" />
              Listening for live project updates...
            </div>
          ) : (
            <ul className="divide-y divide-slate-100 dark:divide-slate-800/80 mt-1">
              {recentEvents.map((event) => {
                const canOpen =
                  event.action !== 'deleted' &&
                  items.some((p) => p.id === event.projectId);
                return (
                  <li key={event.id} className="py-2.5">
                    <button
                      type="button"
                      disabled={!canOpen}
                      onClick={() => {
                        if (canOpen) dispatch(setSelectedProjectId(event.projectId));
                      }}
                      className={`w-full text-left flex items-start justify-between gap-2 rounded-md transition-colors ${
                        canOpen
                          ? 'hover:bg-slate-50 dark:hover:bg-slate-800/50 cursor-pointer px-1.5 -mx-1.5 py-1'
                          : 'cursor-default'
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="text-xs font-medium text-slate-900 dark:text-slate-100 truncate">
                          {event.projectName}
                        </div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 truncate">
                          {event.action === 'status_changed' && event.toStatus ? (
                            <>
                              Moved to{' '}
                              <span className={`font-medium ${getStatusTextClass(event.toStatus)}`}>
                                {event.toStatus}
                              </span>
                            </>
                          ) : event.action === 'created' ? (
                            'Project created'
                          ) : event.action === 'deleted' ? (
                            'Removed from portfolio'
                          ) : (
                            'Details updated'
                          )}
                        </div>
                      </div>
                      <span className="font-mono text-[11px] tabular-nums text-slate-400 dark:text-slate-500 shrink-0">
                        {formatRelativeTime(event.timestamp)}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        <div className="pt-3 mt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
          <span>
            {simulationActive ? 'Auto-broadcast every 8s' : 'Auto-broadcast paused'}
          </span>
          <span className="font-mono tabular-nums">
            {activities.length} logged
          </span>
        </div>
      </div>
    </section>
  );
}
