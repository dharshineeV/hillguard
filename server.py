#!/usr/bin/env python3
"""
HILLGUARD - Emergency Response Command Center Local Backend & Serial Bridge
----------------------------------------------------------------------------
Features:
- Flask-based local API and static file web server (runs on port 8080 by default)
- Auto-detects and connects to ESP32 LoRa Receiver via USB Serial at 115200 baud
- Robust background thread with automatic serial disconnect/reconnect handling
- Parses standard HillGuard LoRa packet format:
    ACC,<id>,<lat>,<lon>,<gps fix>,<impact g>,<tilt>,<rollover>,<speed>,RSSI=<rssi>
- Validates GPS coordinates, impact force, tilt, rollover, speed, and signal RSSI
- Exposes REST API endpoints:
    GET  /api/connection/status
    GET  /api/accidents/latest
    GET  /api/accidents/history
    GET  /api/ports
    POST /api/ports/select
    POST /api/simulate-packet
"""

import os
import sys
import time
import argparse
import threading
import logging
import re
from datetime import datetime
from flask import Flask, jsonify, request, send_from_directory

# Optional import of PySerial
try:
    import serial
    import serial.tools.list_ports
    HAS_SERIAL = True
except ImportError:
    HAS_SERIAL = False
    print("[WARNING] 'pyserial' not installed. Install with: pip install pyserial")

# --- CONFIGURATION ---
DEFAULT_HTTP_PORT = 8080
DEFAULT_BAUD_RATE = 115200
DIRECTORY = os.path.dirname(os.path.abspath(__file__))

# Setup clean logging
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(message)s",
    datefmt="%H:%M:%S"
)
logger = logging.getLogger("HillGuardBridge")

# --- THREAD-SAFE STATE STORAGE ---
class StateManager:
    def __init__(self):
        self.lock = threading.Lock()
        self.receiver_connected = False
        self.active_port = None
        self.baud_rate = DEFAULT_BAUD_RATE
        self.waiting_for_data = True
        self.last_packet_time = None
        self.last_packet_timestamp = None
        self.total_packets = 0
        self.error_count = 0
        self.gps_status = "Waiting"  # "Available" | "Unavailable" | "Waiting"
        self.latest_accident = None
        self.vehicles = {}           # vehicle_id -> latest record
        self.accidents_history = []  # List of all received events (max 100)
        self.available_ports = []
        self.manual_port_override = None

    def update_connection(self, connected, port=None):
        with self.lock:
            self.receiver_connected = connected
            if port is not None:
                self.active_port = port
            if not connected:
                self.waiting_for_data = True

    def record_packet(self, packet_data):
        with self.lock:
            now_str = datetime.now().strftime("%I:%M:%S %p")
            now_ts = time.time()
            self.waiting_for_data = False
            self.last_packet_time = now_str
            self.last_packet_timestamp = now_ts
            self.total_packets += 1
            
            packet_data["timestamp"] = now_str
            packet_data["packet_id"] = self.total_packets
            
            # Update GPS status
            if packet_data.get("gps_valid"):
                self.gps_status = "Available"
            else:
                self.gps_status = "Unavailable"

            self.latest_accident = packet_data
            
            # Store per vehicle ID to maintain separate records
            v_id = packet_data["vehicle_id"]
            self.vehicles[v_id] = packet_data

            # Add to history
            self.accidents_history.insert(0, packet_data)
            if len(self.accidents_history) > 100:
                self.accidents_history.pop()

    def get_status(self):
        with self.lock:
            secs_ago = None
            if self.last_packet_timestamp:
                secs_ago = round(time.time() - self.last_packet_timestamp, 1)

            return {
                "receiver_connected": self.receiver_connected,
                "connected": self.receiver_connected,
                "port": self.active_port,
                "baudrate": self.baud_rate,
                "waiting_for_data": self.waiting_for_data,
                "last_packet_time": self.last_packet_time,
                "last_packet_raw": self.latest_accident.get("raw") if self.latest_accident else None,
                "seconds_since_last_packet": secs_ago,
                "total_packets": self.total_packets,
                "packet_count": self.total_packets,
                "gps_status": self.gps_status,
                "vehicle_count": len(self.vehicles),
                "lora_config": {
                    "frequency": "433 MHz",
                    "spreading_factor": 10,
                    "bandwidth": "125 kHz",
                    "sync_word": "0x34"
                }
            }

    def get_latest(self):
        with self.lock:
            return {
                "latest": self.latest_accident,
                "accident": self.latest_accident,
                "vehicles": self.vehicles,
                "total_packets": self.total_packets,
                "status": self.get_status_locked()
            }

    def get_status_locked(self):
        secs_ago = None
        if self.last_packet_timestamp:
            secs_ago = round(time.time() - self.last_packet_timestamp, 1)
        return {
            "receiver_connected": self.receiver_connected,
            "port": self.active_port,
            "waiting_for_data": self.waiting_for_data,
            "gps_status": self.gps_status,
            "last_packet_time": self.last_packet_time,
            "seconds_since_last_packet": secs_ago
        }

    def get_history(self):
        with self.lock:
            return list(self.accidents_history)

