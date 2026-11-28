/**
 * HILLGUARD - Reactive State Store
 * Manages two-wheeler vehicles, LoRa receivers, active selection, alert handling, and CAD status
 */

class HillGuardStore {
  constructor() {
    this.state = {
      currentView: 'overview', // 'overview' | 'live-map' | 'alerts' | 'history' | 'device-status' | 'settings'
      sidebarCollapsed: false,
      vehicles: [...window.HILLGUARD_DATA.twoWheelers],
      loraReceivers: [...(window.HILLGUARD_DATA.loraReceivers || [])],
      emergencyStations: [...window.HILLGUARD_DATA.emergencyStations],
      resolvedIncidents: [...window.HILLGUARD_DATA.resolvedIncidents],
      selectedVehicleId: null, // Initially null -> shows overall map
      receiver: {
        status: 'Connected',
        frequency: '433.000 MHz LoRa (SX1278)',
        meshTowers: (window.HILLGUARD_DATA.loraReceivers || []).length || 1,
        packetLoss: '0.0%',
        lastPing: 'Live'
      },
      hardware: {
        receiverConnected: false,
        waitingForData: true,
        gpsStatus: 'Waiting for Data', // 'GPS Available' | 'GPS Unavailable' | 'Waiting for Data'
        activePort: null,
        availablePorts: [],
        lastPacketTime: null,
        lastPacketRaw: null,
        packetCount: 0,
        mode: 'hardware', // 'hardware' (live hardware only) | 'auto' | 'demo'
        rxSettings: {
          frequency: '433.000 MHz',
          sf: 10,
          bw: '125 kHz',
          syncWord: '0x34',
          baudrate: 115200,
          pins: 'SS:5, RST:14, DIO0:26, SCK:18, MISO:19, MOSI:23'
        }
      },
      toast: null
    };

    this.extraCrashIndex = 0;
    this.subscribers = [];
    this._lastProcessedPacketId = null;

    // Start polling the local Python backend
    this.initHardwarePolling();
  }

  subscribe(callback) {
    this.subscribers.push(callback);
    return () => {
      this.subscribers = this.subscribers.filter(fn => fn !== callback);
    };
  }

  notify() {
    this.subscribers.forEach(fn => fn(this.state));
  }

  /**
   * Periodic polling of the local Python/Flask serial bridge
   * Polls /api/connection/status and /api/accidents/latest every 1000ms
   */
  initHardwarePolling() {
    if (typeof window === 'undefined' || !window.fetch) return;

    const poll = async () => {
      try {
        // 1. Check connection status
        const statusRes = await fetch('/api/connection/status');
        if (statusRes.ok) {
          const statusData = await statusRes.json();
          const prevConnected = this.state.hardware.receiverConnected;
          this.state.hardware.receiverConnected = Boolean(statusData.connected);
          this.state.hardware.activePort = statusData.port || null;
          this.state.hardware.packetCount = statusData.packet_count || 0;
          this.state.hardware.lastPacketTime = statusData.last_packet_time || null;
          this.state.hardware.lastPacketRaw = statusData.last_packet_raw || null;
          this.state.hardware.waitingForData = Boolean(statusData.connected && statusData.packet_count === 0);

          if (statusData.connected) {
            this.state.receiver.status = 'Connected';
            this.state.receiver.lastPing = statusData.last_packet_time ? 'Active' : 'Listening';
          } else {
            this.state.receiver.status = 'Disconnected';
          }

          if (prevConnected !== this.state.hardware.receiverConnected) {
            this.notify();
          }
        }
      } catch (e) {
        // Python server not reachable or running in static file mode
        if (this.state.hardware.receiverConnected) {
          this.state.hardware.receiverConnected = false;
          this.notify();
        }
      }

      try {
        // 2. Fetch latest accident
        const accRes = await fetch('/api/accidents/latest');
        if (accRes.ok) {
          const accData = await accRes.json();
          if (accData.accident && accData.accident.packet_id) {
            if (this._lastProcessedPacketId !== accData.accident.packet_id) {
              this._lastProcessedPacketId = accData.accident.packet_id;
              this.processHardwareAccident(accData.accident);
            }
          }
        }
      } catch (e) {
        // Handled silently
      }
    };

    // Initial immediate poll then poll every 1000 ms
    poll();
    setInterval(poll, 1000);
  }

