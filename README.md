# HILLGUARD – Two-Wheeler Emergency Monitoring Command Center

> **"Every Second Matters. Every Location Counts."**  
> Smart Accident Detection & Emergency Alert System designed exclusively for **two-wheelers** (motorcycles & scooters) on hill-station roads.  
> Demonstration Sector: **Kodaikanal Hill Station, Tamil Nadu, India** (Elevation 2,133m).

---

## 1. Project Purpose & System Overview

**HILLGUARD** is a centralized emergency monitoring CAD (Computer-Aided Dispatch) dashboard operated by:
- Hospital emergency departments & trauma centers
- Police stations & Ghat road checkposts
- Fire & mountain rescue stations
- Hill-station emergency response control rooms

This dashboard monitors **multiple two-wheeler vehicles** (motorcycles and scooters) equipped with on-board HILLGUARD crash-detection units traveling on hill-station ghat roads.

When an accident occurs:
1. The on-board two-wheeler device detects the high-G impact / rollover tilt.
2. GPS coordinates (Latitude, Longitude, Altitude) are embedded in the distress packet.
3. The alert is broadcast to the central HILLGUARD base receiver.
4. The dashboard displays the emergency alert and pinpoints the exact accident location on the map.
5. The operator clicks the vehicle marker, views its telemetry, acknowledges the alert, and coordinates response.

---

## 2. Visual Design Identity

- **Realistic Emergency Operations Interface**: Minimalist, functional, and authoritative CAD styling.
- **Light Google Maps Interface**: Crisp road visibility, hill-station topography, landmarks, and satellite/terrain switching.
- **Dark Navy / Charcoal Navigation Sidebar** (`#0F172A`): High contrast and clean hierarchy.
- **White Content Panels** (`#FFFFFF`): Subtle borders (`#E2E8F0`), slate typography, no glowing sci-fi neon or excessive gradients.
- **Status Indicator Colors**:
  - **Red** (`#DC2626`): Accident detected (Critical).
  - **Orange** (`#D97706`): Warning (High tilt / severe braking).
  - **Green** (`#16A34A`): Normal operating two-wheeler.

---

## 3. Map & Interaction Architecture

### Overall Map View
- Centered on Kodaikanal, Tamil Nadu (`10.2381° N, 77.4892° E`) at zoom level 13.
- Displays all monitored two-wheelers simultaneously using motorcycle/scooter SVG pins:
  - `HG-BIKE-001` (Royal Enfield Himalayan - Normal - Green)
  - `HG-BIKE-002` (Yamaha FZ-S V4 - Warning: 44° lean - Orange)
  - `HG-BIKE-003` (KTM 390 Adventure - Accident: 4.8G at Hairpin #7 - Red)
  - `HG-BIKE-004` (TVS Jupiter 125 Scooter - Normal - Green)
  - `HG-BIKE-005` (Bajaj Pulsar NS200 - Normal - Green)
  - `HG-BIKE-006` (Hero XPulse 200 - Normal - Green)
  - `HG-BIKE-007` (Ather 450X Scooter - Warning: Sudden deceleration - Orange)
- Displays emergency base stations (Govt Hospital, Town Police, Mountain Rescue, Ghat Checkpost).

### Individual Vehicle Selection & Zoom-In
When an operator clicks any motorcycle marker or alert item:
1. The system identifies the selected two-wheeler.
2. The map **smoothly zooms in to level 17** and centers directly on the vehicle's exact GPS coordinates.
3. The marker is highlighted with an active focus badge.
4. The **compact white Information Panel** opens on the right side showing:
   - Vehicle ID & Type (Two-wheeler)
   - GPS Latitude & Longitude (5-decimal precision)
   - Current Status & Accident Detection Status
   - Impact Severity & Incident ID (`HG-2026-024`)
   - Last Received Alert Time
   - Speed, Battery, and Rider Contact details
5. The **"Back to Overall Map"** button smoothly zooms back out to level 13, hides the side panel, and displays all vehicles.

---

## 4. Google Maps JavaScript API Configuration

The dashboard integrates the Google Maps JavaScript API and reads the key from:
```
VITE_GOOGLE_MAPS_API_KEY
```

### Setting the Key:
- **Option 1**: Enter the key in the application's top bar by clicking **"⚙ Google Maps API Key"**.
- **Option 2**: Provide `VITE_GOOGLE_MAPS_API_KEY` in `localStorage` or `window.ENV`.

*(If run offline or without an API key, the system seamlessly runs the high-fidelity Light Map engine so all zooming, markers, and selection features work out-of-the-box).*

---

## 5. Sample Data Structure

All two-wheeler records are maintained in a dedicated separate file:
[`js/vehicles.js`](file:///d:/hillguard/js/vehicles.js)

This makes it easy to integrate live GPS data streams or ESP32 MQTT/LoRa telemetry in the future.

---

## 6. How to Run Locally

### Option 1: Python Server
```powershell
python server.py
```
Or double-click `start.bat`. Open your browser at:
`http://localhost:8080`

### Option 2: Direct File Open
Open `index.html` directly in any web browser.
