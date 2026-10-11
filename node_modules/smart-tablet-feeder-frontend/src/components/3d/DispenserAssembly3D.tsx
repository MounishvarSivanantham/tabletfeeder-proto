import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { useSimulationStore } from '../../stores/simulationStore';
import { TOTAL_SLOTS } from '../../simulation/RotaryDisc';

export interface DispenserAssembly3DProps {
  isWhiteBg?: boolean;
}

// ============================================================================
// 3D PAYLOAD GEOMETRIES: TABLET & CAPSULE
// ============================================================================

/** Round Pharmaceutical Tablet (10mm scale: Ø0.44 x 0.12) */
function TabletMesh({
  position,
  color = '#ffffff',
  rotation = [0, 0, 0],
}: {
  position: [number, number, number];
  color?: string;
  rotation?: [number, number, number];
}) {
  return (
    <group position={position} rotation={rotation}>
      <mesh castShadow receiveShadow>
        <cylinderGeometry args={[0.22, 0.22, 0.12, 28]} />
        <meshStandardMaterial color={color} roughness={0.25} metalness={0.12} />
      </mesh>
      {/* Subtle chamfer ring */}
      <mesh position={[0, 0.055, 0]}>
        <torusGeometry args={[0.2, 0.015, 8, 28]} />
        <meshStandardMaterial color={color} roughness={0.3} metalness={0.1} />
      </mesh>
      <mesh position={[0, -0.055, 0]}>
        <torusGeometry args={[0.2, 0.015, 8, 28]} />
        <meshStandardMaterial color={color} roughness={0.3} metalness={0.1} />
      </mesh>
    </group>
  );
}

/** Two-Tone Gelatin Capsule (Size 00#: Ø8.5mm x 23.4mm scale) */
function CapsuleMesh({
  position,
  rotation = [0, 0, Math.PI / 2],
  colorCap = '#2563eb',
  colorBody = '#f8fafc',
}: {
  position: [number, number, number];
  rotation?: [number, number, number];
  colorCap?: string;
  colorBody?: string;
}) {
  return (
    <group position={position} rotation={rotation}>
      {/* Top Cap Half */}
      <mesh position={[0, 0.11, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.1, 0.1, 0.22, 20]} />
        <meshStandardMaterial color={colorCap} roughness={0.18} metalness={0.12} />
      </mesh>
      <mesh position={[0, 0.22, 0]} castShadow receiveShadow>
        <sphereGeometry args={[0.1, 20, 20]} />
        <meshStandardMaterial color={colorCap} roughness={0.18} metalness={0.12} />
      </mesh>
      {/* Bottom Body Half */}
      <mesh position={[0, -0.11, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.098, 0.098, 0.22, 20]} />
        <meshStandardMaterial color={colorBody} roughness={0.18} metalness={0.12} />
      </mesh>
      <mesh position={[0, -0.22, 0]} castShadow receiveShadow>
        <sphereGeometry args={[0.098, 20, 20]} />
        <meshStandardMaterial color={colorBody} roughness={0.18} metalness={0.12} />
      </mesh>
    </group>
  );
}

// ============================================================================
// MECHANICAL FASTENER & HARDWARE SUB-ASSEMBLIES
// ============================================================================

/** M3 Socket Head Cap Screw (ISO 4762) */
function M3SocketScrew({
  position,
  length = 0.25,
  rotation = [0, 0, 0],
}: {
  position: [number, number, number];
  length?: number;
  rotation?: [number, number, number];
}) {
  return (
    <group position={position} rotation={rotation}>
      {/* Cylindrical Cap Head */}
      <mesh castShadow position={[0, 0.05, 0]}>
        <cylinderGeometry args={[0.08, 0.08, 0.1, 16]} />
        <meshStandardMaterial color="#cbd5e1" metalness={0.92} roughness={0.18} />
      </mesh>
      {/* Hex Drive Recess */}
      <mesh position={[0, 0.095, 0]}>
        <cylinderGeometry args={[0.045, 0.045, 0.03, 6]} />
        <meshStandardMaterial color="#334155" metalness={0.8} roughness={0.4} />
      </mesh>
      {/* Threaded Shank */}
      <mesh castShadow position={[0, -length / 2, 0]}>
        <cylinderGeometry args={[0.05, 0.05, length, 12]} />
        <meshStandardMaterial color="#94a3b8" metalness={0.9} roughness={0.25} />
      </mesh>
    </group>
  );
}

