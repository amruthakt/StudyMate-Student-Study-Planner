import { BookOpen, CheckSquare, GraduationCap, LayoutDashboard, RotateCcw, X } from 'lucide-react';
import { AppView } from '../types/study';

interface SidebarProps {
  activeView: AppView;
  onSelectView: (view: AppView) => void;
  totalTasks: number;
  completedTasks: number;
  pendingTasks: number;
  subjectCount: number;
  isOpenMobile: boolean;
  onCloseMobile: () => void;
  onRequestResetSample: () => void;
}

export function Sidebar({
  activeView,
  onSelectView,
  totalTasks,
  completedTasks,
  pendingTasks,
  subjectCount,
  isOpenMobile,
  onCloseMobile,
  onRequestResetSample,
}: SidebarProps) {
  const progressPct = totalTasks === 0 ? 0 : Math.round((completedTasks / totalTasks) * 100);

  const navItems: Array<{
    id: AppView;
    label: string;
    count?: number;
    icon: typeof LayoutDashboard;
  }> = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'tasks', label: 'Study Tasks', count: pendingTasks, icon: CheckSquare },
    { id: 'subjects', label: 'Subjects', count: subjectCount, icon: BookOpen },
  ];

  const handleNavClick = (view: AppView) => {
    onSelectView(view);
    onCloseMobile();
  };

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between bg-white border-r border-[#E6DFF5]">
      <div>
        <div className="flex items-center justify-between px-6 h-16 border-b border-[#E6DFF5]">
          <button
            type="button"
            onClick={() => handleNavClick('dashboard')}
            className="flex items-center gap-2.5 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#6D28D9] rounded-lg"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#6D28D9] text-white shrink-0">
              <GraduationCap className="h-4 w-4" aria-hidden="true" />
            </span>
            <span className="font-display text-lg font-bold tracking-tight text-[#1E1633] whitespace-nowrap shrink-0">
              StudyMate
            </span>
          </button>

          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close navigation menu"
            className="lg:hidden inline-flex h-10 w-10 items-center justify-center rounded-lg text-[#5E5475] hover:bg-[#F3EFFB] hover:text-[#1E1633] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#6D28D9]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav aria-label="Primary Navigation" className="px-4 py-6 space-y-1.5">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavClick(item.id)}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#6D28D9] ${
                  isActive
                    ? 'bg-[#F3EFFB] text-[#5B21B6]'
                    : 'text-[#5E5475] hover:bg-[#FAF8FD] hover:text-[#1E1633]'
                }`}
              >
                <span className="flex items-center gap-3 whitespace-nowrap shrink-0">
                  <Icon
                    className={`h-4 w-4 shrink-0 ${isActive ? 'text-[#6D28D9]' : 'text-[#7A6F93]'}`}
                    aria-hidden="true"
                  />
                  <span>{item.label}</span>
                </span>
                {typeof item.count === 'number' && (
                  <span
                    className={`font-mono-num text-xs ${
                      isActive ? 'text-[#5B21B6] font-semibold' : 'text-[#7A6F93]'
                    }`}
                  >
                    {item.count}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      <div className="p-4 border-t border-[#E6DFF5] space-y-4">
        <div className="rounded-xl bg-[#F3EFFB] p-4 border border-[#E6DFF5]">
          <div className="flex items-center justify-between text-xs font-medium text-[#5E5475] mb-2">
            <span>Overall Progress</span>
            <span className="font-mono-num font-semibold text-[#4C1D95]">{progressPct}%</span>
          </div>
          <div className="h-2 w-full rounded-full bg-white overflow-hidden">
            <div
              className="h-full rounded-full bg-[#6D28D9] transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>
          <p className="mt-2 text-xs text-[#5E5475] font-mono-num">
            {completedTasks} of {totalTasks} tasks done
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            onRequestResetSample();
            onCloseMobile();
          }}
          className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-xs font-medium text-[#5E5475] hover:text-[#1E1633] hover:bg-[#F3EFFB] transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#6D28D9] whitespace-nowrap"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Restore Sample Data</span>
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop sidebar */}
      <aside className="hidden lg:block lg:w-64 lg:shrink-0 lg:sticky lg:top-0 lg:h-screen">
        {sidebarContent}
      </aside>

      {/* Mobile slide-over drawer */}
      {isOpenMobile && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-[#1E1633]/35 backdrop-blur-[1px]"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-72 max-w-[85vw] h-full shadow-xl">
            {sidebarContent}
          </aside>
        </div>
      )}
    </>
  );
}