state = StateManager()

# --- PACKET PARSER ---
def parse_lora_packet(raw_line):
    """
    Parses HillGuard LoRa packet.
    Expected format:
      ACC,<id>,<lat>,<lon>,<gps fix>,<impact g>,<tilt>,<rollover>,<speed>[,RSSI=<rssi>]
    Example:
      ACC,VEH01,9.925200,78.119800,1,3.5,75,1,45,RSSI=-68
    """
    if not raw_line:
        return None

    line = raw_line.strip()
    if not line.startswith("ACC"):
        return None

    # Handle optional RSSI format at the end
    # Could be `,RSSI=-68`, `,-68`, or `,RSSI: -68`
    rssi_val = -70  # Default reasonable value if omitted
    rssi_match = re.search(r'RSSI\s*[=:]\s*(-?\d+)', line, re.IGNORECASE)
    if rssi_match:
        try:
            rssi_val = int(rssi_match.group(1))
        except ValueError:
            pass
        # Remove RSSI token from main comma-separated string for uniform field indexing
        line_clean = re.sub(r'[,;]?\s*RSSI\s*[=:]\s*-?\d+', '', line, flags=re.IGNORECASE)
    else:
        line_clean = line

    tokens = [t.strip() for t in line_clean.split(",")]
    
    # Needs at least: ACC, id, lat, lon, gps_fix, impact_g, tilt, rollover, speed (9 tokens)
    if len(tokens) < 9:
        logger.warning(f"Malformed packet (insufficient fields): '{raw_line}' (got {len(tokens)} fields, expected 9+)")
        return None

    try:
        vehicle_id = tokens[1].strip()
        if not vehicle_id:
            vehicle_id = "UNKNOWN"

        lat_val = float(tokens[2])
        lon_val = float(tokens[3])
        gps_fix = int(float(tokens[4]))
        impact_g = float(tokens[5])
        tilt_deg = float(tokens[6])
        rollover = int(float(tokens[7]))
        speed_kmph = float(tokens[8])

        # Dynamic rider details transmitted in packet:
        # ACC,id,lat,lon,gps_fix,impact_g,tilt,rollover,speed,rider_name,phone,reg_number
        rider_name = None
        phone = None
        reg_number = None

        if len(tokens) >= 10:
            # If 10th token is numeric without RSSI= tag and only 10 tokens, treat as RSSI
            if len(tokens) == 10 and not rssi_match and re.match(r'^-?\d+$', tokens[9]):
                try:
                    rssi_val = int(tokens[9])
                except ValueError:
                    rider_name = tokens[9]
            else:
                rider_name = tokens[9] if tokens[9] else None
                if len(tokens) >= 11 and tokens[10]:
                    phone = tokens[10]
                if len(tokens) >= 12 and tokens[11]:
                    reg_number = tokens[11]

        # GPS coordinate validity rule:
        # gps_fix must be 1, lat/lon must not be 0.0, and coordinates must be within geographical bounds
        gps_valid = (
            gps_fix == 1 and
            not (abs(lat_val) < 0.0001 and abs(lon_val) < 0.0001) and
            (-90.0 <= lat_val <= 90.0) and
            (-180.0 <= lon_val <= 180.0)
        )

        packet_obj = {
            "vehicle_id": vehicle_id,
            "lat": lat_val if gps_valid else None,
            "lon": lon_val if gps_valid else None,
            "raw_lat": lat_val,
            "raw_lon": lon_val,
            "gps_fix": gps_fix,
            "gps_valid": gps_valid,
            "impact_g": round(impact_g, 2),
            "tilt": round(tilt_deg, 1),
            "rollover": rollover,
            "speed": round(speed_kmph, 1),
            "rssi": rssi_val,
            "raw": raw_line
        }

        if rider_name:
            packet_obj["rider_name"] = rider_name
        if phone:
            packet_obj["phone"] = phone
        if reg_number:
            packet_obj["reg_number"] = reg_number

        # Terminal reporting
        gps_str = f"({lat_val:.6f}, {lon_val:.6f}) [Valid 3D Fix]" if gps_valid else "[GPS FIX UNAVAILABLE]"
        rollover_str = "YES" if rollover == 1 else "NO"
        rider_str = f" | Rider: {rider_name} ({phone})" if rider_name else ""
        logger.info(
            f"🚨 [ACCIDENT ALERT] Vehicle: {vehicle_id}{rider_str} | GPS: {gps_str} | "
            f"Impact: {impact_g:.2f}G | Tilt: {tilt_deg:.1f}° | Rollover: {rollover_str} | "
            f"Speed: {speed_kmph:.1f} km/h | RSSI: {rssi_val} dBm"
        )

        return packet_obj

    except (ValueError, IndexError) as e:
        logger.warning(f"Failed to parse packet values: '{raw_line}' - Error: {e}")
        return None

