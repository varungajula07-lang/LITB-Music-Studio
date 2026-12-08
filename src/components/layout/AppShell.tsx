import React, { useEffect, useState } from 'react';
import { Sidebar } from './Sidebar';
import { Header } from './Header';
import { PersistentPlayer } from '../audio/PersistentPlayer';
import { ToastContainer } from '../common/ToastContainer';
import { QuickSearchModal } from '../navigation/QuickSearchModal';
import { useStudioStore } from '../../store/useStudioStore';

interface AppShellProps {
  children: React.ReactNode;
}

export const AppShell: React.FC<AppShellProps> = ({ children }) => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const setQuickSearchOpen = useStudioStore((s) => s.setQuickSearchOpen);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setQuickSearchOpen(true);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [setQuickSearchOpen]);

  return (
    <div className="h-screen w-screen overflow-hidden flex flex-col bg-[#101114] text-[#F5F5F5]">
      <div className="flex flex-1 min-h-0">
        <Sidebar mobileOpen={mobileOpen} onCloseMobile={() => setMobileOpen(false)} />
        <div className="flex-1 flex flex-col min-w-0 min-h-0">
          <Header onOpenMobileNav={() => setMobileOpen(true)} />
          <main className="flex-1 overflow-y-auto px-4 sm:px-6 lg:px-8 py-6">
            <div className="max-w-7xl mx-auto">{children}</div>
          </main>
        </div>
      </div>
      <PersistentPlayer />
      <ToastContainer />
      <QuickSearchModal />
    </div>
  );
};
