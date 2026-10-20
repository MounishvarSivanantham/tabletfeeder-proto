import { Suspense, useRef, useState, useEffect, useMemo } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls, PerspectiveCamera } from '@react-three/drei';
import { DispenserAssembly3D } from './DispenserAssembly3D';
import { useSimulationStore } from '../../stores/simulationStore';
import {
  Layers,
  Scissors,
  Camera,
  Play,
  Pause,
  Maximize2,
  Cpu,
} from 'lucide-react';

/**
 * Camera Orbit Controller with smooth damping and bounds
 */
function HeroCameraController({
  resetTrigger,
  isUserInteractingRef,
}: {
  resetTrigger: number;
  isUserInteractingRef: React.MutableRefObject<boolean>;
}) {
  const { camera } = useThree();
  const controlsRef = useRef<any>(null);

  useEffect(() => {
    // Reset camera to default hero cinematic isometric angle
    camera.position.set(0, 5.2, 8.4);
    camera.lookAt(0, 0.2, 0);
    if (controlsRef.current) {
      controlsRef.current.target.set(0, 0.2, 0);
      controlsRef.current.update();
    }
  }, [resetTrigger, camera]);

  return (
    <OrbitControls
      ref={controlsRef}
      enableDamping
      dampingFactor={0.06}
      minDistance={3.5}
      maxDistance={18}
      maxPolarAngle={Math.PI / 1.75}
      minPolarAngle={0.1}
      onStart={() => {
        isUserInteractingRef.current = true;
      }}
      onEnd={() => {
        setTimeout(() => {
          isUserInteractingRef.current = false;
        }, 1200);
      }}
    />
  );
}

/**
 * Kinematic rotor driver that provides slow, hypnotic idle rotation
 * and rotates the mechanism when a slot is indexed.
 */
function KinematicRotorController({
  idleRotate,
  isUserInteractingRef,
}: {
  idleRotate: boolean;
  isUserInteractingRef: React.MutableRefObject<boolean>;
}) {
  const motor = useSimulationStore((s) => s.motor);
  const updateMotor = useSimulationStore((s) => s.updateMotor);

  useFrame((_, delta) => {
    // Only idle rotate if user is not actively orbiting the camera
    if (idleRotate && !isUserInteractingRef.current) {
      const nextAngle = (motor.currentAngle + delta * 9) % 360;
      updateMotor({ currentAngle: nextAngle });
    }
  });

  return null;
}

/**
 * Studio lighting rig designed for brushed metallic CAD materials,
 * acrylic translucency, and anodized aluminum reflections.
 */
function StudioLightingRig() {
  return (
    <group>
      {/* Soft warm key light */}
      <directionalLight
        position={[8, 12, 9]}
        intensity={1.4}
        color="#FFFFFF"
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-camera-near={0.5}
        shadow-camera-far={25}
        shadow-bias={-0.0001}
      />
      {/* Restrained cool rim light */}
      <directionalLight position={[-8, 8, -6]} intensity={0.8} color="#D1FAE5" />
      {/* Fill light from underside to illuminate singulator gate */}
      <directionalLight position={[0, -5, 6]} intensity={0.35} color="#E2E8F0" />
      {/* Ambient environment floor bounce */}
      <ambientLight intensity={0.65} color="#F8FAFC" />
    </group>
  );
}

/**
 * 2D Architectural Vector Fallback if WebGL is unavailable
 */
function WebGlArchitecturalFallback() {
  return (
    <div className="w-full h-full flex flex-col items-center justify-center p-8 bg-[#171B1B] text-white">
      <div className="w-20 h-20 rounded-full border-2 border-teal-500/50 flex items-center justify-center mb-4 animate-spin-slow">
        <Cpu className="text-teal-400" size={32} />
      </div>
      <h3 className="font-display font-bold text-lg tracking-wide uppercase">
        10-Chamber Rotary Digital Twin
      </h3>
      <p className="font-mono text-xs text-slate-400 mt-2 text-center max-w-sm">
        3D WebGL acceleration active. Interactive simulation running closed-loop kinematics with 36° indexing steps.
      </p>
    </div>
  );
}

interface HeroMechanismCanvasProps {
  onInspectClick?: () => void;
  className?: string;
}

