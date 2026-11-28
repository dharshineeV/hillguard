# HILLGUARD – Two-Wheeler Emergency Accident Detection & CAD Command System
## Comprehensive Technical Project Documentation & System Architecture Manual

---

## 1. Executive Summary & Project Purpose

### 1.1 The Problem
Two-wheeler riders (motorcycles and scooters) face severe fatality rates worldwide, particularly in hilly terrains and ghat sectors (such as mountain passes and hill-station routes). Critical vulnerabilities include:
- **Blind Hairpin Curves & Remote Valleys**: Accidents frequently throw vehicles off steep road edges into ravines where victims remain hidden from sight.
- **Cellular Dead Zones**: Mountain topography and ghat roads often suffer from intermittent or nonexistent 4G/5G mobile network coverage, preventing injured riders or their mobile phones from placing emergency SOS calls.
- **Delayed Trauma Response (The "Golden Hour")**: Without automatic crash reporting and accurate GPS tracking, emergency medical services (EMS), police, and trauma teams are only notified hours later when spotted by passing travelers.

### 1.2 The HILLGUARD Solution
**HILLGUARD** is an autonomous, end-to-end emergency accident detection and Computer-Aided Dispatch (CAD) system engineered specifically for two-wheelers. It operates independent of cellular networks by utilizing long-range sub-gigahertz **LoRa (Long Range) 433 MHz radio telemetry**.

The system detects high-$G$ collisions and rollover/tilt events instantly, extracts precise GPS satellite coordinates, and broadcasts an emergency distress packet over a 1–3 km radius to a centralized control room base station. The base station automatically plots the incident on an authoritative web-based CAD dashboard, rings an emergency siren, identifies the registered rider and contact details, and highlights the nearest hospital for immediate dispatch.

---

## 2. Complete System Architecture

The HILLGUARD ecosystem is structured across three functional tiers:

```mermaid
flowchart TD
    subgraph TIER1["Tier 1: On-Board Two-Wheeler Transmitter Node"]
        MPU["MPU-6050 IMU<br/>(Impact & Tilt Detection)"] -->|I2C: GPIO 21, 22| ESP_TX["ESP32 DevKit v1<br/>(Transmitter Microcontroller)"]
        GPS["NEO-6M GPS Module<br/>(Satellite Fix & Speed)"] -->|UART2: GPIO 16, 17| ESP_TX
        TOUCH["Touch Cancel Sensor<br/>(GPIO 4 Wire)"] -->|Capacitive Touch| ESP_TX
        ESP_TX -->|PWM: GPIO 25| BUZZ["Active Piezo Buzzer<br/>(5s Warning Siren)"]
        ESP_TX -->|SPI: GPIO 5, 14, 2, 18, 19, 23| LORA_TX["SX1278 / SX1268 LoRa Transceiver<br/>(433 MHz, +17 dBm, SF10)"]
    end

    subgraph WIRELESS["Sub-GHz Wireless LoRa RF Link"]
        LORA_TX ==>|"433 MHz LoRa Packet (1-3 km Range)<br/>ACC,VH123,Lat,Lon,Fix,Impact,Tilt,Speed,Rider,Phone,Reg"| LORA_RX["SX1278 LoRa Receiver<br/>(Central Base Gateway Antenna)"]
    end

    subgraph TIER2["Tier 2: Control Room Base Gateway Station"]
        LORA_RX -->|SPI: GPIO 5, 14, 26, 18, 19, 23| ESP_RX["ESP32 DevKit v1<br/>(Base Station Gateway)"]
        ESP_RX -->|"USB Serial (115200 Baud)<br/>Appends Signal RSSI"| BRIDGE["Python Serial Bridge & Flask API<br/>(server.py)"]
    end

    subgraph TIER3["Tier 3: Emergency CAD Monitoring Command Center"]
        BRIDGE -->|Local REST API & Polling Engine| CAD["HILLGUARD CAD Web Application<br/>(HTML5 / CSS3 / ES6 / Leaflet / Google Maps)"]
        CAD --> UI1["Live Sector Map<br/>(Thiruparankundram, Madurai)"]
        CAD --> UI2["Vehicle Telemetry Panel<br/>(Ajay | +91 94420 12345 | TN-57-VEH01)"]
        CAD --> UI3["Audio Emergency Siren Synthesizer<br/>(Web Audio API)"]
        CAD --> UI4["Nearest Trauma Center Dispatch<br/>(Thiruparankundram Govt Hospital)"]
    end
```

---

## 3. Hardware Components & Technical Specifications