/** 608ZZ Deep Groove Ball Bearing (OD 22mm x ID 8mm x Width 7mm scale) */
function BallBearing608ZZ({ position }: { position: [number, number, number] }) {
  const ballCount = 8;
  const ballRadius = 0.05;
  const raceRadius = 0.26;

  return (
    <group position={position}>
      {/* Outer Steel Race Ring */}
      <mesh castShadow>
        <cylinderGeometry args={[0.42, 0.42, 0.18, 32, 1, true]} />
        <meshStandardMaterial color="#94a3b8" metalness={0.96} roughness={0.15} side={THREE.DoubleSide} />
      </mesh>
      {/* Inner Shaft Bore Ring */}
      <mesh castShadow>
        <cylinderGeometry args={[0.16, 0.16, 0.2, 24, 1, true]} />
        <meshStandardMaterial color="#cbd5e1" metalness={0.98} roughness={0.12} side={THREE.DoubleSide} />
      </mesh>
      {/* Brass Retainer Shield */}
      <mesh position={[0, 0.08, 0]}>
        <ringGeometry args={[0.18, 0.4, 32]} />
        <meshStandardMaterial color="#d97706" metalness={0.85} roughness={0.25} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0, -0.08, 0]}>
        <ringGeometry args={[0.18, 0.4, 32]} />
        <meshStandardMaterial color="#d97706" metalness={0.85} roughness={0.25} side={THREE.DoubleSide} />
      </mesh>
      {/* Chrome Ball Bearings */}
      {Array.from({ length: ballCount }).map((_, i) => {
        const angle = (i / ballCount) * Math.PI * 2;
        return (
          <mesh
            key={i}
            position={[Math.sin(angle) * raceRadius, 0, Math.cos(angle) * raceRadius]}
            castShadow
          >
            <sphereGeometry args={[ballRadius, 14, 14]} />
            <meshStandardMaterial color="#f8fafc" metalness={0.99} roughness={0.05} />
          </mesh>
        );
      })}
    </group>
  );
}

/** NEMA 17 Stepper Motor with Drive Coupler & Terminal Connector */
function Nema17MotorAssembly({ position }: { position: [number, number, number] }) {
  return (
    <group position={position} rotation={[0, 0, -Math.PI / 2]}>
      {/* Front Brushed Aluminum Faceplate (42.3mm square) */}
      <mesh castShadow position={[0, 0.42, 0]}>
        <boxGeometry args={[1.2, 0.12, 1.2]} />
        <meshStandardMaterial color="#94a3b8" metalness={0.92} roughness={0.26} />
      </mesh>
      {/* 4x Corner M3 Threaded Mounting Holes on Faceplate */}
      {[
        [-0.45, 0.45],
        [0.45, 0.45],
        [-0.45, -0.45],
        [0.45, -0.45],
      ].map(([mx, mz], idx) => (
        <mesh key={idx} position={[mx, 0.485, mz]}>
          <cylinderGeometry args={[0.045, 0.045, 0.02, 12]} />
          <meshStandardMaterial color="#334155" metalness={0.8} />
        </mesh>
      ))}

      {/* Black Powder-Coated Silicon Steel Stator Stack */}
      <mesh castShadow position={[0, 0, 0]}>
        <boxGeometry args={[1.18, 0.72, 1.18]} />
        <meshStandardMaterial color="#1e293b" metalness={0.65} roughness={0.42} />
      </mesh>

      {/* Rear Brushed Aluminum Endcap */}
      <mesh castShadow position={[0, -0.42, 0]}>
        <boxGeometry args={[1.2, 0.12, 1.2]} />
        <meshStandardMaterial color="#94a3b8" metalness={0.92} roughness={0.26} />
      </mesh>

      {/* Precision Ground 5mm Steel D-Shaft */}
      <mesh castShadow position={[0, 0.72, 0]}>
        <cylinderGeometry args={[0.09, 0.09, 0.5, 16]} />
        <meshStandardMaterial color="#cbd5e1" metalness={0.98} roughness={0.1} />
      </mesh>

      {/* Brass Pinion / Helical Drive Coupler */}
      <mesh castShadow position={[0, 0.62, 0]}>
        <cylinderGeometry args={[0.18, 0.18, 0.28, 20]} />
        <meshStandardMaterial color="#eab308" metalness={0.88} roughness={0.25} />
      </mesh>

      {/* 4-Pin JST-XH Terminal Block & Harness */}
      <mesh position={[0.56, -0.15, 0]}>
        <boxGeometry args={[0.22, 0.28, 0.52]} />
        <meshStandardMaterial color="#16a34a" roughness={0.35} />
      </mesh>
      {/* 4 Wire Leads: Black, Green, Red, Blue */}
      {[-0.15, -0.05, 0.05, 0.15].map((wz, widx) => {
        const wireColors = ['#111111', '#16a34a', '#dc2626', '#2563eb'];
        return (
          <mesh key={widx} position={[0.72, -0.15, wz]}>
            <cylinderGeometry args={[0.02, 0.02, 0.16, 8]} />
            <meshStandardMaterial color={wireColors[widx]} roughness={0.5} />
          </mesh>
        );
      })}
    </group>
  );
}

// ============================================================================
// MAIN 3D DIGITAL TWIN ASSEMBLY COMPONENT
// ============================================================================