  /**
   * Ingests a real-time hardware accident packet from the ESP32 LoRa receiver.
   * Handles multiple vehicle IDs, parses GPS validity, updates/creates vehicle record,
   * plays audio alert, and focuses the map if coordinates are valid.
   */
  processHardwareAccident(accident) {
    const vehId = (accident.vehicle_id || 'VEH01').trim();
    let vehicle = this.state.vehicles.find(v => v.vehicleId === vehId);

    const isGpsValid = Boolean(
      (accident.gps_valid === 1 || accident.gps_valid === true) &&
      accident.lat !== 0 &&
      accident.lon !== 0 &&
      !isNaN(Number(accident.lat)) &&
      !isNaN(Number(accident.lon))
    );

    const latVal = isGpsValid ? Number(accident.lat) : 0;
    const lngVal = isGpsValid ? Number(accident.lon) : 0;

    this.state.hardware.gpsStatus = isGpsValid ? 'GPS Available' : 'GPS Unavailable';
    this.state.hardware.waitingForData = false;

    // Dynamic rider details received directly from the LoRa transmitter packet take top priority!
    const dynamicRider = accident.rider_name || null;
    const dynamicPhone = accident.phone || null;
    const dynamicReg = accident.reg_number || null;

    const VEHICLE_REGISTRY = {
      'VH123': {
        riderName: 'Ajay',
        phone: '+91 94420 12345',
        regNumber: 'TN-57-VEH01',
        model: 'Two-Wheeler (Yamaha FZ-S / Ajay)'
      }
    };
    const reg = VEHICLE_REGISTRY[vehId] || {
      riderName: `Rider ${vehId}`,
      phone: '+91 94420 12345',
      regNumber: `TN-57-${vehId}`,
      model: 'Two-Wheeler (LoRa Unit)'
    };

    const finalRider = dynamicRider || reg.riderName;
    const finalPhone = dynamicPhone || reg.phone;
    const finalReg = dynamicReg || reg.regNumber;
    const finalModel = dynamicRider ? `Two-Wheeler (${dynamicRider})` : reg.model;

    if (!vehicle) {
      // Create new vehicle entry for this hardware vehicle ID (separate records for each vehicle)
      vehicle = {
        vehicleId: vehId,
        model: finalModel,
        regNumber: finalReg,
        vehicleType: 'Two-wheeler (Motorcycle)',
        riderName: finalRider,
        isHardware: true,
        phone: finalPhone,
        location: isGpsValid ? `Ghat Sector (${latVal.toFixed(4)}°N, ${lngVal.toFixed(4)}°E)` : 'GPS FIX UNAVAILABLE',
        coords: isGpsValid ? { lat: latVal, lng: lngVal } : null,
        gpsValid: isGpsValid,
        elevation: isGpsValid ? '2,100 m' : 'N/A',
        speedKmph: Number(accident.speed) || 0,
        status: 'Accident Detected',
        severity: Number(accident.impact_g) >= 4.0 ? 'Critical' : (Number(accident.impact_g) >= 2.0 ? 'High' : 'Moderate'),
        detectionStatus: `High-G Impact (${accident.impact_g}G) & Tilt (${accident.tilt}°) ${accident.rollover ? '[ROLLOVER]' : ''}`,
        lastAlertTime: accident.timestamp || new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
        incidentId: `INC-${vehId}-${Date.now().toString().slice(-4)}`,
        responseStatus: 'Awaiting Acknowledgement',
        batteryPercent: 92,
        notes: `Real-time LoRa packet received via ESP32 (RSSI: ${accident.rssi} dBm).`
      };
      this.state.vehicles.push(vehicle);
    } else {
      // Update existing vehicle
      vehicle.status = 'Accident Detected';
      vehicle.severity = Number(accident.impact_g) >= 4.0 ? 'Critical' : (Number(accident.impact_g) >= 2.0 ? 'High' : 'Moderate');
      vehicle.detectionStatus = `High-G Impact (${accident.impact_g}G) & Tilt (${accident.tilt}°) ${accident.rollover ? '[ROLLOVER]' : ''}`;
      vehicle.incidentId = vehicle.incidentId || `INC-${vehId}-${Date.now().toString().slice(-4)}`;
      vehicle.responseStatus = vehicle.responseStatus === 'Acknowledged' ? 'Acknowledged' : 'Awaiting Acknowledgement';
      vehicle.lastAlertTime = accident.timestamp || new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
      vehicle.speedKmph = Number(accident.speed) || 0;
      vehicle.gpsValid = isGpsValid;
      vehicle.isHardware = true;
      vehicle.riderName = finalRider;
      vehicle.phone = finalPhone;
      vehicle.regNumber = finalReg;
      vehicle.model = finalModel;

      if (isGpsValid) {
        vehicle.coords = { lat: latVal, lng: lngVal };
        vehicle.location = `Ghat Sector (${latVal.toFixed(4)}°N, ${lngVal.toFixed(4)}°E)`;
      } else {
        vehicle.coords = null;
        vehicle.location = 'GPS FIX UNAVAILABLE';
      }
      vehicle.notes = `Real-time LoRa packet received via ESP32 (RSSI: ${accident.rssi} dBm).`;
    }

    // Telemetry fields
    vehicle.receivingLora = {
      receiverId: 'ESP32-LORA-RX',
      receiverName: 'ESP32 LoRa 433MHz Gateway (Laptop 2 USB)',
      signalRssi: `${accident.rssi} dBm`,
      distanceKm: isGpsValid ? 'Calculated' : 'Unknown'
    };

    vehicle.impactTelemetry = {
      peakGForce: `${accident.impact_g} G`,
      rolloverAngle: `${accident.tilt}°`,
      rolloverStatus: accident.rollover ? 'YES' : 'NO',
      preCrashSpeed: `${accident.speed} km/h`,
      signalRssi: `${accident.rssi} dBm`,
      gpsFixText: isGpsValid ? '3D Lock (Valid)' : 'GPS FIX UNAVAILABLE',
      rawPacket: accident.raw
    };

    // Trigger siren sound
    if (window.tacticalAudio) {
      window.tacticalAudio.playEmergencyAlert();
    }

    // Show toast notification
    const gpsNotice = isGpsValid ? `GPS: ${latVal.toFixed(4)}°N, ${lngVal.toFixed(4)}°E` : '⚠️ GPS FIX UNAVAILABLE';
    this.showToast(`🚨 LORA ACCIDENT DETECTED: ${vehId} | Impact: ${accident.impact_g}G | Tilt: ${accident.tilt}° | RSSI: ${accident.rssi} dBm | ${gpsNotice}`);

    // Select the vehicle and update UI
    this.selectVehicle(vehId, { silent: true, openPopup: isGpsValid });
  }