| Component | Model / Chipset | Role in HILLGUARD | Key Technical Specifications |
| :--- | :--- | :--- | :--- |
| **Microcontroller (Tx & Rx)** | **ESP32 DevKit v1 (30-pin)** | Main embedded controller | Dual-Core Tensilica LX6 @ 240 MHz, 520 KB SRAM, 4 MB Flash, Hardware SPI, HardwareSerial2, I2C, 3.3V logic. |
| **RF Transceiver Module** | **Semtech SX1278 (Ra-02) / SX1268** | Long-range radio link | 433.0 MHz carrier frequency, Chirp Spread Spectrum (CSS), Spreading Factor SF10, 125 kHz Bandwidth, +17 dBm Tx power, -139 dBm Rx sensitivity, 1–3 km urban/hill range. |
| **Inertial Measurement Unit** | **InvenSense MPU-6050** | Crash & tilt sensing | 6-DOF (3-axis gyroscope + 3-axis accelerometer), I2C interface (`0x68`), configured at $\pm 8g$ range, computes dynamic tilt angle via trigonometry and vector impact magnitude. |
| **Satellite Positioning** | **u-blox NEO-6M GPS** | Geographic locator | 50-channel engine, 2.5m horizontal accuracy, UART NMEA output (9600 baud, 1Hz update), active ceramic patch antenna with backup battery for warm ephemeris lock. |
| **Local Alert Annunciator** | **5V Active Piezo Buzzer** | Driver grace-period buzzer | 85 dB @ 10cm, operated via NPN transistor / direct GPIO 25, sounds countdown warning before RF broadcast. |
| **False-Alarm Disarm** | **ESP32 Capacitive Touch Pin** | Cancellation switch | Uses internal capacitive charge controller on GPIO 4; reading drops below threshold (30) when touched by rider to disarm false triggers. |
| **Power Supply** | **3.7V Li-ion / 5V DC Step-Down** | System power source | Powers transmitter node with regulated 3.3V and 5.0V rails. Base station operates over standard 5V USB bus power. |

---

## 4. Hardware Wiring & Pinout Tables

### 4.1 Transmitter Node (Two-Wheeler On-Board Unit)

```
       +---------------------------------------------+
       |           ESP32 DevKit v1 (Transmitter)     |
       +---------------------------------------------+
       |  GPIO 21 (SDA)  <---->  MPU-6050 SDA         |
       |  GPIO 22 (SCL)  <---->  MPU-6050 SCL         |
       |  GPIO 16 (RX2)  <---->  NEO-6M GPS TX        |
       |  GPIO 17 (TX2)  <---->  NEO-6M GPS RX        |
       |  GPIO 5  (SS)   <---->  SX1278 NSS           |
       |  GPIO 14 (RST)  <---->  SX1278 RESET         |
       |  GPIO 2  (DIO0) <---->  SX1278 DIO0          |
       |  GPIO 18 (SCK)  <---->  SX1278 SCK           |
       |  GPIO 19 (MISO) <---->  SX1278 MISO          |
       |  GPIO 23 (MOSI) <---->  SX1278 MOSI          |
       |  GPIO 25 (OUT)  <---->  Active Buzzer (+)    |
       |  GPIO 4  (TOUCH)<---->  Cancel Touch Wire    |
       |  3.3V / 5V / GND<---->  Power Rail Bus       |
       +---------------------------------------------+
```

### 4.2 Receiver Node (Central Control Room Base Gateway)

```
       +---------------------------------------------+
       |             ESP32 DevKit v1 (Receiver)      |
       +---------------------------------------------+
       |  GPIO 5  (SS)   <---->  SX1278 NSS           |
       |  GPIO 14 (RST)  <---->  SX1278 RESET         |
       |  GPIO 26 (DIO0) <---->  SX1278 DIO0          |
       |  GPIO 18 (SCK)  <---->  SX1278 SCK           |
       |  GPIO 19 (MISO) <---->  SX1278 MISO          |
       |  GPIO 23 (MOSI) <---->  SX1278 MOSI          |
       |  GPIO 2  (LED)  <---->  On-Board Rx Indicator|
       |  Micro-USB Port <---->  Control Room Laptop  |
       +---------------------------------------------+
```

---

## 5. Software & Firmware Architecture

### 5.1 Transmitter Node Firmware (`esp32_lora_transmitter.ino`)
- **Sensor Polling**: Continuously reads raw accelerations ($a_x, a_y, a_z$) from the MPU-6050 over I2C at $\approx 100\text{ Hz}$, normalizing raw 16-bit integers into gravitational units:
  $$\text{Impact } G = \sqrt{a_x^2 + a_y^2 + a_z^2}$$
  $$\text{Tilt Angle } \theta = \arccos\left(\frac{a_z}{\text{Impact } G}\right) \times \frac{180}{\pi}$$
- **Accident Threshold Logic**:
  - **Critical Rollover / Fall**: $\theta \ge 60.0^\circ$ (vehicle is laid on its side or upside down).
  - **High-G Collision**: $\text{Impact } G \ge 3.0g$ (severe frontal or obstacle impact).
