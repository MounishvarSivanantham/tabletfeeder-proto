import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { useSimulationStore } from '../../stores/simulationStore';
import { TOTAL_SLOTS } from '../../simulation/RotaryDisc';

function SlotCompartment({
  slotIndex, slotId, occupied, isActive, isTarget, quantity, color, lowStock,
}: {
  slotIndex: number; slotId: number; occupied: boolean;
  isActive: boolean; isTarget: boolean; quantity: number;
  color: string; lowStock: boolean;
}) {
  const angle = (slotIndex / TOTAL_SLOTS) * Math.PI * 2;
  const radius = 2.0;
  const x = Math.sin(angle) * radius;
  const z = Math.cos(angle) * radius;

  const wallColor = isActive ? '#3b82f6' : isTarget ? '#eab308' : '#1e293b';

  return (
    <group position={[x, 0, z]}>
      <mesh castShadow>
        <cylinderGeometry args={[0.35, 0.35, 0.3, 16]} />
        <meshStandardMaterial color={wallColor} roughness={0.4} metalness={0.6} transparent opacity={0.85} />
      </mesh>
      {occupied && quantity > 0 && (
        <mesh position={[0, 0.15, 0]} castShadow>
          <cylinderGeometry args={[0.22, 0.22, 0.12, 16]} />
          <meshStandardMaterial
            color={lowStock ? '#f97316' : color}
            roughness={0.3} metalness={0.2}
            emissive={lowStock ? '#7c2d12' : '#000000'}
            emissiveIntensity={lowStock ? 0.3 : 0}
          />
        </mesh>
      )}
      {(!occupied || quantity === 0) && (
        <mesh position={[0, 0.1, 0]}>
          <cylinderGeometry args={[0.2, 0.2, 0.04, 16]} />
          <meshStandardMaterial color="#334155" roughness={1} />
        </mesh>
      )}
      <Html position={[0, 0.6, 0]} center distanceFactor={8} style={{ pointerEvents: 'none' }}>
        <div style={{
          fontSize: 10, fontFamily: 'monospace', fontWeight: 'bold', padding: '2px 6px', borderRadius: 4,
          background: isActive ? '#2563eb' : isTarget ? '#d97706' : 'rgba(15,23,42,0.9)',
          color: 'white',
          boxShadow: '0 2px 4px rgba(0,0,0,0.25)',
          border: '1px solid rgba(255,255,255,0.2)',
        }}>
          P{slotId}
        </div>
      </Html>
    </group>
  );
}

function DispensingOutlet() {
  return (
    <group position={[0, 0.5, -2.8]}>
      <mesh>
        <cylinderGeometry args={[0.18, 0.22, 0.6, 12]} />
        <meshStandardMaterial color="#475569" roughness={0.5} metalness={0.8} />
      </mesh>
      <Html position={[0, 0.7, 0]} center distanceFactor={8} style={{ pointerEvents: 'none' }}>
        <div style={{
          fontSize: 9, fontFamily: 'monospace', fontWeight: 'bold',
          background: '#15803d', color: '#ffffff', padding: '2px 6px',
          borderRadius: 4, border: '1px solid #22c55e', boxShadow: '0 2px 5px rgba(0,0,0,0.2)'
        }}>
          OUTLET
        </div>
      </Html>
    </group>
  );
}

function HomeMarker({ isWhiteBg = false }: { isWhiteBg?: boolean }) {
  return (
    <group position={[0, -0.3, -2.8]}>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.15, 0.03, 8, 16]} />
        <meshStandardMaterial color="#22c55e" emissive="#22c55e" emissiveIntensity={0.5} />
      </mesh>
      <Html position={[0, -0.3, 0]} center distanceFactor={8} style={{ pointerEvents: 'none' }}>
        <div style={{
          fontSize: 9, fontFamily: 'monospace', fontWeight: 'bold',
          color: isWhiteBg ? '#166534' : '#4ade80',
          background: isWhiteBg ? '#dcfce7' : 'rgba(20,83,45,0.85)',
          padding: '2px 6px', borderRadius: 4, border: '1px solid #22c55e',
          boxShadow: '0 2px 4px rgba(0,0,0,0.15)'
        }}>
          HOME
        </div>
      </Html>
    </group>
  );
}

export function RotaryDisc3D() {
  const discRef = useRef<THREE.Group>(null);

  const motor = useSimulationStore((s) => s.motor);
  const slots = useSimulationStore((s) => s.slots);
  const medicines = useSimulationStore((s) => s.medicines);
  const activeDispenseSlot = useSimulationStore((s) => s.activeDispenseSlot);

  useFrame(() => {
    if (!discRef.current) return;
    const targetRad = (motor.currentAngle * Math.PI) / 180;
    discRef.current.rotation.y = THREE.MathUtils.lerp(
      discRef.current.rotation.y,
      targetRad,
      0.12
    );
  });

  const getMedicineColor = (medicineId?: string) =>
    medicines.find((m) => m.id === medicineId)?.color ?? '#64748b';

  return (
    <group>
      <group ref={discRef}>
        <mesh receiveShadow castShadow>
          <cylinderGeometry args={[2.6, 2.6, 0.2, 64]} />
          <meshStandardMaterial color="#1e293b" roughness={0.3} metalness={0.7} />
        </mesh>
        <mesh>
          <cylinderGeometry args={[0.3, 0.3, 0.4, 16]} />
          <meshStandardMaterial color="#334155" roughness={0.4} metalness={0.8} />
        </mesh>
        {slots.map((slot, i) => (
          <SlotCompartment
            key={slot.id}
            slotIndex={i}
            slotId={slot.id}
            occupied={slot.occupied}
            quantity={slot.quantity}
            isActive={motor.currentSlot === slot.id}
            isTarget={activeDispenseSlot === slot.id || (motor.targetSlot === slot.id && motor.state === 'MOVING')}
            color={getMedicineColor(slot.medicineId)}
            lowStock={slot.lowStock}
          />
        ))}
        {Array.from({ length: TOTAL_SLOTS }).map((_, i) => {
          const angle = (i / TOTAL_SLOTS) * Math.PI * 2;
          return (
            <mesh key={i} rotation={[0, -angle, 0]} position={[Math.sin(angle) * 1.3, 0.1, Math.cos(angle) * 1.3]}>
              <boxGeometry args={[0.04, 0.25, 1.0]} />
              <meshStandardMaterial color="#334155" roughness={0.5} />
            </mesh>
          );
        })}
      </group>

      <DispensingOutlet />
      <HomeMarker />

      <mesh position={[0, -0.2, 0]}>
        <torusGeometry args={[2.7, 0.08, 8, 64]} />
        <meshStandardMaterial color="#334155" roughness={0.5} metalness={0.7} />
      </mesh>
      <mesh position={[0, -1.0, 0]}>
        <cylinderGeometry args={[0.12, 0.12, 1.6, 12]} />
        <meshStandardMaterial color="#475569" roughness={0.4} metalness={0.9} />
      </mesh>
    </group>
  );
}
