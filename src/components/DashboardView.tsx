import {
  ArrowRight,
  BookOpen,
  CalendarClock,
  Check,
  CheckCircle2,
  Clock,
  Flag,
  Layers,
  Plus,
} from 'lucide-react';
import { AppView, StudyTask, Subject } from '../types/study';
import { formatDisplayDate, getDeadlineStatus } from '../utils/dateUtils';

interface DashboardViewProps {
  tasks: StudyTask[];
  subjects: Subject[];
  onToggleComplete: (taskId: string) => void;
  onViewTask: (task: StudyTask) => void;
  onNavigate: (view: AppView) => void;
  onFilterBySubject: (subjectId: string) => void;
  onOpenNewTask: () => void;
}

export function DashboardView({
  tasks,
  subjects,
  onToggleComplete,
  onViewTask,
  onNavigate,
  onFilterBySubject,
  onOpenNewTask,
}: DashboardViewProps) {
  const totalTasks = tasks.length;
  const completedTasks = tasks.filter((t) => t.completed).length;
  const pendingTasks = totalTasks - completedTasks;
  const progressPct = totalTasks === 0 ? 0 : Math.round((completedTasks / totalTasks) * 100);

  const subjectMap = new Map(subjects.map((s) => [s.id, s.name]));

  // Upcoming deadlines: pending tasks sorted chronologically by due date
  const upcomingDeadlines = [...tasks]
    .filter((t) => !t.completed)
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate))
    .slice(0, 6);

  const overdueCount = tasks.filter(
    (t) => !t.completed && getDeadlineStatus(t.dueDate, false).isOverdue
  ).length;

  const subjectStats = subjects.map((subject) => {
    const subjTasks = tasks.filter((t) => t.subjectId === subject.id);
    const subjCompleted = subjTasks.filter((t) => t.completed).length;
    const subjTotal = subjTasks.length;
    const pct = subjTotal === 0 ? 0 : Math.round((subjCompleted / subjTotal) * 100);
    return {
      ...subject,
      total: subjTotal,
      completed: subjCompleted,
      pending: subjTotal - subjCompleted,
      pct,
    };
  });

  return (
    <div className="space-y-8">
      {/* KPI Summary Strip */}
      <section aria-label="Study Overview Metrics">
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          <div className="rounded-xl bg-white border border-[#E6DFF5] p-5">
            <div className="flex items-center justify-between text-xs font-medium text-[#5E5475]">
              <span>Total Study Tasks</span>
              <Layers className="h-4 w-4 text-[#6D28D9]" aria-hidden="true" />
            </div>
            <p className="mt-3 font-mono-num text-3xl font-semibold text-[#1E1633]">{totalTasks}</p>
            <p className="mt-1 text-xs text-[#7A6F93]">
              Across {subjects.length} {subjects.length === 1 ? 'subject' : 'subjects'}
            </p>
          </div>

          <div className="rounded-xl bg-white border border-[#E6DFF5] p-5">
            <div className="flex items-center justify-between text-xs font-medium text-[#5E5475]">
              <span>Completed Tasks</span>
              <CheckCircle2 className="h-4 w-4 text-[#15803D]" aria-hidden="true" />
            </div>
            <p className="mt-3 font-mono-num text-3xl font-semibold text-[#1E1633]">
              {completedTasks}
            </p>
            <p className="mt-1 text-xs text-[#15803D] font-medium">Finished assignments & prep</p>
          </div>

          <div className="rounded-xl bg-white border border-[#E6DFF5] p-5">
            <div className="flex items-center justify-between text-xs font-medium text-[#5E5475]">
              <span>Pending Tasks</span>
              <Clock className="h-4 w-4 text-[#B45309]" aria-hidden="true" />
            </div>
            <p className="mt-3 font-mono-num text-3xl font-semibold text-[#1E1633]">
              {pendingTasks}
            </p>
            <p
              className={`mt-1 text-xs font-medium ${
                overdueCount > 0 ? 'text-[#B91C1C]' : 'text-[#7A6F93]'
              }`}
            >
              {overdueCount > 0
                ? `${overdueCount} overdue ${overdueCount === 1 ? 'task' : 'tasks'}`
                : 'No overdue tasks'}
            </p>
          </div>

          <div className="rounded-xl bg-[#F3EFFB] border border-[#E6DFF5] p-5">
            <div className="flex items-center justify-between text-xs font-medium text-[#4C1D95]">
              <span>Overall Study Progress</span>
              <span className="font-mono-num font-semibold">{progressPct}%</span>
            </div>
            <p className="mt-3 font-mono-num text-3xl font-semibold text-[#4C1D95]">
              {progressPct}%
            </p>
            <div className="mt-2.5 h-2 w-full rounded-full bg-white overflow-hidden">
              <div
                className="h-full rounded-full bg-[#6D28D9] transition-all duration-300"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>
        </div>
      </section>

      {/* Main Split: Upcoming Deadlines + Subject Progress */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Upcoming Deadlines (7 cols) */}
        <section
          aria-labelledby="upcoming-deadlines-heading"
          className="xl:col-span-7 rounded-xl bg-white border border-[#E6DFF5] overflow-hidden"
        >
          <div className="flex items-center justify-between gap-4 px-6 py-4 border-b border-[#E6DFF5]">
            <div className="flex items-center gap-2.5">
              <CalendarClock className="h-4 w-4 text-[#6D28D9]" aria-hidden="true" />
              <h2
                id="upcoming-deadlines-heading"
                className="font-display text-base font-semibold text-[#1E1633]"
              >
                Upcoming Deadlines
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('tasks')}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#6D28D9] hover:text-[#5B21B6] focus:outline-none focus-visible:underline whitespace-nowrap shrink-0"
            >
              <span>View all tasks</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>

          {upcomingDeadlines.length === 0 ? (
            <div className="p-8 text-center">
              <p className="text-sm font-medium text-[#1E1633]">
                {totalTasks === 0
                  ? 'No study tasks scheduled yet.'
                  : 'All caught up! Every study task is completed.'}
              </p>
              <p className="mt-1 text-xs text-[#7A6F93]">
                {totalTasks === 0
                  ? 'Create your first task to start tracking upcoming deadlines.'
                  : 'Add a new task whenever your next assignment or exam comes up.'}
              </p>
              <button
                type="button"
                onClick={onOpenNewTask}
                className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#6D28D9] hover:bg-[#5B21B6] text-white text-xs font-medium transition-colors duration-150"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Add Task</span>
              </button>
            </div>
          ) : (
            <ul className="divide-y divide-[#E6DFF5]">
              {upcomingDeadlines.map((task) => {
                const deadline = getDeadlineStatus(task.dueDate, task.completed);
                const subjectName = subjectMap.get(task.subjectId) ?? 'General';

                return (
                  <li
                    key={task.id}
                    className="flex items-start justify-between gap-4 px-6 py-4 hover:bg-[#FAF8FD] transition-colors duration-150"
                  >
                    <div className="flex items-start gap-3.5 min-w-0">
                      <button
                        type="button"
                        onClick={() => onToggleComplete(task.id)}
                        aria-label={`Mark "${task.title}" as completed`}
                        className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded border border-[#C9BEE6] bg-white text-transparent hover:border-[#6D28D9] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#6D28D9]"
                      >
                        <Check className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>

                      <div className="min-w-0">
                        <button
                          type="button"
                          onClick={() => onViewTask(task)}
                          className="text-left text-sm font-medium text-[#1E1633] hover:text-[#6D28D9] focus:outline-none focus-visible:underline line-clamp-1"
                        >
                          {task.title}
                        </button>
                        <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#5E5475]">
                          <span>{subjectName}</span>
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
                            {task.priority}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <span
                        className={`block text-xs font-medium ${
                          deadline.isOverdue
                            ? 'text-[#B91C1C]'
                            : deadline.isUrgent
                            ? 'text-[#B45309]'
                            : 'text-[#5E5475]'
                        }`}
                      >
                        {deadline.label}
                      </span>
                      <span className="mt-0.5 block font-mono-num text-[11px] text-[#7A6F93]">
                        {formatDisplayDate(task.dueDate)}
                      </span>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        {/* Progress by Subject (5 cols) */}
        <section
          aria-labelledby="subject-progress-heading"
          className="xl:col-span-5 rounded-xl bg-white border border-[#E6DFF5] overflow-hidden"
        >
          <div className="flex items-center justify-between gap-4 px-6 py-4 border-b border-[#E6DFF5]">
            <div className="flex items-center gap-2.5">
              <BookOpen className="h-4 w-4 text-[#6D28D9]" aria-hidden="true" />
              <h2
                id="subject-progress-heading"
                className="font-display text-base font-semibold text-[#1E1633]"
              >
                Progress by Subject
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('subjects')}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#6D28D9] hover:text-[#5B21B6] focus:outline-none focus-visible:underline whitespace-nowrap shrink-0"
            >
              <span>Manage subjects</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>

          {subjectStats.length === 0 ? (
            <div className="p-8 text-center">
              <p className="text-sm font-medium text-[#1E1633]">No subjects added yet.</p>
              <p className="mt-1 text-xs text-[#7A6F93]">
                Add your college courses to organize tasks and monitor progress per subject.
              </p>
              <button
                type="button"
                onClick={() => onNavigate('subjects')}
                className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-[#E6DFF5] bg-[#FAF8FD] hover:bg-[#F3EFFB] text-xs font-medium text-[#5B21B6]"
              >
                Add Subjects
              </button>
            </div>
          ) : (
            <ul className="divide-y divide-[#E6DFF5]">
              {subjectStats.map((subj) => (
                <li key={subj.id} className="px-6 py-4">
                  <div className="flex items-center justify-between gap-3 mb-2">
                    <button
                      type="button"
                      onClick={() => onFilterBySubject(subj.id)}
                      className="text-left text-sm font-medium text-[#1E1633] hover:text-[#6D28D9] truncate focus:outline-none focus-visible:underline"
                    >
                      {subj.name}
                    </button>
                    <span className="font-mono-num text-xs font-medium text-[#5E5475] shrink-0">
                      {subj.completed}/{subj.total} ({subj.pct}%)
                    </span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-[#F3EFFB] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[#6D28D9] transition-all duration-300"
                      style={{ width: `${subj.pct}%` }}
                    />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