  getVisibleVehicles() {
    if (this.state.hardware.mode === 'hardware') {
      return this.state.vehicles.filter(v => v.isHardware === true);
    }
    return this.state.vehicles;
  }

  setHardwareMode(mode) {
    this.state.hardware.mode = mode; // 'auto' | 'hardware' | 'demo'
    if (mode === 'hardware' && this.state.selectedVehicleId) {
      const selected = this.state.vehicles.find(v => v.vehicleId === this.state.selectedVehicleId);
      if (selected && !selected.isHardware) {
        this.selectVehicle(null);
      }
    }
    this.notify();
    if (window.globalMapService && window.globalMapService.renderMarkers) {
      window.globalMapService.renderMarkers();
    }
  }

  // --- ACTIONS ---

  setView(viewName) {
    this.state.currentView = viewName;
    this.notify();
  }

  toggleSidebar(forceState = null) {
    this.state.sidebarCollapsed = forceState !== null ? Boolean(forceState) : !this.state.sidebarCollapsed;
    this.notify();

    // Recalculate map dimensions after the sidebar slide transition finishes
    setTimeout(() => {
      if (window.globalMapService) {
        window.globalMapService.invalidateSize();
      }
    }, 220);

    return this.state.sidebarCollapsed;
  }

  /**
   * Selects an individual two-wheeler.
   * Ensures map is visible, updates DOM layout first, then smoothly zooms & opens location popup.
   */
  selectVehicle(vehicleId, options = false) {
    const opts = typeof options === 'boolean' ? { silent: options, openPopup: true } : { silent: false, openPopup: true, ...options };
    this.state.selectedVehicleId = vehicleId;

    // Ensure a map view is active so the location is always shown
    if (this.state.currentView !== 'overview' && this.state.currentView !== 'live-map' && this.state.currentView !== 'alerts') {
      this.state.currentView = 'overview';
    }

    const vehicle = this.state.vehicles.find(v => v.vehicleId === vehicleId);

    // Play appropriate audio cue when selecting vehicles
    if (!opts.silent && window.tacticalAudio) {
      if (vehicle && vehicle.status === 'Accident Detected') {
        window.tacticalAudio.playEmergencyAlert();
      } else if (vehicle && vehicle.status === 'Warning') {
        window.tacticalAudio.playWarningTone();
      } else {
        window.tacticalAudio.playClick();
      }
    }

    this.notify();

    // Wait for right-side panel / map container layout to settle before zooming & centering
    requestAnimationFrame(() => {
      setTimeout(() => {
        if (window.globalMapService) {
          window.globalMapService.zoomToVehicle(vehicleId, { openPopup: opts.openPopup !== false });
        }
      }, 40);
    });
  }

