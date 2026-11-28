// HILLGUARD Interactive Hill Station Map Engine
// Centered on Kodaikanal, Tamil Nadu (Western Ghats, 2,133m elevation)

class HillGuardMap {
  constructor(containerId = 'map', options = {}) {
    this.containerId = containerId;
    this.options = options;
    this.map = null;
    this.markersLayer = null;
    this.stationsLayer = null;
    this.roadsLayer = null;
    this.isLeafletLoaded = typeof L !== 'undefined';
  }

  init() {
    const container = document.getElementById(this.containerId);
    if (!container) return;

    if (this.isLeafletLoaded) {
      this.initLeafletMap(container);
    } else {
      this.initTacticalCanvasMap(container);
    }
  }

  initLeafletMap(container) {
    try {
      const { centerCoords, defaultZoom } = window.HILLGUARD_DATA.config;

      // Clean up previous instance if any
      if (this.map) {
        this.map.remove();
        this.map = null;
      }

      this.map = L.map(this.containerId, {
        center: centerCoords,
        zoom: defaultZoom,
        zoomControl: false,
        attributionControl: false
      });

      // Position zoom controls in top-right
      L.control.zoom({ position: 'topright' }).addTo(this.map);

      // Dark tactical CartoDB tile layer with fallbacks
      const tileLayer = L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
        maxZoom: 18,
        subdomains: 'abcd',
        timeout: 4000
      });

      tileLayer.on('tileerror', () => {
        console.warn('Map tiles offline or restricted; utilizing tactical dark grid mode.');
      });

      tileLayer.addTo(this.map);

      // Create layer groups
      this.roadsLayer = L.layerGroup().addTo(this.map);
      this.stationsLayer = L.layerGroup().addTo(this.map);
      this.markersLayer = L.layerGroup().addTo(this.map);

      // Draw Kodaikanal Ghat Road Polyline (SH-156 with Hairpins)
      this.drawGhatRoads();

      // Render Emergency Stations & Incidents
      this.renderStations();
      this.renderIncidents();

