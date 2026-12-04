/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useMemo, useState } from 'react';
import { ConfirmModal } from './components/ConfirmModal';
import { DashboardView } from './components/DashboardView';
import { Header } from './components/Header';
import { Sidebar } from './components/Sidebar';
import { SubjectsView } from './components/SubjectsView';
import { TaskDetailModal } from './components/TaskDetailModal';
import { TaskFormModal, TaskFormValues } from './components/TaskFormModal';
import { TasksView } from './components/TasksView';
import { AppView, StudyPlannerData, StudyTask, Subject } from './types/study';
import { loadPlannerData, resetToSampleData, savePlannerData } from './utils/storage';

type ConfirmState =
  | { type: 'deleteTask'; task: StudyTask }
  | { type: 'deleteSubject'; subject: Subject; taskCount: number }
  | { type: 'resetSample' }
  | null;

function createId(prefix: string): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}-${crypto.randomUUID().slice(0, 8)}`;
  }
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

export default function App() {
  const [data, setData] = useState<StudyPlannerData>(() => loadPlannerData());
  const [activeView, setActiveView] = useState<AppView>('dashboard');
  const [selectedSubjectFilter, setSelectedSubjectFilter] = useState<string>('all');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const [isTaskFormOpen, setIsTaskFormOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<StudyTask | null>(null);
  const [viewingTaskId, setViewingTaskId] = useState<string | null>(null);
  const [confirmState, setConfirmState] = useState<ConfirmState>(null);

  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    savePlannerData(data);
  }, [data]);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 2800);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
  }, []);

  const subjectMap = useMemo(
    () => new Map(data.subjects.map((s) => [s.id, s.name])),
    [data.subjects]
  );

  const viewingTask = useMemo(
    () => data.tasks.find((t) => t.id === viewingTaskId) ?? null,
    [data.tasks, viewingTaskId]
  );

  const totalTasks = data.tasks.length;
  const completedTasks = data.tasks.filter((t) => t.completed).length;
  const pendingTasks = totalTasks - completedTasks;

  // Task CRUD handlers
  const handleOpenNewTask = () => {
    setEditingTask(null);
    setIsTaskFormOpen(true);
  };

  const handleOpenEditTask = (task: StudyTask) => {
    setEditingTask(task);
    setIsTaskFormOpen(true);
  };

  const handleSaveTask = (values: TaskFormValues, taskId?: string) => {
    const nowIso = new Date().toISOString();

    if (taskId) {
      setData((prev) => ({
        ...prev,
        tasks: prev.tasks.map((t) =>
          t.id === taskId
            ? {
                ...t,
                ...values,
                updatedAt: nowIso,
              }
            : t
        ),
      }));
      showToast('Study task updated.');
    } else {
      const newTask: StudyTask = {
        id: createId('task'),
        ...values,
        createdAt: nowIso,
        updatedAt: nowIso,
      };
      setData((prev) => ({
        ...prev,
        tasks: [newTask, ...prev.tasks],
      }));
      showToast('New study task added.');
    }

    setIsTaskFormOpen(false);
    setEditingTask(null);
  };

  const handleToggleComplete = (taskId: string) => {
    const target = data.tasks.find((t) => t.id === taskId);
    if (!target) return;
    const nextCompleted = !target.completed;

    setData((prev) => ({
      ...prev,
      tasks: prev.tasks.map((t) =>
        t.id === taskId
          ? { ...t, completed: nextCompleted, updatedAt: new Date().toISOString() }
          : t
      ),
    }));
    showToast(nextCompleted ? 'Task marked as completed.' : 'Task marked as pending.');
  };

  const handleRequestDeleteTask = (task: StudyTask) => {
    setConfirmState({ type: 'deleteTask', task });
  };

  // Subject CRUD handlers
  const handleAddSubject = (name: string): Subject | null => {
    const trimmed = name.trim();
    if (!trimmed) return null;

    const newSubject: Subject = {
      id: createId('subj'),
      name: trimmed,
      createdAt: new Date().toISOString(),
    };

    setData((prev) => ({
      ...prev,
      subjects: [...prev.subjects, newSubject],
    }));
    showToast(`Subject "${trimmed}" added.`);
    return newSubject;
  };

  const handleRenameSubject = (subjectId: string, newName: string) => {
    setData((prev) => ({
      ...prev,
      subjects: prev.subjects.map((s) => (s.id === subjectId ? { ...s, name: newName } : s)),
    }));
    showToast(`Subject renamed to "${newName}".`);
  };

  const handleRequestDeleteSubject = (subject: Subject, taskCount: number) => {
    setConfirmState({ type: 'deleteSubject', subject, taskCount });
  };

  const handleFilterBySubject = (subjectId: string) => {
    setSelectedSubjectFilter(subjectId);
    setActiveView('tasks');
  };

  const handleConfirmAction = () => {
    if (!confirmState) return;

    if (confirmState.type === 'deleteTask') {
      const { task } = confirmState;
      setData((prev) => ({
        ...prev,
        tasks: prev.tasks.filter((t) => t.id !== task.id),
      }));
      if (viewingTaskId === task.id) setViewingTaskId(null);
      showToast('Study task deleted.');
    } else if (confirmState.type === 'deleteSubject') {
      const { subject } = confirmState;
      setData((prev) => ({
        subjects: prev.subjects.filter((s) => s.id !== subject.id),
        tasks: prev.tasks.filter((t) => t.subjectId !== subject.id),
      }));
      if (selectedSubjectFilter === subject.id) {
        setSelectedSubjectFilter('all');
      }
      showToast(`Subject "${subject.name}" deleted.`);
    } else if (confirmState.type === 'resetSample') {
      const fresh = resetToSampleData();
      setData(fresh);
      setSelectedSubjectFilter('all');
      setViewingTaskId(null);
      showToast('Sample study data restored.');
    }

    setConfirmState(null);
  };

  const confirmDialogConfig = (() => {
    if (!confirmState) return null;
    if (confirmState.type === 'deleteTask') {
      return {
        title: 'Delete Study Task?',
        message: `Are you sure you want to delete "${confirmState.task.title}"? This action cannot be undone.`,
        confirmLabel: 'Delete Task',
        isDestructive: true,
      };
    }
    if (confirmState.type === 'deleteSubject') {
      const { subject, taskCount } = confirmState;
      const taskNote =
        taskCount > 0
          ? ` Deleting this subject will also remove ${taskCount} associated study ${
              taskCount === 1 ? 'task' : 'tasks'
            }.`
          : '';
      return {
        title: 'Delete Subject?',
        message: `Are you sure you want to delete "${subject.name}"?${taskNote} This action cannot be undone.`,
        confirmLabel: 'Delete Subject',
        isDestructive: true,
      };
    }
    return {
      title: 'Restore Sample Study Data?',
      message:
        'This will replace your current tasks and subjects with the default college sample schedule.',
      confirmLabel: 'Restore Sample Data',
      isDestructive: false,
    };
  })();

  return (
    <div className="min-h-screen bg-[#FAF8FD] text-[#1E1633] flex">
      <Sidebar
        activeView={activeView}
        onSelectView={setActiveView}
        totalTasks={totalTasks}
        completedTasks={completedTasks}
        pendingTasks={pendingTasks}
        subjectCount={data.subjects.length}
        isOpenMobile={isMobileMenuOpen}
        onCloseMobile={() => setIsMobileMenuOpen(false)}
        onRequestResetSample={() => setConfirmState({ type: 'resetSample' })}
      />

      <div className="flex-1 flex flex-col min-w-0">
        <Header
          activeView={activeView}
          onOpenMobileMenu={() => setIsMobileMenuOpen(true)}
          onOpenNewTask={handleOpenNewTask}
        />

        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-6 sm:py-8 max-w-6xl w-full mx-auto">
          {activeView === 'dashboard' && (
            <DashboardView
              tasks={data.tasks}
              subjects={data.subjects}
              onToggleComplete={handleToggleComplete}
              onViewTask={(task) => setViewingTaskId(task.id)}
              onNavigate={setActiveView}
              onFilterBySubject={handleFilterBySubject}
              onOpenNewTask={handleOpenNewTask}
            />
          )}

          {activeView === 'tasks' && (
            <TasksView
              tasks={data.tasks}
              subjects={data.subjects}
              selectedSubjectId={selectedSubjectFilter}
              onChangeSubjectFilter={setSelectedSubjectFilter}
              onToggleComplete={handleToggleComplete}
              onViewTask={(task) => setViewingTaskId(task.id)}
              onEditTask={handleOpenEditTask}
              onDeleteTask={handleRequestDeleteTask}
              onOpenNewTask={handleOpenNewTask}
            />
          )}

          {activeView === 'subjects' && (
            <SubjectsView
              subjects={data.subjects}
              tasks={data.tasks}
              onAddSubject={handleAddSubject}
              onRenameSubject={handleRenameSubject}
              onDeleteSubject={handleRequestDeleteSubject}
              onViewSubjectTasks={handleFilterBySubject}
            />
          )}
        </main>
      </div>

      {/* Add / Edit Task Modal */}
      <TaskFormModal
        isOpen={isTaskFormOpen}
        editingTask={editingTask}
        subjects={data.subjects}
        onClose={() => {
          setIsTaskFormOpen(false);
          setEditingTask(null);
        }}
        onSave={handleSaveTask}
        onQuickAddSubject={handleAddSubject}
      />

      {/* View Task Details Modal */}
      <TaskDetailModal
        task={viewingTask}
        subjectName={viewingTask ? subjectMap.get(viewingTask.subjectId) ?? 'General' : ''}
        onClose={() => setViewingTaskId(null)}
        onToggleComplete={handleToggleComplete}
        onEdit={handleOpenEditTask}
        onDelete={handleRequestDeleteTask}
      />

      {/* Delete / Reset Confirmation Modal */}
      <ConfirmModal
        isOpen={Boolean(confirmDialogConfig)}
        title={confirmDialogConfig?.title ?? ''}
        message={confirmDialogConfig?.message ?? ''}
        confirmLabel={confirmDialogConfig?.confirmLabel}
        isDestructive={confirmDialogConfig?.isDestructive}
        onConfirm={handleConfirmAction}
        onCancel={() => setConfirmState(null)}
      />

      {/* Subtle Toast Feedback */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-40 rounded-lg bg-[#1E1633] text-white px-4 py-2.5 text-sm font-medium shadow-lg border border-[#3B2E5E]"
        >
          {toastMessage}
        </div>
      )}
    </div>
  );
}
