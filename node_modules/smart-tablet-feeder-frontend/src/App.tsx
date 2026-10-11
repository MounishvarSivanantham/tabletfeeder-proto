import { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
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
import { MobileControlPage } from './pages/MobileControlPage';
import { useSimulationStore } from './stores/simulationStore';
import { createControlSync, type ControlCommand, type ControlSnapshot } from './services/controlSync';

function DesktopControlBridge() {
  const location = useLocation();

  useEffect(() => {
    const isMobileRoute = location.pathname === '/simulator/mobile';
    if (isMobileRoute) return;
    simulationEngine.start();
    const sync = createControlSync('desktop', {
      onCommand: (command: ControlCommand) => {
        const store = useSimulationStore.getState();
        if (command.type === 'simulation:start' || command.type === 'simulation:resume') simulationEngine.start();
        if (command.type === 'simulation:pause' || command.type === 'simulation:stop') simulationEngine.stop();
        if (command.type === 'simulation:emergency-stop') void simulationEngine.emergencyStop();
        if (command.type === 'simulation:reset') void simulationEngine.resetSystem();
        if (command.type === 'parameter:speed') store.updateSettings({ motorRPM: command.value });
        if (command.type === 'parameter:interval') store.updateSettings({ dispensingInterval: command.value });
        if (command.type === 'parameter:target') store.updateSettings({ targetTablets: command.value });
      },
    });
    const unsubscribe = useSimulationStore.subscribe((state) => {
      const snapshot: ControlSnapshot = {
        systemState: state.systemState,
        isRunning: state.isRunning,
        emergencyStopActive: state.emergencyStopActive,
        totalDispensed: state.totalDispensed,
        totalFailed: state.totalFailed,
        target: state.settings.targetTablets,
        speed: state.settings.motorRPM,
        interval: state.settings.dispensingInterval,
        motor: { currentSlot: state.motor.currentSlot, currentAngle: state.motor.currentAngle, speed: state.motor.speed, state: state.motor.state },
        sensors: state.sensors,
        events: state.events.slice(0, 8),
        simTime: state.simTime.toISOString(),
      };
      sync.publish(snapshot);
    });
    return () => { unsubscribe(); sync.close(); simulationEngine.stop(); };
  }, [location.pathname]);

  return null;
}

export default function App() {
  return (
    <BrowserRouter>
      <DesktopControlBridge />
      <Routes>
        <Route path="/simulator/mobile" element={<MobileControlPage />} />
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