export function DispenserAssembly3D({ isWhiteBg: _isWhiteBg = false }: DispenserAssembly3DProps) {
  const discRef = useRef<THREE.Group>(null);
  const singlePocketRef = useRef<THREE.Group>(null);
  const irBeamRef = useRef<THREE.Mesh>(null);
  const dynamicTabletRef = useRef<THREE.Group>(null);

  // Store bindings
  const motor = useSimulationStore((s) => s.motor);
  const slots = useSimulationStore((s) => s.slots);
  const dispenserType = useSimulationStore((s) => s.dispenserType);
  const explodedView = useSimulationStore((s) => s.explodedView);
  const cutawayView = useSimulationStore((s) => s.cutawayView);
  const activeSequenceStep = useSimulationStore((s) => s.activeSequenceStep);
  const isDispensing = useSimulationStore((s) => s.isDispensing);
  const show3dLabels = useSimulationStore((s) => s.show3dLabels);
  const dispensedItemsInTray = useSimulationStore((s) => s.dispensedItemsInTray);
  const sensors = useSimulationStore((s) => s.sensors);

  const isCapsule = dispenserType === 'CAPSULE';

  // Assembly Separation Offsets driven by explodedView (0.0 to 1.0)
  const lidY = 1.42 + explodedView * 3.3;
  const screwsY = lidY + 0.3 + explodedView * 0.8;
  const topDiscY = 0.92 + explodedView * 2.2;
  const pocketDiscY = 0.44 + explodedView * 1.25;
  const baseHousingY = -0.32;
  const gateZ = 2.42 + explodedView * 0.95;
  const trayY = -1.18 - explodedView * 0.85;
  const trayZ = 2.45 + explodedView * 1.25;
  const motorX = 2.75 + explodedView * 1.75;

  // Active traveling tablet kinematics across the 6-step working sequence
  useFrame((_, delta) => {
    // 1. Smooth kinematic rotation of the rotary disc and singulator
    if (discRef.current) {
      const targetRad = (motor.currentAngle * Math.PI) / 180;
      const factor = 1.0 - Math.exp(-14 * delta);
      discRef.current.rotation.y = THREE.MathUtils.lerp(
        discRef.current.rotation.y,
        targetRad,
        factor
      );

      if (singlePocketRef.current) {
        singlePocketRef.current.rotation.y = discRef.current.rotation.y;
      }
    }

    // 2. Optical IR Sensor Beam Pulse
    if (irBeamRef.current) {
      const isBeamBroken =
        sensors.tabletDetected === 'DETECTED' ||
        (isDispensing && (activeSequenceStep === 4 || activeSequenceStep === 5));
      const mat = irBeamRef.current.material as THREE.MeshStandardMaterial;
      if (mat) {
        mat.opacity = isBeamBroken ? 0.95 : 0.25;
        mat.emissiveIntensity = isBeamBroken ? 1.5 : 0.3;
      }
    }

    // 3. Dynamic traveling tablet animation through the 6-phase sequence
    if (dynamicTabletRef.current) {
      let tx = 0;
      let ty = 0;
      let tz = 1.95;
      let trotX = 0;
      let trotZ = 0;
      let visible = true;

      // When fully assembled or during sequence steps:
      switch (activeSequenceStep) {
        case 1: // Step 1: Pocket in filling position (under storage column)
          tx = 0;
          ty = 0.42;
          tz = 1.95;
          break;
        case 2: // Step 2: One tablet enters single pocket under gravity
          tx = 0;
          ty = 0.12; // Nested cleanly inside amber pocket
          tz = 1.95;
          break;
        case 3: // Step 3: Disc rotates 36° towards outlet
          tx = 0;
          ty = 0.12;
          tz = 1.95;
          break;
        case 4: // Step 4: Pocket aligns with outlet gate
          tx = 0;
          ty = 0.08;
          tz = 2.05;
          break;
        case 5: // Step 5: Tablet falls through 12mm outlet aperture (gravity drop)
          tx = 0;
          ty = -0.45; // passing through IR beam into chute
          tz = 2.32;
          trotX = Math.PI / 6;
          break;
        case 6: // Step 6: Tablet in collection tray
          tx = 0;
          ty = -0.92;
          tz = 2.48;
          trotX = 0.05;
          break;
        default:
          visible = false;
      }

      dynamicTabletRef.current.visible = visible;
      dynamicTabletRef.current.position.x = THREE.MathUtils.lerp(dynamicTabletRef.current.position.x, tx, 0.18);
      dynamicTabletRef.current.position.y = THREE.MathUtils.lerp(dynamicTabletRef.current.position.y, ty, 0.18);
      dynamicTabletRef.current.position.z = THREE.MathUtils.lerp(dynamicTabletRef.current.position.z, tz, 0.18);
      dynamicTabletRef.current.rotation.x = THREE.MathUtils.lerp(dynamicTabletRef.current.rotation.x, trotX, 0.18);
      dynamicTabletRef.current.rotation.z = THREE.MathUtils.lerp(dynamicTabletRef.current.rotation.z, trotZ, 0.18);
    }
  });

  // Reusable PBR Materials memoized for optimal WebGL performance
  const materials = useMemo(() => ({
    acrylicLid: new THREE.MeshStandardMaterial({
      color: '#ffffff',
      transparent: true,
      opacity: 0.35,
      roughness: 0.05,
      metalness: 0.1,
    }),
    acrylicLidCutaway: new THREE.MeshStandardMaterial({
      color: '#ffffff',
      transparent: true,
      opacity: 0.35,
      roughness: 0.05,
      metalness: 0.1,
      side: THREE.DoubleSide,
    }),
    petgBlack: new THREE.MeshStandardMaterial({
      color: '#18181b',
      roughness: 0.48,
      metalness: 0.28,
    }),
    petgBlackDouble: new THREE.MeshStandardMaterial({
      color: '#18181b',
      roughness: 0.48,
      metalness: 0.28,
      side: THREE.DoubleSide,
    }),
    petgBlue: new THREE.MeshStandardMaterial({
      color: '#1d4ed8',
      roughness: 0.35,
      metalness: 0.45,
    }),
    petgBlueDouble: new THREE.MeshStandardMaterial({
      color: '#1d4ed8',
      roughness: 0.35,
      metalness: 0.45,
      side: THREE.DoubleSide,
    }),
    singulatorAmber: new THREE.MeshStandardMaterial({
      color: '#eab308',
      roughness: 0.28,
      metalness: 0.55,
      side: THREE.DoubleSide,
    }),
    aluminumBrushed: new THREE.MeshStandardMaterial({
      color: '#94a3b8',
      metalness: 0.92,
      roughness: 0.25,
    }),
    steelGround: new THREE.MeshStandardMaterial({
      color: '#cbd5e1',
      metalness: 0.98,
      roughness: 0.12,
    }),
  }), []);

  return (
    <group position={[0, 0, 0]}>
      {/* ============================================================ */}
      {/* LAYER 1: TRANSPARENT COVER (ACRYLIC LID) & M3 FASTENERS      */}
      {/* ============================================================ */}
      <group position={[0, lidY, 0]}>
        {/* Optical Acrylic Dome (120mm OD with perimeter chamfer) */}
        {!cutawayView ? (
          <mesh receiveShadow castShadow>
            <cylinderGeometry args={[2.58, 2.58, 0.32, 64]} />
            <primitive object={materials.acrylicLid} attach="material" />
          </mesh>
        ) : (
          /* Section A-A: 270° cutaway exposing interior */
          <mesh receiveShadow castShadow>
            <cylinderGeometry args={[2.58, 2.58, 0.32, 64, 1, false, 0, Math.PI * 1.5]} />
            <primitive object={materials.acrylicLidCutaway} attach="material" />
          </mesh>
        )}

        {/* Outer Beveled Retaining Rim */}
        <mesh position={[0, 0.16, 0]}>
          <torusGeometry args={[2.58, 0.04, 16, 64]} />
          <primitive object={materials.aluminumBrushed} attach="material" />
        </mesh>

        {/* Center Stainless Steel Screw & Load-Spreading Washer */}
        <mesh position={[0, 0.18, 0]}>
          <cylinderGeometry args={[0.26, 0.26, 0.06, 24]} />
          <primitive object={materials.steelGround} attach="material" />
        </mesh>
        <mesh position={[0, 0.24, 0]}>
          <cylinderGeometry args={[0.13, 0.13, 0.08, 16]} />
          <primitive object={materials.steelGround} attach="material" />
        </mesh>
        <mesh position={[0, 0.285, 0]}>
          <cylinderGeometry args={[0.06, 0.06, 0.02, 6]} />
          <meshStandardMaterial color="#334155" metalness={0.8} />
        </mesh>

        {/* 6x Perimeter M3 Screws placed at r = 2.42 */}
        {Array.from({ length: 6 }).map((_, i) => {
          const angle = (i / 6) * Math.PI * 2;
          const sx = Math.sin(angle) * 2.42;
          const sz = Math.cos(angle) * 2.42;
          return (
            <group key={i} position={[sx, 0, sz]}>
              <M3SocketScrew position={[0, 0.18 + (screwsY - lidY), 0]} length={0.28} />
              {/* Countersunk washer bezel on lid */}
              <mesh position={[0, 0.165, 0]}>
                <cylinderGeometry args={[0.11, 0.11, 0.03, 16]} />
                <primitive object={materials.steelGround} attach="material" />
              </mesh>
            </group>
          );
        })}

        {/* Exploded Engineering Annotation Badge */}
        {explodedView > 0.18 && (
          <Html position={[0, 0.75, 0]} center style={{ pointerEvents: 'none' }}>
            <div className="bg-[#0f172a] text-[#38bdf8] border border-[#0284c7] px-2.5 py-1 text-[10px] font-mono font-bold tracking-wider uppercase rounded shadow-lg whitespace-nowrap">
              1. TRANSPARENT COVER (Clear Acrylic • M3 Screws x6)
            </div>
          </Html>
        )}
      </group>

      {/* ============================================================ */}
      {/* LAYER 2: ROTARY CAROUSEL DISC (10 COMPARTMENTS - 36° PITCH)  */}
      {/* ============================================================ */}
      <group position={[0, topDiscY, 0]}>
        <group ref={discRef}>
          {/* Main Rotor Disc Body (120mm OD) */}
          {!cutawayView ? (
            <mesh castShadow receiveShadow>
              <cylinderGeometry args={[2.52, 2.52, 0.28, 64]} />
              <primitive object={isCapsule ? materials.petgBlue : materials.petgBlack} attach="material" />
            </mesh>
          ) : (
            <mesh castShadow receiveShadow>
              <cylinderGeometry args={[2.52, 2.52, 0.28, 64, 1, false, 0, Math.PI * 1.5]} />
              <primitive object={isCapsule ? materials.petgBlueDouble : materials.petgBlackDouble} attach="material" />
            </mesh>
          )}

          {/* Central Conical Drive Hub */}
          <mesh position={[0, 0.2, 0]}>
            <cylinderGeometry args={[0.38, 0.52, 0.32, 32]} />
            <primitive object={materials.aluminumBrushed} attach="material" />
          </mesh>
          {/* Center Drive Shaft Bore (5mm D-Shaft) */}
          <mesh position={[0, 0.2, 0]}>
            <cylinderGeometry args={[0.11, 0.11, 0.36, 16]} />
            <primitive object={materials.steelGround} attach="material" />
          </mesh>

          {/* 10 Radial Divider Ribs / Walls (36° Pitch) */}
          {Array.from({ length: TOTAL_SLOTS }).map((_, i) => {
            const angle = (i / TOTAL_SLOTS) * Math.PI * 2;
            return (
              <group key={i} rotation={[0, -angle, 0]}>
                <mesh position={[0, 0.16, 1.4]} castShadow>
                  <boxGeometry args={[0.06, 0.32, 1.15]} />
                  <primitive object={materials.petgBlack} attach="material" />
                </mesh>
                {/* Chamfered top entry tooth */}
                <mesh position={[0, 0.32, 1.4]}>
                  <boxGeometry args={[0.03, 0.04, 1.1]} />
                  <primitive object={materials.aluminumBrushed} attach="material" />
                </mesh>
              </group>
            );
          })}

          {/* Outer Retention Rim Wall */}
          <mesh position={[0, 0.16, 0]}>
            <cylinderGeometry args={[2.52, 2.52, 0.32, 64, 1, true]} />
            <primitive object={materials.petgBlackDouble} attach="material" />
          </mesh>

          {/* Payload Units stored in the 10 Compartments */}
          {slots.map((slot, i) => {
            const angle = (i / TOTAL_SLOTS) * Math.PI * 2;
            const r = 1.95;
            const px = Math.sin(angle) * r;
            const pz = Math.cos(angle) * r;

            if (!slot.occupied || slot.quantity === 0) return null;

            return (
              <group key={slot.id}>
                {isCapsule ? (
                  <CapsuleMesh position={[px, 0.22, pz]} rotation={[0, angle, Math.PI / 2]} />
                ) : (
                  <group>
                    {/* Primary Tablet */}
                    <TabletMesh
                      position={[px, 0.18, pz]}
                      color={slot.lowStock ? '#f97316' : '#ffffff'}
                    />
                    {/* Stacked Second Tablet if quantity > 1 */}
                    {slot.quantity > 1 && (
                      <TabletMesh
                        position={[px, 0.31, pz]}
                        color={slot.lowStock ? '#f97316' : '#f8fafc'}
                      />
                    )}
                  </group>
                )}

                {/* 3D Slot Coordinate Tag */}
                {show3dLabels && (
                  <Html position={[px, 0.65, pz]} center distanceFactor={10} style={{ pointerEvents: 'none' }}>
                    <div
                      className={`font-mono text-[9px] font-bold px-1.5 py-0.5 rounded shadow whitespace-nowrap ${
                        motor.currentSlot === slot.id
                          ? 'bg-[#2563eb] text-white border border-[#60a5fa]'
                          : 'bg-[#0f172a]/90 text-white border border-white/20'
                      }`}
                    >
                      P{slot.id} ({slot.quantity})
                    </div>
                  </Html>
                )}
              </group>
            );
          })}
        </group>

        {/* Exploded Engineering Annotation Badge */}
        {explodedView > 0.18 && (
          <Html position={[0, 0.75, 0]} center style={{ pointerEvents: 'none' }}>
            <div className="bg-[#0f172a] text-[#60a5fa] border border-[#2563eb] px-2.5 py-1 text-[10px] font-mono font-bold tracking-wider uppercase rounded shadow-lg whitespace-nowrap">
              2. ROTARY DISC (10 Compartments • 36° Step • Ø120mm)
            </div>
          </Html>
        )}
      </group>

      {/* ============================================================ */}
      {/* LAYER 3: SINGLE POCKET DISC (CALIBRATED SINGLE DOSE POCKET)  */}
      {/* ============================================================ */}
      <group position={[0, pocketDiscY, 0]}>
        <group ref={singlePocketRef}>
          {/* Indexing Plate Body */}
          {!cutawayView ? (
            <mesh castShadow receiveShadow>
              <cylinderGeometry args={[2.52, 2.52, 0.18, 64]} />
              <primitive object={materials.petgBlack} attach="material" />
            </mesh>
          ) : (
            <mesh castShadow receiveShadow>
              <cylinderGeometry args={[2.52, 2.52, 0.18, 64, 1, false, 0, Math.PI * 1.5]} />
              <primitive object={materials.petgBlackDouble} attach="material" />
            </mesh>
          )}

          {/* Precision Single Pocket Recess (Section B-B Detail) */}
          <group position={[0, 0.05, 1.95]}>
            {/* Amber Highlight Pocket Floor & Beveled Flange */}
            <mesh position={[0, -0.04, 0]}>
              <boxGeometry args={[isCapsule ? 0.55 : 0.52, 0.14, isCapsule ? 0.8 : 0.52]} />
              <primitive object={materials.singulatorAmber} attach="material" />
            </mesh>
            {/* Top Chamfer (14mm Upper Opening Blueprint Spec) */}
            <mesh position={[0, 0.04, 0]}>
              <boxGeometry args={[isCapsule ? 0.68 : 0.65, 0.04, isCapsule ? 0.92 : 0.65]} />
              <primitive object={materials.singulatorAmber} attach="material" />
            </mesh>

            {/* In-pocket dose during idle or loaded state */}
            {!dynamicTabletRef.current && (
              isCapsule ? (
                <CapsuleMesh position={[0, 0.08, 0]} rotation={[0, 0, Math.PI / 2]} />
              ) : (
                <TabletMesh position={[0, 0.08, 0]} color="#ffffff" />
              )
            )}

            {/* Single Pocket 3D Annotation Callout */}
            {show3dLabels && (
              <Html position={[0, 0.45, 0]} center distanceFactor={8} style={{ pointerEvents: 'none' }}>
                <div className="bg-[#ca8a04] text-[#111111] font-mono text-[9px] font-black px-1.5 py-0.5 rounded shadow border border-[#facc15] whitespace-nowrap">
                  SINGLE POCKET (1 DOSE ONLY)
                </div>
              </Html>
            )}
          </group>
        </group>

        {/* Exploded Engineering Annotation Badge */}
        {explodedView > 0.18 && (
          <Html position={[0, 0.7, 0]} center style={{ pointerEvents: 'none' }}>
            <div className="bg-[#0f172a] text-[#facc15] border border-[#ca8a04] px-2.5 py-1 text-[10px] font-mono font-bold tracking-wider uppercase rounded shadow-lg whitespace-nowrap">
              3. SINGLE POCKET DISC (Calibrated {isCapsule ? '10x8mm' : '10x6mm'} Aperture)
            </div>
          </Html>
        )}
      </group>

      {/* ============================================================ */}
      {/* LAYER 4: BASE HOUSING CHASSIS (3D PRINTABLE ENCLOSURE)       */}
      {/* ============================================================ */}
      <group position={[0, baseHousingY, 0]}>
        {/* Main 3D-Printable Chassis: Square-rounded chassis (120mm x 95mm) */}
        {!cutawayView ? (
          <group>
            {/* Primary Base Block */}
            <mesh castShadow receiveShadow position={[0, -0.25, 0]}>
              <boxGeometry args={[5.2, 0.7, 4.4]} />
              <primitive object={materials.petgBlack} attach="material" />
            </mesh>
            {/* Recessed Circular Rotor Well */}
            <mesh position={[0, 0.15, 0]} castShadow receiveShadow>
              <cylinderGeometry args={[2.62, 2.62, 0.35, 64]} />
              <primitive object={materials.petgBlack} attach="material" />
            </mesh>
          </group>
        ) : (
          /* Cutaway View Section A-A: exposing internal funnel & bearing cavity */
          <group>
            <mesh castShadow receiveShadow position={[0, -0.25, 0]}>
              <boxGeometry args={[5.2, 0.7, 4.4]} />
              <primitive object={materials.petgBlackDouble} attach="material" />
            </mesh>
            <mesh position={[0, 0.15, 0]} castShadow receiveShadow>
              <cylinderGeometry args={[2.62, 2.62, 0.35, 64, 1, false, 0, Math.PI * 1.5]} />
              <primitive object={materials.petgBlackDouble} attach="material" />
            </mesh>
          </group>
        )}

        {/* 4x Corner Standoff Pillars with M3 Bolt Holes (Blueprint mounting bosses) */}
        {[
          [-2.35, -1.95],
          [2.35, -1.95],
          [-2.35, 1.95],
          [2.35, 1.95],
        ].map(([cx, cz], cidx) => (
          <group key={cidx} position={[cx, 0, cz]}>
            {/* Mounting Boss Cylinder */}
            <mesh castShadow position={[0, -0.1, 0]}>
              <cylinderGeometry args={[0.26, 0.28, 0.9, 16]} />
              <primitive object={materials.petgBlack} attach="material" />
            </mesh>
            {/* Counterbored Bolt Hole & Bolt Head */}
            <mesh position={[0, 0.36, 0]}>
              <cylinderGeometry args={[0.1, 0.1, 0.05, 16]} />
              <primitive object={materials.steelGround} attach="material" />
            </mesh>
          </group>
        ))}

        {/* Center 608ZZ Ball Bearing Assembly Race */}
        <BallBearing608ZZ position={[0, 0.05, 0]} />

        {/* Central Steel Drive Shaft */}
        <mesh castShadow position={[0, -0.1, 0]}>
          <cylinderGeometry args={[0.1, 0.1, 0.85, 20]} />
          <primitive object={materials.steelGround} attach="material" />
        </mesh>

        {/* Internal 35° Gravity Drop Funnel Chute */}
        <group position={[0, -0.3, 2.15]} rotation={[Math.PI / 5.2, 0, 0]}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[0.65, 0.45, 0.9]} />
            <meshStandardMaterial color="#09090b" roughness={0.7} />
          </mesh>
          {/* Inner smooth slide surface */}
          <mesh position={[0, 0.18, 0]}>
            <planeGeometry args={[0.5, 0.85]} />
            <meshStandardMaterial color="#27272a" roughness={0.2} metalness={0.1} />
          </mesh>
        </group>

        {/* Side Horizontal Stepper Motor Bracket (Right side +X) */}
        <group position={[2.62, -0.22, -0.1]}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[0.32, 0.9, 1.45]} />
            <primitive object={materials.petgBlack} attach="material" />
          </mesh>
          {/* Motor Coupler Shaft Pass-Through Cavity */}
          <mesh position={[-0.15, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.24, 0.24, 0.35, 20]} />
            <meshStandardMaterial color="#09090b" roughness={0.8} />
          </mesh>
        </group>

        {/* Bottom Drawer Slide Guide Rails for Collection Tray */}
        <group position={[0, -0.65, 2.3]}>
          <mesh position={[-0.62, 0, 0]} castShadow>
            <boxGeometry args={[0.1, 0.14, 1.4]} />
            <primitive object={materials.petgBlack} attach="material" />
          </mesh>
          <mesh position={[0.62, 0, 0]} castShadow>
            <boxGeometry args={[0.1, 0.14, 1.4]} />
            <primitive object={materials.petgBlack} attach="material" />
          </mesh>
        </group>

        {/* Exploded Engineering Annotation Badge */}
        {explodedView > 0.18 && (
          <Html position={[0, 0.95, 0]} center style={{ pointerEvents: 'none' }}>
            <div className="bg-[#0f172a] text-[#4ade80] border border-[#16a34a] px-2.5 py-1 text-[10px] font-mono font-bold tracking-wider uppercase rounded shadow-lg whitespace-nowrap">
              4. BASE HOUSING (3D Printed Chassis • 608ZZ Bearing • 35° Chute)
            </div>
          </Html>
        )}
      </group>

      {/* ============================================================ */}
      {/* LAYER 5: OUTLET GATE (12MM GRAVITY EXIT & IR OPTICAL SENSOR) */}
      {/* ============================================================ */}
      <group position={[0, -0.42, gateZ]}>
        {/* Precision 12mm Exit Channel Aperture Block */}
        <mesh castShadow receiveShadow>
          <boxGeometry args={[0.62, 0.58, 0.38]} />
          <primitive object={materials.petgBlack} attach="material" />
        </mesh>
        {/* Inner 12mm Cavity Tunnel */}
        <mesh position={[0, 0, 0]}>
          <boxGeometry args={[0.54, 0.52, 0.4]} />
          <meshStandardMaterial color="#09090b" roughness={0.8} />
        </mesh>

        {/* 2x M3 Screws fastening Outlet Gate to Chassis */}
        <mesh position={[-0.26, 0.22, 0.19]}>
          <cylinderGeometry args={[0.045, 0.045, 0.05, 12]} />
          <primitive object={materials.steelGround} attach="material" />
        </mesh>
        <mesh position={[0.26, 0.22, 0.19]}>
          <cylinderGeometry args={[0.045, 0.045, 0.05, 12]} />
          <primitive object={materials.steelGround} attach="material" />
        </mesh>

        {/* Optical Photoelectric IR Sensor: Transmitter (Left) & Receiver (Right) */}
        <mesh position={[-0.32, 0, 0]}>
          <boxGeometry args={[0.1, 0.12, 0.18]} />
          <meshStandardMaterial color="#ef4444" emissive="#ef4444" emissiveIntensity={0.8} />
        </mesh>
        <mesh position={[0.32, 0, 0]}>
          <boxGeometry args={[0.1, 0.12, 0.18]} />
          <meshStandardMaterial color="#1e293b" />
        </mesh>

        {/* Optical IR Transverse Sensor Beam */}
        <mesh ref={irBeamRef} position={[0, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.018, 0.018, 0.56, 8]} />
          <meshStandardMaterial
            color="#ef4444"
            emissive="#ef4444"
            emissiveIntensity={0.4}
            transparent
            opacity={0.3}
          />
        </mesh>

        {/* 3D Outlet Annotation Callout */}
        {show3dLabels && (
          <Html position={[0, 0.55, 0]} center distanceFactor={8} style={{ pointerEvents: 'none' }}>
            <div className="bg-[#15803d] text-white font-mono text-[9px] font-bold px-2 py-0.5 rounded shadow border border-[#22c55e] whitespace-nowrap flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-red-400 animate-pulse" />
              <span>OUTLET GATE (12mm)</span>
            </div>
          </Html>
        )}

        {/* Exploded Engineering Annotation Badge */}
        {explodedView > 0.18 && (
          <Html position={[0, 0.8, 0]} center style={{ pointerEvents: 'none' }}>
            <div className="bg-[#0f172a] text-[#22c55e] border border-[#15803d] px-2.5 py-1 text-[10px] font-mono font-bold tracking-wider uppercase rounded shadow-lg whitespace-nowrap">
              5. OUTLET GATE (12mm Aperture • Photoelectric IR Beam)
            </div>
          </Html>
        )}
      </group>

      {/* ============================================================ */}
      {/* LAYER 6: COLLECTION TRAY (24MM BASIN WITH DRAWER SLIDE RAILS)*/}
      {/* ============================================================ */}
      <group position={[0, trayY, trayZ]}>
        {/* Outer Drawer Chassis (24mm width blueprint scale = 1.08 units) */}
        <mesh castShadow receiveShadow>
          <boxGeometry args={[1.08, 0.38, 1.25]} />
          <primitive object={materials.petgBlack} attach="material" />
        </mesh>
        {/* Recessed Catchment Basin */}
        <mesh position={[0, 0.06, 0.05]} receiveShadow>
          <boxGeometry args={[0.9, 0.28, 1.05]} />
          <meshStandardMaterial color="#18181b" roughness={0.65} />
        </mesh>
        {/* Front Finger Pull Handle / Bezel Lip */}
        <mesh position={[0, -0.05, 0.65]} castShadow>
          <boxGeometry args={[1.18, 0.22, 0.12]} />
          <primitive object={materials.aluminumBrushed} attach="material" />
        </mesh>

        {/* Dispensed Items Persisted in Tray */}
        {dispensedItemsInTray.slice(0, 8).map((item, idx) => {
          const offsetX = ((idx % 3) - 1) * 0.22;
          const offsetZ = Math.floor(idx / 3) * 0.22 - 0.15;
          return item.type === 'CAPSULE' ? (
            <CapsuleMesh
              key={item.id}
              position={[offsetX, 0.18, offsetZ]}
              rotation={[0, 0, Math.PI / 2]}
            />
          ) : (
            <TabletMesh
              key={item.id}
              position={[offsetX, 0.15, offsetZ]}
              color="#ffffff"
            />
          );
        })}

        {/* Exploded Engineering Annotation Badge */}
        {(show3dLabels || explodedView > 0.18) && (
          <Html position={[0, -0.45, 0]} center style={{ pointerEvents: 'none' }}>
            <div className="bg-[#0f172a] text-[#c084fc] border border-[#9333ea] px-2.5 py-1 text-[10px] font-mono font-bold tracking-wider uppercase rounded shadow-lg whitespace-nowrap">
              6. COLLECTION TRAY (24mm Width • {dispensedItemsInTray.length} Dispensed)
            </div>
          </Html>
        )}
      </group>

      {/* ============================================================ */}
      {/* LAYER 7: ACTUATOR MOTOR ASSEMBLY (NEMA 17 STEPPER MOTOR)     */}
      {/* ============================================================ */}
      <group position={[motorX, -0.54, -0.1]}>
        <Nema17MotorAssembly position={[0, 0, 0]} />

        {/* Exploded Engineering Annotation Badge */}
        {explodedView > 0.18 && (
          <Html position={[0, 1.25, 0]} center style={{ pointerEvents: 'none' }}>
            <div className="bg-[#0f172a] text-[#fb7185] border border-[#e11d48] px-2.5 py-1 text-[10px] font-mono font-bold tracking-wider uppercase rounded shadow-lg whitespace-nowrap">
              7. NEMA 17 STEPPER (200 Steps/Rev • 16x Microstepping • 36° Pitch)
            </div>
          </Html>
        )}
      </group>

      {/* ============================================================ */}
      {/* DYNAMIC TRAVELING TABLET / CAPSULE (6-STEP SEQUENCE PATH)    */}
      {/* ============================================================ */}
      <group ref={dynamicTabletRef} position={[0, 0.42, 1.95]}>
        {isCapsule ? (
          <CapsuleMesh position={[0, 0, 0]} rotation={[0, 0, Math.PI / 2]} />
        ) : (
          <TabletMesh position={[0, 0, 0]} color="#ffffff" />
        )}
      </group>
    </group>
  );
}
