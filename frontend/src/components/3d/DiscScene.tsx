import { Suspense, useState, useRef, useEffect } from 'react';
import { Canvas, useThree } from '@react-three/fiber';
import { OrbitControls, PerspectiveCamera, Html } from '@react-three/drei';
import { DispenserAssembly3D } from './DispenserAssembly3D';
import { ErrorBoundary } from '../common/ErrorBoundary';
import { useSimulationStore } from '../../stores/simulationStore';
import { simulationEngine } from '../../simulation/SimulationEngine';
import { Camera, Tag, Trash2, Play, FileText } from 'lucide-react';

function LoadingFallback() {
  return (
    <Html center>
      <div className="bg-white border border-[#111111] px-3 py-1.5 font-mono text-xs font-bold uppercase tracking-widest text-[#111111] shadow-[2px_2px_0px_0px_#111111]">
        Rendering CAD Assembly...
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
    let targetPos: [number, number, number] = [0, 6, 10];
    switch (cameraPreset) {
      case 'TOP':
        targetPos = [0, 12, 0.01];
        break;
      case 'FRONT':
        targetPos = [0, 0.5, 11];
        break;
      case 'SIDE':
        targetPos = [11, 0.5, 0];
        break;
      case 'CROSS_SECTION':
        targetPos = [5, 4, 7];
        break;
      case 'ISOMETRIC':
      default:
        targetPos = [0, 6, 10];
        break;
    }

    camera.position.set(...targetPos);
    camera.lookAt(0, 0, 0);
  }, [cameraPreset, camera]);

  return (
    <OrbitControls
      ref={controlsRef}
      enableDamping
      dampingFactor={0.05}
      minDistance={3}
      maxDistance={25}
      maxPolarAngle={Math.PI / 1.7}
    />
  );
}

interface DiscSceneProps {
  initialBgMode?: 'paper' | 'white';
}