- **Grace-Period Cancellation**: Once an anomaly triggers the `ALARM` state, the active buzzer turns on for **5 seconds**. If the rider taps the cancel touch sensor (e.g. minor drop or accidental nudge), the state transitions to `CANCELLED` and no alert is sent.
- **LoRa Packet Transmission**: If the timer expires without cancellation, the node packages live GPS coordinates, telemetry, and rider metadata into an encrypted, formatted ASCII string and transmits it **3 times** with a 1-second interval to eliminate radio packet drops.
- **Auto Re-arming**: When the motorcycle is stood upright ($\theta < 50.0^\circ$), the state machine transitions back to `NORMAL` operation automatically.

### 5.2 Receiver Node Firmware (`esp32_lora_receiver.ino`)
- Configures SX1278 radio registers to exact matching parameters (433.0 MHz, SF10, 125 kHz BW, Sync Word `0x34`).
- Continuously listens via non-blocking packet parsing (`LoRa.parsePacket()`).
- On reception, reads the packet string, extracts the hardware packet RSSI (Received Signal Strength Indicator in dBm) and SNR (Signal-to-Noise Ratio), and outputs the packet to USB Serial at 115200 baud.

### 5.3 Python Local Backend Bridge (`server.py`)
- **Flask REST API & Static Server**: Serves the CAD dashboard over HTTP on port 8080 (`http://localhost:8080`).
- **Serial Bridge Thread**: Dedicated daemon background thread that enumerates and connects to the ESP32 on the active COM port (e.g. `COM7`).
- **Data Validation & Sanitization**:
  - Validates coordinate bounds: $-90 \le \text{lat} \le 90$, $-180 \le \text{lon} \le 180$.
  - Flags invalid zero-fix GPS data as `[GPS FIX UNAVAILABLE]` without crashing.
  - Thread-safe state storage with Mutex locking (`threading.Lock`).
- **Exposed Endpoints**:
  - `GET /api/connection/status`: Reports gateway health, port, and packet count.
  - `GET /api/accidents/latest`: Supplies the latest unacknowledged incident to the frontend.
  - `POST /api/simulate-packet`: Injects simulated test packets for operator drills.

### 5.4 CAD Web Command Center Frontend (`js/`)
- **Reactive State Management (`store.js`)**: Real-time subscriber pattern dispatching state changes to all UI components. Supports **Hardware Only Mode** where demo incidents are masked.
- **Map Engine (`map-service.js`)**: Dual-engine architecture featuring Google Maps JavaScript API with an automatic, resilient Leaflet.js Light Map fallback. Centers on the **Thiruparankundram Sector** with a 3 km radial LoRa coverage circle.
- **Audio Synthesizer (`audio.js`)**: Uses the browser's Web Audio API (`AudioContext`) to generate high-urgency multi-tone emergency sirens without needing external audio MP3 files.
- **Information Panel (`vehicleInfoPanel.js`)**: Slides in upon vehicle selection to show complete telemetry, rider identity, emergency phone, GPS fix lock, and the nearest trauma facility.

---

## 6. LoRa Data Packet Protocol

HILLGUARD uses a structured comma-separated ASCII packet format designed for minimal air-time and high packet integrity across noisy RF channels:

```
ACC,<VehicleID>,<Lat>,<Lon>,<GPSFix>,<ImpactG>,<Tilt>,<Rollover>,<Speed>,<RiderName>,<Phone>,<RegNumber>,RSSI=<RSSI>
```

### Packet Field Breakdown

| Token Index | Field Name | Data Type | Example Value | Description |
| :---: | :--- | :---: | :---: | :--- |
| **0** | `Header` | String | `ACC` | Protocol identifier for accident distress packet |
| **1** | `Vehicle ID` | String | `VH123` | Unique hardware identifier of the two-wheeler |
| **2** | `Latitude` | Float | `9.882800` | Decimal latitude from NEO-6M GPS (6 decimals) |
| **3** | `Longitude` | Float | `78.072500` | Decimal longitude from NEO-6M GPS (6 decimals) |
| **4** | `GPS Fix` | Integer | `1` | `1` = Valid 3D satellite lock; `0` = Searching (Indoors) |
| **5** | `Impact Force` | Float | `3.5` | Peak vector impact in gravitational units ($G$) |
| **6** | `Tilt Angle` | Float | `65` | Degree of tilt/lean at collision moment ($^\circ$) |
| **7** | `Rollover` | Integer | `1` | `1` = Rollover/Fall detected ($\ge 60^\circ$); `0` = Upright |
| **8** | `Speed` | Float | `28` | Pre-impact vehicle speed in km/h from GPS |
| **9** | `Rider Name` | String | `Ajay` | Dynamic registered rider name from transmitter |
| **10** | `Emergency Phone`| String | `+91 94420 12345` | Emergency family/contact phone number |
| **11** | `Plate Number` | String | `TN-57-VEH01` | Official motor vehicle registration plate |
| **12** | `RSSI` | String | `RSSI=-68` | Signal strength in dBm appended by base receiver |

