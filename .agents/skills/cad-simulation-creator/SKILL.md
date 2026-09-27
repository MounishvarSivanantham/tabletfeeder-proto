---
name: cad-simulation-creator
description: Design, build, simulate, and inspect 3D CAD digital twin assemblies and mechatronic hardware mechanisms in web applications using Three.js and React Three Fiber. Use this skill whenever the user mentions 3D CAD modeling, digital twin, hardware simulation, rotary dispensers, carousel mechanisms, exploded views, cross-section or cutaway views, stepper motor kinematics, 3D printing tolerances, or mechatronics visualization in Three.js or React Three Fiber.
---

# CAD Simulation Creator

A comprehensive skill for engineering, simulating, and visualizing mechatronic hardware digital twins and 3D CAD assemblies in web applications using React Three Fiber (`@react-three/fiber`), `@react-three/drei`, and Three.js.

## Core Capabilities & Mental Model

A digital twin is more than a static 3D mesh. It is an interactive, physically grounded mechanical model synchronized with real or simulated control logic. In this architecture, hardware assemblies are structured around five foundational pillars:

1. **Parametric Layer Decomposition**: Deconstruct the physical mechanism into modular, logically separated physical sub-assemblies (fasteners, housing, rotor, singulator, actuators, sensors).
2. **Exploded View Kinematics**: Animate assembly layers along separation vectors with smooth interpolation (`lerp`) and dynamic 3D annotations to communicate assembly order and maintenance inspection.
3. **Cross-Section & Cutaway Geometries**: Expose internal mechanical cavities (e.g. drop chutes, singulation pockets, bearing races) using radial cutaway sweeps or clipping planes.
4. **Kinematic Actuation & Physics Sync**: Connect virtual motors (stepper/servo), sensors (IR photoelectric beams, Hall effect switches), and physics (gravity feeding, backlash) to a real-time state store (e.g. Zustand) or hardware telemetry stream (e.g. ESP32).
5. **Manufacturing Blueprint Realism**: Model realistic physical tolerances (e.g. ±0.20mm for FDM/SLA 3D printing), realistic PBR materials (PETG, PLA, anodized aluminum, acrylic, stainless steel), and gravity feed chute angles (>30°).

---

## 7-Layer Mechanical Assembly Pattern

When building a mechatronic digital twin (like the rotary tablet feeder prototype), structure the 3D model into 7 distinct physical layers:

```
[Layer 1: Transparent Lid / Cover]      <- Acrylic/polycarbonate dome with M3 hardware fasteners
       │
[Layer 2: Rotary Disc Carousel]         <- Radial storage columns (e.g., 10 slots @ 36° steps)
       │
[Layer 3: Single-Pocket Singulator]     <- Calibrated pocket capturing exactly ONE item (tablet/capsule)
       │
[Layer 4: Base Housing Chassis]         <- 3D printed PLA/PETG enclosure with internal drop funnel
       │
[Layer 5: Outlet Gate / Chute]          <- Narrow aperture (e.g., 12mm) with optical IR beam alignment
       │
[Layer 6: Dispensing Tray]              <- Collection basin with landed item physics and counter
       │
[Layer 7: Actuator Motor Assembly]      <- NEMA 17 stepper, motor bracket, drive shaft, and wiring
```

For full geometric parameters, PBR material definitions, and layer hierarchy, consult:
👉 [references/cad-digital-twin-architecture.md](references/cad-digital-twin-architecture.md)

---

## Implementation Workflow

Follow these steps when creating or modifying a 3D CAD hardware simulation:

### 1. Define the Hardware Specifications & Tolerances
- Identify the rotational or linear degrees of freedom (DOF).
- Determine step angle: $\theta_{\text{step}} = \frac{360^\circ}{N_{\text{slots}}}$ (e.g., 10 slots = 36° per indexing cycle).
- Define clearance tolerances: $0.2\text{mm} - 0.4\text{mm}$ clearance fit between rotor and stator to prevent binding in 3D-printed PETG/PLA.
- Verify gravity funnel slope: minimum $30^\circ$ to $45^\circ$ incline to prevent item bridging.
- Consult 👉 [references/kinematics-and-tolerances.md](references/kinematics-and-tolerances.md).