  /**
   * Switches to map view if needed and invokes a map focus callback after layout settles.
   */
  _focusOnMap(focusCallback) {
    this.state.selectedVehicleId = null;
    if (this.state.currentView !== 'overview' && this.state.currentView !== 'live-map') {
      this.state.currentView = 'overview';
    }
    if (window.tacticalAudio) window.tacticalAudio.playClick();
    this.notify();

    requestAnimationFrame(() => {
      setTimeout(() => {
        if (window.globalMapService) {
          focusCallback(window.globalMapService);
        }
      }, 40);
    });
  }

  /**
   * Focuses the map on a specific LoRa receiver location.
   */
  focusLoraReceiver(receiverId) {
    this._focusOnMap(mapSvc => mapSvc.focusLoraReceiver(receiverId));
  }

  /**
   * Focuses the map on a specific emergency station / hospital location.
   */
  focusStation(stationId) {
    this._focusOnMap(mapSvc => mapSvc.focusStation(stationId));
  }

  /**
   * Clears selection and returns to the overall Kodaikanal hill map.
   */
  clearSelectedVehicle() {
    this.state.selectedVehicleId = null;
    if (window.tacticalAudio) window.tacticalAudio.playClick();
    this.notify();

    requestAnimationFrame(() => {
      setTimeout(() => {
        if (window.globalMapService) {
          window.globalMapService.resetToOverallMap();
        }
      }, 40);
    });
  }

  /**
   * Acknowledges an incoming accident alert
   */
  acknowledgeAlert(vehicleId) {
    const vehicle = this.state.vehicles.find(v => v.vehicleId === vehicleId);
    if (vehicle) {
      vehicle.responseStatus = 'Acknowledged';
      if (window.tacticalAudio) window.tacticalAudio.playAcknowledgeBeep();
      this.showToast(`Alert Acknowledged: ${vehicle.vehicleId} (${vehicle.location})`);
      this.notify();
    }
  }

