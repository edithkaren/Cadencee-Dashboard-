import { useMemo } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { setActiveView, setSearchQuery } from '../store/projectsSlice';
import type { ProjectStatus } from '../types/project';

interface WorkloadRow {
  name: string;
  shortName: string;
  role: string;
  projectCount: number;
  Completed: number;
  'In Progress': number;
  'In Review': number;
  Planning: number;
  'At Risk': number;
  totalTasks: number;
}

const SERIES_CONFIG: ReadonlyArray<{
  key: ProjectStatus;
  color: string;
  label: string;
}> = [
  { key: 'Completed', color: '#16A34A', label: 'Completed' },
  { key: 'In Progress', color: '#2563EB', label: 'In Progress' },
  { key: 'In Review', color: '#D97706', label: 'In Review' },
  { key: 'Planning', color: '#94A3B8', label: 'Planning' },
  { key: 'At Risk', color: '#DC2626', label: 'At Risk' },
];

interface CustomTooltipProps {
  active?: boolean;
  payload?: Array<{
    name?: string;
    value?: number;
    color?: string;
    payload?: WorkloadRow;
  }>;
}

function WorkloadTooltip({ active, payload }: CustomTooltipProps) {
  if (!active || !payload || payload.length === 0) return null;
  const row = payload[0]?.payload;
  if (!row) return null;

  return (
    <div className="bg-white dark:bg-[#0F1521] border border-slate-200 dark:border-slate-700 rounded-xl shadow-lg px-3.5 py-2.5 text-xs min-w-[180px]">
      <div className="font-semibold text-slate-900 dark:text-slate-100">{row.name}</div>
      <div className="text-[11px] text-slate-500 dark:text-slate-400 mb-2">
        {row.role} · {row.projectCount} project{row.projectCount === 1 ? '' : 's'}
      </div>
      <div className="space-y-1 border-t border-slate-100 dark:border-slate-800 pt-2">
        {SERIES_CONFIG.map(({ key, color }) => {
          const val = row[key];
          if (val === 0) return null;
          return (
            <div key={key} className="flex items-center justify-between gap-4">
              <span className="flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
                <span
                  className="h-2 w-2 rounded-xs shrink-0"
                  style={{ backgroundColor: color }}
                  aria-hidden="true"
                />
                <span>{key}</span>
              </span>
              <span className="font-mono tabular-nums font-medium text-slate-900 dark:text-slate-100">
                {val}
              </span>
            </div>
          );
        })}
        <div className="flex items-center justify-between gap-4 pt-1 border-t border-slate-100 dark:border-slate-800 font-semibold text-slate-900 dark:text-slate-100">
          <span>Total assigned</span>
          <span className="font-mono tabular-nums">{row.totalTasks} tasks</span>
        </div>
      </div>
    </div>
  );
}

