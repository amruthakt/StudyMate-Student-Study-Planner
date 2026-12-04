import { BookOpen, Calendar, CheckCircle2, Circle, Edit3, Flag, Trash2, X } from 'lucide-react';
import { useEffect } from 'react';
import { StudyTask } from '../types/study';
import { formatDisplayDate, getDeadlineStatus } from '../utils/dateUtils';

interface TaskDetailModalProps {
  task: StudyTask | null;
  subjectName: string;
  onClose: () => void;
  onToggleComplete: (taskId: string) => void;
  onEdit: (task: StudyTask) => void;
  onDelete: (task: StudyTask) => void;
}

export function TaskDetailModal({
  task,
  subjectName,
  onClose,
  onToggleComplete,
  onEdit,
  onDelete,
}: TaskDetailModalProps) {
  useEffect(() => {
    if (!task) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [task, onClose]);

  if (!task) return null;

  const deadline = getDeadlineStatus(task.dueDate, task.completed);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1E1633]/40 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="detail-modal-title"
    >
      <div className="w-full max-w-lg rounded-xl bg-white border border-[#E6DFF5] shadow-lg overflow-hidden">
        <div className="flex items-start justify-between gap-4 px-6 py-5 border-b border-[#E6DFF5]">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2 text-xs text-[#5E5475] mb-1.5">
              <span className="inline-flex items-center gap-1.5 font-medium text-[#5B21B6]">
                <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                {subjectName}
              </span>
              <span aria-hidden="true">·</span>
              <span
                className={`inline-flex items-center gap-1 font-medium ${
                  task.completed ? 'text-[#15803D]' : 'text-[#5E5475]'
                }`}
              >
                {task.completed ? (
                  <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                ) : (
                  <Circle className="h-3.5 w-3.5" aria-hidden="true" />
                )}
                {task.completed ? 'Completed' : 'Pending'}
              </span>
            </div>
            <h2
              id="detail-modal-title"
              className={`font-display text-lg font-semibold text-[#1E1633] ${
                task.completed ? 'line-through text-[#7A6F93]' : ''
              }`}
            >
              {task.title}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close details"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-[#7A6F93] hover:bg-[#F3EFFB] hover:text-[#1E1633] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#6D28D9] shrink-0"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          <div className="grid grid-cols-2 gap-4 p-4 rounded-lg bg-[#FAF8FD] border border-[#E6DFF5]">
            <div>
              <span className="block text-xs text-[#7A6F93] mb-1">Due Date</span>
              <div className="flex items-center gap-2 text-sm font-medium text-[#1E1633]">
                <Calendar className="h-4 w-4 text-[#6D28D9] shrink-0" aria-hidden="true" />
                <span className="font-mono-num">{formatDisplayDate(task.dueDate)}</span>
              </div>
              {!task.completed && (
                <span
                  className={`mt-1 block text-xs font-medium ${
                    deadline.isOverdue
                      ? 'text-[#B91C1C]'
                      : deadline.isUrgent
                      ? 'text-[#B45309]'
                      : 'text-[#5E5475]'
                  }`}
                >
                  {deadline.label}
                </span>
              )}
            </div>

            <div>
              <span className="block text-xs text-[#7A6F93] mb-1">Priority Level</span>
              <div className="flex items-center gap-2 text-sm font-medium">
                <Flag
                  className={`h-4 w-4 shrink-0 ${
                    task.priority === 'High'
                      ? 'text-[#B91C1C]'
                      : task.priority === 'Medium'
                      ? 'text-[#B45309]'
                      : 'text-[#5E5475]'
                  }`}
                  aria-hidden="true"
                />
                <span
                  className={
                    task.priority === 'High'
                      ? 'text-[#B91C1C]'
                      : task.priority === 'Medium'
                      ? 'text-[#B45309]'
                      : 'text-[#1E1633]'
                  }
                >
                  {task.priority} Priority
                </span>
              </div>
            </div>
          </div>

          <div>
            <h3 className="text-xs font-semibold text-[#5E5475] mb-2">Description</h3>
            <p className="text-sm text-[#1E1633] leading-relaxed whitespace-pre-wrap">
              {task.description || 'No description added for this study task.'}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 px-6 py-4 bg-[#FAF8FD] border-t border-[#E6DFF5]">
          <button
            type="button"
            onClick={() => onToggleComplete(task.id)}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#6D28D9] whitespace-nowrap ${
              task.completed
                ? 'border border-[#E6DFF5] bg-white text-[#1E1633] hover:bg-[#F3EFFB]'
                : 'bg-[#6D28D9] hover:bg-[#5B21B6] text-white'
            }`}
          >
            <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
            <span>{task.completed ? 'Mark as Pending' : 'Mark Completed'}</span>
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                onClose();
                onEdit(task);
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#E6DFF5] bg-white text-sm font-medium text-[#1E1633] hover:bg-[#F3EFFB] transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#6D28D9] whitespace-nowrap"
            >
              <Edit3 className="h-4 w-4" aria-hidden="true" />
              <span>Edit</span>
            </button>
            <button
              type="button"
              onClick={() => {
                onClose();
                onDelete(task);
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-red-200 bg-white text-sm font-medium text-[#B91C1C] hover:bg-red-50 transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#B91C1C] whitespace-nowrap"
            >
              <Trash2 className="h-4 w-4" aria-hidden="true" />
              <span>Delete</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
