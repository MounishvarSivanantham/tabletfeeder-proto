import { Suspense, useRef, useEffect } from 'react';
import { Canvas, useThree } from '@react-three/fiber';
import { OrbitControls, PerspectiveCamera, Html } from '@react-three/drei';
import { DispenserAssembly3D } from './DispenserAssembly3D';
import { ErrorBoundary } from '../common/ErrorBoundary';
import { useSimulationStore } from '../../stores/simulationStore';
import { simulationEngine } from '../../simulation/SimulationEngine';
import { Camera, Tag, Trash2, Play, CheckCircle2 } from 'lucide-react';

function LoadingFallback() {
  return (
    <Html center>
      <div className="bg-white border-2 border-black px-4 py-2 font-mono text-xs font-bold uppercase tracking-widest text-black">
        Rendering Architectural 3D Digital Twin...
      </div>
    </Html>
  );
}

// Camera controller component responding to cameraPreset state
function CameraController() {
  const cameraPreset = useSimulationStore((s) => s.cameraPreset);
  const { camera } = useThree();
  const controlsRef = useRef<any>(null);

  useEffect(() => {
    let targetPos: [number, number, number] = [0, 5.5, 8.8];
    switch (cameraPreset) {
      case 'TOP':
        targetPos = [0, 11, 0.01];
        break;
      case 'FRONT':
        targetPos = [0, 0.4, 9.5];
        break;
      case 'SIDE':
        targetPos = [9.5, 0.4, 0];
        break;
      case 'CROSS_SECTION':
        targetPos = [4.5, 3.8, 6.2];
        break;
      case 'POCKET_DETAIL':
        targetPos = [0, 2.2, 4.2];
        break;
      case 'ISOMETRIC':
      default:
        targetPos = [0, 5.5, 8.8];
        break;
    }

    camera.position.set(...targetPos);
    camera.lookAt(0, 0, 0);
  }, [cameraPreset, camera]);

  return (
    <OrbitControls
      ref={controlsRef}
      enableDamping
      dampingFactor={0.06}
      minDistance={2.5}
      maxDistance={22}
      maxPolarAngle={Math.PI / 1.7}
    />
  );
}

