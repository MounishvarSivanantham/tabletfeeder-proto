import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { useSimulationStore } from '../../stores/simulationStore';
import { TOTAL_SLOTS } from '../../simulation/RotaryDisc';

export interface DispenserAssembly3DProps {
  isWhiteBg?: boolean;
}

// 3D Pill Mesh (Round White Tablet)
function TabletMesh({ position, color = '#ffffff' }: { position: [number, number, number]; color?: string }) {
  return (
    <mesh position={position} castShadow>
      <cylinderGeometry args={[0.22, 0.22, 0.12, 24]} />
      <meshStandardMaterial color={color} roughness={0.2} metalness={0.1} />
    </mesh>
  );
}

// 3D Capsule Mesh (Two-tone Blue / White Gelatin Capsule)
function CapsuleMesh({ position, rotation = [0, 0, Math.PI / 2] }: { position: [number, number, number]; rotation?: [number, number, number] }) {
  return (
    <group position={position} rotation={rotation}>
      {/* Blue top half */}
      <mesh position={[0, 0.1, 0]} castShadow>
        <cylinderGeometry args={[0.1, 0.1, 0.2, 16]} />
        <meshStandardMaterial color="#2563eb" roughness={0.2} metalness={0.1} />
      </mesh>
      <mesh position={[0, 0.2, 0]} castShadow>
        <sphereGeometry args={[0.1, 16, 16]} />
        <meshStandardMaterial color="#2563eb" roughness={0.2} metalness={0.1} />
      </mesh>
      {/* White bottom half */}
      <mesh position={[0, -0.1, 0]} castShadow>
        <cylinderGeometry args={[0.1, 0.1, 0.2, 16]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.2} metalness={0.1} />
      </mesh>
      <mesh position={[0, -0.2, 0]} castShadow>
        <sphereGeometry args={[0.1, 16, 16]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.2} metalness={0.1} />
      </mesh>
    </group>
  );
}

// NEMA 17 Stepper Motor Model
function Nema17Motor({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      <mesh castShadow position={[0, 0.4, 0]}>
        <boxGeometry args={[1.2, 0.1, 1.2]} />
        <meshStandardMaterial color="#94a3b8" metalness={0.9} roughness={0.3} />
      </mesh>
      <mesh castShadow position={[0, 0, 0]}>
        <boxGeometry args={[1.18, 0.7, 1.18]} />
        <meshStandardMaterial color="#1e293b" metalness={0.6} roughness={0.4} />
      </mesh>
      <mesh castShadow position={[0, -0.4, 0]}>
        <boxGeometry args={[1.2, 0.1, 1.2]} />
        <meshStandardMaterial color="#94a3b8" metalness={0.9} roughness={0.3} />
      </mesh>
      <mesh castShadow position={[0, 0.7, 0]}>
        <cylinderGeometry args={[0.08, 0.08, 0.6, 16]} />
        <meshStandardMaterial color="#cbd5e1" metalness={0.95} roughness={0.1} />
      </mesh>
      <mesh position={[0.55, -0.2, 0]}>
        <boxGeometry args={[0.2, 0.25, 0.5]} />
        <meshStandardMaterial color="#16a34a" roughness={0.4} />
      </mesh>
    </group>
  );
}

