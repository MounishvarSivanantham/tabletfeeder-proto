import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';

export interface CadAssemblyTemplateProps {
  currentAngle?: number;       // Motor angle in degrees (0 to 360)
  targetAngle?: number;        // Target motor angle
  explodedView?: number;       // Exploded factor from 0.0 (assembled) to 1.0 (fully exploded)
  cutawayView?: boolean;       // Enable cross-section cutaway view
  showLabels?: boolean;        // Show 3D engineering annotations
  totalSlots?: number;         // Number of carousel slots (default: 10)
  activeSlot?: number;         // Currently active indexed slot (1 to totalSlots)
  unitType?: 'TABLET' | 'CAPSULE';
}

// Parametric Pill / Tablet Mesh
function TabletComponent({ position, color = '#ffffff' }: { position: [number, number, number]; color?: string }) {
  return (
    <mesh position={position} castShadow receiveShadow>
      <cylinderGeometry args={[0.22, 0.22, 0.12, 24]} />
      <meshStandardMaterial color={color} roughness={0.25} metalness={0.15} />
    </mesh>
  );
}

// Parametric Gelatin Capsule Mesh (Two-tone)
function CapsuleComponent({ position, rotation = [0, 0, Math.PI / 2] }: { position: [number, number, number]; rotation?: [number, number, number] }) {
  return (
    <group position={position} rotation={rotation}>
      <mesh position={[0, 0.1, 0]} castShadow>
        <cylinderGeometry args={[0.1, 0.1, 0.2, 16]} />
        <meshStandardMaterial color="#2563eb" roughness={0.2} metalness={0.1} />
      </mesh>
      <mesh position={[0, 0.2, 0]} castShadow>
        <sphereGeometry args={[0.1, 16, 16]} />
        <meshStandardMaterial color="#2563eb" roughness={0.2} metalness={0.1} />
      </mesh>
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
function StepperMotorModel({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      {/* Front Aluminum Endcap */}
      <mesh castShadow position={[0, 0.4, 0]}>
        <boxGeometry args={[1.2, 0.1, 1.2]} />
        <meshStandardMaterial color="#94a3b8" metalness={0.9} roughness={0.3} />
      </mesh>
      {/* Black Stator Stack */}
      <mesh castShadow position={[0, 0, 0]}>
        <boxGeometry args={[1.18, 0.7, 1.18]} />
        <meshStandardMaterial color="#1e293b" metalness={0.6} roughness={0.4} />
      </mesh>
      {/* Rear Aluminum Endcap */}
      <mesh castShadow position={[0, -0.4, 0]}>
        <boxGeometry args={[1.2, 0.1, 1.2]} />
        <meshStandardMaterial color="#94a3b8" metalness={0.9} roughness={0.3} />
      </mesh>
      {/* Ground D-Shaft */}
      <mesh castShadow position={[0, 0.7, 0]}>
        <cylinderGeometry args={[0.08, 0.08, 0.6, 16]} />
        <meshStandardMaterial color="#cbd5e1" metalness={0.95} roughness={0.1} />
      </mesh>
      {/* 4-Pin Terminal Connector */}
      <mesh position={[0.55, -0.2, 0]}>
        <boxGeometry args={[0.2, 0.25, 0.5]} />
        <meshStandardMaterial color="#16a34a" roughness={0.4} />
      </mesh>
    </group>
  );
}

export function CadAssemblyTemplate({
  currentAngle = 0,
  targetAngle = 0,
  explodedView = 0,
  cutawayView = false,
  showLabels = true,
  totalSlots = 10,
  activeSlot = 1,
  unitType = 'TABLET',
}: CadAssemblyTemplateProps) {
  const discRef = useRef<THREE.Group>(null);
  const singlePocketRef = useRef<THREE.Group>(null);

  // Smooth angular interpolation for kinematic rotation
  useFrame((_, delta) => {
    if (!discRef.current) return;
    const targetRad = (targetAngle * Math.PI) / 180;
    const factor = 1.0 - Math.exp(-12 * delta);

    discRef.current.rotation.y = THREE.MathUtils.lerp(
      discRef.current.rotation.y,
      targetRad,
      factor
    );

    if (singlePocketRef.current) {
      singlePocketRef.current.rotation.y = discRef.current.rotation.y;
    }
  });

  // Layer separation vectors driven by explodedView (0 to 1)
  const lidY = 1.35 + explodedView * 3.2;
  const rotorY = 0.85 + explodedView * 2.1;
  const pocketY = 0.35 + explodedView * 1.1;
  const chassisY = -0.3;
  const trayY = -1.2 - explodedView * 0.9;
  const motorX = 2.2 + explodedView * 1.6;

  const isCapsule = unitType === 'CAPSULE';

  return (
    <group position={[0, 0, 0]}>
      {/* ============================================================ */}
      {/* LAYER 1: ACRYLIC LID / TRANSPARENT COVER                     */}
      {/* ============================================================ */}
      <group position={[0, lidY, 0]}>
        <mesh receiveShadow castShadow>
          <cylinderGeometry args={[2.7, 2.7, 0.4, 64]} />
          <meshStandardMaterial
            color="#ffffff"
            transparent
            opacity={0.3}
            roughness={0.05}
            metalness={0.1}
          />
        </mesh>
        <mesh position={[0, 0.2, 0]}>
          <torusGeometry args={[2.7, 0.04, 16, 64]} />
          <meshStandardMaterial color="#94a3b8" metalness={0.8} roughness={0.2} />
        </mesh>

        {explodedView > 0.2 && showLabels && (
          <Html position={[0, 0.6, 0]} center style={{ pointerEvents: 'none' }}>
            <div style={{
              fontSize: 10, fontFamily: 'monospace', fontWeight: 'bold',
              background: '#0f172a', color: '#38bdf8', padding: '3px 8px', borderRadius: 4,
              border: '1px solid #0284c7', boxShadow: '0 2px 8px rgba(0,0,0,0.3)', whiteSpace: 'nowrap'
            }}>
              1. TRANSPARENT LID (Optical Clear Acrylic)
            </div>
          </Html>
        )}
      </group>

      {/* ============================================================ */}
      {/* LAYER 2: ROTARY CAROUSEL DISC (RADIAL STORAGE)               */}
      {/* ============================================================ */}
      <group position={[0, rotorY, 0]}>
        <group ref={discRef}>
          {/* Main Rotor Disc */}
          <mesh castShadow receiveShadow>
            <cylinderGeometry args={[2.55, 2.55, 0.25, 64]} />
            <meshStandardMaterial color={isCapsule ? '#1d4ed8' : '#1e293b'} roughness={0.3} metalness={0.6} />
          </mesh>

          {/* Center Hub */}
          <mesh position={[0, 0.2, 0]}>
            <cylinderGeometry args={[0.4, 0.4, 0.3, 32]} />
            <meshStandardMaterial color="#334155" roughness={0.4} metalness={0.8} />
          </mesh>

          {/* Radial Divider Walls */}
          {Array.from({ length: totalSlots }).map((_, i) => {
            const angle = (i / totalSlots) * Math.PI * 2;
            return (
              <mesh key={i} rotation={[0, -angle, 0]} position={[Math.sin(angle) * 1.35, 0.15, Math.cos(angle) * 1.35]}>
                <boxGeometry args={[0.05, 0.28, 1.1]} />
                <meshStandardMaterial color="#0f172a" roughness={0.5} />
              </mesh>
            );
          })}

          {/* Payload Units in Slots */}
          {Array.from({ length: totalSlots }).map((_, i) => {
            const angle = (i / totalSlots) * Math.PI * 2;
            const r = 2.0;
            const px = Math.sin(angle) * r;
            const pz = Math.cos(angle) * r;
            const slotNum = i + 1;

            return (
              <group key={slotNum}>
                {isCapsule ? (
                  <CapsuleComponent position={[px, 0.2, pz]} rotation={[0, angle, Math.PI / 2]} />
                ) : (
                  <TabletComponent position={[px, 0.18, pz]} color={slotNum === activeSlot ? '#38bdf8' : '#ffffff'} />
                )}
              </group>
            );
          })}
        </group>

        {explodedView > 0.2 && showLabels && (
          <Html position={[0, 0.6, 0]} center style={{ pointerEvents: 'none' }}>
            <div style={{
              fontSize: 10, fontFamily: 'monospace', fontWeight: 'bold',
              background: '#0f172a', color: '#60a5fa', padding: '3px 8px', borderRadius: 4,
              border: '1px solid #2563eb', boxShadow: '0 2px 8px rgba(0,0,0,0.3)', whiteSpace: 'nowrap'
            }}>
              2. ROTARY DISC ({totalSlots} Compartments - 36° Pitch)
            </div>
          </Html>
        )}
      </group>

      {/* ============================================================ */}
      {/* LAYER 3: SINGLE POCKET SINGULATOR DISC                       */}
      {/* ============================================================ */}
      <group position={[0, pocketY, 0]}>
        <group ref={singlePocketRef}>
          <mesh castShadow receiveShadow>
            <cylinderGeometry args={[2.55, 2.55, 0.15, 64]} />
            <meshStandardMaterial color="#0f172a" roughness={0.4} metalness={0.7} />
          </mesh>
          <group position={[0, 0.05, 2.0]}>
            <mesh>
              <boxGeometry args={[0.5, 0.14, 0.5]} />
              <meshStandardMaterial color="#eab308" metalness={0.5} roughness={0.3} />
            </mesh>
            {isCapsule ? (
              <CapsuleComponent position={[0, 0.1, 0]} rotation={[0, 0, Math.PI / 2]} />
            ) : (
              <TabletComponent position={[0, 0.1, 0]} color="#ffffff" />
            )}
          </group>
        </group>

        {explodedView > 0.2 && showLabels && (
          <Html position={[0, 0.6, 0]} center style={{ pointerEvents: 'none' }}>
            <div style={{
              fontSize: 10, fontFamily: 'monospace', fontWeight: 'bold',
              background: '#0f172a', color: '#facc15', padding: '3px 8px', borderRadius: 4,
              border: '1px solid #ca8a04', boxShadow: '0 2px 8px rgba(0,0,0,0.3)', whiteSpace: 'nowrap'
            }}>
              3. SINGULATOR DISC (Calibrated Single Dose Pocket)
            </div>
          </Html>
        )}
      </group>

      {/* ============================================================ */}
      {/* LAYER 4: BASE HOUSING CHASSIS (WITH CUTAWAY SUPPORT)         */}
      {/* ============================================================ */}
      <group position={[0, chassisY, 0]}>
        {!cutawayView ? (
          <mesh castShadow receiveShadow>
            <cylinderGeometry args={[2.8, 2.9, 1.0, 64]} />
            <meshStandardMaterial color="#1e293b" roughness={0.5} metalness={0.5} />
          </mesh>
        ) : (
          <mesh castShadow receiveShadow>
            <cylinderGeometry args={[2.8, 2.9, 1.0, 64, 1, false, 0, Math.PI * 1.5]} />
            <meshStandardMaterial color="#1e293b" roughness={0.5} metalness={0.5} side={THREE.DoubleSide} />
          </mesh>
        )}

        {/* Gravity Drop Funnel Chute */}
        <mesh position={[0, -0.2, 2.1]} rotation={[Math.PI / 6, 0, 0]}>
          <boxGeometry args={[0.6, 0.4, 0.8]} />
          <meshStandardMaterial color="#0f172a" roughness={0.8} />
        </mesh>

        {explodedView > 0.2 && showLabels && (
          <Html position={[0, 0.8, 0]} center style={{ pointerEvents: 'none' }}>
            <div style={{
              fontSize: 10, fontFamily: 'monospace', fontWeight: 'bold',
              background: '#0f172a', color: '#4ade80', padding: '3px 8px', borderRadius: 4,
              border: '1px solid #16a34a', boxShadow: '0 2px 8px rgba(0,0,0,0.3)', whiteSpace: 'nowrap'
            }}>
              4. BASE HOUSING (PETG Chassis & 35° Funnel Chute)
            </div>
          </Html>
        )}
      </group>

      {/* ============================================================ */}
      {/* LAYER 5: OUTLET APERTURE GATE (12MM)                         */}
      {/* ============================================================ */}
      <group position={[0, -0.4, 2.6]}>
        <mesh castShadow>
          <boxGeometry args={[0.6, 0.6, 0.4]} />
          <meshStandardMaterial color="#334155" roughness={0.4} metalness={0.7} />
        </mesh>
      </group>

      {/* ============================================================ */}
      {/* LAYER 6: COLLECTION TRAY                                     */}
      {/* ============================================================ */}
      <group position={[0, trayY, 2.7]}>
        <mesh castShadow receiveShadow>
          <boxGeometry args={[0.9, 0.35, 1.0]} />
          <meshStandardMaterial color="#0f172a" roughness={0.5} metalness={0.6} />
        </mesh>
        <mesh position={[0, 0.05, 0]}>
          <boxGeometry args={[0.75, 0.28, 0.85]} />
          <meshStandardMaterial color="#1e293b" roughness={0.6} />
        </mesh>
      </group>

      {/* ============================================================ */}
      {/* LAYER 7: NEMA 17 STEPPER MOTOR ACTUATOR                      */}
      {/* ============================================================ */}
      <group position={[motorX, -0.6, -0.2]} rotation={[0, 0, -Math.PI / 2]}>
        <StepperMotorModel position={[0, 0, 0]} />
        {explodedView > 0.2 && showLabels && (
          <Html position={[0, 1.2, 0]} center style={{ pointerEvents: 'none' }}>
            <div style={{
              fontSize: 10, fontFamily: 'monospace', fontWeight: 'bold',
              background: '#0f172a', color: '#f43f5e', padding: '3px 8px', borderRadius: 4,
              border: '1px solid #e11d48', boxShadow: '0 2px 8px rgba(0,0,0,0.3)', whiteSpace: 'nowrap'
            }}>
              7. NEMA 17 STEPPER MOTOR (3200 microsteps/rev)
            </div>
          </Html>
        )}
      </group>
    </group>
  );
}