# --- SERIAL BRIDGE THREAD ---
def auto_detect_com_port():
    """
    Scans available COM ports and detects ESP32 / USB-UART bridge.
    """
    if not HAS_SERIAL:
        return None

    try:
        com_ports = list(serial.tools.list_ports.comports())
    except Exception as e:
        logger.warning(f"Error enumerating COM ports: {e}")
        return None

    if not com_ports:
        return None

    # Update available ports list for UI dropdown
    ports_info = []
    preferred_port = None
    for p in com_ports:
        desc = p.description or ""
        ports_info.append({
            "device": p.device,
            "description": desc,
            "hwid": p.hwid or ""
        })
        desc_lower = desc.lower()
        # Look for typical ESP32 CP210x, CH340, FTDI, USB Serial chips
        if any(keyword in desc_lower for keyword in ["cp210", "ch340", "ch341", "ftdi", "silicon labs", "usb serial", "esp32"]):
            preferred_port = p.device

    state.available_ports = ports_info

    # 1. User manual override takes precedence
    if state.manual_port_override:
        return state.manual_port_override

    # 2. Identified USB-UART bridge
    if preferred_port:
        return preferred_port

    # 3. If single port available, return it
    if len(com_ports) == 1:
        return com_ports[0].device

    return com_ports[0].device

def serial_reader_loop(preferred_port=None, baud=DEFAULT_BAUD_RATE):
    """
    Persistent serial communication loop with auto-reconnection.
    """
    if not HAS_SERIAL:
        logger.warning("PySerial not available. Serial background worker inactive.")
        return

    logger.info("Starting HillGuard LoRa USB Serial Bridge Worker...")
    
    while True:
        port_to_use = preferred_port or state.manual_port_override or auto_detect_com_port()
        
        if not port_to_use:
            state.update_connection(False, None)
            time.sleep(3)
            continue

        try:
            logger.info(f"Opening Serial Connection to ESP32 on '{port_to_use}' at {baud} baud...")
            ser = serial.Serial(port_to_use, baud, timeout=1.0)
            state.update_connection(True, port_to_use)
            logger.info(f"✓ Connected to ESP32 LoRa Receiver on {port_to_use}. Waiting for accident distress packets...")

            # Reset input buffer to discard partial bytes
            ser.reset_input_buffer()

            while True:
                # If user manually changed port via API, break and switch
                if state.manual_port_override and state.manual_port_override != port_to_use:
                    logger.info(f"Switching port from {port_to_use} to {state.manual_port_override}...")
                    break

                try:
                    line_bytes = ser.readline()
                except (serial.SerialException, OSError) as e:
                    logger.warning(f"Serial read error on {port_to_use}: {e}")
                    break

                if not line_bytes:
                    continue

                try:
                    line_str = line_bytes.decode("utf-8", errors="replace").strip()
                except Exception:
                    continue

                if not line_str:
                    continue

                # Ignore startup banner lines or heartbeat lines from ESP32
                if line_str.startswith("[") or "HILLGUARD" in line_str or "RECEIVER" in line_str:
                    logger.info(f"[ESP32 Msg] {line_str}")
                    continue

                # Parse accident distress packet
                parsed = parse_lora_packet(line_str)
                if parsed:
                    state.record_packet(parsed)

            ser.close()

        except serial.SerialException as e:
            logger.warning(f"Could not open/maintain serial port '{port_to_use}': {e}")
        except Exception as e:
            logger.error(f"Unexpected error in serial bridge: {e}")

        state.update_connection(False, port_to_use)
        logger.info("Serial connection lost. Retrying in 2 seconds...")
        time.sleep(2)

# --- FLASK APPLICATION ---
app = Flask(__name__, static_folder=DIRECTORY)

# CORS headers so dashboard can connect cleanly from any origin
@app.after_request
def add_cors_headers(response):
    response.headers["Access-Control-Allow-Origin"] = "*"
    response.headers["Access-Control-Allow-Headers"] = "Content-Type,Authorization"
    response.headers["Access-Control-Allow-Methods"] = "GET,POST,OPTIONS"
    return response

# Serve CAD Dashboard
@app.route("/")
def serve_index():
    return send_from_directory(DIRECTORY, "index.html")

@app.route("/<path:path>")
def serve_static(path):
    return send_from_directory(DIRECTORY, path)

# API Endpoints
@app.route("/api/connection/status", methods=["GET"])
def get_connection_status():
    return jsonify(state.get_status())

