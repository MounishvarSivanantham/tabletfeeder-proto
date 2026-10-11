# Integrated Mobile Control Mode

The phone interface is part of the existing Tablet Feeder application. It does not start a second simulation. The desktop browser remains the host for the existing simulation engine; the backend WebSocket relay carries commands and the latest state to connected mobile or viewer browsers.

## Operator Flow

### Step 1: Start the existing application

From the project root:

```powershell
npm run dev
```

The desktop application opens at `http://localhost:5173` and the API runs at `http://localhost:3001`.

### Step 2: Open the simulator

Open `http://localhost:5173/simulator` on the host computer. Keep this browser open because it owns the live simulation engine.

### Step 3: Open Mobile Control

Select **MOBILE CONTROL** in the existing desktop header. The dialog discovers an available LAN IPv4 address and creates a QR code for `/simulator/mobile`.

### Step 4: Connect the phone

Scan the QR code from a phone on the same network. The phone opens the integrated mobile route and connects to the existing backend control channel. A phone must not use `localhost`; the QR code uses the host computer's LAN address.

### Step 5: Configure the run

Set the target quantity, feeding speed, and dispensing interval on the phone. Each change is sent to the desktop host and appears in its shared Zustand simulation settings.

### Step 6: Start the machine

Press **START**. The phone sends `simulation:start`; the desktop engine receives it and starts. The host publishes snapshots containing machine state, counts, motor position, sensors, settings, and recent events.

### Step 7: Monitor the live run

Use the phone to monitor:

- Machine state and connection status
- Dispensed, rejected, and remaining counts
- Target, speed, and interval
- Active carousel slot and rotation angle
- Tablet, slot, home, and jam sensor states
- Recent host events

The page updates without a refresh. The compact view intentionally avoids duplicating the heavy desktop 3D viewport.

### Step 8: Pause, change, and resume

Press **PAUSE** to stop the host animation loop, change the interval or speed, then press **START** again to resume the existing engine. Desktop changes are published back to every connected mobile view.

### Step 9: Stop safely

Press **STOP** for a normal stop. Press **EMERGENCY STOP** only when the simulated machine must halt immediately; confirm the dialog before the command is sent.

### Step 10: Recover a connection

If the phone disconnects, the host simulation continues. The mobile screen shows `CONNECTION LOST`, retries automatically, and restores the latest snapshot after reconnecting.

## Control Channel

The backend exposes one WebSocket endpoint:

```text
ws://<host>:3001/ws/control
```

The desktop client is the only client allowed to publish `simulation:state`. Mobile clients send commands, and the backend broadcasts them to the desktop client. Supported command events are:

```text
simulation:start
simulation:pause
simulation:resume
simulation:stop
simulation:emergency-stop
simulation:reset
parameter:speed
parameter:interval
parameter:target
```

This keeps one engine, one counter, one settings object, and one event stream. Multiple mobile browsers can monitor, while only clients identified as `mobile` can send control messages in the current relay.

## Reference Diagrams

The two supplied diagrams describe the simulation block flow and execution flow. They were provided as chat attachments and are not currently available as files in the workspace, so no duplicate or placeholder image has been committed. When the source image files are available locally, place them under `docs/assets/` and link them here without changing the application architecture.

## Verification Checklist

- Start the root development command.
- Open `/simulator` on the host.
- Confirm the desktop **MOBILE CONTROL** dialog resolves a LAN URL.
- Open `/simulator/mobile` from a second browser or phone.
- Confirm `CONNECTED` and live state appear.
- Press mobile **START**, **PAUSE**, **STOP**, and confirmed **EMERGENCY STOP**.
- Change target, speed, and interval and confirm the host state changes.
- Stop or refresh the phone and confirm the host continues running.
- Reconnect and confirm the latest state is restored.