---

## 7. Step-by-Step Incident Lifecycle

```mermaid
sequenceDiagram
    autonumber
    actor Rider as Two-Wheeler Rider
    participant TX as On-Board ESP32 Node
    participant MPU as MPU-6050 & GPS
    participant RX as LoRa Base Station
    participant SVR as Python Backend
    participant CAD as Web CAD Dashboard
    actor Disp as Emergency Dispatcher

    Note over Rider,TX: Phase 1: Normal Travel Monitoring
    MPU->>TX: Tilt: 12°, Impact: 1.02G, GPS: 9.8828°N, 78.0725°E
    TX-->>TX: Normal State (Buzzer Silent)

    Note over Rider,TX: Phase 2: Accident Occurs (Skid / Collision)
    MPU->>TX: High Impact (3.8G) or Rollover Tilt (68°)
    TX->>TX: Transition to ALARM State
    TX->>Rider: Sound Buzzer Warning (5-Second Grace Window)

    alt Rider Disarms False Alarm (Touch Sensor)
        Rider->>TX: Taps GPIO 4 Touch Sensor
        TX->>TX: Alert Cancelled, State: CANCELLED
    else 5-Second Timer Expires (Real Accident)
        Note over TX,RX: Phase 3: Wireless LoRa Broadcast
        TX->>RX: Broadcasts LoRa 433MHz Packet (x3 repeats)<br/>ACC,VH123,9.882800,78.072500,1,3.8,68,1,28,Ajay,+91 94420 12345,TN-57-VEH01
        RX->>SVR: Sends via USB Serial (115200 Baud) + RSSI=-65dBm
        SVR->>SVR: Validates Coordinates, Stores in StateManager
        
        Note over SVR,CAD: Phase 4: CAD Command Center Trigger
        CAD->>SVR: Polls /api/accidents/latest
        SVR-->>CAD: Returns Validated Incident Payload
        CAD->>CAD: Centers Map on Thiruparankundram (Zoom 17)
        CAD->>CAD: Plots Red Accident Marker & Beacon Glow
        CAD->>CAD: Plays Emergency Siren Audio Alert
        CAD->>Disp: Displays Telemetry & Rider Card: Ajay (+91 94420 12345)
        
        Note over Disp,CAD: Phase 5: Dispatch & Resolution
        Disp->>CAD: Clicks "Acknowledge Alert" (Units Dispatched)
        Disp->>CAD: Clicks "Mark Scene as Cleared / Resolved"
    end
```

---

## 8. Demonstration Sector: Thiruparankundram, Madurai

The system is configured for the **Thiruparankundram Sector, Madurai, Tamil Nadu, India**:
- **Geographic Center**: $9.8828^\circ\text{ N}, 78.0725^\circ\text{ E}$
- **Base Station Gateway**: Thiruparankundram Master Base Station with a **3.0 km** radial coverage zone.
- **Pre-Integrated Emergency Stations**:
  1. **Thiruparankundram Government Hospital**: $9.8835^\circ\text{ N}, 78.0760^\circ\text{ E}$ (2 Ambulances, trauma center).
  2. **Government Rajaji Hospital (Madurai Trauma HQ)**: $9.9252^\circ\text{ N}, 78.1250^\circ\text{ E}$ (Major multi-specialty trauma center).
  3. **Thiruparankundram Police Station**: $9.8812^\circ\text{ N}, 78.0715^\circ\text{ E}$ (Highway patrol response).
  4. **Tamil Nadu Fire & Rescue Station (Thiruparankundram)**: $9.8845^\circ\text{ N}, 78.0695^\circ\text{ E}$.

---

## 9. Key Technical Features & Highlights

1. **Independent of Mobile Networks**: Operates completely in zero-cellular hill terrain using sub-GHz LoRa RF signals.
2. **Dynamic Rider Registration**: No hardcoded rider names in the database—the transmitter dynamically broadcasts whatever Rider Name, Phone, and Vehicle ID are configured on the bike.
3. **Hardware Only Clean Mode**: Hides mock demonstration accidents so evaluators and operators only observe genuine live transmissions from the physical ESP32 node.
4. **Intelligent Grace Period**: 5-second local audio warning disarms false alarms from accidental standing drops.
5. **Auto-Centering CAD Map**: Instant zoom to Level 17 with line-of-sight signal link lines connecting the crashed bike to the gateway and nearest hospital.
6. **Graceful Fallback**: Works offline without internet or API keys using the built-in Leaflet Light Map engine.