export function TeamWorkloadWidget() {
  const dispatch = useAppDispatch();
  const { items, theme, searchQuery, activeView, isLoading } = useAppSelector(
    (state) => state.projects,
  );

  const chartData = useMemo<WorkloadRow[]>(() => {
    const memberMap = new Map<
      string,
      WorkloadRow & { projectIds: Set<string> }
    >();

    for (const project of items) {
      const team =
        project.team.length > 0
          ? project.team
          : [{ id: `lead-${project.id}`, name: project.owner, role: 'Project Lead' }];

      const teamSize = team.length;
      const completedTotal = project.metrics.tasksCompleted;
      const remainingTotal = Math.max(0, project.metrics.tasksTotal - completedTotal);

      team.forEach((member, idx) => {
        const key = member.name.trim();
        if (!key) return;

        const completedShare =
          Math.floor(completedTotal / teamSize) +
          (idx < completedTotal % teamSize ? 1 : 0);
        const remainingShare =
          Math.floor(remainingTotal / teamSize) +
          (idx < remainingTotal % teamSize ? 1 : 0);

        let entry = memberMap.get(key);
        if (!entry) {
          const parts = key.split(/\s+/);
          const shortName =
            parts.length > 1
              ? `${parts[0]} ${parts[parts.length - 1][0]}.`
              : parts[0];
          entry = {
            name: key,
            shortName,
            role: member.role,
            projectCount: 0,
            Completed: 0,
            'In Progress': 0,
            'In Review': 0,
            Planning: 0,
            'At Risk': 0,
            totalTasks: 0,
            projectIds: new Set<string>(),
          };
          memberMap.set(key, entry);
        }

        if (!entry.projectIds.has(project.id)) {
          entry.projectIds.add(project.id);
          entry.projectCount = entry.projectIds.size;
        }

        entry.Completed += completedShare;
        if (project.status !== 'Completed') {
          entry[project.status] += remainingShare;
        } else {
          entry.Completed += remainingShare;
        }
        entry.totalTasks += completedShare + remainingShare;
      });
    }

    return Array.from(memberMap.values())
      .map(({ projectIds: _ignored, ...row }) => row)
      .sort((a, b) => b.totalTasks - a.totalTasks)
      .slice(0, 10);
  }, [items]);

  const isDark = theme === 'dark';
  const axisTickColor = isDark ? '#94A3B8' : '#64748B';
  const gridColor = isDark ? '#1E293B' : '#E2E8F0';

  const handleBarClick = (data: unknown) => {
    const clicked = data as { name?: string; payload?: WorkloadRow } | null;
    const memberName = clicked?.payload?.name ?? clicked?.name;
    if (!memberName) return;

    if (activeView === 'activity') {
      dispatch(setActiveView('all'));
    }
    dispatch(
      setSearchQuery(searchQuery.toLowerCase() === memberName.toLowerCase() ? '' : memberName),
    );
  };

  return (
    <section
      aria-label="Team workload distribution"
      className="bg-white dark:bg-[#111723] border border-slate-200/90 dark:border-slate-800 rounded-2xl p-5"
    >
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-4 border-b border-slate-100 dark:border-slate-800">
        <div>
          <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            Team Workload
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Task distribution across top {chartData.length} team members by project status
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs">
          {SERIES_CONFIG.map(({ key, color, label }) => (
            <span
              key={key}
              className="inline-flex items-center gap-1.5 text-slate-600 dark:text-slate-300"
            >
              <span
                className="h-2.5 w-2.5 rounded-xs shrink-0"
                style={{ backgroundColor: color }}
                aria-hidden="true"
              />
              <span>{label}</span>
            </span>
          ))}
        </div>
      </div>

      {isLoading ? (
        <div className="h-60 pt-4 flex items-end gap-4">
          {[0, 1, 2, 3, 4, 5, 6, 7].map((bar) => (
            <div
              key={bar}
              className="flex-1 bg-slate-100 dark:bg-slate-800 rounded-t-lg animate-pulse"
              style={{ height: `${35 + ((bar * 17) % 55)}%` }}
            />
          ))}
        </div>
      ) : chartData.length === 0 ? (
        <div className="h-52 flex items-center justify-center text-sm text-slate-500 dark:text-slate-400">
          Add a project to visualize team task distribution.
        </div>
      ) : (
        <div className="pt-4">
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={chartData}
                margin={{ top: 8, right: 8, left: -16, bottom: 4 }}
                barCategoryGap="24%"
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke={gridColor}
                />
                <XAxis
                  dataKey="shortName"
                  tick={{ fill: axisTickColor, fontSize: 12 }}
                  axisLine={{ stroke: gridColor }}
                  tickLine={false}
                />
                <YAxis
                  allowDecimals={false}
                  tick={{ fill: axisTickColor, fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  cursor={{ fill: isDark ? 'rgba(148,163,184,0.08)' : 'rgba(15,23,42,0.04)' }}
                  content={<WorkloadTooltip />}
                />
                {SERIES_CONFIG.map(({ key, color }, idx) => (
                  <Bar
                    key={key}
                    dataKey={key}
                    stackId="workload"
                    fill={color}
                    onClick={handleBarClick}
                    className="cursor-pointer"
                    radius={idx === SERIES_CONFIG.length - 1 ? [4, 4, 0, 0] : [0, 0, 0, 0]}
                  />
                ))}
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-2 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
            <span>Click any bar to filter projects by team member</span>
            {searchQuery && (
              <button
                type="button"
                onClick={() => dispatch(setSearchQuery(''))}
                className="font-medium text-blue-600 dark:text-blue-400 hover:underline"
              >
                Clear filter ({searchQuery})
              </button>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
