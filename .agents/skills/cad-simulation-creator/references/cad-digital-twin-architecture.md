# CAD Digital Twin Mechanical Architecture

This reference details the physical design, layer decomposition, PBR material formulas, and exploded/cutaway math for creating mechanical digital twins in Three.js and React Three Fiber.

---

## 1. 7-Layer Mechanical Decomposition

When modeling mechatronic hardware (such as the rotary disc tablet dispenser), decompose the physical mechanism into 7 distinct functional layers.

```
       ▲  +Y (Separation Vector)
       │
   [ Layer 1: Transparent Cover / Acrylic Lid ]     (Offset: +3.2 * explode)
   [ Layer 2: Rotary Carousel / Storage Disc ]      (Offset: +2.1 * explode)
   [ Layer 3: Single-Pocket Singulator Disc ]       (Offset: +1.1 * explode)
   [ Layer 4: Base Housing Chassis & Funnel ]       (Offset: 0.0, Static datum)
   [ Layer 5: Outlet Aperture Gate (12mm) ]         (Offset: Front Z axis)
   [ Layer 6: Collection Tray Basin ]               (Offset: -0.9 * explode, -Y)
   [ Layer 7: Actuator Drive (NEMA 17 Stepper) ]   (Offset: +1.6 * explode, +X)
```

### Layer 1: Transparent Cover (Lid)
- **Role**: Dust protection, pill retention, visual inspection of stock levels.
- **Components**:
  - Main Dome: `cylinderGeometry args={[2.7, 2.7, 0.4, 64]}`
  - Edge Ring Trim: `torusGeometry args={[2.7, 0.04, 16, 64]}`
  - Center Stainless Hub Screw & Washer: Dual cylinders with high metalness.
  - Perimeter Fasteners: 6x M3 socket screws placed at $r = 2.5$ using radial polar coordinates:
    $x = \sin\left(\frac{2\pi i}{6}\right) \times 2.5$, $z = \cos\left(\frac{2\pi i}{6}\right) \times 2.5$.
- **Material**: Optical clear acrylic/polycarbonate.
  ```tsx
  <meshStandardMaterial
    color="#ffffff"
    transparent
    opacity={0.3}
    roughness={0.05}
    metalness={0.1}
  />
  ```

### Layer 2: Rotary Disc Carousel (Storage Rotor)
- **Role**: Holds bulk medication separated into discrete radial columns.
- **Components**:
  - Rotor Body: `cylinderGeometry args={[2.55, 2.55, 0.25, 64]}`
  - Center Drive Hub: `cylinderGeometry args={[0.4, 0.4, 0.3, 32]}`
  - Radial Divider Walls: 10 walls oriented at $\theta_i = \frac{2\pi i}{10}$.
    Each wall: `boxGeometry args={[0.05, 0.28, 1.1]}`, rotated by `[0, -angle, 0]`.
  - Dynamic Payload Items: Positioned at $r = 2.0$:
    - **Round Tablet**: `cylinderGeometry args={[0.22, 0.22, 0.12, 24]}`
    - **Oblong Capsule**: Dual half-cylinders with spherical end caps (`sphereGeometry args={[0.1, 16, 16]}`) in contrasting two-tone colors (e.g. blue/white).
- **Material**: Opaque PETG/PLA.
  ```tsx
  <meshStandardMaterial color="#1e293b" roughness={0.3} metalness={0.6} />
  ```

### Layer 3: Single-Pocket Singulator Disc
- **Role**: Ensures exact singulation—captures strictly 1 tablet or capsule from the active column and isolates it from the bulk hopper to prevent double-feeding.
- **Components**:
  - Disc Plate: `cylinderGeometry args={[2.55, 2.55, 0.15, 64]}`
  - Pocket Recess: Recessed pocket at slot position 1 ($r = 2.0, z = 2.0$).
    Dimensions: `boxGeometry args={[0.5, 0.14, 0.5]}` for tablets, `[0.6, 0.16, 0.35]` for capsules.
  - Highlighting: Highlighted in amber/gold (`#eab308`) to illustrate mechanical capture in digital twin walkthroughs.

### Layer 4: Base Housing (Chassis)
- **Role**: Structural foundation, mounts motor, encloses chute, provides bearing surfaces.
- **Components**:
  - Outer Cylindrical Shell: `cylinderGeometry args={[2.8, 2.9, 1.0, 64]}`
  - Internal Drop Funnel Chute: Angled box/chute aligned at $30^\circ$ pitch leading toward the exit gate:
    `<mesh position={[0, -0.2, 2.1]} rotation={[Math.PI / 6, 0, 0]}>`
    `<boxGeometry args={[0.6, 0.4, 0.8]} />`
