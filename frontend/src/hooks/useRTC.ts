import { useSimulationStore } from '../stores/simulationStore';

/**
 * useRTC — Access the simulated real-time clock.
 */
export function useRTC() {
  const simTime = useSimulationStore((s) => s.simTime);
  const settings = useSimulationStore((s) => s.settings);
  const setSimTime = useSimulationStore((s) => s.setSimTime);

  const formattedTime = simTime.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: true,
  });

  const formattedDate = simTime.toLocaleDateString('en-US', {
    weekday: 'short',
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });

  const setCustomTime = (timeStr: string) => {
    // timeStr format: HH:MM
    const [hours, minutes] = timeStr.split(':').map(Number);
    const newTime = new Date(simTime);
    newTime.setHours(hours, minutes, 0, 0);
    setSimTime(newTime);
  };

  return {
    simTime,
    formattedTime,
    formattedDate,
    simulationSpeed: settings.simulationSpeed,
    setCustomTime,
  };
}
