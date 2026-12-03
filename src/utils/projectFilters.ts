import type { SortOption, WorkspaceView } from '../store/projectsSlice';
import type { Project, ProjectStatus } from '../types/project';

const STATUS_ORDER: Record<ProjectStatus, number> = {
  'At Risk': 0,
  'In Progress': 1,
  'In Review': 2,
  Planning: 3,
  Completed: 4,
};

export function filterAndSortProjects(
  items: Project[],
  options: {
    searchQuery: string;
    statusFilter: 'All' | ProjectStatus;
    sortBy: SortOption;
    activeView: WorkspaceView;
  },
): Project[] {
  const query = options.searchQuery.trim().toLowerCase();

  const filtered = items.filter((project) => {
    if (options.activeView === 'active' && project.status === 'Completed') {
      return false;
    }
    if (options.activeView === 'completed' && project.status !== 'Completed') {
      return false;
    }
    if (options.statusFilter !== 'All' && project.status !== options.statusFilter) {
      return false;
    }
    if (query) {
      const haystack = `${project.name} ${project.code} ${project.owner} ${project.description}`.toLowerCase();
      if (!haystack.includes(query)) {
        return false;
      }
    }
    return true;
  });

  return [...filtered].sort((a, b) => {
    switch (options.sortBy) {
      case 'oldest':
        return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
      case 'name':
        return a.name.localeCompare(b.name);
      case 'status':
        return STATUS_ORDER[a.status] - STATUS_ORDER[b.status];
      case 'newest':
      default:
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    }
  });
}