@app.route("/api/accidents/latest", methods=["GET"])
def get_latest_accidents():
    return jsonify(state.get_latest())

@app.route("/api/accidents/history", methods=["GET"])
def get_accidents_history():
    return jsonify(state.get_history())

@app.route("/api/ports", methods=["GET"])
def list_ports():
    ports_list = []
    if HAS_SERIAL:
        try:
            for p in serial.tools.list_ports.comports():
                ports_list.append({
                    "port": p.device,
                    "description": p.description or "",
                    "active": (p.device == state.active_port and state.receiver_connected)
                })
        except Exception as e:
            logger.warning(f"Error reading COM ports: {e}")
    return jsonify({
        "current_port": state.active_port,
        "ports": ports_list,
        "receiver_connected": state.receiver_connected
    })

@app.route("/api/ports/select", methods=["POST"])
def select_port():
    data = request.get_json(silent=True) or {}
    chosen_port = data.get("port")
    if not chosen_port:
        return jsonify({"error": "Missing 'port' field"}), 400

    state.manual_port_override = chosen_port
    logger.info(f"[API] Manual COM port selected: {chosen_port}")
    return jsonify({
        "success": True,
        "selected_port": chosen_port,
        "message": f"Switching to port {chosen_port}..."
    })

@app.route("/api/simulate-packet", methods=["POST"])
def simulate_packet():
    """
    Allows sending simulated raw or JSON packet to test dashboard without hardware.
    Accepts:
      POST with text body: "ACC,VEH01,9.925200,78.119800,1,3.5,75,1,45,RSSI=-68"
      or JSON: {"raw": "ACC,VEH01,..."}
    """
    raw_packet = None
    if request.is_json:
        data = request.get_json(silent=True) or {}
        raw_packet = data.get("raw") or data.get("packet")
        if raw_packet and "rssi" in data and "RSSI=" not in raw_packet:
            raw_packet = f"{raw_packet},RSSI={data['rssi']}"
    else:
        raw_packet = request.get_data(as_text=True)

    if not raw_packet:
        # Default test packet
        raw_packet = "ACC,VEH01,9.925200,78.119800,1,3.5,75,1,45,RSSI=-68"

    parsed = parse_lora_packet(raw_packet)
    if not parsed:
        return jsonify({"success": False, "error": "Invalid ACC packet format"}), 400

    state.record_packet(parsed)
    return jsonify({
        "success": True,
        "parsed": parsed,
        "message": "Packet simulated and dispatched to dashboard."
    })

# --- MAIN ENTRYPOINT ---
def main():
    parser = argparse.ArgumentParser(description="HILLGUARD CAD Server & LoRa USB Serial Bridge")
    parser.add_argument("--port", type=int, default=DEFAULT_HTTP_PORT, help=f"HTTP Port (default: {DEFAULT_HTTP_PORT})")
    parser.add_argument("--serial-port", type=str, default=None, help="Explicit ESP32 COM Port (e.g. COM3 or /dev/ttyUSB0)")
    parser.add_argument("--baud", type=int, default=DEFAULT_BAUD_RATE, help=f"Serial Baud Rate (default: {DEFAULT_BAUD_RATE})")
    parser.add_argument("--no-browser", action="store_true", help="Do not automatically open web browser")
    args = parser.parse_args()

    if args.serial_port:
        state.manual_port_override = args.serial_port

    # Print startup banner
    url = f"http://localhost:{args.port}"
    print("=" * 68)
    print("  HILLGUARD – Smart Two-Wheeler Emergency Response Command Center")
    print("  ESP32 LoRa 433MHz Serial Bridge & Live CAD Server")
    print("=" * 68)
    print(f"  Live CAD Dashboard  : {url}")
    print(f"  LoRa Radio Config   : 433 MHz | SF10 | BW 125 kHz | Sync 0x34")
    print(f"  Serial Baud Rate    : {args.baud} baud")
    if args.serial_port:
        print(f"  Target Serial Port  : {args.serial_port}")
    else:
        print("  Target Serial Port  : Auto-detecting ESP32 / USB-UART...")
    print("=" * 68)

    # Start serial bridge background worker thread
    serial_thread = threading.Thread(
        target=serial_reader_loop,
        kwargs={"preferred_port": args.serial_port, "baud": args.baud},
        daemon=True
    )
    serial_thread.start()

    # Launch browser if requested
    if not args.no_browser:
        try:
            import webbrowser
            # Short delay so server is up
            threading.Timer(0.8, lambda: webbrowser.open(url)).start()
        except Exception:
            pass

    # Start Flask Web & API Server
    try:
        app.run(host="0.0.0.0", port=args.port, debug=False, use_reloader=False)
    except KeyboardInterrupt:
        print("\nHILLGUARD Server shut down gracefully.")
        sys.exit(0)

if __name__ == "__main__":
    main()
