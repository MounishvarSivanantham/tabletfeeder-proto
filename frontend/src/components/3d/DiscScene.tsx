import { Suspense, useState, useRef, useEffect } from 'react';
import { Canvas, useThree } from '@react-three/fiber';
import { OrbitControls, PerspectiveCamera, Html } from '@react-three/drei';
import { DispenserAssembly3D } from './DispenserAssembly3D';
import { ErrorBoundary } from '../common/ErrorBoundary';
import { useSimulationStore } from '../../stores/simulationStore';
import { simulationEngine } from '../../simulation/SimulationEngine';
import { Sun, Moon, Camera, Tag, Trash2, Play } from 'lucide-react';

function LoadingFallback() {
  return (
    <Html center>
      <div style={{ color: '#64748b', fontSize: 12, fontFamily: 'monospace', fontWeight: 500 }}>
        Loading 3D CAD Scene...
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
  initialBgMode?: 'white' | 'dark';
}

export function DiscScene({ initialBgMode = 'white' }: DiscSceneProps) {
  const [bgMode, setBgMode] = useState<'white' | 'dark'>(initialBgMode);
  const isWhite = bgMode === 'white';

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

  const bgColor = isWhite ? '#ffffff' : '#0a0f1e';
  const floorColor = isWhite ? '#f8fafc' : '#0a0f1e';
  const gridColor1 = isWhite ? '#64748b' : '#1e293b';
  const gridColor2 = isWhite ? '#cbd5e1' : '#1e293b';

  const handleCameraChange = (preset: 'ISOMETRIC' | 'TOP' | 'FRONT' | 'SIDE' | 'CROSS_SECTION') => {
    setCameraPreset(preset);
    if (preset === 'CROSS_SECTION') {
      setCutawayView(true);
    }
  };

  return (
    <div style={{ width: '100%', height: '100%', position: 'relative', backgroundColor: bgColor, transition: 'background-color 0.3s ease' }}>
      {/* Top-Left Camera & Control Overlays */}
      <div style={{ position: 'absolute', top: 12, left: 12, zIndex: 10, display: 'flex', flexDirection: 'column', gap: '8px' }}>
        {/* Camera Preset Toolbar */}
        <div className="flex items-center gap-1 bg-panel-900/90 backdrop-blur p-1 rounded-md border border-panel-700 shadow-md">
          <Camera size={13} className="text-blue-400 ml-1 mr-0.5" />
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
              className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold transition-all ${
                cameraPreset === id
                  ? 'bg-blue-600 text-white shadow'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-panel-800'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {/* Labels & Tray Actions */}
        <div className="flex items-center gap-1.5">
          <button
            onClick={() => setShow3dLabels(!show3dLabels)}
            className={`flex items-center gap-1 px-2.5 py-1 rounded text-[10px] font-mono font-bold border transition-all ${
              show3dLabels
                ? 'bg-blue-950/80 border-blue-600 text-blue-300'
                : 'bg-panel-900/90 border-panel-700 text-slate-400 hover:text-slate-200'
            }`}
          >
            <Tag size={12} />
            <span>{show3dLabels ? 'HIDE LABELS' : 'SHOW LABELS'}</span>
          </button>

          {dispensedItemsInTray.length > 0 && (
            <button
              onClick={clearCollectionTray}
              className="flex items-center gap-1 px-2.5 py-1 rounded text-[10px] font-mono font-bold bg-purple-950/80 border border-purple-600 text-purple-300 hover:bg-purple-900 transition-all"
            >
              <Trash2 size={12} />
              <span>CLEAR TRAY ({dispensedItemsInTray.length})</span>
            </button>
          )}

          <button
            onClick={() => simulationEngine.runFullDemo()}
            disabled={isDemoRunning}
            className="flex items-center gap-1.5 px-3 py-1 rounded text-[10px] font-mono font-bold bg-green-600 hover:bg-green-500 text-white shadow-md transition-all disabled:opacity-50"
          >
            <Play size={12} />
            <span>{isDemoRunning ? 'DEMO RUNNING...' : 'RUN FULL DEMO'}</span>
          </button>
        </div>

        {/* Live Demo Progress Indicator */}
        {isDemoRunning && (
          <div className="bg-panel-900/95 border border-green-600/60 rounded-md p-2 w-64 shadow-lg flex flex-col gap-1">
            <div className="flex justify-between items-center text-[10px] font-mono text-green-400 font-bold">
              <span>{demoStatus}</span>
              <span>{demoProgress}%</span>
            </div>
            <div className="w-full bg-panel-800 rounded-full h-1.5 overflow-hidden border border-panel-700">
              <div
                className="bg-green-500 h-full transition-all duration-300"
                style={{ width: `${demoProgress}%` }}
              />
            </div>
          </div>
        )}
      </div>

      {/* Top-Right Background Toggle Button */}
      <div style={{ position: 'absolute', top: 12, right: 12, zIndex: 10 }}>
        <button
          onClick={() => setBgMode(isWhite ? 'dark' : 'white')}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            padding: '4px 10px',
            borderRadius: '6px',
            fontSize: '11px',
            fontFamily: 'monospace',
            fontWeight: 600,
            cursor: 'pointer',
            border: isWhite ? '1px solid #cbd5e1' : '1px solid #334155',
            backgroundColor: isWhite ? '#ffffff' : '#1e293b',
            color: isWhite ? '#0f172a' : '#f8fafc',
            boxShadow: '0 2px 6px rgba(0,0,0,0.15)',
            transition: 'all 0.2s ease',
          }}
          title="Toggle Simulation Background Mode"
        >
          {isWhite ? <Sun size={13} className="text-amber-500" /> : <Moon size={13} className="text-blue-400" />}
          <span>{isWhite ? 'White BG' : 'Dark BG'}</span>
        </button>
      </div>

      <ErrorBoundary
        fallback={
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', color: isWhite ? '#64748b' : '#94a3b8', fontSize: 14 }}>
            3D scene unavailable
          </div>
        }
      >
        <Canvas shadows gl={{ antialias: true }}>
          <color attach="background" args={[bgColor]} />
          <PerspectiveCamera makeDefault position={[0, 6, 10]} fov={45} />
          <CameraController />

          <ambientLight intensity={isWhite ? 0.85 : 0.4} />
          <directionalLight
            position={[5, 10, 5]}
            intensity={isWhite ? 1.4 : 1.2}
            castShadow
            shadow-mapSize={[1024, 1024]}
          />
          <pointLight position={[-5, 5, -5]} intensity={0.5} color="#3b82f6" />
          <Suspense fallback={<LoadingFallback />}>
            <DispenserAssembly3D isWhiteBg={isWhite} />
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -2.5, 0]} receiveShadow>
              <planeGeometry args={[30, 30]} />
              <meshStandardMaterial color={floorColor} roughness={0.8} metalness={0.1} />
            </mesh>
            <gridHelper args={[20, 20, gridColor1, gridColor2]} position={[0, -2.49, 0]} />
          </Suspense>
        </Canvas>
      </ErrorBoundary>
    </div>
  );
}
