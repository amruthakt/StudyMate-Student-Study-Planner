import { Menu, Plus } from 'lucide-react';
import { AppView } from '../types/study';

interface HeaderProps {
  activeView: AppView;
  onOpenMobileMenu: () => void;
  onOpenNewTask: () => void;
}

const VIEW_TITLES: Record<AppView, string> = {
  dashboard: 'Dashboard',
  tasks: 'Study Tasks',
  subjects: 'Subjects',
};

export function Header({ activeView, onOpenMobileMenu, onOpenNewTask }: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 h-16 bg-white/95 backdrop-blur-sm border-b border-[#E6DFF5] px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Open navigation menu"
          className="lg:hidden inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#E6DFF5] bg-white text-[#1E1633] hover:bg-[#F3EFFB] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#6D28D9] shrink-0"
        >
          <Menu className="h-5 w-5" />
        </button>

        <div className="flex items-center gap-2 text-sm min-w-0">
          <span className="hidden sm:inline text-[#7A6F93] whitespace-nowrap shrink-0">
            StudyMate
          </span>
          <span className="hidden sm:inline text-[#C9BEE6]" aria-hidden="true">
            /
          </span>
          <h1 className="font-display text-base sm:text-lg font-semibold text-[#1E1633] truncate">
            {VIEW_TITLES[activeView]}
          </h1>
        </div>
      </div>

      <button
        type="button"
        onClick={onOpenNewTask}
        className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#6D28D9] hover:bg-[#5B21B6] text-white text-sm font-medium transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#6D28D9] focus-visible:ring-offset-2 whitespace-nowrap shrink-0"
      >
        <Plus className="h-4 w-4" aria-hidden="true" />
        <span>Add Task</span>
      </button>
    </header>
  );
}
