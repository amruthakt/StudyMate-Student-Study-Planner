import {
  Calendar,
  Check,
  CheckCircle2,
  Edit3,
  Flag,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { StudyTask, Subject, TaskSortOption, TaskStatusFilter } from '../types/study';
import { formatDisplayDate, getDeadlineStatus, getPriorityWeight } from '../utils/dateUtils';

interface TasksViewProps {
  tasks: StudyTask[];
  subjects: Subject[];
  selectedSubjectId: string;
  onChangeSubjectFilter: (subjectId: string) => void;
  onToggleComplete: (taskId: string) => void;
  onViewTask: (task: StudyTask) => void;
  onEditTask: (task: StudyTask) => void;
  onDeleteTask: (task: StudyTask) => void;
  onOpenNewTask: () => void;
}

export function TasksView({
  tasks,
  subjects,
  selectedSubjectId,
  onChangeSubjectFilter,
  onToggleComplete,
  onViewTask,
  onEditTask,
  onDeleteTask,
  onOpenNewTask,
}: TasksViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<TaskStatusFilter>('all');
  const [sortBy, setSortBy] = useState<TaskSortOption>('dueDate');

  const subjectMap = useMemo(
    () => new Map(subjects.map((s) => [s.id, s.name])),
    [subjects]
  );

  const filteredTasks = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return tasks
      .filter((task) => {
        if (selectedSubjectId !== 'all' && task.subjectId !== selectedSubjectId) {
          return false;
        }
        if (statusFilter === 'pending' && task.completed) {
          return false;
        }
        if (statusFilter === 'completed' && !task.completed) {
          return false;
        }
        if (query) {
          const subjName = (subjectMap.get(task.subjectId) ?? '').toLowerCase();
          const matchTitle = task.title.toLowerCase().includes(query);
          const matchDesc = task.description.toLowerCase().includes(query);
          const matchSubj = subjName.includes(query);
          if (!matchTitle && !matchDesc && !matchSubj) {
            return false;
          }
        }
        return true;
      })
      .sort((a, b) => {
        // Keep pending tasks before completed tasks when sorting by due date
        if (sortBy === 'dueDate') {
          if (a.completed !== b.completed) return a.completed ? 1 : -1;
          return a.dueDate.localeCompare(b.dueDate);
        }
        if (sortBy === 'priority') {
          if (a.completed !== b.completed) return a.completed ? 1 : -1;
          const diff = getPriorityWeight(b.priority) - getPriorityWeight(a.priority);
          return diff !== 0 ? diff : a.dueDate.localeCompare(b.dueDate);
        }
        if (sortBy === 'title') {
          return a.title.localeCompare(b.title);
        }
        return b.createdAt.localeCompare(a.createdAt);
      });
  }, [tasks, selectedSubjectId, statusFilter, searchQuery, sortBy, subjectMap]);

  const hasActiveFilters =
    searchQuery.trim() !== '' || selectedSubjectId !== 'all' || statusFilter !== 'all';

  const clearFilters = () => {
    setSearchQuery('');
    onChangeSubjectFilter('all');
    setStatusFilter('all');
  };

  return (
    <div className="space-y-6">
      {/* Search and Filter Controls */}
      <div className="rounded-xl bg-white border border-[#E6DFF5] p-4 sm:p-5 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center gap-3">
          {/* Search Input */}
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#7A6F93]"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search tasks by title, description, or subject..."
              aria-label="Search study tasks"
              className="w-full rounded-lg border border-[#E6DFF5] bg-[#FAF8FD] pl-10 pr-9 py-2.5 text-sm text-[#1E1633] placeholder:text-[#958AB0] focus:bg-white focus:outline-none focus:border-[#6D28D9] focus:ring-2 focus:ring-[#6D28D9]/20"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded text-[#7A6F93] hover:text-[#1E1633]"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          {/* Subject Filter & Sort */}
          <div className="flex flex-col sm:flex-row gap-3">
            <select
              value={selectedSubjectId}
              onChange={(e) => onChangeSubjectFilter(e.target.value)}
              aria-label="Filter by subject"
              className="rounded-lg border border-[#E6DFF5] bg-white px-3.5 py-2.5 text-sm text-[#1E1633] focus:outline-none focus:border-[#6D28D9] focus:ring-2 focus:ring-[#6D28D9]/20 min-w-[180px]"
            >
              <option value="all">All Subjects</option>
              {subjects.map((subject) => (
                <option key={subject.id} value={subject.id}>
                  {subject.name}
                </option>
              ))}
            </select>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as TaskSortOption)}
              aria-label="Sort tasks"
              className="rounded-lg border border-[#E6DFF5] bg-white px-3.5 py-2.5 text-sm text-[#1E1633] focus:outline-none focus:border-[#6D28D9] focus:ring-2 focus:ring-[#6D28D9]/20"
            >
              <option value="dueDate">Sort: Due Date</option>
              <option value="priority">Sort: Priority</option>
              <option value="title">Sort: Title (A–Z)</option>
              <option value="createdAt">Sort: Recently Added</option>
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          {/* Status Filter Tabs */}
          <div
            role="tablist"
            aria-label="Filter tasks by completion status"
            className="inline-flex items-center gap-1 p-1 rounded-lg bg-[#F3EFFB] border border-[#E6DFF5]"
          >
            {(['all', 'pending', 'completed'] as TaskStatusFilter[]).map((status) => {
              const active = statusFilter === status;
              const label =
                status === 'all' ? 'All Tasks' : status === 'pending' ? 'Pending' : 'Completed';
              return (
                <button
                  key={status}
                  role="tab"
                  aria-selected={active}
                  type="button"
                  onClick={() => setStatusFilter(status)}
                  className={`px-3.5 py-1.5 rounded-md text-xs font-medium transition-colors duration-150 whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-[#6D28D9] ${
                    active
                      ? 'bg-white text-[#5B21B6] shadow-xs font-semibold'
                      : 'text-[#5E5475] hover:text-[#1E1633]'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-3 text-xs text-[#5E5475]">
            <span className="font-mono-num">
              Showing {filteredTasks.length} of {tasks.length}{' '}
              {tasks.length === 1 ? 'task' : 'tasks'}
            </span>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={clearFilters}
                className="font-medium text-[#6D28D9] hover:text-[#5B21B6] focus:outline-none focus-visible:underline whitespace-nowrap"
              >
                Clear filters
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Task List */}
      <div className="rounded-xl bg-white border border-[#E6DFF5] overflow-hidden">
        {filteredTasks.length === 0 ? (
          <div className="p-10 text-center">
            <p className="font-display text-base font-semibold text-[#1E1633]">
              {tasks.length === 0 ? 'No study tasks yet' : 'No matching study tasks'}
            </p>
            <p className="mt-1.5 text-sm text-[#5E5475] max-w-md mx-auto">
              {tasks.length === 0
                ? 'Start organizing your coursework by adding your first assignment, lab, or exam review task.'
                : 'Try adjusting your search query, subject filter, or completion status tab.'}
            </p>
            <div className="mt-5 flex items-center justify-center gap-3">
              {hasActiveFilters ? (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="px-4 py-2.5 rounded-lg border border-[#E6DFF5] bg-white text-sm font-medium text-[#1E1633] hover:bg-[#F3EFFB]"
                >
                  Reset Filters
                </button>
              ) : (
                <button
                  type="button"
                  onClick={onOpenNewTask}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#6D28D9] hover:bg-[#5B21B6] text-white text-sm font-medium"
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  <span>Add First Task</span>
                </button>
              )}
            </div>
          </div>
        ) : (
          <ul className="divide-y divide-[#E6DFF5]">
            {filteredTasks.map((task) => {
              const subjectName = subjectMap.get(task.subjectId) ?? 'General';
              const deadline = getDeadlineStatus(task.dueDate, task.completed);

              return (
                <li
                  key={task.id}
                  className={`flex flex-col sm:flex-row sm:items-center justify-between gap-4 px-5 sm:px-6 py-4 transition-colors duration-150 ${
                    task.completed ? 'bg-[#FAF8FD]/70' : 'hover:bg-[#FAF8FD]'
                  }`}
                >
                  <div className="flex items-start gap-3.5 min-w-0 flex-1">
                    <button
                      type="button"
                      onClick={() => onToggleComplete(task.id)}
                      aria-label={
                        task.completed
                          ? `Mark "${task.title}" as pending`
                          : `Mark "${task.title}" as completed`
                      }
                      className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded border transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#6D28D9] ${
                        task.completed
                          ? 'border-[#6D28D9] bg-[#6D28D9] text-white'
                          : 'border-[#C9BEE6] bg-white text-transparent hover:border-[#6D28D9]'
                      }`}
                    >
                      <Check className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>

                    <div className="min-w-0 flex-1">
                      <button
                        type="button"
                        onClick={() => onViewTask(task)}
                        className={`text-left text-sm font-semibold focus:outline-none focus-visible:underline ${
                          task.completed
                            ? 'text-[#7A6F93] line-through'
                            : 'text-[#1E1633] hover:text-[#6D28D9]'
                        }`}
                      >
                        {task.title}
                      </button>

                      {task.description && (
                        <p className="mt-1 text-xs text-[#5E5475] line-clamp-1">
                          {task.description}
                        </p>
                      )}

                      <div className="mt-2 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[#5E5475]">
                        <span className="font-medium text-[#4C1D95]">{subjectName}</span>
                        <span aria-hidden="true">·</span>

                        <span
                          className={`inline-flex items-center gap-1 font-mono-num ${
                            !task.completed && deadline.isOverdue
                              ? 'text-[#B91C1C] font-medium'
                              : !task.completed && deadline.isUrgent
                              ? 'text-[#B45309] font-medium'
                              : 'text-[#5E5475]'
                          }`}
                        >
                          <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>{formatDisplayDate(task.dueDate)}</span>
                          {!task.completed && deadline.daysDiff <= 7 && (
                            <span>({deadline.label})</span>
                          )}
                        </span>

                        <span aria-hidden="true">·</span>

                        <span
                          className={`inline-flex items-center gap-1 font-medium ${
                            task.priority === 'High'
                              ? 'text-[#B91C1C]'
                              : task.priority === 'Medium'
                              ? 'text-[#B45309]'
                              : 'text-[#5E5475]'
                          }`}
                        >
                          <Flag className="h-3 w-3" aria-hidden="true" />
                          <span>{task.priority} Priority</span>
                        </span>

                        {task.completed && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="inline-flex items-center gap-1 font-medium text-[#15803D]">
                              <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>Completed</span>
                            </span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Row Actions */}
                  <div className="flex items-center gap-2 sm:shrink-0 pl-8 sm:pl-0">
                    <button
                      type="button"
                      onClick={() => onEditTask(task)}
                      aria-label={`Edit "${task.title}"`}
                      className="inline-flex h-10 items-center gap-1.5 px-3 rounded-lg border border-[#E6DFF5] bg-white text-xs font-medium text-[#1E1633] hover:bg-[#F3EFFB] transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#6D28D9] whitespace-nowrap"
                    >
                      <Edit3 className="h-3.5 w-3.5 text-[#6D28D9]" aria-hidden="true" />
                      <span>Edit</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteTask(task)}
                      aria-label={`Delete "${task.title}"`}
                      className="inline-flex h-10 items-center gap-1.5 px-3 rounded-lg border border-[#E6DFF5] bg-white text-xs font-medium text-[#B91C1C] hover:bg-red-50 hover:border-red-200 transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#B91C1C] whitespace-nowrap"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Delete</span>
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}
