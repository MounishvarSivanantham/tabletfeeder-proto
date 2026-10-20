import { useSimulationStore } from '../../stores/simulationStore';
import { Html } from '@react-three/drei';

export function MotorBase({ isWhiteBg: _isWhiteBg = true }: { isWhiteBg?: boolean } = {}) {
  const motor = useSimulationStore((s) => s.motor);
  const isMoving = motor.state === 'MOVING' || motor.state === 'HOMING';

  return (
    <group position={[0, -2.0, 0]}>
      <mesh castShadow>
        <boxGeometry args={[1.2, 0.8, 1.2]} />
        <meshStandardMaterial
          color="#111111"
          roughness={0.5}
          metalness={0.8}
        />
      </mesh>
      <mesh position={[0, 0, 0.62]}>
        <circleGeometry args={[0.35, 16]} />
        <meshStandardMaterial color="#000000" roughness={0.8} />
      </mesh>
      <mesh position={[0.45, 0.3, 0.62]}>
        <circleGeometry args={[0.06, 8]} />
        <meshStandardMaterial
          color={isMoving ? '#ffffff' : '#525252'}
          emissive={isMoving ? '#ffffff' : '#000000'}
          emissiveIntensity={isMoving ? 0.8 : 0}
        />
      </mesh>
      <mesh position={[0.65, 0, 0]}>
        <boxGeometry args={[0.15, 0.3, 0.8]} />
        <meshStandardMaterial color="#000000" roughness={0.8} />
      </mesh>
      <mesh position={[-0.65, 0, 0]}>
        <boxGeometry args={[0.15, 0.3, 0.8]} />
        <meshStandardMaterial color="#000000" roughness={0.8} />
      </mesh>
      <Html position={[0, -0.6, 0]} center distanceFactor={10} style={{ pointerEvents: 'none' }}>
        <div style={{
          fontSize: 9,
          fontFamily: 'JetBrains Mono, monospace',
          fontWeight: 700,
          textTransform: 'uppercase',
          letterSpacing: '0.1em',
          color: '#ffffff',
          background: '#000000',
          padding: '2px 8px',
          borderRadius: 0,
          border: '1px solid #000000',
          boxShadow: 'none',
        }}>
          NEMA 17: {motor.state}
        </div>
      </Html>
    </group>
  );
}
