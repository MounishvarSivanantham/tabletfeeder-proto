import { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AppLayout } from './components/layout/AppLayout';
import { LandingPage } from './pages/LandingPage';
import { OnboardingPage } from './pages/OnboardingPage';
import { AutoPrescriptionPage } from './pages/AutoPrescriptionPage';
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

function SimulationBridge() {
  const location = useLocation();

  useEffect(() => {
    // Only run simulation engine when in dashboard/operator routes
    const isExcluded = location.pathname === '/' || location.pathname === '/onboard' || location.pathname === '/setup/auto';
    if (isExcluded) return;

    simulationEngine.start();
    return () => {
      simulationEngine.stop();
    };
  }, [location.pathname]);

  return null;
}

export default function App() {
  return (
    <BrowserRouter>
      <SimulationBridge />
      <Routes>
        {/* Public Landing / Clinical Overview Page */}
        <Route path="/" element={<LandingPage />} />

        {/* Step 1: Hardware QR Pairing & 1-to-1 Device Credentials */}
        <Route path="/onboard" element={<OnboardingPage />} />

        {/* Step 2: Auto Mode - AI Prescription Scan, Meal Timing & Monthly Calculation */}
        <Route path="/setup/auto" element={<AutoPrescriptionPage />} />
        <Route path="/auto-prescription" element={<AutoPrescriptionPage />} />

        {/* Operator Dashboard & Mechanism Digital Twin Suite */}
        <Route element={<AppLayout />}>
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/simulator" element={<SimulatorPage />} />
          <Route path="/mechanism" element={<MechanismPage />} />
          <Route path="/medicines" element={<MedicinesPage />} />
          <Route path="/schedule" element={<SchedulePage />} />
          <Route path="/inventory" element={<InventoryPage />} />
          <Route path="/sensors" element={<SensorsPage />} />
          <Route path="/events" element={<EventsPage />} />
          <Route path="/analytics" element={<AnalyticsPage />} />
          <Route path="/settings" element={<SettingsPage />} />
        </Route>

        {/* Catch-all route redirects to landing page */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