- **Cutaway Mode**:
  When cutaway is enabled, render a $270^\circ$ partial cylinder with open cross-section:
  `<cylinderGeometry args={[2.8, 2.9, 1.0, 64, 1, false, 0, Math.PI * 1.5]} />` with `side={THREE.DoubleSide}`.

### Layer 5: Outlet Aperture Gate (12mm)
- **Role**: Precision exit channel calibrated to medicine dimensions.
- **Components**:
  - Aperture Channel Block: `boxGeometry args={[0.6, 0.6, 0.4]}`
  - Optical IR Sensor Alignment: Dual LED indicators (Emitter: red/amber, Receiver: phototransistor) flanking the chute walls.
  - IR Beam Visualization: Semi-transparent red cylinder connecting the optical axis:
    `<cylinderGeometry args={[0.02, 0.02, 0.5, 8]} />` with `emissive="#ef4444"` and pulsing opacity during item drop.

### Layer 6: Dispensing Tray (Basin)
- **Role**: Safe collection basin for dispensed units with soft landing bevel.
- **Components**:
  - Outer Basin: `boxGeometry args={[0.9, 0.35, 1.0]}`
  - Inner Recess: `boxGeometry args={[0.75, 0.28, 0.85]}`
  - Landed Units: Array of dispensed items positioned with subtle pseudo-random jitter $(\pm 0.1)$ on X/Z coordinates to mimic real gravity settlement.

### Layer 7: Actuator Motor (NEMA 17 Stepper)
- **Role**: Precise closed-loop or microstepped rotational positioning.
- **Components**:
  - Front & Rear Aluminum Endplates: `boxGeometry args={[1.2, 0.1, 1.2]}` in natural brushed metal (`#94a3b8`, metalness 0.9, roughness 0.3).
  - Stator Lamination Stack: `boxGeometry args={[1.18, 0.7, 1.18]}` in powder-coated black (`#1e293b`).
  - Ground Steel Shaft: `cylinderGeometry args={[0.08, 0.08, 0.6, 16]}` (`#cbd5e1`, metalness 0.95, roughness 0.1).
  - JST-XH 4-Pin Electrical Connector: Molded green terminal block (`#16a34a`) with stepper lead harness.

---

## 2. Exploded View Kinematic Formulation

The exploded view separates parts along their assembly and withdrawal axes. This must be a smooth continuous interpolation function of an `explodedView` parameter $e \in [0, 1]$:

$$\vec{P}_{\text{layer}}(e) = \vec{P}_{\text{assembled}} + e \cdot \vec{V}_{\text{explode}}$$

Where:
- $\vec{V}_{\text{Lid}} = [0, 3.2, 0]$
- $\vec{V}_{\text{Rotor}} = [0, 2.1, 0]$
- $\vec{V}_{\text{Pocket}} = [0, 1.1, 0]$
- $\vec{V}_{\text{Chassis}} = [0, 0.0, 0]$ (Datum anchor)
- $\vec{V}_{\text{Tray}} = [0, -0.9, 0]$
- $\vec{V}_{\text{Motor}} = [1.6, 0.0, 0]$ (Radial horizontal draw)

### Callout Badges
When $e > 0.2$, render floating `<Html>` annotation tags over each layer positioned at the expanded centroid $\vec{P}_{\text{layer}}(e) + [0, 0.6, 0]$:
```tsx
{explodedView > 0.2 && (
  <Html position={[0, 0.6, 0]} center style={{ pointerEvents: 'none' }}>
    <div className="cad-annotation-badge">
      LAYER 2: ROTARY DISC (10 SLOTS - 36° STEP)
    </div>
  </Html>
)}
```

---

## 3. PBR Material Palette for Engineering CAD

| Material Name | Base Color | Roughness | Metalness | Special Properties |
|---|---|---|---|---|
| **Acrylic / Polycarbonate** | `#ffffff` | 0.05 | 0.10 | `transparent: true`, `opacity: 0.30` |
| **Black PETG / PLA** | `#1e293b` | 0.45 | 0.40 | Standard 3D printed matte chassis |
| **Structural Blue PETG** | `#1d4ed8` | 0.35 | 0.50 | Rotary components |
| **Singulator Amber Accent**| `#eab308` | 0.30 | 0.50 | Highlighting selector mechanism |
| **Brushed Aluminum** | `#94a3b8` | 0.25 | 0.90 | NEMA 17 motor endcaps |
| **Polished Stainless Steel** | `#cbd5e1` | 0.10 | 0.95 | Motor shaft & fasteners |
| **Pharmaceutical Tablet** | `#ffffff` | 0.20 | 0.10 | Hard pressed white pill |
| **Gelatin Capsule (Blue)** | `#2563eb` | 0.20 | 0.10 | High-gloss gelatin half |
| **PCB / Terminal Block** | `#16a34a` | 0.40 | 0.00 | Molded flame-retardant PA66 |
