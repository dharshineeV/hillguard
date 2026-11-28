/**
 * HILLGUARD - Map Service Engine
 * Supports Google Maps JavaScript API (using VITE_GOOGLE_MAPS_API_KEY)
 * with graceful Light Map fallback for development and sandbox environments.
 *
 * Implements:
 * - Overall Kodaikanal hill-station view
 * - Two-wheeler vehicle markers (Motorcycles & Scooters exclusively)
 * - All LoRa Receiver & Repeater locations with coverage radius & telemetry popups
 * - Emergency station markers
 * - Individual vehicle selection & Simulate Alert focus: smooth zoom-in, centering,
 *   location popup, and LoRa signal transmission link
 * - "Back to Overall Map" zoom-out restoration
 */

class HillGuardMapService {
  constructor(containerId = 'map-container') {
    this.containerId = containerId;
    this.container = null;
    this.engine = 'pending'; // 'google' or 'fallback-light'
    this.googleMap = null;
    this.leafletMap = null;

    this.markers = new Map(); // vehicleId -> marker reference
    this.loraMarkers = new Map(); // receiverId -> marker reference
    this.stationMarkersMap = new Map(); // stationId -> marker reference
    this.loraCircles = [];
    this.stationMarkers = [];
    this.signalLinkLayer = null;
    this.hospitalLinkLayer = null;
    this.activeGoogleInfoWindow = null;

    this.selectedVehicleId = null;
    this.selectedLoraId = null;
    this.showLoraCoverage = true;

    // Default Hill-Station Center (Kodaikanal, Tamil Nadu)
    const cfg = window.HILLGUARD_DATA ? window.HILLGUARD_DATA.config : null;
    this.overallCenter = cfg ? cfg.center : { lat: 10.2375, lng: 77.4925 };
    this.overallZoom = cfg ? cfg.defaultZoom : 13;
    this.focusZoom = cfg ? cfg.focusZoom : 17;

    // Retrieve Google Maps API key from environment or local storage
    this.apiKey = this.resolveApiKey();
  }

  resolveApiKey() {
    if (typeof window !== 'undefined') {
      if (window.ENV && window.ENV.VITE_GOOGLE_MAPS_API_KEY) {
        return window.ENV.VITE_GOOGLE_MAPS_API_KEY;
      }
      if (window.VITE_GOOGLE_MAPS_API_KEY) {
        return window.VITE_GOOGLE_MAPS_API_KEY;
      }
      try {
        const stored = localStorage.getItem('VITE_GOOGLE_MAPS_API_KEY');
        if (stored) return stored;
      } catch (e) {}
    }
    return '';
  }

  setApiKey(key) {
    this.apiKey = key ? key.trim() : '';
    try {
      if (this.apiKey) {
        localStorage.setItem('VITE_GOOGLE_MAPS_API_KEY', this.apiKey);
      } else {
        localStorage.removeItem('VITE_GOOGLE_MAPS_API_KEY');
      }
    } catch (e) {}
    this.init();
  }

  getVehicles() {
    if (window.hillguardStore && window.hillguardStore.getVisibleVehicles) {
      return window.hillguardStore.getVisibleVehicles();
    }
    if (window.hillguardStore && window.hillguardStore.state.vehicles) {
      return window.hillguardStore.state.vehicles;
    }
    return window.HILLGUARD_DATA.twoWheelers;
  }

  getLoraReceivers() {
    if (window.hillguardStore && window.hillguardStore.state.loraReceivers) {
      return window.hillguardStore.state.loraReceivers;
    }
    return window.HILLGUARD_DATA.loraReceivers || [];
  }

  getStations() {
    if (window.hillguardStore && window.hillguardStore.state.emergencyStations) {
      return window.hillguardStore.state.emergencyStations;
    }
    return window.HILLGUARD_DATA.emergencyStations;
  }

  init() {
    this.container = document.getElementById(this.containerId);
    if (!this.container) return;

    if (this.apiKey && typeof google === 'undefined') {
      this.loadGoogleMapsScript(this.apiKey)
        .then(() => {
          this.initGoogleMap();
        })
        .catch((err) => {
          console.warn('Google Maps API failed to load with provided key, using Light Map fallback:', err);
          this.initLightMapFallback();
        });
    } else if (typeof google !== 'undefined' && google.maps) {
      this.initGoogleMap();
    } else {
      this.initLightMapFallback();
    }
  }

