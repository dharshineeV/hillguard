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
        frequency: '868.100 MHz LoRa + 4G GSM',
        meshTowers: (window.HILLGUARD_DATA.loraReceivers || []).length || 1,
        packetLoss: '0.0%',
        lastPing: '4s ago'
      },
      toast: null
    };

    this.extraCrashIndex = 0;
    this.subscribers = [];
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
    const total = this.state.vehicles.length;
    const accidents = this.state.vehicles.filter(v => v.status === 'Accident Detected').length;
    const normal = this.state.vehicles.filter(v => v.status === 'Normal').length;
    const warnings = this.state.vehicles.filter(v => v.status === 'Warning').length;
    const resolved = this.state.resolvedIncidents.length;

    return { total, accidents, normal, warnings, resolved };
  }
}

window.hillguardStore = new HillGuardStore();