export function DiscScene({ initialBgMode = 'paper' }: DiscSceneProps) {
  const [paperMode, setPaperMode] = useState<'paper' | 'white'>(initialBgMode);
  const isPaper = paperMode === 'paper';

  const show3dLabels = useSimulationStore((s) => s.show3dLabels);
  const cameraPreset = useSimulationStore((s) => s.cameraPreset);
  const isDemoRunning = useSimulationStore((s) => s.isDemoRunning);
  const demoProgress = useSimulationStore((s) => s.demoProgress);
  const demoStatus = useSimulationStore((s) => s.demoStatus);
  const dispensedItemsInTray = useSimulationStore((s) => s.dispensedItemsInTray);

  const setShow3dLabels = useSimulationStore((s) => s.setShow3dLabels);
  const setCameraPreset = useSimulationStore((s) => s.setCameraPreset);
  const clearCollectionTray = useSimulationStore((s) => s.clearCollectionTray);
  const setCutawayView = useSimulationStore((s) => s.setCutawayView);

  const bgColor = isPaper ? '#F9F9F7' : '#FFFFFF';
  const floorColor = isPaper ? '#F5F5F0' : '#FAFAFA';
  const gridColor1 = '#111111';
  const gridColor2 = '#E5E5E0';

  const handleCameraChange = (preset: 'ISOMETRIC' | 'TOP' | 'FRONT' | 'SIDE' | 'CROSS_SECTION') => {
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
        transition: 'background-color 0.2s ease',
      }}
    >
      {/* Top-Left Camera & Control Overlays */}
      <div style={{ position: 'absolute', top: 12, left: 12, zIndex: 10, display: 'flex', flexDirection: 'column', gap: '8px' }}>
        {/* Camera Preset Toolbar */}
        <div className="flex items-center gap-1 bg-white p-1 border border-[#111111] shadow-[2px_2px_0px_0px_#111111]">
          <Camera size={13} className="text-[#111111] ml-1 mr-1" />
          {[
            { id: 'ISOMETRIC', label: 'ISO' },
            { id: 'TOP', label: 'TOP' },
            { id: 'FRONT', label: 'FRONT' },
            { id: 'SIDE', label: 'SIDE' },
            { id: 'CROSS_SECTION', label: 'CROSS' },
          ].map(({ id, label }) => (
            <button
              key={id}
              onClick={() => handleCameraChange(id as any)}
              className={`px-2 py-0.5 text-[10px] font-mono font-bold uppercase tracking-wider transition-all border ${
                cameraPreset === id
                  ? 'bg-[#111111] text-[#F9F9F7] border-[#111111]'
                  : 'bg-transparent text-[#111111] border-transparent hover:border-[#111111]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {/* Labels & Tray Actions */}
        <div className="flex items-center gap-1.5 flex-wrap">
          <button
            onClick={() => setShow3dLabels(!show3dLabels)}
            className={`flex items-center gap-1 px-2.5 py-1 text-[10px] font-mono font-bold uppercase tracking-wider border transition-all ${
              show3dLabels
                ? 'bg-[#111111] text-[#F9F9F7] border-[#111111]'
                : 'bg-white border-[#111111] text-[#111111] hover:bg-[#111111] hover:text-[#F9F9F7]'
            }`}
          >
            <Tag size={12} />
            <span>{show3dLabels ? 'HIDE LABELS' : 'SHOW LABELS'}</span>
          </button>

          {dispensedItemsInTray.length > 0 && (
            <button
              onClick={clearCollectionTray}
              className="flex items-center gap-1 px-2.5 py-1 text-[10px] font-mono font-bold uppercase tracking-wider bg-white border border-[#CC0000] text-[#CC0000] hover:bg-[#CC0000] hover:text-white transition-all"
            >
              <Trash2 size={12} />
              <span>CLEAR TRAY ({dispensedItemsInTray.length})</span>
            </button>
          )}

          <button
            onClick={() => simulationEngine.runFullDemo()}
            disabled={isDemoRunning}
            className="flex items-center gap-1.5 px-3 py-1 text-[10px] font-mono font-bold uppercase tracking-wider bg-[#111111] hover:bg-white hover:text-[#111111] text-[#F9F9F7] border border-[#111111] transition-all disabled:opacity-40"
          >
            <Play size={12} />
            <span>{isDemoRunning ? 'DEMO IN PROGRESS...' : 'DISPATCH DEMO'}</span>
          </button>
        </div>

        {/* Live Demo Progress Indicator */}
        {isDemoRunning && (
          <div className="bg-white border border-[#111111] p-2.5 w-64 shadow-[3px_3px_0px_0px_#111111] flex flex-col gap-1.5">
            <div className="flex justify-between items-center text-[10px] font-mono text-[#111111] font-bold uppercase tracking-wider">
              <span>{demoStatus}</span>
              <span>{demoProgress}%</span>
            </div>
            <div className="w-full bg-[#E5E5E0] border border-[#111111] h-2">
              <div
                className="bg-[#111111] h-full transition-all duration-300"
                style={{ width: `${demoProgress}%` }}
              />
            </div>
          </div>
        )}
      </div>

      {/* Top-Right Drafting Paper Tone Toggle */}
      <div style={{ position: 'absolute', top: 12, right: 12, zIndex: 10 }}>
        <button
          onClick={() => setPaperMode(isPaper ? 'white' : 'paper')}
          className="flex items-center gap-1.5 px-2.5 py-1 bg-white border border-[#111111] text-[#111111] font-mono text-[10px] font-bold uppercase tracking-wider shadow-[2px_2px_0px_0px_#111111] hover:bg-[#F9F9F7] transition-all"
          title="Toggle Drafting Canvas Tone"
        >
          <FileText size={12} className="text-[#CC0000]" />
          <span>{isPaper ? 'NEWSPRINT VELLUM' : 'PURE WHITE'}</span>
        </button>
      </div>

      {/* Strict 3D WebGL Canvas Boundary */}
      <div className="absolute inset-0 overflow-hidden">
        <ErrorBoundary
          fallback={
            <div className="flex items-center justify-center h-full text-[#737373] font-mono text-xs uppercase tracking-wider">
              3D SCHEMATIC CAD VIEWPORT UNAVAILABLE
            </div>
          }
        >
          <Canvas shadows gl={{ antialias: true }} style={{ width: '100%', height: '100%' }}>
            <color attach="background" args={[bgColor]} />
            <PerspectiveCamera makeDefault position={[0, 6, 10]} fov={45} />
            <CameraController />

            <ambientLight intensity={0.9} />
            <directionalLight
              position={[5, 10, 5]}
              intensity={1.5}
              castShadow
              shadow-mapSize={[1024, 1024]}
            />
            <pointLight position={[-5, 5, -5]} intensity={0.4} color="#ffffff" />
            <Suspense fallback={<LoadingFallback />}>
              <DispenserAssembly3D isWhiteBg={true} />
              <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -2.5, 0]} receiveShadow>
                <planeGeometry args={[30, 30]} />
                <meshStandardMaterial color={floorColor} roughness={0.8} metalness={0.1} />
              </mesh>
              <gridHelper args={[20, 20, gridColor1, gridColor2]} position={[0, -2.49, 0]} />
            </Suspense>
          </Canvas>
        </ErrorBoundary>
      </div>
    </div>
  );
}

