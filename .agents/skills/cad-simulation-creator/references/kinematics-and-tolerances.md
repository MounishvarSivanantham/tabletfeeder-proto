# Kinematics, Actuation & Engineering Tolerances

This guide provides mechanical formulas, motor kinematics, sensor timing models, and 3D printing tolerance standards for mechatronic CAD simulations.

---

## 1. Stepper Motor Kinematics

### Fundamental Stepper Specs (NEMA 17)
- **Base Step Angle**: $\alpha_{\text{step}} = 1.8^\circ$
- **Full Steps per Revolution**: $S_{\text{full}} = \frac{360^\circ}{1.8^\circ} = 200\text{ steps/rev}$
- **Microstepping Ratio**: $M = 16$ (standard A4988 / TMC2209 driver setting)
- **Total Pulses per Revolution**:
  $$S_{\text{total}} = S_{\text{full}} \times M = 200 \times 16 = 3200\text{ microsteps/rev}$$
- **Angular Resolution**:
  $$\delta_\theta = \frac{360^\circ}{3200} = 0.1125^\circ \text{ per microstep}$$

### Rotary Indexing Math
For an $N$-slot carousel (e.g. $N = 10$ compartments):
- **Angular Pitch per Slot**:
  $$\Delta \theta = \frac{360^\circ}{N} = \frac{360^\circ}{10} = 36.0^\circ$$
- **Target Angle for Slot Index $k \in \{1, \dots, N\}$**:
  $$\theta_k = ((k - 1) \times \Delta \theta) \pmod{360^\circ}$$
- **Microsteps per Slot Advance**:
  $$S_{\text{slot}} = \frac{3200}{10} = 320\text{ microsteps}$$

### Smooth Angular Lerping in Three.js
In the render loop (`useFrame`), lerp the current rotation toward the motor target:
```tsx
useFrame((state, delta) => {
  if (!rotorRef.current) return;
  const targetRad = (motor.currentAngle * Math.PI) / 180;
  
  // Exponential decay lerp independent of frame rate
  const factor = 1.0 - Math.exp(-12 * delta);
  rotorRef.current.rotation.y = THREE.MathUtils.lerp(
    rotorRef.current.rotation.y,
    targetRad,
    factor
  );
});
```

---

## 2. Gravity Drop Dynamics & Optical Sensor Timing

### Freefall Kinematics
When a tablet drops through the exit aperture into the collection tray:
- **Fall Height**: $h = 45\text{ mm} = 0.045\text{ m}$
- **Gravitational Acceleration**: $g = 9.81\text{ m/s}^2$
- **Impact Velocity**:
  $$v = \sqrt{2gh} = \sqrt{2 \times 9.81 \times 0.045} \approx 0.94\text{ m/s}$$
- **Fall Duration**:
  $$t_{\text{drop}} = \sqrt{\frac{2h}{g}} = \sqrt{\frac{2 \times 0.045}{9.81}} \approx 95.8\text{ ms}$$

### Optical IR Sensor Beam Break Duration
The photo-interrupter detects the tablet as it crosses the optical beam:
- **Tablet Diameter / Length**: $d = 10\text{ mm} = 0.010\text{ m}$
- **Sensor Elevation**: Placed at $h_{\text{sensor}} = 20\text{ mm}$ below the pocket gate.
- **Velocity at Sensor**:
  $$v_{\text{sensor}} = \sqrt{2 \times 9.81 \times 0.020} \approx 0.626\text{ m/s}$$
- **Beam Occlusion Time Window**:
  $$\Delta t_{\text{pulse}} = \frac{d}{v_{\text{sensor}}} = \frac{0.010}{0.626} \approx 16.0\text{ ms}$$

In the simulation engine, simulate this pulse by setting `sensorState.tabletDetected = 'DETECTED'` for $20\text{ms} - 50\text{ms}$ upon reaching Step 5 (Discharge), then returning to `NOT_DETECTED`.

---

## 3. 3D Printing Tolerance Register (PLA / PETG)

When designing CAD models intended for digital twin simulation and physical additive manufacturing:

| Dimension / Feature | Nominal | Fit Class | CAD Clearance | Physical Reality |
|---|---|---|---|---|
| **Disc Rotor OD** | $120.0\text{ mm}$ | Loose Running | $+0.40\text{ mm}$ radial gap | Prevents binding from thermal expansion or seam blobs |
| **Shaft Coupling** | $5.0\text{ mm}$ (D-Shaft) | Transition Fit | $+0.10\text{ mm}$ flat tolerance | Tight fit with M3 grub screw clamping |
| **Pill Pocket Recess** | $10.0\text{ mm} \times 6.0\text{ mm}$ | Clearance | $+0.30\text{ mm}$ | Permits smooth gravitational slide without cocking |
| **Exit Aperture** | $12.0\text{ mm}$ | Non-Contact Chute | $+2.0\text{ mm}$ safety margin | Zero probability of wedging |
| **Wall Thickness** | $\ge 1.6\text{ mm}$ | Structural | 4 perimeters @ 0.4mm nozzle | Rigidity against motor torque deflection |
| **Funnel Angle** | $35^\circ - 45^\circ$ | Gravity Slide | Self-clearing slope | Exceeds coefficient of friction ($\mu_s \approx 0.25$) |

---

## 4. Dispensing State Machine (6-Step Sequence)

In the mechatronic controller, the dispensing cycle progresses through 6 deterministic states:

```
[Step 1: IDLE / FILL]   -> Storage pocket positioned under hopper
         │
[Step 2: CAPTURE]       -> Exactly 1 tablet drops into single pocket
         │
[Step 3: INDEX ROTATE]  -> Stepper advances 36° toward discharge gate
         │
[Step 4: ALIGN CHUTE]   -> Pocket precisely coincides with 12mm exit aperture
         │
[Step 5: DISCHARGE]     -> Tablet falls via gravity; trips IR optical beam
         │
[Step 6: VERIFY & LOG]  -> Drop acknowledged; dose ledger updated; motor holds
```