  loadGoogleMapsScript(key) {
    return new Promise((resolve, reject) => {
      if (document.getElementById('google-maps-script')) {
        return resolve();
      }
      const script = document.createElement('script');
      script.id = 'google-maps-script';
      script.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(key)}&libraries=geometry`;
      script.async = true;
      script.defer = true;
      script.onload = () => resolve();
      script.onerror = (e) => reject(e);
      document.head.appendChild(script);
    });
  }

  invalidateSize() {
    if (this.engine === 'fallback-light' && this.leafletMap) {
      this.leafletMap.invalidateSize({ animate: false });
    } else if (this.engine === 'google' && this.googleMap && typeof google !== 'undefined') {
      google.maps.event.trigger(this.googleMap, 'resize');
    }
  }

  toggleLoraCoverage(forceState = null) {
    this.showLoraCoverage = forceState !== null ? forceState : !this.showLoraCoverage;
    this.refreshAllMarkers();
    return this.showLoraCoverage;
  }

  refreshAllMarkers() {
    if (this.engine === 'google' && this.googleMap) {
      this.renderGoogleMarkers();
    } else if (this.engine === 'fallback-light' && this.leafletMap) {
      this.renderLeafletMarkers();
    }
  }

  // --- GOOGLE MAPS IMPLEMENTATION ---
  initGoogleMap() {
    this.engine = 'google';
    this.container.innerHTML = '';

    const mapOptions = {
      center: this.overallCenter,
      zoom: this.overallZoom,
      mapTypeId: google.maps.MapTypeId.ROADMAP,
      mapTypeControl: true,
      mapTypeControlOptions: {
        style: google.maps.MapTypeControlStyle.HORIZONTAL_BAR,
        position: google.maps.ControlPosition.TOP_RIGHT
      },
      zoomControl: true,
      zoomControlOptions: {
        position: google.maps.ControlPosition.RIGHT_BOTTOM
      },
      scaleControl: true,
      streetViewControl: false,
      fullscreenControl: true,
      fullscreenControlOptions: {
        position: google.maps.ControlPosition.RIGHT_TOP
      },
      styles: [
        { featureType: "poi", elementType: "labels", stylers: [{ visibility: "off" }] },
        { featureType: "transit", elementType: "labels", stylers: [{ visibility: "off" }] }
      ]
    };

    this.googleMap = new google.maps.Map(this.container, mapOptions);
    this.activeGoogleInfoWindow = new google.maps.InfoWindow();

    this.renderGoogleMarkers();
    this.updateEngineIndicator('Google Maps JS API (Active)');
  }

  renderGoogleMarkers() {
    this.clearMarkers();
    const vehicles = this.getVehicles();
    const stations = this.getStations();
    const receivers = this.getLoraReceivers();

    // 1. Render LoRa Receivers & Coverage Circles
    receivers.forEach(rx => {
      if (this.showLoraCoverage) {
        const circle = new google.maps.Circle({
          strokeColor: '#7C3AED',
          strokeOpacity: 0.35,
          strokeWeight: 1,
          fillColor: '#7C3AED',
          fillOpacity: 0.04,
          map: this.googleMap,
          center: rx.coords,
          radius: rx.coverageRadiusMeters || 20000,
          clickable: false
        });
        this.loraCircles.push(circle);
      }

      const marker = new google.maps.Marker({
        position: rx.coords,
        map: this.googleMap,
        title: `${rx.id} - ${rx.name}`,
        icon: {
          url: this.getLoraSvgUrl(rx.id === this.selectedLoraId),
          scaledSize: new google.maps.Size(30, 30),
          anchor: new google.maps.Point(15, 15)
        },
        label: {
          text: rx.id,
          color: '#5B21B6',
          fontSize: '9px',
          fontWeight: '700'
        },
        zIndex: 20
      });

      marker.addListener('click', () => {
        this.selectedLoraId = rx.id;
        this.openGoogleLoraPopup(rx, marker);
      });

      this.loraMarkers.set(rx.id, marker);
    });

    // 2. Render Emergency Stations
    stations.forEach(stn => {
      const stationIcon = {
        url: this.getStationSvgUrl(stn.type),
        scaledSize: new google.maps.Size(28, 28),
        anchor: new google.maps.Point(14, 14)
      };

      const marker = new google.maps.Marker({
        position: stn.coords,
        map: this.googleMap,
        title: stn.name,
        icon: stationIcon,
        zIndex: 15
      });

      marker.addListener('click', () => {
        if (this.activeGoogleInfoWindow) {
          this.activeGoogleInfoWindow.setContent(this.buildStationPopupHtml(stn, '#1E3A8A'));
          this.activeGoogleInfoWindow.open(this.googleMap, marker);
        }
      });

      this.stationMarkers.push(marker);
      this.stationMarkersMap.set(stn.id, marker);
    });

    // 3. Render Two-Wheeler Markers
    vehicles.forEach(veh => {
      // Guard: do not render at (0, 0) or if GPS fix is unavailable
      if (!veh.coords || veh.gpsValid === false || (veh.coords.lat === 0 && veh.coords.lng === 0)) {
        return;
      }

      const isSelected = veh.vehicleId === this.selectedVehicleId;
      const isAccident = veh.status === 'Accident Detected';
      const iconUrl = this.getMotorcycleSvgUrl(veh.status, isSelected);
      const marker = new google.maps.Marker({
        position: veh.coords,
        map: this.googleMap,
        title: `${veh.vehicleId} (${veh.model})`,
        icon: {
          url: iconUrl,
          scaledSize: new google.maps.Size(isSelected ? 38 : 32, isSelected ? 38 : 32),
          anchor: new google.maps.Point(isSelected ? 19 : 16, isSelected ? 19 : 16)
        },
        label: {
          text: veh.vehicleId,
          color: isAccident ? '#DC2626' : '#0F172A',
          fontSize: '10px',
          fontWeight: '700'
        },
        zIndex: isSelected ? 100 : (isAccident ? 60 : 30)
      });

      marker.addListener('click', () => {
        if (window.hillguardStore) {
          window.hillguardStore.selectVehicle(veh.vehicleId);
        }
      });

      this.markers.set(veh.vehicleId, marker);
    });

    // 4. Draw Signal & Hospital Distance Link Lines for selected vehicle
    this.renderGoogleSignalLink();
  }

  renderGoogleSignalLink() {
    if (this.signalLinkLayer) {
      this.signalLinkLayer.setMap(null);
      this.signalLinkLayer = null;
    }
    if (this.hospitalLinkLayer) {
      this.hospitalLinkLayer.setMap(null);
      this.hospitalLinkLayer = null;
    }
    if (!this.selectedVehicleId || !this.googleMap) return;
    const veh = this.getVehicles().find(v => v.vehicleId === this.selectedVehicleId);
    if (!veh || !veh.coords || veh.gpsValid === false || (veh.coords.lat === 0 && veh.coords.lng === 0)) return;

    const nearest = window.findNearestLoraReceiver ? window.findNearestLoraReceiver(veh.coords) : null;
    if (nearest && nearest.receiver) {
      const lineColor = veh.status === 'Accident Detected' ? '#DC2626' : '#7C3AED';
      this.signalLinkLayer = new google.maps.Polyline({
        path: [veh.coords, nearest.receiver.coords],
        geodesic: true,
        strokeColor: lineColor,
        strokeOpacity: 0,
        icons: [{
          icon: { path: 'M 0,-1 0,1', strokeOpacity: 0.85, scale: 3 },
          offset: '0',
          repeat: '14px'
        }],
        map: this.googleMap
      });
    }

    const nearestHosp = window.findNearestHospital ? window.findNearestHospital(veh.coords, this.getStations()) : null;
    if (nearestHosp && nearestHosp.hospital) {
      this.hospitalLinkLayer = new google.maps.Polyline({
        path: [veh.coords, nearestHosp.hospital.coords],
        geodesic: true,
        strokeColor: '#2563EB',
        strokeOpacity: 0,
        icons: [{
          icon: { path: 'M 0,-1 0,1', strokeOpacity: 0.9, scale: 3 },
          offset: '0',
          repeat: '10px'
        }],
        map: this.googleMap
      });
    }
  }

  openGoogleLoraPopup(rx, marker) {
    if (!this.activeGoogleInfoWindow) return;
    this.activeGoogleInfoWindow.setContent(this.buildLoraPopupHtml(rx));
    this.activeGoogleInfoWindow.open(this.googleMap, marker);
  }

  // --- LIGHT MAP FALLBACK (Leaflet Clean Light Google-Style) ---
  initLightMapFallback() {
    this.engine = 'fallback-light';
    this.container.innerHTML = '';

    if (typeof L === 'undefined') {
      this.container.innerHTML = `
        <div style="padding: 24px; text-align: center; color: #64748b;">
          <h3>Loading Map Engine...</h3>
        </div>
      `;
      return;
    }

    if (this.leafletMap) {
      this.leafletMap.remove();
      this.leafletMap = null;
    }

    this.leafletMap = L.map(this.containerId, {
      center: [this.overallCenter.lat, this.overallCenter.lng],
      zoom: this.overallZoom,
      zoomControl: false,
      attributionControl: false
    });

    L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png', {
      maxZoom: 19,
      subdomains: 'abcd'
    }).addTo(this.leafletMap);

    L.control.zoom({ position: 'bottomright' }).addTo(this.leafletMap);

    this.renderLeafletMarkers();
    this.updateEngineIndicator('Light Hill Map (Ready)');
  }

  renderLeafletMarkers() {
    this.clearMarkers();
    const vehicles = this.getVehicles();
    const stations = this.getStations();
    const receivers = this.getLoraReceivers();

    // 1. Render LoRa Receivers & Coverage Circles
    receivers.forEach(rx => {
      if (this.showLoraCoverage) {
        const circle = L.circle([rx.coords.lat, rx.coords.lng], {
          radius: rx.coverageRadiusMeters || 20000,
          color: '#7C3AED',
          weight: 1,
          opacity: 0.4,
          dashArray: '5, 5',
          fillColor: '#7C3AED',
          fillOpacity: 0.05,
          interactive: false
        }).addTo(this.leafletMap);
        this.loraCircles.push(circle);
      }

      const isSelected = rx.id === this.selectedLoraId;
      const antennaSvg = `
        <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M4.9 19.1C1 15.2 1 8.8 4.9 4.9"></path>
          <path d="M7.8 16.2c-2.3-2.3-2.3-6.1 0-8.5"></path>
          <circle cx="12" cy="12" r="2" fill="currentColor"></circle>
          <path d="M16.2 7.8c2.3 2.3 2.3 6.1 0 8.5"></path>
          <path d="M19.1 4.9C23 8.8 23 15.1 19.1 19"></path>
        </svg>
      `;

      const loraIcon = L.divIcon({
        className: 'custom-lora-marker',
        html: `
          <div class="lora-pin-container ${isSelected ? 'selected' : ''}" id="lora-pin-${rx.id}">
            <div class="lora-pin-badge" title="${rx.name}">
              ${antennaSvg}
            </div>
            <div class="lora-pin-label">${rx.id}</div>
          </div>
        `,
        iconSize: [54, 44],
        iconAnchor: [27, 16]
      });

      const marker = L.marker([rx.coords.lat, rx.coords.lng], { icon: loraIcon, zIndexOffset: 200 }).addTo(this.leafletMap);
      marker.bindPopup(this.buildLoraPopupHtml(rx), { maxWidth: 280 });
      marker.on('click', () => {
        this.selectedLoraId = rx.id;
      });
      this.loraMarkers.set(rx.id, marker);
    });

    // 2. Render Emergency Stations
    stations.forEach(stn => {
      let badgeColor = '#2563EB';
      let iconSymbol = 'H';
      if (stn.type.includes('Police')) {
        badgeColor = '#0284C7';
        iconSymbol = 'P';
      } else if (stn.type.includes('Fire')) {
        badgeColor = '#D97706';
        iconSymbol = 'F';
      }

      const stationIcon = L.divIcon({
        className: 'station-pin',
        html: `
          <div style="
            width: 26px; 
            height: 26px; 
            background: #FFFFFF; 
            border: 2px solid ${badgeColor}; 
            border-radius: 4px; 
            display: flex; 
            align-items: center; 
            justify-content: center; 
            font-size: 11px; 
            font-weight: 800; 
            color: ${badgeColor}; 
            box-shadow: 0 1px 4px rgba(0,0,0,0.2);
          ">
            ${iconSymbol}
          </div>
        `,
        iconSize: [26, 26],
        iconAnchor: [13, 13]
      });

      const marker = L.marker([stn.coords.lat, stn.coords.lng], { icon: stationIcon }).addTo(this.leafletMap);
      marker.bindPopup(this.buildStationPopupHtml(stn, badgeColor));
      this.stationMarkers.push(marker);
      this.stationMarkersMap.set(stn.id, marker);
    });

    // 3. Render Two-Wheeler Markers
    vehicles.forEach(veh => {
      // Guard: do not render at (0, 0) or if GPS fix is unavailable
      if (!veh.coords || veh.gpsValid === false || (veh.coords.lat === 0 && veh.coords.lng === 0)) {
        return;
      }

      const isSelected = veh.vehicleId === this.selectedVehicleId;
      const statusClass = veh.status === 'Accident Detected' ? 'accident' : (veh.status === 'Warning' ? 'warning' : 'normal');

      let borderColor = '#16A34A';
      if (statusClass === 'accident') borderColor = '#DC2626';
      if (statusClass === 'warning') borderColor = '#D97706';

      const motoIconSvg = `
        <svg viewBox="0 0 24 24" width="16" height="16" fill="${borderColor}">
          <path d="M5 20.5A3.5 3.5 0 0 1 1.5 17 3.5 3.5 0 0 1 5 13.5a3.5 3.5 0 0 1 3.5 3.5A3.5 3.5 0 0 1 5 20.5m0-5A1.5 1.5 0 0 0 3.5 17 1.5 1.5 0 0 0 5 18.5 1.5 1.5 0 0 0 6.5 17 1.5 1.5 0 0 0 5 15.5m14 5a3.5 3.5 0 0 1-3.5-3.5 3.5 3.5 0 0 1 3.5-3.5 3.5 3.5 0 0 1 3.5 3.5 3.5 3.5 0 0 1-3.5 3.5m0-5a1.5 1.5 0 0 0-1.5 1.5 1.5 1.5 0 0 0 1.5 1.5 1.5 1.5 0 0 0 1.5-1.5 1.5 1.5 0 0 0-1.5-1.5M7.8 13.5l2.4-4.8 1.8.9-1.9 3.9h5.7l1.7-3.4-1.3-.7 1.8-.9 1.4.7 1.5-3.1L22.2 7l-2 4.1c-.6-.4-1.4-.6-2.2-.6h-6.4l-1.4-2.8H7v2h2.2l1.5 3.1c-.9.2-1.7.7-2.3 1.4l-.6-.7Z"/>
        </svg>
      `;

      const markerHtml = `
        <div class="moto-pin-container ${isSelected ? 'selected' : ''}" id="pin-${veh.vehicleId}">
          <div class="moto-pin-badge ${statusClass}">
            ${motoIconSvg}
          </div>
          <div class="moto-pin-label ${statusClass === 'accident' ? 'accident' : ''}">${veh.vehicleId}</div>
        </div>
      `;

      const customIcon = L.divIcon({
        className: 'custom-moto-marker',
        html: markerHtml,
        iconSize: [64, 48],
        iconAnchor: [32, 20]
      });

      const marker = L.marker([veh.coords.lat, veh.coords.lng], {
        icon: customIcon,
        zIndexOffset: isSelected ? 1000 : (statusClass === 'accident' ? 500 : 100)
      }).addTo(this.leafletMap);

      marker.bindPopup(this.buildVehiclePopupHtml(veh), {
        maxWidth: 290,
        offset: [0, -14]
      });

      marker.on('click', () => {
        if (window.hillguardStore) {
          window.hillguardStore.selectVehicle(veh.vehicleId);
        }
      });

      this.markers.set(veh.vehicleId, marker);
    });

    // 4. Draw Signal Link Line for selected vehicle
    this.renderLeafletSignalLink();
  }

  renderLeafletSignalLink() {
    if (this.signalLinkLayer && this.leafletMap) {
      this.leafletMap.removeLayer(this.signalLinkLayer);
      this.signalLinkLayer = null;
    }
    if (this.hospitalLinkLayer && this.leafletMap) {
      this.leafletMap.removeLayer(this.hospitalLinkLayer);
      this.hospitalLinkLayer = null;
    }
    if (!this.selectedVehicleId || !this.leafletMap) return;
    const veh = this.getVehicles().find(v => v.vehicleId === this.selectedVehicleId);
    if (!veh || !veh.coords || veh.gpsValid === false || (veh.coords.lat === 0 && veh.coords.lng === 0)) return;

    const nearest = window.findNearestLoraReceiver ? window.findNearestLoraReceiver(veh.coords) : null;
    if (nearest && nearest.receiver) {
      const lineColor = veh.status === 'Accident Detected' ? '#DC2626' : '#7C3AED';
      this.signalLinkLayer = L.polyline(
        [
          [veh.coords.lat, veh.coords.lng],
          [nearest.receiver.coords.lat, nearest.receiver.coords.lng]
        ],
        {
          color: lineColor,
          weight: 2.5,
          opacity: 0.8,
          dashArray: '6, 6'
        }
      ).addTo(this.leafletMap);
    }

    const nearestHosp = window.findNearestHospital ? window.findNearestHospital(veh.coords, this.getStations()) : null;
    if (nearestHosp && nearestHosp.hospital) {
      this.hospitalLinkLayer = L.polyline(
        [
          [veh.coords.lat, veh.coords.lng],
          [nearestHosp.hospital.coords.lat, nearestHosp.hospital.coords.lng]
        ],
        {
          color: '#2563EB',
          weight: 2.5,
          opacity: 0.85,
          dashArray: '4, 6'
        }
      ).addTo(this.leafletMap);

      if (typeof this.hospitalLinkLayer.bindTooltip === 'function') {
        this.hospitalLinkLayer.bindTooltip(
          `🏥 ${nearestHosp.distanceText} to ${nearestHosp.hospital.name}`,
          { permanent: true, direction: 'center', className: 'hospital-dist-tooltip' }
        );
      }
    }
  }

  // --- POPUP HTML BUILDERS ---

  buildStationPopupHtml(stn, badgeColor = '#2563EB') {
    return `
      <div style="font-family: Inter, sans-serif; font-size: 12px; min-width: 210px; padding: 2px;">
        <div style="font-weight: 700; color: ${badgeColor}; font-size: 13px;">${stn.name}</div>
        <div style="color: #64748B; font-size: 11px; margin-bottom: 5px;">${stn.type}</div>
        <div style="background: #F8FAFC; border: 1px solid #E2E8F0; border-radius: 4px; padding: 6px 8px; font-size: 11px; line-height: 1.45;">
          <div><b>Address:</b> ${stn.address || 'Kodaikanal'}</div>
          <div><b>Tel:</b> <span style="font-family: monospace; color: #0F172A;">${stn.contact}</span></div>
          ${stn.availableAmbulances ? `<div><b>Ambulances:</b> ${stn.availableAmbulances} Ready</div>` : ''}
        </div>
      </div>
    `;
  }

  buildLoraPopupHtml(rx) {
    const rangeKm = ((rx.coverageRadiusMeters || 20000) / 1000).toFixed(0);
    return `
      <div style="font-family: Inter, sans-serif; font-size: 12px; min-width: 220px; padding: 2px;">
        <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 4px;">
          <span style="font-family: monospace; font-weight: 700; color: #6D28D9; font-size: 11px;">📡 ${rx.id}</span>
          <span style="background: #DCFCE7; color: #16A34A; font-size: 10px; font-weight: 700; padding: 1px 6px; border-radius: 3px;">● ${rx.status}</span>
        </div>
        <div style="font-weight: 700; color: #0F172A; font-size: 13px;">${rx.name}</div>
        <div style="color: #64748B; font-size: 11px; margin-bottom: 6px;">${rx.role} • ${rx.elevation}</div>
        <div style="background: #F8FAFC; border: 1px solid #E2E8F0; border-radius: 4px; padding: 6px 8px; font-size: 11px; line-height: 1.5;">
          <div><b>GPS:</b> <span style="font-family: monospace; color: #2563EB;">${rx.coords.lat.toFixed(4)}°N, ${rx.coords.lng.toFixed(4)}°E</span></div>
          <div><b>Range:</b> <span style="font-family: monospace; color: #6D28D9; font-weight: 700;">${rangeKm} km Radius</span></div>
          <div><b>Freq:</b> <span style="font-family: monospace;">${rx.frequency}</span></div>
          <div><b>Signal:</b> <span style="font-family: monospace; color: #16A34A;">${rx.rssi} (${rx.snr})</span></div>
          <div><b>Power:</b> ${rx.power}</div>
        </div>
      </div>
    `;
  }

  buildVehiclePopupHtml(veh) {
    const isAccident = veh.status === 'Accident Detected';
    const isWarning = veh.status === 'Warning';
    const hasGps = Boolean(veh.coords && veh.gpsValid !== false && (veh.coords.lat !== 0 || veh.coords.lng !== 0));
    let badgeBg = '#DCFCE7';
    let badgeColor = '#16A34A';
    if (isAccident) {
      badgeBg = '#FEE2E2';
      badgeColor = '#DC2626';
    } else if (isWarning) {
      badgeBg = '#FEF3C7';
      badgeColor = '#D97706';
    }

    const nearest = hasGps && window.findNearestLoraReceiver ? window.findNearestLoraReceiver(veh.coords) : null;
    const loraText = veh.receivingLora
      ? `${veh.receivingLora.receiverId} (${veh.receivingLora.signalRssi})`
      : (nearest ? `${nearest.receiver.id} (${nearest.estimatedRssi})` : 'ESP32 LoRa 433 MHz');
    const nearestHosp = hasGps && window.findNearestHospital ? window.findNearestHospital(veh.coords, this.getStations()) : null;

    return `
      <div style="font-family: Inter, sans-serif; font-size: 12px; min-width: 240px; padding: 2px;">
        <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 4px;">
          <span style="font-family: monospace; font-weight: 700; color: #0F172A;">${veh.vehicleId}</span>
          <span style="background: ${badgeBg}; color: ${badgeColor}; font-size: 10px; font-weight: 700; padding: 1px 6px; border-radius: 3px;">
            ${veh.status}
          </span>
        </div>
        <div style="font-weight: 600; color: #334155; font-size: 11px; margin-bottom: 4px;">${veh.model}</div>
        <div style="font-size: 11px; color: #0F172A; font-weight: 600; margin-bottom: 5px;">
          📍 ${hasGps ? veh.location : '<span style="color: #DC2626; font-weight: 700;">GPS FIX UNAVAILABLE</span>'}
        </div>
        <div style="background: #F8FAFC; border: 1px solid #E2E8F0; border-radius: 4px; padding: 6px 8px; font-size: 11px; line-height: 1.45;">
          ${hasGps ? `<div><b>Lat/Lng:</b> <span style="font-family: monospace; color: #2563EB;">${veh.coords.lat.toFixed(5)}°N, ${veh.coords.lng.toFixed(5)}°E</span></div>` : `<div><b>GPS:</b> <span style="color: #DC2626; font-weight: 700;">GPS FIX UNAVAILABLE</span></div>`}
          <div><b>LoRa RX:</b> <span style="font-family: monospace; color: #6D28D9;">${loraText}</span></div>
          ${nearestHosp ? `<div><b>Hospital:</b> <span style="color: #1D4ED8; font-weight: 700;">${nearestHosp.hospital.name} (${nearestHosp.distanceText})</span></div>` : ''}
          ${veh.incidentId ? `<div><b>Incident:</b> <span style="font-family: monospace; color: #DC2626; font-weight: 700;">${veh.incidentId}</span></div>` : ''}
        </div>
      </div>
    `;
  }

  // --- SELECTION & ZOOM ACTIONS ---

  /**
   * Smoothly zooms into an individual vehicle's exact sample GPS location,
   * centers the map, highlights its marker, draws the LoRa receiver link,
   * and opens the location popup.
   */
  zoomToVehicle(vehicleId, options = { openPopup: true }) {
    this.selectedVehicleId = vehicleId;
    this.selectedLoraId = null;
    const vehicle = this.getVehicles().find(v => v.vehicleId === vehicleId);
    if (!vehicle) return;

    this.invalidateSize();
    this.refreshAllMarkers();

    const hasGps = Boolean(vehicle.coords && vehicle.gpsValid !== false && (vehicle.coords.lat !== 0 || vehicle.coords.lng !== 0));
    if (!hasGps) {
      if (window.hillguardStore) {
        window.hillguardStore.showToast(`Selected ${vehicleId}: GPS FIX UNAVAILABLE (Waiting for GPS fix). Telemetry shown in right panel.`);
      }
      return;
    }

    const targetCoords = vehicle.coords;

    if (this.engine === 'google' && this.googleMap) {
      this.googleMap.panTo(targetCoords);
      this.googleMap.setZoom(this.focusZoom);

      if (options.openPopup && this.activeGoogleInfoWindow) {
        const marker = this.markers.get(vehicleId);
        if (marker) {
          this.activeGoogleInfoWindow.setContent(this.buildVehiclePopupHtml(vehicle));
          this.activeGoogleInfoWindow.open(this.googleMap, marker);
        }
      }
    } else if (this.engine === 'fallback-light' && this.leafletMap) {
      this.leafletMap.flyTo([targetCoords.lat, targetCoords.lng], this.focusZoom, {
        duration: 0.9,
        easeLinearity: 0.25
      });

      if (options.openPopup) {
        const marker = this.markers.get(vehicleId);
        if (marker) {
          setTimeout(() => {
            if (this.markers.get(vehicleId) === marker) {
              marker.openPopup();
            }
          }, 250);
        }
      }
    }
  }

  /**
   * Shared helper to center/zoom the map on a non-vehicle node and open its popup.
   */
  _focusMarkerOnMap(coords, zoomLevel, getMarker, openGoogleFn) {
    this.invalidateSize();
    this.refreshAllMarkers();

    const marker = getMarker();
    if (this.engine === 'google' && this.googleMap) {
      this.googleMap.panTo(coords);
      this.googleMap.setZoom(zoomLevel);
      if (marker && openGoogleFn) {
        openGoogleFn(marker);
      }
    } else if (this.engine === 'fallback-light' && this.leafletMap) {
      this.leafletMap.flyTo([coords.lat, coords.lng], zoomLevel, { duration: 0.8 });
      if (marker) {
        setTimeout(() => {
          marker.openPopup();
        }, 250);
      }
    }
  }

  /**
   * Focuses the map on a specific LoRa Receiver location and opens its info popup.
   */
  focusLoraReceiver(receiverId) {
    this.selectedLoraId = receiverId;
    this.selectedVehicleId = null;
    const rx = this.getLoraReceivers().find(r => r.id === receiverId);
    if (!rx) return;

    this._focusMarkerOnMap(
      rx.coords,
      15,
      () => this.loraMarkers.get(receiverId),
      marker => this.openGoogleLoraPopup(rx, marker)
    );
  }

  /**
   * Focuses the map on an emergency station / hospital location and opens its popup.
   */
  focusStation(stationId) {
    this.selectedLoraId = null;
    this.selectedVehicleId = null;
    const stn = this.getStations().find(s => s.id === stationId);
    if (!stn) return;

    this._focusMarkerOnMap(
      stn.coords,
      16,
      () => this.stationMarkersMap.get(stationId),
      marker => {
        if (this.activeGoogleInfoWindow) {
          this.activeGoogleInfoWindow.setContent(this.buildStationPopupHtml(stn, '#1E3A8A'));
          this.activeGoogleInfoWindow.open(this.googleMap, marker);
        }
      }
    );
  }

  /**
   * Returns to the complete Kodaikanal hill-station overview map.
   * Shows all two-wheeler markers and all LoRa receivers.
   */
  resetToOverallMap() {
    this.selectedVehicleId = null;
    this.selectedLoraId = null;

    this.invalidateSize();
    this.refreshAllMarkers();

    if (this.activeGoogleInfoWindow) {
      this.activeGoogleInfoWindow.close();
    }

    if (this.engine === 'google' && this.googleMap) {
      this.googleMap.panTo(this.overallCenter);
      this.googleMap.setZoom(this.overallZoom);
    } else if (this.engine === 'fallback-light' && this.leafletMap) {
      this.leafletMap.closePopup();
      this.leafletMap.flyTo([this.overallCenter.lat, this.overallCenter.lng], this.overallZoom, {
        duration: 0.9
      });
    }
  }

  clearMarkers() {
    if (this.engine === 'google') {
      this.markers.forEach(m => m.setMap(null));
      this.loraMarkers.forEach(m => m.setMap(null));
      this.loraCircles.forEach(c => c.setMap(null));
      this.stationMarkers.forEach(m => m.setMap(null));
      if (this.signalLinkLayer) {
        this.signalLinkLayer.setMap(null);
        this.signalLinkLayer = null;
      }
      if (this.hospitalLinkLayer) {
        this.hospitalLinkLayer.setMap(null);
        this.hospitalLinkLayer = null;
      }
    } else if (this.engine === 'fallback-light' && this.leafletMap) {
      this.markers.forEach(m => this.leafletMap.removeLayer(m));
      this.loraMarkers.forEach(m => this.leafletMap.removeLayer(m));
      this.loraCircles.forEach(c => this.leafletMap.removeLayer(c));
      this.stationMarkers.forEach(m => this.leafletMap.removeLayer(m));
      if (this.signalLinkLayer) {
        this.leafletMap.removeLayer(this.signalLinkLayer);
        this.signalLinkLayer = null;
      }
      if (this.hospitalLinkLayer) {
        this.leafletMap.removeLayer(this.hospitalLinkLayer);
        this.hospitalLinkLayer = null;
      }
    }
    this.markers.clear();
    this.loraMarkers.clear();
    this.stationMarkersMap.clear();
    this.loraCircles = [];
    this.stationMarkers = [];
  }

  // --- SVG Marker Generators ---

  getMotorcycleSvgUrl(status, isSelected = false) {
    let color = '#16A34A'; // Green Normal
    if (status === 'Accident Detected') color = '#DC2626'; // Red Accident
    if (status === 'Warning') color = '#D97706'; // Orange Warning
    const strokeW = isSelected ? 4 : 3;

    const svg = `
      <svg xmlns="http://www.w3.org/2000/svg" width="36" height="36" viewBox="0 0 36 36">
        <circle cx="18" cy="18" r="15" fill="#FFFFFF" stroke="${color}" stroke-width="${strokeW}"/>
        <path fill="${color}" transform="translate(7, 7) scale(0.9)" d="M5 20.5A3.5 3.5 0 0 1 1.5 17 3.5 3.5 0 0 1 5 13.5a3.5 3.5 0 0 1 3.5 3.5A3.5 3.5 0 0 1 5 20.5m0-5A1.5 1.5 0 0 0 3.5 17 1.5 1.5 0 0 0 5 18.5 1.5 1.5 0 0 0 6.5 17 1.5 1.5 0 0 0 5 15.5m14 5a3.5 3.5 0 0 1-3.5-3.5 3.5 3.5 0 0 1 3.5-3.5 3.5 3.5 0 0 1 3.5 3.5 3.5 3.5 0 0 1-3.5 3.5m0-5a1.5 1.5 0 0 0-1.5 1.5 1.5 1.5 0 0 0 1.5 1.5 1.5 1.5 0 0 0 1.5-1.5 1.5 1.5 0 0 0-1.5-1.5M7.8 13.5l2.4-4.8 1.8.9-1.9 3.9h5.7l1.7-3.4-1.3-.7 1.8-.9 1.4.7 1.5-3.1L22.2 7l-2 4.1c-.6-.4-1.4-.6-2.2-.6h-6.4l-1.4-2.8H7v2h2.2l1.5 3.1c-.9.2-1.7.7-2.3 1.4l-.6-.7Z"/>
      </svg>
    `;
    return 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(svg);
  }

  getLoraSvgUrl(isSelected = false) {
    const strokeW = isSelected ? 3 : 2;
    const svg = `
      <svg xmlns="http://www.w3.org/2000/svg" width="30" height="30" viewBox="0 0 30 30">
        <rect x="2" y="2" width="26" height="26" rx="5" fill="#FFFFFF" stroke="#7C3AED" stroke-width="${strokeW}"/>
        <g transform="translate(5, 5) scale(0.83)" fill="none" stroke="#7C3AED" stroke-width="2.2" stroke-linecap="round">
          <path d="M4.9 19.1C1 15.2 1 8.8 4.9 4.9"/>
          <path d="M7.8 16.2c-2.3-2.3-2.3-6.1 0-8.5"/>
          <circle cx="12" cy="12" r="2" fill="#7C3AED"/>
          <path d="M16.2 7.8c2.3 2.3 2.3 6.1 0 8.5"/>
          <path d="M19.1 4.9C23 8.8 23 15.1 19.1 19"/>
        </g>
      </svg>
    `;
    return 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(svg);
  }

  getStationSvgUrl(type) {
    let color = '#2563EB';
    if (type.includes('Police')) color = '#0284C7';
    if (type.includes('Fire')) color = '#D97706';

    const svg = `
      <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 28 28">
        <rect x="2" y="2" width="24" height="24" rx="4" fill="#FFFFFF" stroke="${color}" stroke-width="2"/>
        <path d="M14 7v14M7 14h14" stroke="${color}" stroke-width="3" stroke-linecap="round"/>
      </svg>
    `;
    return 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(svg);
  }

  updateEngineIndicator(label) {
    const el = document.getElementById('map-engine-indicator');
    if (el) {
      el.textContent = label;
    }
  }
}

window.HillGuardMapService = HillGuardMapService;
