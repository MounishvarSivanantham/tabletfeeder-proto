import { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AppLayout } from './components/layout/AppLayout';
import { DashboardPage } from './pages/DashboardPage';
import { SimulatorPage } from './pages/SimulatorPage';
import { MechanismPage } from './pages/MechanismPage';
import { MedicinesPage } from './pages/MedicinesPage';
import { SchedulePage } from './pages/SchedulePage';
import { InventoryPage } from './pages/InventoryPage';
import { SensorsPage } from './pages/SensorsPage';
import { EventsPage } from './pages/EventsPage';
import { AnalyticsPage } from './pages/AnalyticsPage';
import { SettingsPage } from './pages/SettingsPage';
import { simulationEngine } from './simulation/SimulationEngine';

export default function App() {
  useEffect(() => {
    simulationEngine.start();
    return () => simulationEngine.stop();
  }, []);

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<AppLayout />}>
          <Route index element={<Navigate to="/dashboard" replace />} />
          <Route path="dashboard" element={<DashboardPage />} />
          <Route path="simulator" element={<SimulatorPage />} />
          <Route path="mechanism" element={<MechanismPage />} />
          <Route path="medicines" element={<MedicinesPage />} />
          <Route path="schedule" element={<SchedulePage />} />
          <Route path="inventory" element={<InventoryPage />} />
          <Route path="sensors" element={<SensorsPage />} />
          <Route path="events" element={<EventsPage />} />
          <Route path="analytics" element={<AnalyticsPage />} />
          <Route path="settings" element={<SettingsPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