### 2. Construct the 3D Assembly Component
- Create a dedicated React Three Fiber component (e.g. `DispenserAssembly3D.tsx`).
- Use parametric procedural Three.js geometries (`cylinderGeometry`, `boxGeometry`, `torusGeometry`) or load lightweight GLTF/URDF assets.
- Implement layer offsets parameterized by an `explodedView` interpolation factor ($0.0 \le f_{\text{explode}} \le 1.0$):
  ```tsx
  const lidY = 1.35 + explodedView * 3.2;
  const rotorY = 0.85 + explodedView * 2.1;
  const pocketY = 0.35 + explodedView * 1.1;
  const trayY = -1.2 - explodedView * 0.9;
  const motorX = 2.2 + explodedView * 1.6;
  ```
- Implement cutaway visualization:
  - **Radial Sweep Cutaway**: `<cylinderGeometry args={[radiusTop, radiusBottom, height, 64, 1, false, 0, Math.PI * 1.5]} />` with `side={THREE.DoubleSide}` to show a $90^\circ$ cross-section cutaway.
  - **Clipping Planes**: Attach `clippingPlanes` to `WebGLRenderer` and PBR materials for planar slicing along arbitrary axes.

### 3. Bind Kinematics in the Render Loop (`useFrame`)
- Drive rotating components via smooth lerp interpolation:
  ```tsx
  useFrame(() => {
    if (!discRef.current) return;
    const targetRad = (motor.currentAngle * Math.PI) / 180;
    discRef.current.rotation.y = THREE.MathUtils.lerp(
      discRef.current.rotation.y,
      targetRad,
      0.12
    );
  });
  ```
- Calculate stepper target angle by slot index: $\theta_{\text{target}} = (\text{slot} - 1) \times 36^\circ$.
- Ensure sub-assemblies sharing the mechanical shaft (e.g. singulator pocket disc) mirror the rotor's rotation matrix.

### 4. Build the Scene Viewport & Camera Controller
- Wrap the assembly in a responsive `<Canvas>` with high pixel ratio and shadow maps.
- Provide multi-angle camera presets:
  - `ISOMETRIC`: Standard engineering perspective `[0, 6, 10]`
  - `TOP`: Overhead disc layout inspection `[0, 12, 0.01]`
  - `FRONT`: Mechanism vertical profile & tray alignment `[0, 0.5, 11]`
  - `SIDE`: Motor bracket & drive train linkage `[11, 0.5, 0]`
  - `CROSS_SECTION`: 45° angle focusing on chute cutaway `[5, 4, 7]`
- Add subtle blueprint floor grid (`gridHelper`) and paper mode/dark mode toggle.
- Consult 👉 [references/threejs-cad-patterns.md](references/threejs-cad-patterns.md).

### 5. Attach Interactive Annotations & State Overlays
- Use `<Html>` from `@react-three/drei` with `distanceFactor` to pin labels to 3D components (e.g., slot numbers, motor specs, IR beam status).
- Toggle label visibility based on camera distance or exploded view threshold (`explodedView > 0.2`).
- Include pointer-events isolation (`pointerEvents: 'none'`) on HUD overlays to prevent blocking OrbitControls.

---

## Starter Templates

Use the bundled production templates to accelerate development:
- **Assembly Template**: [templates/CadAssemblyTemplate.tsx](templates/CadAssemblyTemplate.tsx) — Ready-to-adapt 7-layer CAD mechanism with exploded view, cutaway geometry, and dynamic payloads.
- **Scene Template**: [templates/CadSceneTemplate.tsx](templates/CadSceneTemplate.tsx) — Viewport setup with OrbitControls, camera controller, blueprint lighting rig, and error handling.

---

## Common Traps & Best Practices

1. **Avoid Zero-Thickness Faces**: In 3D printed models, walls under $0.8\text{mm}$ will fail slicing. Keep minimum geometry thickness at scale $\ge 0.05$ units.
2. **DoubleSide for Cutaways**: When rendering partial geometries (`Math.PI * 1.5`), always specify `side={THREE.DoubleSide}` on the material, otherwise interior walls will be invisible backface-culled voids.
3. **Always Clean Up Animation Resources**: If spawning falling pill particles or sensor raycasts, manage them in a pooled array rather than instantiating dynamic React keys every tick.
4. **Decouple Motor Simulation from Frame Rate**: Never advance physics directly by delta-time without clamping. Use fixed tick steps in your simulation store to ensure deterministic behavior across 60Hz and 144Hz displays.
