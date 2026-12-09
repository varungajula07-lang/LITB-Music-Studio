import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Search, FolderOpen, ArrowRight, X } from 'lucide-react';
import { useStudioStore } from '../../store/useStudioStore';
import { formatTime } from '../../utils/formatTime';

export const QuickSearchModal: React.FC = () => {
  const open = useStudioStore((s) => s.quickSearchOpen);
  const setOpen = useStudioStore((s) => s.setQuickSearchOpen);
  const projects = useStudioStore((s) => s.projects);
  const setActiveProject = useStudioStore((s) => s.setActiveProject);
  const [query, setQuery] = useState('');
  const navigate = useNavigate();

  const filtered = projects.filter(
    (p) =>
      p.title.toLowerCase().includes(query.toLowerCase()) ||
      p.fileName.toLowerCase().includes(query.toLowerCase()) ||
      p.format.toLowerCase().includes(query.toLowerCase())
  );

  const handleSelect = (id: string) => {
    setActiveProject(id);
    setOpen(false);
    setQuery('');
    navigate('/studio');
  };

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex items-start justify-center pt-24 px-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setOpen(false)}
            className="fixed inset-0 bg-black/70 backdrop-blur-sm"
          />
          <motion.div
            initial={{ opacity: 0, y: -12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -12, scale: 0.98 }}
            transition={{ duration: 0.16 }}
            className="relative z-10 w-full max-w-lg rounded-2xl bg-[#181A20] border border-white/15 shadow-2xl overflow-hidden"
          >
            <div className="flex items-center gap-3 px-4 py-3.5 border-b border-white/[0.08]">
              <Search className="w-4 h-4 text-[#FFB547]" />
              <input
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search projects, formats, or jump to studio..."
                className="flex-1 bg-transparent text-sm text-[#F5F5F5] placeholder-[#A0A4AD] focus:outline-none"
              />
              <button
                onClick={() => setOpen(false)}
                className="text-[#A0A4AD] hover:text-[#F5F5F5]"
                aria-label="Close search"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="max-h-72 overflow-y-auto p-2">
              {filtered.length === 0 ? (
                <p className="text-xs text-[#A0A4AD] text-center py-8">No matching projects found.</p>
              ) : (
                filtered.map((p) => (
                  <button
                    key={p.id}
                    onClick={() => handleSelect(p.id)}
                    className="w-full flex items-center justify-between px-3 py-2.5 rounded-lg hover:bg-white/5 text-left transition-colors group"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <FolderOpen className="w-4 h-4 text-[#FFB547] shrink-0" />
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-[#F5F5F5] truncate">{p.title}</p>
                        <p className="text-xs text-[#A0A4AD] truncate">
                          {p.fileName} · {p.format} · {formatTime(p.duration)}
                        </p>
                      </div>
                    </div>
                    <ArrowRight className="w-4 h-4 text-[#A0A4AD] group-hover:text-[#FFB547] transition-colors" />
                  </button>
                ))
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
