import { StudyPlannerData } from '../types/study';
import { createSampleData } from '../data/sampleData';

const STORAGE_KEY = 'studymate_planner_data_v1';

export function loadPlannerData(): StudyPlannerData {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const initial = createSampleData();
      savePlannerData(initial);
      return initial;
    }

    const parsed = JSON.parse(raw) as Partial<StudyPlannerData>;
    if (!Array.isArray(parsed.subjects) || !Array.isArray(parsed.tasks)) {
      const fallback = createSampleData();
      savePlannerData(fallback);
      return fallback;
    }

    return {
      subjects: parsed.subjects,
      tasks: parsed.tasks,
    };
  } catch {
    return createSampleData();
  }
}

export function savePlannerData(data: StudyPlannerData): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Ignore quota or storage restriction errors gracefully
  }
}

export function resetToSampleData(): StudyPlannerData {
  const sample = createSampleData();
  savePlannerData(sample);
  return sample;
}
