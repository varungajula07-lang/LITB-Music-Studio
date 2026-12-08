import React from 'react';
import { useLocation } from 'react-router-dom';
import { Search, Bell, Menu } from 'lucide-react';
import { useStudioStore } from '../../store/useStudioStore';

const ROUTE_TITLES: Record<string, string> = {
  '/': 'Dashboard',
  '/studio': 'Music Studio',
  '/batch': 'Batch Processing',
  '/export': 'Export Center',
  '/projects': 'My Projects',
  '/settings': 'Settings',
};

interface HeaderProps {
  onOpenMobileNav: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onOpenMobileNav }) => {
  const location = useLocation();
  const screenName = ROUTE_TITLES[location.pathname] ?? 'Dashboard';
  const fullName = useStudioStore((s) => s.settings.fullName);
  const setQuickSearchOpen = useStudioStore((s) => s.setQuickSearchOpen);
  const pushToast = useStudioStore((s) => s.pushToast);

  const initials = fullName
    .split(' ')
    .map((n) => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <header className="h-14 shrink-0 border-b border-white/[0.08] bg-[#101114]/90 backdrop-blur-md px-4 lg:px-8 flex items-center justify-between gap-4">
      <div className="flex items-center gap-3 min-w-0">
        <button
          onClick={onOpenMobileNav}
          className="lg:hidden p-2 rounded-lg text-[#A0A4AD] hover:text-[#F5F5F5] hover:bg-white/5"
          aria-label="Open navigation"
        >
          <Menu className="w-5 h-5" />
        </button>
        <div className="flex items-center gap-2 text-xs sm:text-sm truncate">
          <span className="text-[#A0A4AD]">Workspace</span>
          <span className="text-[#A0A4AD]/50">/</span>
          <span className="font-medium text-[#F5F5F5] truncate">{screenName}</span>
        </div>
      </div>

      <div className="flex items-center gap-2.5 sm:gap-3">
        <button
          type="button"
          onClick={() => setQuickSearchOpen(true)}
          className="hidden sm:flex items-center gap-2.5 px-3 py-1.5 rounded-lg bg-[#181A20] border border-white/[0.08] hover:border-white/[0.16] text-xs text-[#A0A4AD] hover:text-[#F5F5F5] transition-colors"
        >
          <Search className="w-3.5 h-3.5" />
          <span>Quick search</span>
          <kbd className="px-1.5 py-0.5 text-[10px] rounded bg-white/5 border border-white/10 font-mono">
            ⌘ K
          </kbd>
        </button>

        <button
          type="button"
          onClick={() =>
            pushToast({
              title: 'All systems operational',
              description: 'Audio engine and export pipeline are ready.',
              variant: 'info',
            })
          }
          className="relative p-2 rounded-lg text-[#A0A4AD] hover:text-[#F5F5F5] hover:bg-white/5 transition-colors"
          aria-label="Notifications"
        >
          <Bell className="w-4 h-4" />
          <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-[#FFB547]" />
        </button>

        <div className="flex items-center gap-2 pl-2 pr-3 py-1 rounded-full bg-[#181A20] border border-white/[0.08]">
          <div className="w-6 h-6 rounded-full bg-gradient-to-br from-[#FFB547] to-[#E58A35] text-[#101114] text-[11px] font-bold flex items-center justify-center">
            {initials || 'AM'}
          </div>
          <span className="hidden md:inline text-xs font-medium text-[#F5F5F5]">
            {fullName}
          </span>
        </div>
      </div>
    </header>
  );
};
