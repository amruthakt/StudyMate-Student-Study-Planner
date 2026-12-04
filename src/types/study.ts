export type Priority = 'High' | 'Medium' | 'Low';

export type TaskStatusFilter = 'all' | 'pending' | 'completed';

export type TaskSortOption = 'dueDate' | 'priority' | 'title' | 'createdAt';

export type AppView = 'dashboard' | 'tasks' | 'subjects';

export interface Subject {
  id: string;
  name: string;
  createdAt: string;
}

export interface StudyTask {
  id: string;
  title: string;
  subjectId: string;
  description: string;
  dueDate: string; // YYYY-MM-DD
  priority: Priority;
  completed: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface StudyPlannerData {
  subjects: Subject[];
  tasks: StudyTask[];
}
