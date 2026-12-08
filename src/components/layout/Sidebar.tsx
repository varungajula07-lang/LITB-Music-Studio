import React from 'react';
import { NavLink } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  LayoutDashboard,
  Sliders,
  Layers,
  Download,
  FolderOpen,
  Settings,
  HelpCircle,
  ArrowUpRight,
  AudioWaveform,
  X,
} from 'lucide-react';
import { ProgressBar } from '../common/ProgressBar';

const NAV_ITEMS = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/studio', label: 'Music Studio', icon: Sliders },
  { to: '/batch', label: 'Batch Processing', icon: Layers },
  { to: '/export', label: 'Export Center', icon: Download },
  { to: '/projects', label: 'My Projects', icon: FolderOpen },
  { to: '/settings', label: 'Settings', icon: Settings },
];

interface SidebarProps {
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ mobileOpen, onCloseMobile }) => {
  const sidebarContent = (
    <div className="flex flex-col h-full w-64 bg-[#181A20] border-r border-white/[0.08] select-none">
      {/* Brand Header (ready for final logo) */}
      <div className="flex items-center justify-between px-5 pt-6 pb-5">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#FFB547] to-[#E58A35] flex items-center justify-center shadow-amber-glow-sm">
            <AudioWaveform className="w-5 h-5 text-[#101114]" />
          </div>
          <div>
            <div className="text-base font-bold tracking-tight text-[#F5F5F5] leading-none">
              LITB
            </div>
            <div className="text-[10px] font-semibold tracking-[0.18em] text-[#FFB547] mt-1">
              MUSIC STUDIO
            </div>
          </div>
        </div>
        <button
          onClick={onCloseMobile}
          className="lg:hidden text-[#A0A4AD] hover:text-[#F5F5F5] p-1"
          aria-label="Close navigation"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Workspace Navigation */}
      <div className="px-3 flex-1 overflow-y-auto">
        <div className="px-3 mb-2 text-[10px] font-semibold tracking-[0.16em] text-[#A0A4AD]/70 uppercase">
          Workspace
        </div>
        <nav className="space-y-1">
          {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              onClick={onCloseMobile}
              className={({ isActive }) =>
                `relative flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  isActive
                    ? 'text-[#FFB547]'
                    : 'text-[#A0A4AD] hover:text-[#F5F5F5] hover:bg-white/[0.04]'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  {isActive && (
                    <motion.div
                      layoutId="sidebar-active-pill"
                      transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                      className="absolute inset-0 rounded-lg bg-[#FFB547]/12 border border-[#FFB547]/25"
                    />
                  )}
                  <Icon className="w-4 h-4 relative z-10 shrink-0" />
                  <span className="relative z-10">{label}</span>
                </>
              )}
            </NavLink>
          ))}
        </nav>
      </div>

      {/* Bottom Pro Workspace Card & Footer */}
      <div className="p-4 space-y-3 border-t border-white/[0.06]">
        <div className="rounded-xl bg-[#20232A] border border-white/[0.08] p-3.5">
          <div className="text-[10px] font-semibold tracking-[0.14em] text-[#FFB547] uppercase">
            Pro Workspace
          </div>
          <p className="text-xs font-medium text-[#F5F5F5] mt-1">Room to create.</p>
          <ProgressBar value={36.8} className="mt-2.5" />
          <div className="flex items-center justify-between mt-2 text-[11px] text-[#A0A4AD]">
            <span>18.4 GB of 50 GB used</span>
          </div>
          <NavLink
            to="/settings"
            onClick={onCloseMobile}
            className="inline-flex items-center gap-1 text-xs font-medium text-[#FFB547] hover:text-[#E58A35] mt-2 transition-colors"
          >
            Manage plan <ArrowUpRight className="w-3.5 h-3.5" />
          </NavLink>
        </div>

        <div className="flex items-center justify-between px-1 text-xs text-[#A0A4AD]">
          <button
            type="button"
            className="inline-flex items-center gap-1.5 hover:text-[#F5F5F5] transition-colors"
          >
            <HelpCircle className="w-3.5 h-3.5" />
            <span>Help &amp; shortcuts</span>
          </button>
          <span className="text-[11px] text-[#A0A4AD]/70">v2.4</span>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Fixed Sidebar */}
      <aside className="hidden lg:block shrink-0 h-full">{sidebarContent}</aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-sm"
            onClick={onCloseMobile}
          />
          <div className="relative z-10 h-full">{sidebarContent}</div>
        </div>
      )}
    </>
  );
};
