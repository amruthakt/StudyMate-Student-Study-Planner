# StudyMate – Student Study Planner

A responsive, modern web application built with React, TypeScript, Vite, and Tailwind CSS to help college students organize subjects, manage study tasks, track upcoming deadlines, and monitor overall study progress.

## Project Structure

```text
├── index.html                      # Entry HTML with typography & metadata
├── package.json                    # Dependencies and npm scripts
├── vite.config.ts                  # Vite configuration
└── src/
    ├── main.tsx                    # React application entry point
    ├── index.css                   # Tailwind CSS v4 & typography styles
    ├── App.tsx                     # Root state coordinator & CRUD orchestration
    ├── types/
    │   └── study.ts                # TypeScript interfaces for Tasks & Subjects
    ├── data/
    │   └── sampleData.ts           # Initial college sample subjects & tasks
    ├── utils/
    │   ├── dateUtils.ts            # Date formatting & deadline status helpers
    │   └── storage.ts              # localStorage persistence helpers
    └── components/
        ├── Sidebar.tsx             # Responsive sidebar & mobile navigation drawer
        ├── Header.tsx              # Top navigation bar with Add Task CTA
        ├── DashboardView.tsx       # Metrics, progress bars, and upcoming deadlines
        ├── TasksView.tsx           # Task list, search, subject/status filters & sort
        ├── SubjectsView.tsx        # Subject creation, inline renaming, and deletion
        ├── TaskFormModal.tsx       # Create/Edit task modal with input validation
        ├── TaskDetailModal.tsx     # Full task detail viewer with quick actions
        └── ConfirmModal.tsx        # Confirmation dialog for delete/reset actions
```

## Running the Application Locally

1. Install dependencies:
   ```bash
   npm install
   ```

2. Start the development server:
   ```bash
   npm run dev
   ```

3. Build for production:
   ```bash
   npm run build
   ```
