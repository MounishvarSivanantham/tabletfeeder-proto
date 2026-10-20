import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { useSimulationStore } from '../../stores/simulationStore';
import { TOTAL_SLOTS } from '../../simulation/RotaryDisc';

function SlotCompartment({
  slotIndex, slotId, occupied, isActive, isTarget, quantity,
}: {
  slotIndex: number; slotId: number; occupied: boolean;
  isActive: boolean; isTarget: boolean; quantity: number;
  color: string; lowStock: boolean;
}) {
  const angle = (slotIndex / TOTAL_SLOTS) * Math.PI * 2;
  const radius = 2.0;
  const x = Math.sin(angle) * radius;
  const z = Math.cos(angle) * radius;

  const wallColor = isActive ? '#000000' : isTarget ? '#262626' : '#E5E5E5';

  return (
    <group position={[x, 0, z]}>
      <mesh castShadow>
        <cylinderGeometry args={[0.35, 0.35, 0.3, 24]} />
        <meshStandardMaterial
          color={wallColor}
          roughness={0.3}
          metalness={0.2}
        />
      </mesh>
      {occupied && quantity > 0 && (
        <mesh position={[0, 0.15, 0]} castShadow>
          <cylinderGeometry args={[0.22, 0.22, 0.12, 24]} />
          <meshStandardMaterial
            color={isActive ? '#FFFFFF' : '#000000'}
            roughness={0.2}
            metalness={0.1}
          />
        </mesh>
      )}
      {(!occupied || quantity === 0) && (
        <mesh position={[0, 0.1, 0]}>
          <cylinderGeometry args={[0.2, 0.2, 0.04, 16]} />
          <meshStandardMaterial color="#FFFFFF" roughness={0.9} />
        </mesh>
      )}
      <Html position={[0, 0.6, 0]} center distanceFactor={8} style={{ pointerEvents: 'none' }}>
        <div style={{
          fontSize: 10,
          fontFamily: 'JetBrains Mono, monospace',
          fontWeight: 700,
          padding: '2px 6px',
          borderRadius: 0,
          background: isActive ? '#000000' : '#FFFFFF',
          color: isActive ? '#FFFFFF' : '#000000',
          border: '1px solid #000000',
          boxShadow: 'none',
          letterSpacing: '0.05em',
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
        <cylinderGeometry args={[0.18, 0.22, 0.6, 16]} />
        <meshStandardMaterial color="#000000" roughness={0.4} metalness={0.7} />
      </mesh>
      <Html position={[0, 0.7, 0]} center distanceFactor={8} style={{ pointerEvents: 'none' }}>
        <div style={{
          fontSize: 9,
          fontFamily: 'JetBrains Mono, monospace',
          fontWeight: 700,
          background: '#000000',
          color: '#FFFFFF',
          padding: '2px 6px',
          borderRadius: 0,
          border: '1px solid #000000',
          letterSpacing: '0.1em',
          boxShadow: 'none',
        }}>
          OUTLET
        </div>
      </Html>
    </group>
  );
}

function HomeMarker() {
  return (
    <group position={[0, -0.3, -2.8]}>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.15, 0.03, 8, 24]} />
        <meshStandardMaterial color="#000000" roughness={0.3} metalness={0.8} />
      </mesh>
      <Html position={[0, -0.3, 0]} center distanceFactor={8} style={{ pointerEvents: 'none' }}>
        <div style={{
          fontSize: 9,
          fontFamily: 'JetBrains Mono, monospace',
          fontWeight: 700,
          color: '#000000',
          background: '#FFFFFF',
          padding: '2px 6px',
          borderRadius: 0,
          border: '1px solid #000000',
          letterSpacing: '0.1em',
          boxShadow: 'none',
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
    medicines.find((m) => m.id === medicineId)?.color ?? '#FFFFFF';

  return (
    <group>
      <group ref={discRef}>
        <mesh receiveShadow castShadow>
          <cylinderGeometry args={[2.6, 2.6, 0.2, 64]} />
          <meshStandardMaterial color="#FFFFFF" roughness={0.3} metalness={0.1} />
        </mesh>
        <mesh>
          <cylinderGeometry args={[0.3, 0.3, 0.4, 24]} />
          <meshStandardMaterial color="#000000" roughness={0.4} metalness={0.8} />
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
              <meshStandardMaterial color="#000000" roughness={0.5} />
            </mesh>
          );
        })}
      </group>

      <DispensingOutlet />
      <HomeMarker />

      <mesh position={[0, -0.2, 0]}>
        <torusGeometry args={[2.7, 0.08, 8, 64]} />
        <meshStandardMaterial color="#000000" roughness={0.5} metalness={0.6} />
      </mesh>
      <mesh position={[0, -1.0, 0]}>
        <cylinderGeometry args={[0.12, 0.12, 1.6, 16]} />
        <meshStandardMaterial color="#111111" roughness={0.3} metalness={0.9} />
      </mesh>
    </group>
  );
}
