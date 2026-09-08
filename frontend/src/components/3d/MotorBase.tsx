import { useSimulationStore } from '../../stores/simulationStore';
import { Html } from '@react-three/drei';

export function MotorBase({ isWhiteBg = false }: { isWhiteBg?: boolean }) {
  const motor = useSimulationStore((s) => s.motor);
  const isMoving = motor.state === 'MOVING' || motor.state === 'HOMING';

  return (
    <group position={[0, -2.0, 0]}>
      <mesh castShadow>
        <boxGeometry args={[1.2, 0.8, 1.2]} />
        <meshStandardMaterial
          color={isMoving ? '#1e3a5f' : '#1e293b'}
          roughness={0.4} metalness={0.7}
          emissive={isMoving ? '#1e3a5f' : '#000000'}
          emissiveIntensity={isMoving ? 0.4 : 0}
        />
      </mesh>
      <mesh position={[0, 0, 0.62]}>
        <circleGeometry args={[0.35, 16]} />
        <meshStandardMaterial color="#0f172a" roughness={0.8} />
      </mesh>
      <mesh position={[0.45, 0.3, 0.62]}>
        <circleGeometry args={[0.06, 8]} />
        <meshStandardMaterial
          color={isMoving ? '#22c55e' : '#ef4444'}
          emissive={isMoving ? '#22c55e' : '#7f1d1d'}
          emissiveIntensity={0.8}
        />
      </mesh>
      <mesh position={[0.65, 0, 0]}>
        <boxGeometry args={[0.15, 0.3, 0.8]} />
        <meshStandardMaterial color="#0f172a" roughness={0.8} />
      </mesh>
      <mesh position={[-0.65, 0, 0]}>
        <boxGeometry args={[0.15, 0.3, 0.8]} />
        <meshStandardMaterial color="#0f172a" roughness={0.8} />
      </mesh>
      <Html position={[0, -0.6, 0]} center distanceFactor={10} style={{ pointerEvents: 'none' }}>
        <div style={{
          fontSize: 9, fontFamily: 'monospace', fontWeight: 'bold',
          color: isWhiteBg ? '#0f172a' : '#cbd5e1',
          background: isWhiteBg ? 'rgba(255,255,255,0.92)' : 'rgba(15,23,42,0.85)',
          padding: '2px 6px', borderRadius: 4,
          border: isWhiteBg ? '1px solid #cbd5e1' : '1px solid #334155',
          boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
        }}>
          STEPPER {motor.state}
        </div>
      </Html>
    </group>
  );
}
