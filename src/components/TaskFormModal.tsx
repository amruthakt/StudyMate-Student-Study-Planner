import { Plus, X } from 'lucide-react';
import { FormEvent, useEffect, useState } from 'react';
import { Priority, StudyTask, Subject } from '../types/study';
import { toLocalDateString } from '../utils/dateUtils';

export interface TaskFormValues {
  title: string;
  subjectId: string;
  description: string;
  dueDate: string;
  priority: Priority;
  completed: boolean;
}

interface TaskFormModalProps {
  isOpen: boolean;
  editingTask: StudyTask | null;
  subjects: Subject[];
  onClose: () => void;
  onSave: (values: TaskFormValues, taskId?: string) => void;
  onQuickAddSubject: (name: string) => Subject | null;
}

interface FormErrors {
  title?: string;
  subjectId?: string;
  dueDate?: string;
  description?: string;
  quickSubject?: string;
}

const PRIORITIES: Priority[] = ['High', 'Medium', 'Low'];

export function TaskFormModal({
  isOpen,
  editingTask,
  subjects,
  onClose,
  onSave,
  onQuickAddSubject,
}: TaskFormModalProps) {
  const [title, setTitle] = useState('');
  const [subjectId, setSubjectId] = useState('');
  const [description, setDescription] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [priority, setPriority] = useState<Priority>('Medium');
  const [completed, setCompleted] = useState(false);
  const [errors, setErrors] = useState<FormErrors>({});

  const [showQuickSubject, setShowQuickSubject] = useState(false);
  const [quickSubjectName, setQuickSubjectName] = useState('');

  useEffect(() => {
    if (!isOpen) return;

    if (editingTask) {
      setTitle(editingTask.title);
      setSubjectId(editingTask.subjectId);
      setDescription(editingTask.description);
      setDueDate(editingTask.dueDate);
      setPriority(editingTask.priority);
      setCompleted(editingTask.completed);
    } else {
      setTitle('');
      setSubjectId(subjects[0]?.id ?? '');
      setDescription('');
      setDueDate(toLocalDateString(new Date()));
      setPriority('Medium');
      setCompleted(false);
    }

    setErrors({});
    setShowQuickSubject(subjects.length === 0);
    setQuickSubjectName('');
  }, [isOpen, editingTask, subjects]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const validate = (): boolean => {
    const nextErrors: FormErrors = {};
    const trimmedTitle = title.trim();
    const trimmedDesc = description.trim();

    if (!trimmedTitle) {
      nextErrors.title = 'Please enter a task title.';
    } else if (trimmedTitle.length < 2) {
      nextErrors.title = 'Task title must be at least 2 characters.';
    } else if (trimmedTitle.length > 120) {
      nextErrors.title = 'Task title must be 120 characters or fewer.';
    }

    if (!subjectId || !subjects.some((s) => s.id === subjectId)) {
      nextErrors.subjectId = 'Please select a subject for this task.';
    }

    if (!dueDate) {
      nextErrors.dueDate = 'Please choose a due date.';
    } else if (!/^\d{4}-\d{2}-\d{2}$/.test(dueDate)) {
      nextErrors.dueDate = 'Please enter a valid date.';
    }

    if (trimmedDesc.length > 600) {
      nextErrors.description = 'Description must be 600 characters or fewer.';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleQuickCreateSubject = () => {
    const trimmed = quickSubjectName.trim();
    if (!trimmed) {
      setErrors((prev) => ({ ...prev, quickSubject: 'Enter a subject name.' }));
      return;
    }
    if (trimmed.length < 2) {
      setErrors((prev) => ({ ...prev, quickSubject: 'Subject name must be at least 2 characters.' }));
      return;
    }
    if (subjects.some((s) => s.name.toLowerCase() === trimmed.toLowerCase())) {
      setErrors((prev) => ({ ...prev, quickSubject: 'This subject already exists.' }));
      return;
    }

    const created = onQuickAddSubject(trimmed);
    if (created) {
      setSubjectId(created.id);
      setQuickSubjectName('');
      setShowQuickSubject(false);
      setErrors((prev) => ({ ...prev, quickSubject: undefined, subjectId: undefined }));
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    onSave(
      {
        title: title.trim(),
        subjectId,
        description: description.trim(),
        dueDate,
        priority,
        completed,
      },
      editingTask?.id
    );
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1E1633]/40 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="task-modal-title"
    >
      <div className="w-full max-w-lg rounded-xl bg-white border border-[#E6DFF5] shadow-lg overflow-hidden max-h-[92vh] flex flex-col">
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#E6DFF5]">
          <h2 id="task-modal-title" className="font-display text-lg font-semibold text-[#1E1633]">
            {editingTask ? 'Edit Study Task' : 'New Study Task'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-[#7A6F93] hover:bg-[#F3EFFB] hover:text-[#1E1633] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#6D28D9]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate className="overflow-y-auto p-6 space-y-5">
          <div>
            <label htmlFor="task-title" className="block text-sm font-medium text-[#1E1633] mb-1.5">
              Task Title <span className="text-[#B91C1C]">*</span>
            </label>
            <input
              id="task-title"
              type="text"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                if (errors.title) setErrors((prev) => ({ ...prev, title: undefined }));
              }}
              placeholder="e.g., Complete Calculus Problem Set 3"
              className={`w-full rounded-lg border px-3.5 py-2.5 text-sm text-[#1E1633] placeholder:text-[#958AB0] focus:outline-none focus:ring-2 focus:ring-[#6D28D9]/25 ${
                errors.title
                  ? 'border-[#B91C1C] focus:border-[#B91C1C]'
                  : 'border-[#E6DFF5] focus:border-[#6D28D9]'
              }`}
            />
            {errors.title && (
              <p className="mt-1.5 text-xs font-medium text-[#B91C1C]">{errors.title}</p>
            )}
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label htmlFor="task-subject" className="block text-sm font-medium text-[#1E1633]">
                Subject <span className="text-[#B91C1C]">*</span>
              </label>
              <button
                type="button"
                onClick={() => setShowQuickSubject((v) => !v)}
                className="inline-flex items-center gap-1 text-xs font-medium text-[#6D28D9] hover:text-[#5B21B6] focus:outline-none focus-visible:underline"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{showQuickSubject ? 'Cancel new subject' : 'New subject'}</span>
              </button>
            </div>

            {showQuickSubject && (
              <div className="mb-2.5 p-3 rounded-lg bg-[#FAF8FD] border border-[#E6DFF5] space-y-2">
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={quickSubjectName}
                    onChange={(e) => {
                      setQuickSubjectName(e.target.value);
                      if (errors.quickSubject) {
                        setErrors((prev) => ({ ...prev, quickSubject: undefined }));
                      }
                    }}
                    placeholder="Enter subject name (e.g., Organic Chemistry)"
                    className="flex-1 rounded-lg border border-[#E6DFF5] bg-white px-3 py-2 text-sm text-[#1E1633] placeholder:text-[#958AB0] focus:outline-none focus:border-[#6D28D9]"
                  />
                  <button
                    type="button"
                    onClick={handleQuickCreateSubject}
                    className="px-3.5 py-2 rounded-lg bg-[#6D28D9] hover:bg-[#5B21B6] text-white text-xs font-medium whitespace-nowrap shrink-0"
                  >
                    Add Subject
                  </button>
                </div>
                {errors.quickSubject && (
                  <p className="text-xs font-medium text-[#B91C1C]">{errors.quickSubject}</p>
                )}
              </div>
            )}

            <select
              id="task-subject"
              value={subjectId}
              onChange={(e) => {
                setSubjectId(e.target.value);
                if (errors.subjectId) setErrors((prev) => ({ ...prev, subjectId: undefined }));
              }}
              className={`w-full rounded-lg border bg-white px-3.5 py-2.5 text-sm text-[#1E1633] focus:outline-none focus:ring-2 focus:ring-[#6D28D9]/25 ${
                errors.subjectId
                  ? 'border-[#B91C1C] focus:border-[#B91C1C]'
                  : 'border-[#E6DFF5] focus:border-[#6D28D9]'
              }`}
            >
              <option value="">Select a subject...</option>
              {subjects.map((subj) => (
                <option key={subj.id} value={subj.id}>
                  {subj.name}
                </option>
              ))}
            </select>
            {errors.subjectId && (
              <p className="mt-1.5 text-xs font-medium text-[#B91C1C]">{errors.subjectId}</p>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="task-due-date" className="block text-sm font-medium text-[#1E1633] mb-1.5">
                Due Date <span className="text-[#B91C1C]">*</span>
              </label>
              <input
                id="task-due-date"
                type="date"
                value={dueDate}
                onChange={(e) => {
                  setDueDate(e.target.value);
                  if (errors.dueDate) setErrors((prev) => ({ ...prev, dueDate: undefined }));
                }}
                className={`w-full rounded-lg border px-3.5 py-2.5 text-sm text-[#1E1633] font-mono-num focus:outline-none focus:ring-2 focus:ring-[#6D28D9]/25 ${
                  errors.dueDate
                    ? 'border-[#B91C1C] focus:border-[#B91C1C]'
                    : 'border-[#E6DFF5] focus:border-[#6D28D9]'
                }`}
              />
              {errors.dueDate && (
                <p className="mt-1.5 text-xs font-medium text-[#B91C1C]">{errors.dueDate}</p>
              )}
            </div>

            <div>
              <span className="block text-sm font-medium text-[#1E1633] mb-1.5">Priority</span>
              <div className="grid grid-cols-3 gap-1 p-1 rounded-lg bg-[#F3EFFB] border border-[#E6DFF5]">
                {PRIORITIES.map((item) => {
                  const active = priority === item;
                  return (
                    <button
                      key={item}
                      type="button"
                      onClick={() => setPriority(item)}
                      className={`py-2 px-2 rounded-md text-xs font-medium transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#6D28D9] whitespace-nowrap ${
                        active
                          ? 'bg-white text-[#5B21B6] shadow-xs font-semibold'
                          : 'text-[#5E5475] hover:text-[#1E1633]'
                      }`}
                    >
                      {item}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label htmlFor="task-description" className="block text-sm font-medium text-[#1E1633]">
                Description
              </label>
              <span className="text-xs text-[#7A6F93] font-mono-num">{description.length}/600</span>
            </div>
            <textarea
              id="task-description"
              rows={3}
              value={description}
              onChange={(e) => {
                setDescription(e.target.value);
                if (errors.description) setErrors((prev) => ({ ...prev, description: undefined }));
              }}
              placeholder="Notes, chapters to cover, or submission checklist..."
              className={`w-full rounded-lg border px-3.5 py-2.5 text-sm text-[#1E1633] placeholder:text-[#958AB0] focus:outline-none focus:ring-2 focus:ring-[#6D28D9]/25 resize-y ${
                errors.description
                  ? 'border-[#B91C1C] focus:border-[#B91C1C]'
                  : 'border-[#E6DFF5] focus:border-[#6D28D9]'
              }`}
            />
            {errors.description && (
              <p className="mt-1.5 text-xs font-medium text-[#B91C1C]">{errors.description}</p>
            )}
          </div>

          {editingTask && (
            <label className="flex items-center gap-3 p-3.5 rounded-lg bg-[#FAF8FD] border border-[#E6DFF5] cursor-pointer">
              <input
                type="checkbox"
                checked={completed}
                onChange={(e) => setCompleted(e.target.checked)}
                className="h-4 w-4 rounded border-[#C9BEE6] text-[#6D28D9] focus:ring-[#6D28D9]"
              />
              <span className="text-sm font-medium text-[#1E1633]">Mark task as completed</span>
            </label>
          )}

          <div className="flex items-center justify-end gap-3 pt-2 border-t border-[#E6DFF5]">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-lg border border-[#E6DFF5] bg-white text-sm font-medium text-[#1E1633] hover:bg-[#F3EFFB] transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#6D28D9] whitespace-nowrap"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 rounded-lg bg-[#6D28D9] hover:bg-[#5B21B6] text-white text-sm font-medium transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#6D28D9] focus-visible:ring-offset-2 whitespace-nowrap"
            >
              {editingTask ? 'Save Changes' : 'Create Task'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