  /**
   * Triggers a simulated incoming two-wheeler accident alert in real-time
   * Picks a fresh location, computes nearest LoRa receiver, plays siren,
   * and immediately zooms the map to show the exact accident location.
   */
  triggerSimulatedCrash(targetId = null) {
    if (this.state.hardware.mode === 'hardware' && this.state.hardware.receiverConnected) {
      this.showToast('Hardware Mode Active: Waiting for live ESP32 LoRa transmitter packets (fake alerts disabled).');
      return;
    }

    let target = targetId ? this.state.vehicles.find(v => v.vehicleId === targetId) : null;

    if (!target) {
      // Pick a Normal bike first so user visibly sees a new green marker become a red accident marker
      target = this.state.vehicles.find(v => v.status === 'Normal') ||
               this.state.vehicles.find(v => v.status === 'Warning');
    }

    // If all existing vehicles already have critical accidents, create a new simulated two-wheeler record
    if (!target) {
      const extras = window.HILLGUARD_DATA.extraCrashLocations || [];
      const template = extras[this.extraCrashIndex % extras.length];
      this.extraCrashIndex += 1;
      const nextNum = String(this.state.vehicles.length + 1).padStart(3, '0');
      target = {
        vehicleId: `HG-BIKE-${nextNum}`,
        model: template ? template.model : "Honda CB350 RS",
        regNumber: template ? template.regNumber : "TN-57-XX-9001",
        vehicleType: "Two-wheeler (Motorcycle)",
        riderName: template ? template.riderName : "Surya M.",
        phone: template ? template.phone : "+91 97860 41208",
        location: template ? template.location : "Kodaikanal Ghat Road, Hairpin #11",
        coords: template ? { ...template.coords } : { lat: 10.2435, lng: 77.4985 },
        elevation: template ? template.elevation : "1,790 m",
        speedKmph: 0,
        status: "Normal",
        severity: "None",
        detectionStatus: "Normal Operation",
        lastAlertTime: "",
        incidentId: null,
        batteryPercent: 86,
        notes: "Simulated two-wheeler emergency event."
      };
      this.state.vehicles.push(target);
    }

    const nearest = window.findNearestLoraReceiver ? window.findNearestLoraReceiver(target.coords) : null;
    const rxId = nearest ? nearest.receiver.id : 'LORA-RX-01';
    const rxName = nearest ? nearest.receiver.name : "Coaker's Peak Master Receiver";
    const rxRssi = nearest ? nearest.estimatedRssi : '-70 dBm';
    const rxDist = nearest ? `${nearest.distanceKm} km` : '1.1 km';

    target.status = 'Accident Detected';
    target.severity = 'Critical';
    target.detectionStatus = 'High-G Impact & Rollover (5.2G, 68°)';
    target.incidentId = `HG-2026-0${Math.floor(25 + Math.random() * 70)}`;
    target.responseStatus = 'Awaiting Acknowledgement';
    target.lastAlertTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    target.speedKmph = 0;
    target.receivingLora = {
      receiverId: rxId,
      receiverName: rxName,
      signalRssi: rxRssi,
      distanceKm: rxDist
    };
    target.impactTelemetry = {
      peakGForce: '5.2 G',
      rolloverAngle: '68°',
      preCrashSpeed: '48 km/h',
      impactDuration: '135 ms',
      emergencyBeacon: `Received via ${rxId} (${rxRssi})`
    };
    target.notes = `Simulated high-G crash detected at ${target.location}. Distress signal captured by ${rxId} (${rxName}, ${rxDist} away).`;

    // Play high-priority alert sound!
    if (window.tacticalAudio) {
      window.tacticalAudio.playEmergencyAlert();
    }

    const nearestHosp = window.findNearestHospital
      ? window.findNearestHospital(target.coords, this.state.emergencyStations)
      : null;
    const hospTag = nearestHosp ? ` • Hosp: ${nearestHosp.distanceText}` : '';

    this.showToast(
      `🚨 ALERT: ${target.vehicleId} at ${target.location} (${target.coords.lat.toFixed(4)}°N, ${target.coords.lng.toFixed(4)}°E) • RX: ${rxId}${hospTag}`
    );

    // Select vehicle, switch to map, zoom to location, and open location popup
    this.selectVehicle(target.vehicleId, { silent: true, openPopup: true });
  }

  /**
   * Marks scene as cleared / resolved
   */
  resolveAlert(vehicleId) {
    const vehicle = this.state.vehicles.find(v => v.vehicleId === vehicleId);
    if (vehicle) {
      if (vehicle.incidentId) {
        this.state.resolvedIncidents.unshift({
          incidentId: vehicle.incidentId,
          vehicleId: vehicle.vehicleId,
          model: vehicle.model,
          riderName: vehicle.riderName,
          location: vehicle.location,
          coords: vehicle.coords,
          severity: vehicle.severity,
          time: 'Just now',
          status: 'Resolved',
          resolution: 'Emergency response coordinated and scene cleared by operator.'
        });
      }

      vehicle.status = 'Normal';
      vehicle.severity = 'None';
      vehicle.incidentId = null;
      vehicle.responseStatus = 'Resolved';
      vehicle.detectionStatus = 'Normal Operation';
      delete vehicle.impactTelemetry;
      delete vehicle.receivingLora;

      this.showToast(`Incident Resolved: ${vehicle.vehicleId} cleared.`);
      this.clearSelectedVehicle();
    }
  }

  showToast(message) {
    this.state.toast = message;
    this.notify();

    const toastEl = document.getElementById('app-toast');
    if (toastEl) {
      toastEl.textContent = message;
      toastEl.classList.add('active');
      if (this._toastTimer) clearTimeout(this._toastTimer);
      this._toastTimer = setTimeout(() => {
        toastEl.classList.remove('active');
      }, 4500);
    }
  }

  /**
   * Summary Statistics for Top Bar
   */
  getSummaryStats() {
    const list = this.getVisibleVehicles();
    const total = list.length;
    const accidents = list.filter(v => v.status === 'Accident Detected').length;
    const normal = list.filter(v => v.status === 'Normal').length;
    const warnings = list.filter(v => v.status === 'Warning').length;
    const resolved = this.state.resolvedIncidents.length;

    return { total, accidents, normal, warnings, resolved };
  }
}

window.hillguardStore = new HillGuardStore();
