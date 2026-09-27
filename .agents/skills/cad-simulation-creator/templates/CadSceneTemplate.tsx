import { Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import { CadAssemblyTemplate } from './CadAssemblyTemplate';

export interface CadSceneTemplateProps {
  currentAngle?: number;
  targetAngle?: number;
  explodedView?: number;
  cutawayView?: boolean;
  showLabels?: boolean;
  bgMode?: 'paper' | 'white' | 'dark';
}

function CadLoader() {
  return (
    <Html center>
      <div style={{
        background: '#ffffff',
        border: '1px solid #111111',
        padding: '6px 12px',
        fontFamily: 'monospace',
        fontSize: '11px',
        fontWeight: 'bold',
        textTransform: 'uppercase',
        letterSpacing: '0.08em',
        boxShadow: '2px 2px 0px #111111'
      }}>
        Initializing CAD Digital Twin...
      </div>
    </Html>
  );
}

export function CadSceneTemplate({
  currentAngle = 0,
  targetAngle = 0,
  explodedView = 0,
  cutawayView = false,
  showLabels = true,
  bgMode = 'paper',
}: CadSceneTemplateProps) {
  const isPaper = bgMode === 'paper';
  const isDark = bgMode === 'dark';

  const bgColor = isDark ? '#0b0f19' : isPaper ? '#f9f9f7' : '#ffffff';
  const gridColor1 = isDark ? '#38bdf8' : '#111111';
  const gridColor2 = isDark ? '#1e293b' : '#e5e5e0';

  return (
    <div style={{ width: '100%', height: '100%', minHeight: '450px', position: 'relative', background: bgColor }}>
      <Canvas
        shadows
        camera={{ position: [0, 6, 10], fov: 45 }}
        style={{ width: '100%', height: '100%' }}
      >
        <Suspense fallback={<CadLoader />}>
          {/* Lighting Rig */}
          <ambientLight intensity={0.7} />
          <directionalLight
            position={[8, 14, 8]}
            intensity={1.2}
            castShadow
            shadow-mapSize-width={2048}
            shadow-mapSize-height={2048}
            shadow-bias={-0.0001}
          />
          <directionalLight position={[-6, 4, -6]} intensity={0.4} />
          <pointLight position={[0, 8, 0]} intensity={0.5} distance={15} />

          {/* Assembly Digital Twin Model */}
          <CadAssemblyTemplate
            currentAngle={currentAngle}
            targetAngle={targetAngle}
            explodedView={explodedView}
            cutawayView={cutawayView}
            showLabels={showLabels}
          />

          {/* Ground Floor Grid */}
          <group position={[0, -2.4, 0]}>
            <gridHelper args={[24, 24, gridColor1, gridColor2]} position={[0, 0.01, 0]} />
          </group>
        </Suspense>
      </Canvas>
    </div>
  );
}