      // Cursor GPS HUD updates
      this.map.on('mousemove', (e) => {
        const hud = document.getElementById('map-cursor-hud');
        if (hud) {
          hud.innerHTML = `LAT: <span class="text-blue-400">${e.latlng.lat.toFixed(4)}°N</span> | LNG: <span class="text-blue-400">${e.latlng.lng.toFixed(4)}°E</span> | SECTOR: <span class="text-cyan-400">GHAT-SECTOR-01</span>`;
        }
      });

    } catch (e) {
      console.warn('Failed initializing Leaflet, falling back to tactical vector canvas:', e);
      this.initTacticalCanvasMap(container);
    }
  }

  // Draw authentic Ghat road paths and hairpin switchbacks
  drawGhatRoads() {
    if (!this.map || !this.roadsLayer) return;

    // SH-156 Kodaikanal Ghat descent road coordinates
    const ghatRoadPoints = [
      [10.2330, 77.4840], // Upper Lake
      [10.2355, 77.4912], // Govt Hospital
      [10.2381, 77.4892], // Hairpin 7 (Incident 024)
      [10.2415, 77.4930], // Hairpin 8
      [10.2440, 77.4980], // Hairpin 11
      [10.2512, 77.5024], // Silver Cascade hairpin
      [10.2560, 77.5080], // Descent KM 20
      [10.2150, 77.5120]  // Checkpost Dum Dum Parai
    ];

    // Vattakanal branch road
    const vattakanalBranch = [
      [10.2341, 77.4880], // Central Town
      [10.2280, 77.4820],
      [10.2224, 77.4789]  // Dolphin's Nose trailhead
    ];

    // Pillar Rocks branch road
    const pillarRocksBranch = [
      [10.2341, 77.4880],
      [10.2250, 77.4750],
      [10.2190, 77.4680]  // Guna Caves / Pillar Rocks
    ];

    // Render road paths with glow
    L.polyline(ghatRoadPoints, {
      color: '#3B82F6',
      weight: 4,
      opacity: 0.65,
      dashArray: '8, 6',
      lineCap: 'round'
    }).addTo(this.roadsLayer);

    L.polyline(vattakanalBranch, {
      color: '#06B6D4',
      weight: 3,
      opacity: 0.55,
      dashArray: '4, 4'
    }).addTo(this.roadsLayer);

    L.polyline(pillarRocksBranch, {
      color: '#06B6D4',
      weight: 3,
      opacity: 0.55,
      dashArray: '4, 4'
    }).addTo(this.roadsLayer);
  }

  // Render emergency hospital, police, fire station badges
  renderStations() {
    if (!this.map || !this.stationsLayer) return;
    this.stationsLayer.clearLayers();

    const stations = window.hillguardStore.state.stations;

    stations.forEach(stn => {
      let iconColor = '#3B82F6';
      let iconSymbol = 'H';
      let typeLabel = 'HOSPITAL';

      if (stn.category === 'police') {
        iconColor = '#06B6D4';
        iconSymbol = 'P';
        typeLabel = 'POLICE';
      } else if (stn.category === 'fire') {
        iconColor = '#F59E0B';
        iconSymbol = 'F';
        typeLabel = 'FIRE/RESCUE';
      }

      const stationIcon = L.divIcon({
        className: 'station-div-icon',
        html: `
          <div style="background: #0f172a; border: 2px solid ${iconColor}; color: ${iconColor}; width: 28px; height: 28px; border-radius: 6px; display: flex; align-items: center; justify-content: center; font-weight: 800; font-size: 11px; box-shadow: 0 0 10px ${iconColor}40;">
            ${iconSymbol}
          </div>
        `,
        iconSize: [28, 28],
        iconAnchor: [14, 14]
      });

      const marker = L.marker(stn.coords, { icon: stationIcon }).addTo(this.stationsLayer);

      marker.bindPopup(`
        <div style="padding: 4px;">
          <div style="font-size: 10px; font-weight: 700; color: ${iconColor}; letter-spacing: 0.05em;">EMERGENCY STATION • ${typeLabel}</div>
          <div style="font-size: 13px; font-weight: 700; color: #fff; margin: 2px 0;">${stn.name}</div>
          <div style="font-size: 11px; color: #94a3b8; margin-bottom: 6px;">${stn.capacity}</div>
          <div style="font-size: 11px; color: #cbd5e1; display: flex; justify-content: space-between;">
            <span>Units Ready: <b style="color: #10B981;">${stn.availableUnits} / ${stn.totalUnits}</b></span>
            <span>Tel: <b>${stn.contact}</b></span>
          </div>
        </div>
      `);
    });
  }

  // Render accident markers (Red for critical, orange for warning, green for resolved)
  renderIncidents() {
    if (!this.map || !this.markersLayer) return;
    this.markersLayer.clearLayers();

    const incidents = window.hillguardStore.state.incidents;
    const selectedId = window.hillguardStore.state.selectedIncidentId;

    incidents.forEach(inc => {
      let isCritical = inc.severity === 'CRITICAL' && inc.status !== 'Resolved';
      let isWarning = inc.severity === 'HIGH' || inc.severity === 'WARNING';
      let isResolved = inc.status === 'Resolved';
      let isSelected = inc.id === selectedId;

      let color = '#EF4444';
      let pulseRingHtml = '';

      if (isResolved) {
        color = '#10B981';
      } else if (isWarning && !isCritical) {
        color = '#F59E0B';
        pulseRingHtml = `<div class="marker-pulse-ring" style="border: 2px solid ${color};"></div>`;
      } else if (isCritical) {
        color = '#EF4444';
        pulseRingHtml = `
          <div class="marker-pulse-ring" style="border: 2px solid #EF4444; width: 44px; height: 44px;"></div>
          <div class="marker-pulse-ring" style="border: 1px solid #EF4444; width: 56px; height: 56px; animation-delay: 0.6s;"></div>
        `;
      }

      const iconHtml = `
        <div class="marker-pin-outer" style="cursor: pointer;">
          ${pulseRingHtml}
          <div style="
            width: ${isSelected ? '34px' : '28px'};
            height: ${isSelected ? '34px' : '28px'};
            background: #0B1120;
            border: 2px solid ${color};
            border-radius: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
            box-shadow: 0 0 16px ${color}80;
            position: relative;
            z-index: 2;
            transition: all 0.2s ease;
          ">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
              ${isResolved 
                ? '<polyline points="20 6 9 17 4 12"></polyline>' 
                : '<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"></path><line x1="12" y1="9" x2="12" y2="13"></line><line x1="12" y1="17" x2="12.01" y2="17"></line>'}
            </svg>
          </div>
          <div style="
            position: absolute;
            bottom: -20px;
            background: #0f172a;
            color: ${color};
            border: 1px solid ${color}60;
            font-size: 9px;
            font-weight: 700;
            padding: 1px 4px;
            border-radius: 3px;
            white-space: nowrap;
            box-shadow: 0 2px 5px rgba(0,0,0,0.5);
          ">
            ${inc.id}
          </div>
        </div>
      `;

      const incidentIcon = L.divIcon({
        className: 'incident-marker-icon',
        html: iconHtml,
        iconSize: [40, 40],
        iconAnchor: [20, 20]
      });

      const marker = L.marker(inc.coords, { icon: incidentIcon }).addTo(this.markersLayer);

      marker.on('click', () => {
        window.hillguardStore.selectIncident(inc.id);
      });

      // Interactive popup
      marker.bindPopup(`
        <div style="min-width: 240px; padding: 2px;">
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 4px;">
            <span style="font-size: 10px; font-weight: 800; color: ${color};">${inc.severity} IMPACT</span>
            <span style="font-size: 10px; color: #94A3B8;">${inc.detectionTime}</span>
          </div>
          <div style="font-size: 13px; font-weight: 700; color: #fff; margin-bottom: 2px;">${inc.vehicleModel}</div>
          <div style="font-size: 11px; color: #38bdf8; font-family: monospace; margin-bottom: 4px;">VEHICLE ID: ${inc.vehicleId}</div>
          <div style="font-size: 11px; color: #94A3B8; margin-bottom: 6px;">📍 ${inc.location}</div>
          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 4px; font-size: 10px; background: #070B14; padding: 6px; border-radius: 4px; margin-bottom: 8px;">
            <div>FORCE: <b style="color: ${color};">${inc.telemetry.impactForceG}G</b></div>
            <div>TILT: <b style="color: #f1f5f9;">${inc.telemetry.rolloverAngleDeg}°</b></div>
            <div>STATUS: <b style="color: #60A5FA;">${inc.status}</b></div>
            <div>SPEED: <b style="color: #cbd5e1;">${inc.telemetry.preCrashSpeedKmph} km/h</b></div>
          </div>
          <button onclick="window.hillguardStore.selectIncident('${inc.id}'); if(window.openIncidentModal) window.openIncidentModal('${inc.id}');" style="
            width: 100%;
            background: #2563EB;
            color: #fff;
            border: none;
            padding: 5px 8px;
            font-size: 11px;
            font-weight: 700;
            border-radius: 4px;
            cursor: pointer;
          ">
            Open Telemetry & Dispatch CAD
          </button>
        </div>
      `);
    });
  }

  // Center on a specific incident
  flyToIncident(id) {
    const inc = window.hillguardStore.state.incidents.find(i => i.id === id);
    if (inc && this.map) {
      this.map.flyTo(inc.coords, 15, { duration: 1.2 });
    }
  }

  // Fallback Tactical Canvas Map for sandbox / offline / strict networks
  initTacticalCanvasMap(container) {
    container.innerHTML = `
      <div class="relative w-full h-full bg-slate-950 flex flex-col items-center justify-center p-4 overflow-hidden border border-slate-800 rounded-lg">
        <!-- Tactical Radar Scan Overlay -->
        <div style="
          position: absolute;
          inset: 0;
          background: radial-gradient(circle at center, rgba(14, 165, 233, 0.08) 0%, rgba(7, 11, 20, 0.95) 70%),
                      repeating-linear-gradient(0deg, rgba(30, 41, 59, 0.2) 0px, rgba(30, 41, 59, 0.2) 1px, transparent 1px, transparent 24px),
                      repeating-linear-gradient(90deg, rgba(30, 41, 59, 0.2) 0px, rgba(30, 41, 59, 0.2) 1px, transparent 1px, transparent 24px);
          pointer-events: none;
        "></div>

        <!-- Mountain Elevation Contour SVG Simulation -->
        <svg viewBox="0 0 800 500" class="w-full h-full" style="max-height: 480px; position: relative; z-index: 10;">
          <defs>
            <radialGradient id="mountainGlow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stop-color="#1e293b" stop-opacity="0.8"/>
              <stop offset="100%" stop-color="#070b14" stop-opacity="0.95"/>
            </radialGradient>
          </defs>

          <!-- Mountain Contours -->
          <ellipse cx="400" cy="250" rx="360" ry="210" fill="none" stroke="#1e293b" stroke-width="1.5" stroke-dasharray="4, 4"/>
          <ellipse cx="400" cy="250" rx="270" ry="160" fill="none" stroke="#253554" stroke-width="1.5"/>
          <ellipse cx="400" cy="250" rx="180" ry="105" fill="none" stroke="#2a416d" stroke-width="1.5" stroke-dasharray="6, 4"/>
          <ellipse cx="400" cy="250" rx="90" ry="50" fill="none" stroke="#3b82f6" stroke-width="1" stroke-opacity="0.4"/>

          <!-- Kodaikanal Lake Shape -->
          <path d="M 380,240 Q 420,230 430,260 Q 440,280 400,270 Q 370,265 380,240 Z" fill="#0369a1" fill-opacity="0.4" stroke="#0ea5e9" stroke-width="1.5"/>
          <text x="400" y="258" font-size="10" fill="#7dd3fc" text-anchor="middle" font-weight="600">Kodaikanal Lake (2,133m)</text>

          <!-- SH-156 Ghat Road Path (Winding Hairpin Curves) -->
          <path d="M 390,245 
                   C 430,220 460,200 480,180 
                   C 510,160 520,130 500,110 
                   C 480,90 530,70 560,60 
                   C 600,50 640,40 680,30" 
                fill="none" stroke="#3b82f6" stroke-width="3" stroke-linecap="round" stroke-dasharray="6, 4"/>
          <text x="530" y="145" font-size="9" fill="#93c5fd" font-weight="bold">SH-156 Ghat Road</text>

          <!-- Emergency Station Pins -->
          <g transform="translate(370, 220)" style="cursor: pointer;">
            <rect width="22" height="22" rx="4" fill="#0f172a" stroke="#3b82f6" stroke-width="1.5"/>
            <text x="11" y="15" font-size="10" fill="#3b82f6" font-weight="bold" text-anchor="middle">H</text>
            <text x="11" y="32" font-size="8" fill="#94a3b8" text-anchor="middle">Govt Hospital</text>
          </g>

          <g transform="translate(350, 270)" style="cursor: pointer;">
            <rect width="22" height="22" rx="4" fill="#0f172a" stroke="#06b6d4" stroke-width="1.5"/>
            <text x="11" y="15" font-size="10" fill="#06b6d4" font-weight="bold" text-anchor="middle">P</text>
            <text x="11" y="32" font-size="8" fill="#94a3b8" text-anchor="middle">Central Police</text>
          </g>

          <!-- Accident Pins -->
          <!-- Active Critical Incident HG-2026-024 (Hairpin 7) -->
          <g transform="translate(480, 180)" onclick="window.hillguardStore.selectIncident('HG-2026-024')" style="cursor: pointer;">
            <circle cx="0" cy="0" r="18" fill="none" stroke="#ef4444" stroke-width="1.5" class="animate-beacon-dot"/>
            <circle cx="0" cy="0" r="10" fill="#dc2626" stroke="#fff" stroke-width="1.5"/>
            <text x="0" y="4" font-size="8" fill="#fff" font-weight="bold" text-anchor="middle">!</text>
            <rect x="-35" y="14" width="70" height="18" rx="3" fill="#0f172a" stroke="#ef4444" stroke-width="1"/>
            <text x="0" y="26" font-size="9" fill="#f87171" font-weight="bold" text-anchor="middle">HG-2026-024</text>
          </g>

          <!-- High Incident HG-2026-025 (Vattakanal) -->
          <g transform="translate(320, 310)" onclick="window.hillguardStore.selectIncident('HG-2026-025')" style="cursor: pointer;">
            <circle cx="0" cy="0" r="12" fill="none" stroke="#f59e0b" stroke-width="1.5"/>
            <circle cx="0" cy="0" r="8" fill="#d97706" stroke="#fff" stroke-width="1"/>
            <rect x="-35" y="12" width="70" height="16" rx="3" fill="#0f172a" stroke="#f59e0b" stroke-width="1"/>
            <text x="0" y="23" font-size="8" fill="#fcd34d" font-weight="bold" text-anchor="middle">HG-2026-025</text>
          </g>

          <!-- Warning Incident HG-2026-026 (Silver Cascade) -->
          <g transform="translate(560, 60)" onclick="window.hillguardStore.selectIncident('HG-2026-026')" style="cursor: pointer;">
            <circle cx="0" cy="0" r="8" fill="#3b82f6" stroke="#fff" stroke-width="1"/>
            <rect x="-35" y="12" width="70" height="16" rx="3" fill="#0f172a" stroke="#3b82f6" stroke-width="1"/>
            <text x="0" y="23" font-size="8" fill="#93c5fd" font-weight="bold" text-anchor="middle">HG-2026-026</text>
          </g>
        </svg>

        <div class="absolute bottom-3 left-4 text-xs font-mono text-slate-400 bg-slate-900/80 px-2.5 py-1 rounded border border-slate-800">
          📍 TACTICAL RADAR • KODAIKANAL HILL SECTOR (LAT 10.2381°N, LNG 77.4892°E)
        </div>
      </div>
    `;
  }
}

window.HillGuardMap = HillGuardMap;