export function DispenserAssembly3D({ isWhiteBg: _isWhiteBg = false }: DispenserAssembly3DProps) {
  const discRef = useRef<THREE.Group>(null);
  const singlePocketRef = useRef<THREE.Group>(null);

  const motor = useSimulationStore((s) => s.motor);
  const slots = useSimulationStore((s) => s.slots);
  const dispenserType = useSimulationStore((s) => s.dispenserType);
  const explodedView = useSimulationStore((s) => s.explodedView);
  const cutawayView = useSimulationStore((s) => s.cutawayView);
  const activeSequenceStep = useSimulationStore((s) => s.activeSequenceStep);
  const isDispensing = useSimulationStore((s) => s.isDispensing);

  const show3dLabels = useSimulationStore((s) => s.show3dLabels);
  const dispensedItemsInTray = useSimulationStore((s) => s.dispensedItemsInTray);

  useFrame(() => {
    if (!discRef.current) return;
    const targetRad = (motor.currentAngle * Math.PI) / 180;
    discRef.current.rotation.y = THREE.MathUtils.lerp(
      discRef.current.rotation.y,
      targetRad,
      0.12
    );

    if (singlePocketRef.current) {
      singlePocketRef.current.rotation.y = discRef.current.rotation.y;
    }
  });

  // Layer vertical offsets based on explodedView factor (0 to 1)
  const lidY = 1.35 + explodedView * 3.2;
  const topDiscY = 0.85 + explodedView * 2.1;
  const pocketDiscY = 0.35 + explodedView * 1.1;
  const baseHousingY = -0.3;
  const trayY = -1.2 - explodedView * 0.9;
  const motorX = 2.2 + explodedView * 1.6;

  const isCapsule = dispenserType === 'CAPSULE';

  return (
    <group position={[0, 0, 0]}>
      {/* ============================================================ */}
      {/* LAYER 1: TRANSPARENT COVER (LID)                             */}
      {/* ============================================================ */}
      <group position={[0, lidY, 0]}>
        {/* Clear Acrylic Dome Lid */}
        <mesh receiveShadow castShadow>
          <cylinderGeometry args={[2.7, 2.7, 0.4, 64]} />
          <meshStandardMaterial
            color="#ffffff"
            transparent
            opacity={0.3}
            roughness={0.05}
            metalness={0.1}
            wireframe={false}
          />
        </mesh>
        {/* Lid Top Ring Edge */}
        <mesh position={[0, 0.2, 0]}>
          <torusGeometry args={[2.7, 0.04, 16, 64]} />
          <meshStandardMaterial color="#94a3b8" metalness={0.8} roughness={0.2} />
        </mesh>
        {/* Center Stainless Steel Screw & Washer */}
        <mesh position={[0, 0.22, 0]}>
          <cylinderGeometry args={[0.25, 0.25, 0.08, 24]} />
          <meshStandardMaterial color="#cbd5e1" metalness={0.9} roughness={0.2} />
        </mesh>
        <mesh position={[0, 0.28, 0]}>
          <cylinderGeometry args={[0.12, 0.12, 0.08, 16]} />
          <meshStandardMaterial color="#64748b" metalness={0.9} roughness={0.2} />
        </mesh>

        {/* 6x Perimeter M3 Assembly Screws */}
        {Array.from({ length: 6 }).map((_, i) => {
          const angle = (i / 6) * Math.PI * 2;
          const sx = Math.sin(angle) * 2.5;
          const sz = Math.cos(angle) * 2.5;
          return (
            <mesh key={i} position={[sx, 0.22, sz]}>
              <cylinderGeometry args={[0.06, 0.06, 0.1, 12]} />
              <meshStandardMaterial color="#94a3b8" metalness={0.95} roughness={0.1} />
            </mesh>
          );
        })}

        {/* Exploded Label Callout */}
        {explodedView > 0.2 && (
          <Html position={[0, 0.6, 0]} center style={{ pointerEvents: 'none' }}>
            <div style={{
              fontSize: 10, fontFamily: 'monospace', fontWeight: 'bold',
              background: '#0f172a', color: '#38bdf8', padding: '3px 8px', borderRadius: 4,
              border: '1px solid #0284c7', boxShadow: '0 2px 8px rgba(0,0,0,0.3)', whiteSpace: 'nowrap'
            }}>
              1. TRANSPARENT COVER (Acrylic Lid)
            </div>
          </Html>
        )}
      </group>

      {/* ============================================================ */}
      {/* LAYER 2: ROTARY DISC (10 COMPARTMENTS)                       */}
      {/* ============================================================ */}
      <group position={[0, topDiscY, 0]}>
        <group ref={discRef}>
          {/* Main Disc Body (3D Printed Blue/Slate PETG) */}
          <mesh castShadow receiveShadow>
            <cylinderGeometry args={[2.55, 2.55, 0.25, 64]} />
            <meshStandardMaterial color={isCapsule ? '#1d4ed8' : '#1e293b'} roughness={0.3} metalness={0.6} />
          </mesh>

          {/* Center Hub */}
          <mesh position={[0, 0.2, 0]}>
            <cylinderGeometry args={[0.4, 0.4, 0.3, 32]} />
            <meshStandardMaterial color="#334155" roughness={0.4} metalness={0.8} />
          </mesh>

          {/* 10 Compartment Radial Divider Walls (36° Steps) */}
          {Array.from({ length: TOTAL_SLOTS }).map((_, i) => {
            const angle = (i / TOTAL_SLOTS) * Math.PI * 2;
            return (
              <mesh key={i} rotation={[0, -angle, 0]} position={[Math.sin(angle) * 1.35, 0.15, Math.cos(angle) * 1.35]}>
                <boxGeometry args={[0.05, 0.28, 1.1]} />
                <meshStandardMaterial color="#0f172a" roughness={0.5} />
              </mesh>
            );
          })}

          {/* Items (Tablets or Capsules) inside the 10 Compartments */}
          {slots.map((slot, i) => {
            const angle = (i / TOTAL_SLOTS) * Math.PI * 2;
            const r = 2.0;
            const px = Math.sin(angle) * r;
            const pz = Math.cos(angle) * r;

            if (!slot.occupied || slot.quantity === 0) return null;

            return (
              <group key={slot.id}>
                {isCapsule ? (
                  <CapsuleMesh position={[px, 0.2, pz]} rotation={[0, angle, Math.PI / 2]} />
                ) : (
                  <TabletMesh position={[px, 0.18, pz]} color={slot.lowStock ? '#f97316' : '#ffffff'} />
                )}
                {/* Slot Tag */}
                <Html position={[px, 0.5, pz]} center distanceFactor={9} style={{ pointerEvents: 'none' }}>
                  <div style={{
                    fontSize: 9, fontFamily: 'monospace', fontWeight: 'bold', padding: '1px 5px', borderRadius: 3,
                    background: motor.currentSlot === slot.id ? '#2563eb' : 'rgba(15,23,42,0.85)',
                    color: 'white', border: '1px solid rgba(255,255,255,0.2)'
                  }}>
                    P{slot.id} ({slot.quantity})
                  </div>
                </Html>
              </group>
            );
          })}
        </group>

        {/* Exploded Label Callout */}
        {explodedView > 0.2 && (
          <Html position={[0, 0.6, 0]} center style={{ pointerEvents: 'none' }}>
            <div style={{
              fontSize: 10, fontFamily: 'monospace', fontWeight: 'bold',
              background: '#0f172a', color: '#60a5fa', padding: '3px 8px', borderRadius: 4,
              border: '1px solid #2563eb', boxShadow: '0 2px 8px rgba(0,0,0,0.3)', whiteSpace: 'nowrap'
            }}>
              2. ROTARY DISC (10 Compartments - 36° Step Angle)
            </div>
          </Html>
        )}
      </group>

      {/* ============================================================ */}
      {/* LAYER 3: SINGLE POCKET DISC (captures ONLY 1 tablet/capsule)  */}
      {/* ============================================================ */}
      <group position={[0, pocketDiscY, 0]}>
        <group ref={singlePocketRef}>
          {/* Index Disc Base */}
          <mesh castShadow receiveShadow>
            <cylinderGeometry args={[2.55, 2.55, 0.15, 64]} />
            <meshStandardMaterial color="#0f172a" roughness={0.4} metalness={0.7} />
          </mesh>

          {/* Highlighted Single Pocket Recess at Slot Position 1 */}
          <group position={[0, 0.05, 2.0]}>
            <mesh>
              <boxGeometry args={[0.5, 0.14, 0.5]} />
              <meshStandardMaterial color="#eab308" metalness={0.5} roughness={0.3} />
            </mesh>
            {/* Captured Single Tablet/Capsule in Single Pocket */}
            {isCapsule ? (
              <CapsuleMesh position={[0, 0.1, 0]} rotation={[0, 0, Math.PI / 2]} />
            ) : (
              <TabletMesh position={[0, 0.1, 0]} color="#ffffff" />
            )}
          </group>
        </group>

        {/* Exploded Label Callout */}
        {explodedView > 0.2 && (
          <Html position={[0, 0.6, 0]} center style={{ pointerEvents: 'none' }}>
            <div style={{
              fontSize: 10, fontFamily: 'monospace', fontWeight: 'bold',
              background: '#0f172a', color: '#facc15', padding: '3px 8px', borderRadius: 4,
              border: '1px solid #ca8a04', boxShadow: '0 2px 8px rgba(0,0,0,0.3)', whiteSpace: 'nowrap'
            }}>
              3. SINGLE POCKET DISC (Captures ONLY 1 {isCapsule ? 'Capsule' : 'Tablet'})
            </div>
          </Html>
        )}
      </group>

      {/* ============================================================ */}
      {/* LAYER 4: BASE HOUSING (3D Printed Black PLA/PETG Chassis)    */}
      {/* ============================================================ */}
      <group position={[0, baseHousingY, 0]}>
        {/* Main Outer Cylindrical Chassis */}
        {!cutawayView ? (
          <mesh castShadow receiveShadow>
            <cylinderGeometry args={[2.8, 2.9, 1.0, 64]} />
            <meshStandardMaterial color="#1e293b" roughness={0.5} metalness={0.5} />
          </mesh>
        ) : (
          /* Cutaway View: 3/4 cylinder showing interior pocket & chute! */
          <mesh castShadow receiveShadow>
            <cylinderGeometry args={[2.8, 2.9, 1.0, 64, 1, false, 0, Math.PI * 1.5]} />
            <meshStandardMaterial color="#1e293b" roughness={0.5} metalness={0.5} side={THREE.DoubleSide} />
          </mesh>
        )}

        {/* Internal Drop Funnel Chute */}
        <mesh position={[0, -0.2, 2.1]} rotation={[Math.PI / 6, 0, 0]}>
          <boxGeometry args={[0.6, 0.4, 0.8]} />
          <meshStandardMaterial color="#0f172a" roughness={0.8} />
        </mesh>

        {/* Exploded Label Callout */}
        {explodedView > 0.2 && (
          <Html position={[0, 0.8, 0]} center style={{ pointerEvents: 'none' }}>
            <div style={{
              fontSize: 10, fontFamily: 'monospace', fontWeight: 'bold',
              background: '#0f172a', color: '#4ade80', padding: '3px 8px', borderRadius: 4,
              border: '1px solid #16a34a', boxShadow: '0 2px 8px rgba(0,0,0,0.3)', whiteSpace: 'nowrap'
            }}>
              4. BASE HOUSING (3D Printed PLA/PETG Enclosure)
            </div>
          </Html>
        )}
      </group>

      {/* ============================================================ */}
      {/* LAYER 5: OUTLET GATE (12mm Narrow Chute)                     */}
      {/* ============================================================ */}
      <group position={[0, -0.4, 2.6]}>
        <mesh castShadow>
          <boxGeometry args={[0.6, 0.6, 0.4]} />
          <meshStandardMaterial color="#334155" roughness={0.4} metalness={0.7} />
        </mesh>
        <Html position={[0, 0.5, 0]} center distanceFactor={8} style={{ pointerEvents: 'none' }}>
          <div style={{
            fontSize: 9, fontFamily: 'monospace', fontWeight: 'bold',
            background: '#15803d', color: '#ffffff', padding: '2px 6px',
            borderRadius: 4, border: '1px solid #22c55e', boxShadow: '0 2px 5px rgba(0,0,0,0.2)'
          }}>
            OUTLET GATE (12mm)
          </div>
        </Html>
      </group>

      {/* ============================================================ */}
      {/* LAYER 6: COLLECTION TRAY                                     */}
      {/* ============================================================ */}
      <group position={[0, trayY, 2.7]}>
        {/* Tray Box */}
        <mesh castShadow receiveShadow>
          <boxGeometry args={[0.9, 0.35, 1.0]} />
          <meshStandardMaterial color="#0f172a" roughness={0.5} metalness={0.6} />
        </mesh>
        {/* Tray Inner Basin */}
        <mesh position={[0, 0.05, 0]}>
          <boxGeometry args={[0.75, 0.28, 0.85]} />
          <meshStandardMaterial color="#1e293b" roughness={0.6} />
        </mesh>
        {/* Dispensed Items in Collection Tray */}
        {dispensedItemsInTray.slice(0, 5).map((item, idx) => {
          const offsetX = (idx % 3 - 1) * 0.2;
          const offsetZ = Math.floor(idx / 3) * 0.2;
          return item.type === 'CAPSULE' ? (
            <CapsuleMesh key={item.id} position={[offsetX, 0.2, offsetZ]} rotation={[0, 0, Math.PI / 2]} />
          ) : (
            <TabletMesh key={item.id} position={[offsetX, 0.18, offsetZ]} color="#ffffff" />
          );
        })}
        {dispensedItemsInTray.length === 0 && (isDispensing || activeSequenceStep >= 5) && (
          isCapsule ? (
            <CapsuleMesh position={[0, 0.2, 0]} rotation={[0, 0, Math.PI / 2]} />
          ) : (
            <TabletMesh position={[0, 0.18, 0]} color="#ffffff" />
          )
        )}
        {(show3dLabels || explodedView > 0.2) && (
          <Html position={[0, -0.4, 0]} center style={{ pointerEvents: 'none' }}>
            <div style={{
              fontSize: 10, fontFamily: 'monospace', fontWeight: 'bold',
              background: '#0f172a', color: '#a855f7', padding: '3px 8px', borderRadius: 4,
              border: '1px solid #9333ea', boxShadow: '0 2px 8px rgba(0,0,0,0.3)', whiteSpace: 'nowrap'
            }}>
              COLLECTION TRAY ({dispensedItemsInTray.length} items)
            </div>
          </Html>
        )}
      </group>

      {/* ============================================================ */}
      {/* LAYER 7: NEMA 17 STEPPER MOTOR                               */}
      {/* ============================================================ */}
      <group position={[motorX, -0.6, -0.2]} rotation={[0, 0, -Math.PI / 2]}>
        <Nema17Motor position={[0, 0, 0]} />
        {explodedView > 0.2 && (
          <Html position={[0, 1.2, 0]} center style={{ pointerEvents: 'none' }}>
            <div style={{
              fontSize: 10, fontFamily: 'monospace', fontWeight: 'bold',
              background: '#0f172a', color: '#f43f5e', padding: '3px 8px', borderRadius: 4,
              border: '1px solid #e11d48', boxShadow: '0 2px 8px rgba(0,0,0,0.3)', whiteSpace: 'nowrap'
            }}>
              6. NEMA 17 STEPPER MOTOR
            </div>
          </Html>
        )}
      </group>
    </group>
  );
}
