import { useId } from 'react';
import type { ProjectStatus } from '../types/project';

interface SparklineProps {
  data: number[];
  status: ProjectStatus;
  width?: number;
  height?: number;
}

function getStrokeColor(status: ProjectStatus): string {
  switch (status) {
    case 'Completed':
      return '#16A34A';
    case 'In Progress':
      return '#2563EB';
    case 'In Review':
      return '#D97706';
    case 'At Risk':
      return '#DC2626';
    case 'Planning':
    default:
      return '#64748B';
  }
}

export function Sparkline({
  data,
  status,
  width = 108,
  height = 26,
}: SparklineProps) {
  const gradientId = useId();
  const pointsSource = data.length >= 2 ? data : [0, ...(data.length === 1 ? data : [0])];

  const padX = 3;
  const padY = 4;
  const innerWidth = width - padX * 2;
  const innerHeight = height - padY * 2;

  const minVal = Math.min(...pointsSource);
  const maxVal = Math.max(...pointsSource);
  const range = maxVal - minVal || 1;

  const coords = pointsSource.map((val, idx) => {
    const x = padX + (idx / (pointsSource.length - 1)) * innerWidth;
    const normalizedY = maxVal === minVal ? 0.5 : (val - minVal) / range;
    const y = padY + (1 - normalizedY) * innerHeight;
    return { x, y };
  });

  const linePoints = coords
    .map((pt) => `${pt.x.toFixed(1)},${pt.y.toFixed(1)}`)
    .join(' ');

  const areaPath = [
    `M ${coords[0].x.toFixed(1)} ${(height - padY + 2).toFixed(1)}`,
    ...coords.map((pt) => `L ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`),
    `L ${coords[coords.length - 1].x.toFixed(1)} ${(height - padY + 2).toFixed(1)}`,
    'Z',
  ].join(' ');

  const strokeColor = getStrokeColor(status);
  const lastPoint = coords[coords.length - 1];

  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      className="overflow-visible shrink-0"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={strokeColor} stopOpacity="0.16" />
          <stop offset="100%" stopColor={strokeColor} stopOpacity="0" />
        </linearGradient>
      </defs>

      <path d={areaPath} fill={`url(#${gradientId})`} />

      <polyline
        fill="none"
        stroke={strokeColor}
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
        points={linePoints}
      />

      <circle
        cx={lastPoint.x}
        cy={lastPoint.y}
        r="2.25"
        fill={strokeColor}
      />
    </svg>
  );
}
