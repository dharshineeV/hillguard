# HILLGUARD ESP32 LoRa Firmware

This folder contains the complete Arduino firmware for both ends of the HILLGUARD Two-Wheeler Emergency Alert System:

1. **`esp32_lora_receiver/esp32_lora_receiver.ino`**
   - Runs on **Control Room ESP32 (Laptop 2)**
   - Connected via USB to Control Room Laptop running HillGuard
   - Receives 433 MHz LoRa accident distress packets from vehicles
   - Relays parsed data + RSSI to Python Serial Bridge (`server.py`) at 115200 baud

2. **`esp32_lora_transmitter/esp32_lora_transmitter.ino`**
   - Runs on **Vehicle On-Board ESP32 (Laptop 1)**
   - Connected to MPU6050 accelerometer/gyroscope, NEO-6M GPS, and SX1278
   - Detects crashes (high-G impact / rollover tilt) and broadcasts `ACC` packets

---

## Hardware Pin Connections

### Control Room Receiver (Laptop 2)
| SX1278 Pin | ESP32 GPIO | Notes |
|------------|------------|-------|
| NSS / SS   | **GPIO 5** | Chip Select |
| RST        | **GPIO 14**| Reset |
| DIO0       | **GPIO 26**| Packet interrupt |
| SCK        | **GPIO 18**| SPI Clock |
| MISO       | **GPIO 19**| SPI Master In |
| MOSI       | **GPIO 23**| SPI Master Out |
| VCC        | **3.3V**   | **Do NOT connect to 5V** |
| GND        | **GND**    | Common ground |

### Vehicle Transmitter (Laptop 1)
- SX1278: Same SPI pins (SS=5, RST=14, DIO0=26, SCK=18, MISO=19, MOSI=23)
- MPU6050: SDA = **GPIO 21**, SCL = **GPIO 22**, VCC = 3.3V, GND = GND
- NEO-6M GPS: Module TX -> ESP32 **GPIO 16** (RX2), Module RX -> ESP32 **GPIO 17** (TX2), VCC = 5V/3.3V, GND = GND
- Buzzer / Alarm: **GPIO 4** (or GPIO 25)

---

## Required Arduino Libraries
In Arduino IDE, install via **Tools -> Manage Libraries**:
1. **LoRa** by Sandeep Mistry (v0.8.0 or later)
2. **TinyGPSPlus** by Mikal Hart (v1.0.3 or later)

---

## Matching Radio Parameters
| Parameter | Setting |
|-----------|---------|
| Frequency | **433.0 MHz** |
| Spreading Factor (SF) | **10** (Maximum sensitivity for hill terrain) |
| Bandwidth (BW) | **125 kHz** |
| Sync Word | **0x34** (Private network isolation) |
| Coding Rate | **4/5** |
| CRC | Enabled |

---

## Serial Output Specification (Laptop 2)
Baud rate: **115200**
```text
ACC,<id>,<lat>,<lon>,<gps_fix>,<impact_g>,<tilt>,<rollover>,<speed>,RSSI=<rssi>
```
Example:
```text
ACC,VEH01,9.925200,78.119800,1,3.5,75,1,45,RSSI=-68
```
