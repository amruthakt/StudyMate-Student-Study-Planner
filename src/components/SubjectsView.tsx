import { ArrowRight, BookOpen, Check, Edit3, Plus, Trash2, X } from 'lucide-react';
import { FormEvent, useState } from 'react';
import { StudyTask, Subject } from '../types/study';

interface SubjectsViewProps {
  subjects: Subject[];
  tasks: StudyTask[];
  onAddSubject: (name: string) => void;
  onRenameSubject: (subjectId: string, newName: string) => void;
  onDeleteSubject: (subject: Subject, taskCount: number) => void;
  onViewSubjectTasks: (subjectId: string) => void;
}

export function SubjectsView({
  subjects,
  tasks,
  onAddSubject,
  onRenameSubject,
  onDeleteSubject,
  onViewSubjectTasks,
}: SubjectsViewProps) {
  const [newSubjectName, setNewSubjectName] = useState('');
  const [addError, setAddError] = useState<string | null>(null);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState('');
  const [editError, setEditError] = useState<string | null>(null);

  const validateSubjectName = (name: string, excludeId?: string): string | null => {
    const trimmed = name.trim();
    if (!trimmed) {
      return 'Please enter a subject name.';
    }
    if (trimmed.length < 2) {
      return 'Subject name must be at least 2 characters.';
    }
    if (trimmed.length > 60) {
      return 'Subject name must be 60 characters or fewer.';
    }
    const duplicate = subjects.some(
      (s) => s.id !== excludeId && s.name.toLowerCase() === trimmed.toLowerCase()
    );
    if (duplicate) {
      return 'A subject with this name already exists.';
    }
    return null;
  };

  const handleAddSubmit = (e: FormEvent) => {
    e.preventDefault();
    const error = validateSubjectName(newSubjectName);
    if (error) {
      setAddError(error);
      return;
    }
    onAddSubject(newSubjectName.trim());
    setNewSubjectName('');
    setAddError(null);
  };

  const startEditing = (subject: Subject) => {
    setEditingId(subject.id);
    setEditingName(subject.name);
    setEditError(null);
  };

  const cancelEditing = () => {
    setEditingId(null);
    setEditingName('');
    setEditError(null);
  };

  const saveEdit = (subjectId: string) => {
    const error = validateSubjectName(editingName, subjectId);
    if (error) {
      setEditError(error);
      return;
    }
    onRenameSubject(subjectId, editingName.trim());
    cancelEditing();
  };

  return (
    <div className="space-y-6">
      {/* Add Subject Form */}
      <section
        aria-labelledby="add-subject-heading"
        className="rounded-xl bg-white border border-[#E6DFF5] p-5 sm:p-6"
      >
        <h2 id="add-subject-heading" className="font-display text-base font-semibold text-[#1E1633]">
          Add New Subject
        </h2>
        <p className="mt-1 text-xs text-[#5E5475]">
          Organize your college courses so every study task is grouped clearly.
        </p>

        <form onSubmit={handleAddSubmit} noValidate className="mt-4">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="flex-1">
              <label htmlFor="new-subject-input" className="sr-only">
                Subject Name
              </label>
              <input
                id="new-subject-input"
                type="text"
                value={newSubjectName}
                onChange={(e) => {
                  setNewSubjectName(e.target.value);
                  if (addError) setAddError(null);
                }}
                placeholder="e.g., Operating Systems, Macroeconomics, Organic Chemistry"
                className={`w-full rounded-lg border px-3.5 py-2.5 text-sm text-[#1E1633] placeholder:text-[#958AB0] focus:outline-none focus:ring-2 focus:ring-[#6D28D9]/20 ${
                  addError
                    ? 'border-[#B91C1C] focus:border-[#B91C1C]'
                    : 'border-[#E6DFF5] focus:border-[#6D28D9]'
                }`}
              />
            </div>

            <button
              type="submit"
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-[#6D28D9] hover:bg-[#5B21B6] text-white text-sm font-medium transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#6D28D9] focus-visible:ring-offset-2 whitespace-nowrap shrink-0"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>Add Subject</span>
            </button>
          </div>
          {addError && <p className="mt-2 text-xs font-medium text-[#B91C1C]">{addError}</p>}
        </form>
      </section>

      {/* Subjects List */}
      <section
        aria-labelledby="subjects-list-heading"
        className="rounded-xl bg-white border border-[#E6DFF5] overflow-hidden"
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#E6DFF5]">
          <div className="flex items-center gap-2.5">
            <BookOpen className="h-4 w-4 text-[#6D28D9]" aria-hidden="true" />
            <h2
              id="subjects-list-heading"
              className="font-display text-base font-semibold text-[#1E1633]"
            >
              Your Subjects
            </h2>
          </div>
          <span className="font-mono-num text-xs text-[#5E5475]">
            {subjects.length} {subjects.length === 1 ? 'subject' : 'subjects'}
          </span>
        </div>

        {subjects.length === 0 ? (
          <div className="p-10 text-center">
            <p className="font-display text-base font-semibold text-[#1E1633]">No subjects yet</p>
            <p className="mt-1 text-sm text-[#5E5475]">
              Add your first subject above to start organizing your study schedule.
            </p>
          </div>
        ) : (
          <ul className="divide-y divide-[#E6DFF5]">
            {subjects.map((subject) => {
              const subjTasks = tasks.filter((t) => t.subjectId === subject.id);
              const completedCount = subjTasks.filter((t) => t.completed).length;
              const pendingCount = subjTasks.length - completedCount;
              const pct =
                subjTasks.length === 0
                  ? 0
                  : Math.round((completedCount / subjTasks.length) * 100);
              const isEditing = editingId === subject.id;

              return (
                <li
                  key={subject.id}
                  className="flex flex-col md:flex-row md:items-center justify-between gap-4 px-6 py-4 hover:bg-[#FAF8FD] transition-colors duration-150"
                >
                  <div className="flex-1 min-w-0">
                    {isEditing ? (
                      <div className="space-y-1.5 max-w-md">
                        <div className="flex items-center gap-2">
                          <input
                            type="text"
                            value={editingName}
                            onChange={(e) => {
                              setEditingName(e.target.value);
                              if (editError) setEditError(null);
                            }}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') {
                                e.preventDefault();
                                saveEdit(subject.id);
                              } else if (e.key === 'Escape') {
                                cancelEditing();
                              }
                            }}
                            aria-label="Edit subject name"
                            autoFocus
                            className={`flex-1 rounded-lg border bg-white px-3 py-2 text-sm text-[#1E1633] focus:outline-none focus:ring-2 focus:ring-[#6D28D9]/20 ${
                              editError
                                ? 'border-[#B91C1C] focus:border-[#B91C1C]'
                                : 'border-[#6D28D9]'
                            }`}
                          />
                          <button
                            type="button"
                            onClick={() => saveEdit(subject.id)}
                            aria-label="Save subject name"
                            className="inline-flex h-9 items-center gap-1 px-3 rounded-lg bg-[#6D28D9] hover:bg-[#5B21B6] text-white text-xs font-medium whitespace-nowrap"
                          >
                            <Check className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Save</span>
                          </button>
                          <button
                            type="button"
                            onClick={cancelEditing}
                            aria-label="Cancel editing"
                            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#E6DFF5] bg-white text-[#5E5475] hover:bg-[#F3EFFB]"
                          >
                            <X className="h-4 w-4" />
                          </button>
                        </div>
                        {editError && (
                          <p className="text-xs font-medium text-[#B91C1C]">{editError}</p>
                        )}
                      </div>
                    ) : (
                      <>
                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                          <h3 className="font-display text-sm font-semibold text-[#1E1633]">
                            {subject.name}
                          </h3>
                          <span className="font-mono-num text-xs text-[#7A6F93]">
                            {subjTasks.length} {subjTasks.length === 1 ? 'task' : 'tasks'} ·{' '}
                            {completedCount} completed · {pendingCount} pending
                          </span>
                        </div>
                        <div className="mt-2.5 flex items-center gap-3 max-w-sm">
                          <div className="h-1.5 flex-1 rounded-full bg-[#F3EFFB] overflow-hidden">
                            <div
                              className="h-full rounded-full bg-[#6D28D9] transition-all duration-300"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                          <span className="font-mono-num text-xs text-[#5E5475] w-9 text-right">
                            {pct}%
                          </span>
                        </div>
                      </>
                    )}
                  </div>

                  {!isEditing && (
                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => onViewSubjectTasks(subject.id)}
                        className="inline-flex h-10 items-center gap-1.5 px-3 rounded-lg bg-[#F3EFFB] hover:bg-[#EAE2F8] text-xs font-medium text-[#5B21B6] transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#6D28D9] whitespace-nowrap"
                      >
                        <span>View Tasks</span>
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => startEditing(subject)}
                        aria-label={`Edit "${subject.name}"`}
                        className="inline-flex h-10 items-center gap-1.5 px-3 rounded-lg border border-[#E6DFF5] bg-white text-xs font-medium text-[#1E1633] hover:bg-[#F3EFFB] transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#6D28D9] whitespace-nowrap"
                      >
                        <Edit3 className="h-3.5 w-3.5 text-[#6D28D9]" aria-hidden="true" />
                        <span>Rename</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteSubject(subject, subjTasks.length)}
                        aria-label={`Delete "${subject.name}"`}
                        className="inline-flex h-10 items-center gap-1.5 px-3 rounded-lg border border-[#E6DFF5] bg-white text-xs font-medium text-[#B91C1C] hover:bg-red-50 hover:border-red-200 transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#B91C1C] whitespace-nowrap"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Delete</span>
                      </button>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}
