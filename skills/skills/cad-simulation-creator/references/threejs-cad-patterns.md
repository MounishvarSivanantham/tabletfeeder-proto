# Three.js & React Three Fiber CAD Patterns

This reference provides production patterns for rendering engineering CAD models, digital twin viewports, lighting rigs, OrbitControls, and Drei HTML annotations in React Three Fiber.

---

## 1. Professional CAD Lighting Rig

Engineering CAD models require clear definition of planar facets, chamfers, and surface textures without harsh overblown highlights or pitch-black crevices.

```tsx
export function CadLightingRig({ isWhiteBg = false }: { isWhiteBg?: boolean }) {
  return (
    <>
      {/* 1. Base Ambient Light for shadow fill */}
      <ambientLight intensity={isWhiteBg ? 0.8 : 0.6} />

      {/* 2. Key Sun Directional Light (Casts crisp CAD shadows) */}
      <directionalLight
        position={[8, 14, 8]}
        intensity={1.2}
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-near={0.5}
        shadow-camera-far={35}
        shadow-camera-left={-8}
        shadow-camera-right={8}
        shadow-camera-top={8}
        shadow-camera-bottom={-8}
        shadow-bias={-0.0001}
      />

      {/* 3. Soft Opposite Fill Light (Eliminates pitch black undercuts) */}
      <directionalLight position={[-6, 4, -6]} intensity={0.4} />

      {/* 4. Top Down Accent Light for disc cavity readability */}
      <pointLight position={[0, 8, 0]} intensity={0.5} distance={15} decay={2} />

      {/* 5. Chute & Exit Aperture Spotlight */}
      <spotLight
        position={[0, 4, 3.5]}
        target-position={[0, 0, 2.5]}
        intensity={0.8}
        angle={0.4}
        penumbra={0.5}
      />
    </>
  );
}
```

---

## 2. Multi-Angle Camera Controller

Implement standard CAD orthographic/isometric perspective presets (`ISOMETRIC`, `TOP`, `FRONT`, `SIDE`, `CROSS_SECTION`).

```tsx
import { useEffect, useRef } from 'react';
import { useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';

export type CameraPreset = 'ISOMETRIC' | 'TOP' | 'FRONT' | 'SIDE' | 'CROSS_SECTION';

export function CameraController({ preset }: { preset: CameraPreset }) {
  const { camera } = useThree();
  const controlsRef = useRef<OrbitControlsImpl>(null);

  useEffect(() => {
    let targetPos: [number, number, number] = [0, 6, 10];
    switch (preset) {
      case 'TOP':
        targetPos = [0, 12, 0.01]; // Slight Z offset avoids Gimbal lock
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
    controlsRef.current?.target.set(0, 0, 0);
    controlsRef.current?.update();
  }, [preset, camera]);

  return (
    <OrbitControls
      ref={controlsRef}
      enableDamping
      dampingFactor={0.05}
      minDistance={3}
      maxDistance={25}
      maxPolarAngle={Math.PI / 1.7} // Prevents looking up from under the floor
    />
  );
}
```

---

## 3. Engineering Blueprint Ground Grid

Combine a subtle background floor with a dual-tone coordinate grid:

```tsx
export function BlueprintFloor({ mode = 'paper' }: { mode: 'paper' | 'white' | 'dark' }) {
  const isPaper = mode === 'paper';
  const isDark = mode === 'dark';

  const floorColor = isDark ? '#0b0f19' : isPaper ? '#f5f5f0' : '#fafafa';
  const gridPrimary = isDark ? '#38bdf8' : '#111111';
  const gridSecondary = isDark ? '#1e293b' : '#e5e5e0';

  return (
    <group position={[0, -2.5, 0]}>
      {/* Shadow-receiving plane */}
      <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[50, 50]} />
        <meshStandardMaterial color={floorColor} roughness={0.9} metalness={0.1} />
      </mesh>

      {/* Primary & Secondary Grid lines */}
      <gridHelper args={[30, 30, gridPrimary, gridSecondary]} position={[0, 0.01, 0]} />
    </group>
  );
}
```

---

## 4. 3D HTML Callout Annotations (`@react-three/drei`)

Use Drei's `<Html>` component with appropriate style guards:

```tsx
import { Html } from '@react-three/drei';

export function CadAnnotation({
  position,
  label,
  value,
  color = '#2563eb'
}: {
  position: [number, number, number];
  label: string;
  value?: string;
  color?: string;
}) {
  return (
    <Html position={position} center distanceFactor={8} style={{ pointerEvents: 'none' }}>
      <div style={{
        fontFamily: 'ui-monospace, SFMono-Regular, monospace',
        fontSize: '10px',
        fontWeight: 'bold',
        textTransform: 'uppercase',
        letterSpacing: '0.05em',
        padding: '2px 6px',
        borderRadius: '3px',
        backgroundColor: '#0f172a',
        color: '#f8fafc',
        border: `1px solid ${color}`,
        boxShadow: '0 2px 6px rgba(0,0,0,0.3)',
        whiteSpace: 'nowrap',
        display: 'flex',
        alignItems: 'center',
        gap: '4px'
      }}>
        <span style={{ color }}>●</span>
        <span>{label}</span>
        {value && <span style={{ opacity: 0.75 }}>[{value}]</span>}
      </div>
    </Html>
  );
}
```

### Performance Golden Rules:
1. **Never Allocate in `useFrame`**: Do not write `new THREE.Vector3()` or `new THREE.Color()` inside a frame loop. Preallocate temporary objects in component or module scope.
2. **`pointerEvents: 'none'`**: Always apply `pointerEvents: 'none'` to HTML elements inside 3D scenes so mouse drag events pass cleanly through to `OrbitControls`.
3. **DoubleSide on Sliced Meshes**: Use `side={THREE.DoubleSide}` on any geometry that is truncated or clipped (e.g. cutaways), otherwise internal backfaces will be culled and appear invisible.
