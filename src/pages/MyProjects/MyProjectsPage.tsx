import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Search, Plus, ArrowUpRight, Copy, Trash2, Edit3, FolderOpen } from 'lucide-react';
import { Button } from '../../components/common/Button';
import { Card } from '../../components/common/Card';
import { useStudioStore } from '../../store/useStudioStore';
import { formatBytes, formatTime } from '../../utils/formatTime';

export const MyProjectsPage: React.FC = () => {
  const navigate = useNavigate();
  const projects = useStudioStore((s) => s.projects);
  const activeProjectId = useStudioStore((s) => s.activeProjectId);
  const setActiveProject = useStudioStore((s) => s.setActiveProject);
  const renameProject = useStudioStore((s) => s.renameProject);
  const duplicateProject = useStudioStore((s) => s.duplicateProject);
  const deleteProject = useStudioStore((s) => s.deleteProject);
  const pushToast = useStudioStore((s) => s.pushToast);

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [formatFilter, setFormatFilter] = useState('All');
  const [selectedId, setSelectedId] = useState<string>(activeProjectId);

  const filtered = projects.filter((p) => {
    const matchesSearch =
      p.title.toLowerCase().includes(search.toLowerCase()) ||
      p.fileName.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter === 'All' || p.status === statusFilter;
    const matchesFormat = formatFilter === 'All' || p.format === formatFilter;
    return matchesSearch && matchesStatus && matchesFormat;
  });

  const selectedProject = projects.find((p) => p.id === selectedId) ?? filtered[0];

  const handleRename = () => {
    if (!selectedProject) return;
    const next = window.prompt('Rename project:', selectedProject.title);
    if (next && next.trim()) {
      renameProject(selectedProject.id, next.trim());
      pushToast({ title: 'Project renamed', description: next.trim(), variant: 'success' });
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22 }}
      className="space-y-6"
    >
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold tracking-[0.18em] text-[#FFB547] uppercase">
            A Home For Every Idea
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#F5F5F5] mt-1">My Projects</h1>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-xs text-[#A0A4AD]">
            {projects.length} {projects.length === 1 ? 'project' : 'projects'}
          </span>
          <Button leftIcon={<Plus className="w-4 h-4" />} onClick={() => navigate('/studio')}>
            New project
          </Button>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="w-4 h-4 text-[#A0A4AD] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search projects..."
            className="w-full rounded-lg bg-[#20232A] border border-white/10 pl-9 pr-3 py-2 text-sm text-[#F5F5F5] placeholder-[#A0A4AD] focus:outline-none focus:border-[#FFB547]"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-lg bg-[#20232A] border border-white/10 px-3 py-2 text-sm text-[#F5F5F5]"
        >
          <option value="All">All projects</option>
          <option value="Active">Active</option>
          <option value="Exported">Exported</option>
          <option value="Draft">Draft</option>
        </select>
        <select
          value={formatFilter}
          onChange={(e) => setFormatFilter(e.target.value)}
          className="rounded-lg bg-[#20232A] border border-white/10 px-3 py-2 text-sm text-[#F5F5F5]"
        >
          <option value="All">All formats</option>
          {Array.from(new Set(projects.map((project) => project.format)))
            .sort()
            .map((format) => (
              <option key={format} value={format}>{format}</option>
            ))}
        </select>
      </div>

      {/* 3x2 Project Card Grid */}
      {projects.length === 0 ? (
        <Card className="p-10 text-center">
          <FolderOpen className="w-8 h-8 text-[#FFB547] mx-auto mb-2" />
          <p className="text-sm text-[#F5F5F5]">Your saved projects will appear here.</p>
          <Button className="mt-4" onClick={() => navigate('/studio')}>
            Start Creating
          </Button>
        </Card>
      ) : filtered.length === 0 ? (
        <Card className="p-10 text-center">
          <FolderOpen className="w-8 h-8 text-[#A0A4AD] mx-auto mb-2" />
          <p className="text-sm text-[#A0A4AD]">No projects match your current filters.</p>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map((p) => {
            const isSelected = selectedProject?.id === p.id;
            return (
              <Card
                key={p.id}
                interactive
                selected={isSelected}
                onClick={() => setSelectedId(p.id)}
                className="p-4 cursor-pointer space-y-3"
              >
                <div className="h-16 rounded-lg bg-[#101114] border border-white/[0.06] px-3 flex items-end gap-0.5 py-2">
                  {p.peaks.slice(0, 32).map((peak, i) => (
                    <div
                      key={i}
                      className="flex-1 rounded-full bg-[#FFB547]/75"
                      style={{ height: `${peak * 100}%` }}
                    />
                  ))}
                </div>
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-base font-semibold text-[#F5F5F5] truncate">{p.title}</h3>
                    <span className="text-[11px] font-semibold px-2 py-0.5 rounded bg-white/5 text-[#FFB547]">
                      {p.format}
                    </span>
                  </div>
                  <p className="text-xs text-[#A0A4AD] mt-0.5">
                    {p.fileName} · {formatTime(p.duration)}
                  </p>
                </div>
                <div className="flex items-center justify-between pt-2 border-t border-white/[0.06] text-xs">
                  <span className="text-[#A0A4AD]">{p.lastEdited}</span>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setActiveProject(p.id);
                      navigate('/studio');
                    }}
                    className="inline-flex items-center gap-1 font-medium text-[#FFB547] hover:text-[#E58A35]"
                  >
                    Open project <ArrowUpRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* Bottom Selected Project Action Bar */}
      {selectedProject && (
        <Card className="p-4 flex flex-col md:flex-row md:items-center justify-between gap-4 border-[#FFB547]/30">
          <div>
            <span className="text-[10px] font-semibold tracking-[0.16em] text-[#FFB547] uppercase">
              Selected Project
            </span>
            <p className="text-sm font-semibold text-[#F5F5F5] mt-0.5">
              {selectedProject.title}
            </p>
            <p className="text-xs text-[#A0A4AD]">
              {selectedProject.format} · {formatBytes(selectedProject.fileSizeBytes)} · Created {selectedProject.createdAt}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Button
              size="sm"
              onClick={() => {
                setActiveProject(selectedProject.id);
                navigate('/studio');
              }}
            >
              Open project
            </Button>
            <Button
              size="sm"
              variant="secondary"
              leftIcon={<Edit3 className="w-3.5 h-3.5" />}
              onClick={handleRename}
            >
              Rename
            </Button>
            <Button
              size="sm"
              variant="secondary"
              leftIcon={<Copy className="w-3.5 h-3.5" />}
              onClick={() => {
                duplicateProject(selectedProject.id);
                pushToast({ title: 'Project duplicated', variant: 'success' });
              }}
            >
              Duplicate
            </Button>
            <Button
              size="sm"
              variant="danger"
              leftIcon={<Trash2 className="w-3.5 h-3.5" />}
              onClick={() => {
                deleteProject(selectedProject.id);
                pushToast({ title: 'Project deleted', variant: 'info' });
              }}
            >
              Delete
            </Button>
          </div>
        </Card>
      )}
    </motion.div>
  );
};
