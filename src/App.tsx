import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import { AppShell } from './components/layout/AppShell';
import { DashboardPage } from './pages/Dashboard/DashboardPage';
import { MusicStudioPage } from './pages/MusicStudio/MusicStudioPage';
import { BatchProcessingPage } from './pages/BatchProcessing/BatchProcessingPage';
import { ExportCenterPage } from './pages/ExportCenter/ExportCenterPage';
import { MyProjectsPage } from './pages/MyProjects/MyProjectsPage';
import { SettingsPage } from './pages/Settings/SettingsPage';

export const App: React.FC = () => {
  return (
    <MotionConfig reducedMotion="user">
      <BrowserRouter>
        <AppShell>
          <Routes>
            <Route path="/" element={<DashboardPage />} />
            <Route path="/studio" element={<MusicStudioPage />} />
            <Route path="/batch" element={<BatchProcessingPage />} />
            <Route path="/export" element={<ExportCenterPage />} />
            <Route path="/projects" element={<MyProjectsPage />} />
            <Route path="/settings" element={<SettingsPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </AppShell>
      </BrowserRouter>
    </MotionConfig>
  );
};

export default App;