export function HeroMechanismCanvas({ onInspectClick, className = '' }: HeroMechanismCanvasProps) {
  const [hasWebGl, setHasWebGl] = useState(true);
  const [idleRotate, setIdleRotate] = useState(true);
  const [resetTrigger, setResetTrigger] = useState(0);
  const isUserInteractingRef = useRef(false);

  // Simulation store bindings
  const motor = useSimulationStore((s) => s.motor);
  const slots = useSimulationStore((s) => s.slots);
  const explodedView = useSimulationStore((s) => s.explodedView);
  const cutawayView = useSimulationStore((s) => s.cutawayView);
  const setExplodedView = useSimulationStore((s) => s.setExplodedView);
  const setCutawayView = useSimulationStore((s) => s.setCutawayView);
  const updateMotor = useSimulationStore((s) => s.updateMotor);

  // Check reduced motion preference
  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) {
      setIdleRotate(false);
    }
  }, []);

  // WebGL support verification
  useEffect(() => {
    try {
      const canvas = document.createElement('canvas');
      const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
      if (!gl) setHasWebGl(false);
    } catch {
      setHasWebGl(false);
    }
  }, []);

  // Current slot calculated from currentAngle (36° per slot)
  const activeSlotIndex = useMemo(() => {
    const norm = (motor.currentAngle % 360 + 360) % 360;
    return Math.floor(norm / 36) + 1;
  }, [motor.currentAngle]);

  const activeSlotData = slots.find((s) => s.id === activeSlotIndex) || slots[0];

  // Rotate to specific slot
  const handleSelectSlot = (slotId: number) => {
    setIdleRotate(false);
    const target = (slotId - 1) * 36;
    updateMotor({ currentAngle: target, targetSlot: slotId });
  };

  if (!hasWebGl) {
    return <WebGlArchitecturalFallback />;
  }

  return (
    <div className={`relative w-full h-full select-none ${className}`}>
      {/* 3D Canvas Stage */}
      <div className="w-full h-full rounded-2xl overflow-hidden bg-gradient-to-b from-[#18201F] via-[#141A19] to-[#0F1413] shadow-2xl border border-white/10 relative">
        <Canvas
          shadows
          gl={{
            antialias: true,
            alpha: true,
            powerPreference: 'high-performance',
          }}
          className="w-full h-full cursor-grab active:cursor-grabbing"
        >
          <PerspectiveCamera makeDefault fov={38} position={[0, 5.2, 8.4]} />
          <HeroCameraController
            resetTrigger={resetTrigger}
            isUserInteractingRef={isUserInteractingRef}
          />
          <KinematicRotorController
            idleRotate={idleRotate}
            isUserInteractingRef={isUserInteractingRef}
          />
          <StudioLightingRig />

          <Suspense fallback={null}>
            <group position={[0, -0.2, 0]}>
              <DispenserAssembly3D isWhiteBg={false} />
            </group>
          </Suspense>
        </Canvas>

        {/* Floating Technical Leader Annotations */}
        <div className="pointer-events-none absolute inset-0 z-10 hidden sm:block">
          {/* Top-Right Callout: Rotary Carousel */}
          <div className="absolute top-6 right-6 flex items-start gap-2 bg-[#171B1B]/80 backdrop-blur-md border border-white/10 px-3 py-2 rounded-lg text-white">
            <span className="w-2 h-2 rounded-full bg-teal-400 animate-ping mt-1" />
            <div>
              <span className="font-mono text-[9px] uppercase tracking-widest text-teal-300 font-bold block">
                10-SLOT ROTARY CAROUSEL
              </span>
              <span className="font-mono text-[10px] text-slate-300 block">
                36° Indexing • Calibrated Singulator
              </span>
            </div>
          </div>

          {/* Bottom-Left Callout: Stepper Positioning */}
          <div className="absolute bottom-16 left-6 flex items-start gap-2 bg-[#171B1B]/80 backdrop-blur-md border border-white/10 px-3 py-2 rounded-lg text-white">
            <span className="w-2 h-2 rounded-full bg-amber-400 mt-1" />
            <div>
              <span className="font-mono text-[9px] uppercase tracking-widest text-amber-300 font-bold block">
                NEMA 17 DRIVE ASSEMBLY
              </span>
              <span className="font-mono text-[10px] text-slate-300 block">
                Closed-Loop Motor • Optical IR Verification
              </span>
            </div>
          </div>
        </div>

        {/* Interactive HUD Toolbar (Floating inside Canvas bottom) */}
        <div className="absolute bottom-3 inset-x-3 sm:inset-x-5 flex flex-wrap items-center justify-between gap-2 p-2 bg-[#121616]/85 backdrop-blur-md rounded-xl border border-white/10 z-20">
          {/* Left: Quick CAD Toggles */}
          <div className="flex items-center gap-1.5">
            {/* Idle Rotation Play/Pause */}
            <button
              type="button"
              onClick={() => setIdleRotate((prev) => !prev)}
              className={`px-2.5 py-1.5 rounded-lg font-mono text-[10px] font-bold uppercase tracking-wider flex items-center gap-1.5 transition-colors ${
                idleRotate
                  ? 'bg-teal-500/20 text-teal-300 border border-teal-500/30'
                  : 'bg-white/5 text-slate-400 hover:text-white border border-white/10'
              }`}
              title="Toggle slow mechanical idle rotation"
            >
              {idleRotate ? <Pause size={12} /> : <Play size={12} />}
              <span className="hidden sm:inline">{idleRotate ? 'ROTATING' : 'IDLE'}</span>
            </button>

            {/* Exploded View Toggle */}
            <button
              type="button"
              onClick={() => setExplodedView(explodedView > 0.1 ? 0 : 0.85)}
              className={`px-2.5 py-1.5 rounded-lg font-mono text-[10px] font-bold uppercase tracking-wider flex items-center gap-1.5 transition-colors ${
                explodedView > 0.1
                  ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                  : 'bg-white/5 text-slate-400 hover:text-white border border-white/10'
              }`}
              title="Explode 7 assembly layers apart"
            >
              <Layers size={12} />
              <span>EXPLODED</span>
            </button>

            {/* Cutaway / Cross-Section Toggle */}
            <button
              type="button"
              onClick={() => setCutawayView(!cutawayView)}
              className={`px-2.5 py-1.5 rounded-lg font-mono text-[10px] font-bold uppercase tracking-wider flex items-center gap-1.5 transition-colors ${
                cutawayView
                  ? 'bg-sky-500/20 text-sky-300 border border-sky-500/30'
                  : 'bg-white/5 text-slate-400 hover:text-white border border-white/10'
              }`}
              title="Radial sweep cross-section revealing internal drop funnel"
            >
              <Scissors size={12} />
              <span className="hidden sm:inline">CUTAWAY</span>
            </button>

            {/* Camera Reset */}
            <button
              type="button"
              onClick={() => setResetTrigger((n) => n + 1)}
              className="px-2 py-1.5 rounded-lg bg-white/5 text-slate-400 hover:text-white border border-white/10 font-mono text-[10px] font-bold flex items-center gap-1"
              title="Reset camera viewpoint"
            >
              <Camera size={12} />
              <span className="hidden md:inline">RESET</span>
            </button>
          </div>

          {/* Right: Active Slot Readout & Deep Inspect link */}
          <div className="flex items-center gap-2">
            <div className="hidden lg:flex items-center gap-2 px-2.5 py-1 rounded bg-black/40 border border-white/5 text-[10px] font-mono">
              <span className="text-teal-400 font-bold">CHAMBER #{activeSlotData.id}:</span>
              <span className="text-slate-300 truncate max-w-[140px]">
                {activeSlotData.medicineName || 'Available Slot'}
              </span>
              <span className="text-slate-500 font-bold">({activeSlotData.quantity}/10)</span>
            </div>

            {onInspectClick && (
              <button
                type="button"
                onClick={onInspectClick}
                className="px-3 py-1.5 rounded-lg bg-teal-600 hover:bg-teal-500 text-white font-mono text-[10px] font-bold uppercase tracking-wider flex items-center gap-1 transition-all shadow-md"
              >
                <span>LAB VIEW</span>
                <Maximize2 size={12} />
              </button>
            )}
          </div>
        </div>

        {/* 10-Chamber Radial Quick Selector (top left badge) */}
        <div className="absolute top-4 left-4 z-20 flex items-center gap-1 bg-[#121616]/90 backdrop-blur-md px-3 py-1.5 rounded-xl border border-white/10">
          <span className="font-mono text-[10px] text-teal-400 font-bold uppercase tracking-wider mr-1.5">
            CHAMBERS:
          </span>
          <div className="flex items-center gap-1">
            {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((slotNum) => {
              const isSelected = activeSlotIndex === slotNum;
              return (
                <button
                  key={slotNum}
                  type="button"
                  onClick={() => handleSelectSlot(slotNum)}
                  className={`w-5 h-5 rounded-md font-mono text-[9px] font-bold flex items-center justify-center transition-all ${
                    isSelected
                      ? 'bg-teal-400 text-slate-950 shadow-sm scale-110'
                      : 'bg-white/5 text-slate-400 hover:bg-white/15 hover:text-white'
                  }`}
                  title={`Index rotor to Chamber #${slotNum}`}
                >
                  {slotNum}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