export function DiscScene() {
  const show3dLabels = useSimulationStore((s) => s.show3dLabels);
  const cameraPreset = useSimulationStore((s) => s.cameraPreset);
  const isDemoRunning = useSimulationStore((s) => s.isDemoRunning);
  const demoProgress = useSimulationStore((s) => s.demoProgress);
  const demoStatus = useSimulationStore((s) => s.demoStatus);
  const dispensedItemsInTray = useSimulationStore((s) => s.dispensedItemsInTray);
  const sensors = useSimulationStore((s) => s.sensors);
  const activeSequenceStep = useSimulationStore((s) => s.activeSequenceStep);
  const dispenserType = useSimulationStore((s) => s.dispenserType);

  const setShow3dLabels = useSimulationStore((s) => s.setShow3dLabels);
  const setCameraPreset = useSimulationStore((s) => s.setCameraPreset);
  const clearCollectionTray = useSimulationStore((s) => s.clearCollectionTray);
  const setCutawayView = useSimulationStore((s) => s.setCutawayView);

  const bgColor = '#FFFFFF';
  const floorColor = '#FFFFFF';
  const gridColor1 = '#000000';
  const gridColor2 = '#E5E5E5';

  const handleCameraChange = (
    preset: 'ISOMETRIC' | 'TOP' | 'FRONT' | 'SIDE' | 'CROSS_SECTION' | 'POCKET_DETAIL'
  ) => {
    setCameraPreset(preset);
    if (preset === 'CROSS_SECTION') {
      setCutawayView(true);
    }
  };

  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        position: 'relative',
        overflow: 'hidden',
        backgroundColor: bgColor,
      }}
    >
      {/* Top-Left Camera & Control Overlays */}
      <div
        style={{
          position: 'absolute',
          top: 14,
          left: 14,
          zIndex: 10,
          display: 'flex',
          flexDirection: 'column',
          gap: '10px',
        }}
      >
        {/* Camera Preset Toolbar */}
        <div className="flex items-center gap-1 bg-white p-1.5 border-2 border-black">
          <Camera size={14} strokeWidth={1.5} className="text-black ml-1 mr-1" />
          {[
            { id: 'ISOMETRIC', label: 'ISO' },
            { id: 'TOP', label: 'TOP (120MM)' },
            { id: 'FRONT', label: 'FRONT' },
            { id: 'SIDE', label: 'SIDE (MOTOR)' },
            { id: 'CROSS_SECTION', label: 'SEC A-A' },
            { id: 'POCKET_DETAIL', label: 'POCKET B-B' },
          ].map(({ id, label }) => (
            <button
              key={id}
              onClick={() => handleCameraChange(id as any)}
              className={`px-2.5 py-1 text-[10px] font-mono font-bold uppercase tracking-wider transition-colors duration-100 border ${
                cameraPreset === id
                  ? 'bg-black text-white border-black'
                  : 'bg-transparent text-black border-transparent hover:border-black hover:bg-black hover:text-white'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {/* Labels & Tray Actions */}
        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={() => setShow3dLabels(!show3dLabels)}
            className={`flex items-center gap-1.5 px-3 py-1.5 text-[10px] font-mono font-bold uppercase tracking-wider border-2 border-black transition-colors duration-100 ${
              show3dLabels
                ? 'bg-black text-white'
                : 'bg-white text-black hover:bg-black hover:text-white'
            }`}
          >
            <Tag size={12} strokeWidth={1.5} />
            <span>{show3dLabels ? 'HIDE 3D LABELS' : 'SHOW 3D LABELS'}</span>
          </button>

          {dispensedItemsInTray.length > 0 && (
            <button
              onClick={clearCollectionTray}
              className="flex items-center gap-1.5 px-3 py-1.5 text-[10px] font-mono font-bold uppercase tracking-wider bg-white border-2 border-black text-black hover:bg-black hover:text-white transition-colors duration-100"
            >
              <Trash2 size={12} strokeWidth={1.5} />
              <span>CLEAR TRAY ({dispensedItemsInTray.length})</span>
            </button>
          )}

          <button
            onClick={() => simulationEngine.runFullDemo()}
            disabled={isDemoRunning}
            className="flex items-center gap-2 px-4 py-1.5 text-[10px] font-mono font-bold uppercase tracking-widest bg-black text-white border-2 border-black hover:bg-white hover:text-black transition-colors duration-100 disabled:opacity-30"
          >
            <Play size={12} strokeWidth={1.5} />
            <span>{isDemoRunning ? 'DEMO ACTUATING...' : 'DISPATCH DEMO'}</span>
          </button>
        </div>

        {/* Live Demo Progress Indicator */}
        {isDemoRunning && (
          <div className="bg-white border-2 border-black p-3 w-64 flex flex-col gap-2">
            <div className="flex justify-between items-center text-[10px] font-mono text-black font-bold uppercase tracking-wider">
              <span>{demoStatus}</span>
              <span>{demoProgress}%</span>
            </div>
            <div className="w-full bg-[#E5E5E5] border border-black h-2">
              <div
                className="bg-black h-full transition-all duration-100"
                style={{ width: `${demoProgress}%` }}
              />
            </div>
          </div>
        )}
      </div>

      {/* Bottom-Right Engineering HUD Telemetry Overlay */}
      <div
        style={{
          position: 'absolute',
          bottom: 14,
          right: 14,
          zIndex: 10,
          pointerEvents: 'none',
        }}
      >
        <div className="bg-white border-2 border-black p-3.5 font-mono text-[10px] space-y-2 min-w-[220px]">
          <div className="flex items-center justify-between gap-3 border-b-2 border-black pb-1.5">
            <div className="flex items-center gap-1.5">
              <CheckCircle2 size={13} strokeWidth={1.5} className="text-black" />
              <span className="font-bold text-black uppercase">SINGLE-DOSE GUARANTEE</span>
            </div>
            <span className="text-[9px] px-1.5 py-0.5 bg-black text-white font-bold">
              100%
            </span>
          </div>
          <div className="flex items-center justify-between gap-2 text-[#525252]">
            <span>DOSE FORMAT:</span>
            <span className="font-bold text-black">
              {dispenserType === 'CAPSULE' ? 'CAPSULE (Ø8.5mm)' : 'TABLET (Ø10mm)'}
            </span>
          </div>
          <div className="flex items-center justify-between gap-2 text-[#525252]">
            <span>IR OPTICAL BEAM:</span>
            <span
              className={
                sensors.tabletDetected === 'DETECTED'
                  ? 'bg-black text-white px-1 font-bold'
                  : 'text-black font-bold'
              }
            >
              {sensors.tabletDetected === 'DETECTED' ? '[ OCCLUDED ]' : 'CLEAR'}
            </span>
          </div>
          <div className="flex items-center justify-between gap-2 text-[#525252]">
            <span>CYCLE PHASE:</span>
            <span className="font-bold text-black">PHASE {activeSequenceStep} OF 6</span>
          </div>
        </div>
      </div>

      {/* Strict 3D WebGL Canvas Boundary */}
      <div className="absolute inset-0 overflow-hidden">
        <ErrorBoundary
          fallback={
            <div className="flex items-center justify-center h-full text-[#525252] font-mono text-xs uppercase tracking-wider">
              3D SCHEMATIC CAD VIEWPORT UNAVAILABLE
            </div>
          }
        >
          <Canvas shadows gl={{ antialias: true }} style={{ width: '100%', height: '100%' }}>
            <color attach="background" args={[bgColor]} />
            <PerspectiveCamera makeDefault position={[0, 5.5, 8.8]} fov={45} />
            <CameraController />

            <ambientLight intensity={1.1} />
            <directionalLight
              position={[6, 12, 6]}
              intensity={1.8}
              castShadow
              shadow-mapSize={[1024, 1024]}
            />
            <directionalLight position={[-6, 8, -4]} intensity={0.6} color="#ffffff" />
            <pointLight position={[0, -1, 3]} intensity={0.4} color="#ffffff" />

            <Suspense fallback={<LoadingFallback />}>
              <DispenserAssembly3D isWhiteBg={true} />
              <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -2.5, 0]} receiveShadow>
                <planeGeometry args={[32, 32]} />
                <meshStandardMaterial color={floorColor} roughness={0.9} metalness={0.0} />
              </mesh>
              <gridHelper args={[24, 24, gridColor1, gridColor2]} position={[0, -2.49, 0]} />
            </Suspense>
          </Canvas>
        </ErrorBoundary>
      </div>
    </div>
  );
}
