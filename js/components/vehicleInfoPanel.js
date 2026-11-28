/**
 * HILLGUARD - Individual Vehicle Information Panel Component
 * Right-side white panel showing selected two-wheeler telemetry and CAD actions
 */

function renderVehicleInfoPanel(container) {
  const store = window.hillguardStore;
  const selectedId = store.state.selectedVehicleId;

  if (!selectedId) {
    container.className = 'vehicle-info-panel hidden';
    container.innerHTML = '';
    return;
  }

  const vehicle = store.state.vehicles.find(v => v.vehicleId === selectedId);
  if (!vehicle) {
    container.className = 'vehicle-info-panel hidden';
    container.innerHTML = '';
    return;
  }

  container.className = 'vehicle-info-panel';

  const isAccident = vehicle.status === 'Accident Detected';
  const isWarning = vehicle.status === 'Warning';
  const isNormal = vehicle.status === 'Normal';

  const hasGps = Boolean(vehicle.coords && vehicle.gpsValid !== false && (vehicle.coords.lat !== 0 || vehicle.coords.lng !== 0));

  const nearestLora = hasGps && window.findNearestLoraReceiver ? window.findNearestLoraReceiver(vehicle.coords) : null;
  const rxId = vehicle.receivingLora ? vehicle.receivingLora.receiverId : (nearestLora ? nearestLora.receiver.id : 'ESP32-LORA-RX');
  const rxName = vehicle.receivingLora ? vehicle.receivingLora.receiverName : (nearestLora ? nearestLora.receiver.name : "ESP32 433MHz LoRa Gateway");
  const rxRssi = vehicle.receivingLora ? vehicle.receivingLora.signalRssi : (nearestLora ? nearestLora.estimatedRssi : '-75 dBm');
  const rxDist = vehicle.receivingLora ? vehicle.receivingLora.distanceKm : (nearestLora ? `${nearestLora.distanceKm} km` : 'Direct USB Link');
  const nearestHospital = hasGps && window.findNearestHospital ? window.findNearestHospital(vehicle.coords, store.state.emergencyStations) : null;

  let statusBadge = `<span class="badge badge-normal">● Normal</span>`;
  if (isAccident) {
    statusBadge = `<span class="badge badge-accident">● Accident Detected</span>`;
  } else if (isWarning) {
    statusBadge = `<span class="badge badge-warning">▲ Warning</span>`;
  }

  container.innerHTML = `
    <!-- Panel Header -->
    <div class="panel-header">
      <div>
        <div class="panel-header-title">
          <span>${vehicle.vehicleId}</span>
          ${statusBadge}
        </div>
        <div style="font-size: 11px; color: #64748B; margin-top: 2px;">
          ${vehicle.model}
        </div>
      </div>
      <!-- "Back to Overall Map" button -->
      <button id="btn-back-to-overall" class="btn-back-map" title="Return to complete Kodaikanal hill map">
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="15 18 9 12 15 6"></polyline></svg>
        <span>Back to Overall Map</span>
      </button>
    </div>

    <!-- Panel Body -->
    <div class="panel-body">

      <!-- Critical Alert Banner if Accident Detected -->
      ${isAccident ? `
        <div style="background-color: #FEF2F2; border: 1px solid #FECACA; border-left: 4px solid #DC2626; border-radius: 4px; padding: 10px 12px;">
          <div style="display: flex; align-items: center; justify-content: space-between;">
            <div style="font-size: 11px; font-weight: 700; color: #B91C1C; text-transform: uppercase;">
              EMERGENCY CRASH ALERT
            </div>
            <span style="font-size: 10px; font-weight: 700; background: #DC2626; color: #fff; padding: 1px 6px; border-radius: 3px;">
              ${vehicle.severity}
            </span>
          </div>
          <div style="font-size: 12px; font-weight: 700; color: #991B1B; margin-top: 3px;">
            Incident ID: ${vehicle.incidentId}
          </div>
          <div style="font-size: 11px; color: #7F1D1D; margin-top: 2px;">
            Status: <b>${vehicle.responseStatus}</b>
          </div>
        </div>
      ` : ''}

      <!-- Location Description (Prominently Positioned with GPS Fix Validation) -->
      <div style="background-color: ${hasGps ? '#F8FAFC' : '#FEF2F2'}; border: 1px solid ${hasGps ? '#E2E8F0' : '#FECACA'}; border-radius: 4px; padding: 10px 12px;">
        <div style="font-size: 11px; font-weight: 700; color: ${hasGps ? '#475569' : '#DC2626'}; text-transform: uppercase; margin-bottom: 4px;">
          ${hasGps ? 'Current GPS Location' : 'Satellite Positioning Status'}
        </div>
        <div style="font-size: 12px; font-weight: 700; color: ${hasGps ? '#0F172A' : '#DC2626'};">
          📍 ${hasGps ? vehicle.location : '<span style="color: #DC2626; font-weight: 800;">GPS FIX UNAVAILABLE</span>'}
        </div>
        ${hasGps ? `
          <div style="font-size: 11px; color: #2563EB; font-family: var(--font-mono); margin-top: 3px; font-weight: 600;">
            ${vehicle.coords.lat.toFixed(5)}° N, ${vehicle.coords.lng.toFixed(5)}° E (${vehicle.elevation || 'Hill Sector'})
          </div>
        ` : `
          <div style="font-size: 11px; color: #991B1B; margin-top: 3px;">
            ⚠️ Vehicle in tunnel, dense tree canopy, or searching for satellite lock. Coordinates not plotted at (0, 0).
          </div>
        `}
        <div style="font-size: 11px; color: #64748B; margin-top: 4px;">
          ${vehicle.notes}
        </div>
      </div>

      <!-- Receiving LoRa Gateway Info -->
      <div style="background-color: #F5F3FF; border: 1px solid #DDD6FE; border-radius: 4px; padding: 9px 12px; font-size: 11px;">
        <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 3px;">
          <span style="font-weight: 700; color: #5B21B6; text-transform: uppercase;">📡 LoRa Base Receiver</span>
          <button onclick="window.hillguardStore.focusLoraReceiver('${rxId}')" style="background: #FFFFFF; border: 1px solid #C4B5FD; color: #6D28D9; font-size: 10px; font-weight: 600; padding: 1px 6px; border-radius: 3px; cursor: pointer;">
            Locate ${rxId}
          </button>
        </div>
        <div style="font-weight: 600; color: #0F172A;">${rxName}</div>
        <div style="color: #4C1D95; font-family: var(--font-mono); margin-top: 2px;">
          RSSI: <b>${rxRssi}</b> • Dist: <b>${rxDist}</b> • Band: <b>433 MHz SX1278</b>
        </div>
      </div>

      <!-- Nearest Hospital & Distance -->
      ${nearestHospital ? `
        <div style="background-color: #EFF6FF; border: 1px solid #BFDBFE; border-radius: 4px; padding: 9px 12px; font-size: 11px;">
          <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 3px;">
            <span style="font-weight: 700; color: #1E40AF; text-transform: uppercase;">🏥 Nearest Hospital</span>
            <button onclick="window.hillguardStore.focusStation('${nearestHospital.hospital.id}')" style="background: #FFFFFF; border: 1px solid #93C5FD; color: #1D4ED8; font-size: 10px; font-weight: 600; padding: 1px 6px; border-radius: 3px; cursor: pointer;">
              Locate Hospital
            </button>
          </div>
          <div style="font-weight: 600; color: #0F172A;">${nearestHospital.hospital.name}</div>
          <div style="color: #1E3A8A; font-family: var(--font-mono); margin-top: 2px;">
            Distance from Vehicle: <b>${nearestHospital.distanceText}</b>
          </div>
          <div style="color: #475569; font-size: 10px; margin-top: 2px;">
            Tel: <b class="font-mono">${nearestHospital.hospital.contact}</b> • Ambulances: <b>${nearestHospital.hospital.availableAmbulances || 1}</b>
          </div>
        </div>
      ` : (hasGps ? '' : `
        <div style="background-color: #F8FAFC; border: 1px solid #E2E8F0; border-radius: 4px; padding: 8px 12px; font-size: 11px; color: #64748B;">
          🏥 <i>Nearest hospital distance requires a valid GPS fix.</i>
        </div>
      `)}

      <!-- Core Specification Table -->
      <div>
        <div style="font-size: 11px; font-weight: 700; color: #475569; text-transform: uppercase; margin-bottom: 6px; letter-spacing: 0.04em;">
          Vehicle & Telemetry Details
        </div>
        <table class="info-table">
          <tbody>
            <tr>
              <th>Vehicle ID</th>
              <td class="font-mono">${vehicle.vehicleId}</td>
            </tr>
            <tr>
              <th>Vehicle Type</th>
              <td>${vehicle.vehicleType}</td>
            </tr>
            <tr>
              <th>GPS Latitude</th>
              <td class="font-mono" style="color: ${hasGps ? '#2563EB' : '#DC2626'}; font-weight: ${hasGps ? '400' : '700'};">
                ${hasGps ? `${vehicle.coords.lat.toFixed(5)}° N` : '<span style="color: #DC2626; font-weight: 700;">GPS FIX UNAVAILABLE</span>'}
              </td>
            </tr>
            <tr>
              <th>GPS Longitude</th>
              <td class="font-mono" style="color: ${hasGps ? '#2563EB' : '#DC2626'}; font-weight: ${hasGps ? '400' : '700'};">
                ${hasGps ? `${vehicle.coords.lng.toFixed(5)}° E` : '<span style="color: #DC2626; font-weight: 700;">GPS FIX UNAVAILABLE</span>'}
              </td>
            </tr>
            <tr>
              <th>GPS Fix Status</th>
              <td class="font-mono" style="color: ${hasGps ? '#16A34A' : '#DC2626'}; font-weight: 700;">
                ${hasGps ? '● 3D FIX (LOCKED)' : '▲ GPS FIX UNAVAILABLE'}
              </td>
            </tr>
            <tr>
              <th>Elevation</th>
              <td class="font-mono">${vehicle.elevation || (hasGps ? '2,100 m' : 'N/A')}</td>
            </tr>
            ${nearestHospital ? `
              <tr>
                <th>Nearest Hospital</th>
                <td class="font-mono" style="color: #1D4ED8; font-weight: 700;">${nearestHospital.distanceText}</td>
              </tr>
            ` : ''}
            <tr>
              <th>Accident Status</th>
              <td style="color: ${isAccident ? '#DC2626' : (isWarning ? '#D97706' : '#16A34A')}; font-weight: 700;">
                ${vehicle.detectionStatus}
              </td>
            </tr>
            <tr>
              <th>Impact Severity</th>
              <td style="font-weight: 700; color: ${isAccident ? '#DC2626' : (isWarning ? '#D97706' : '#64748B')};">
                ${vehicle.severity}
              </td>
            </tr>
            <tr>
              <th>Last Alert Time</th>
              <td class="font-mono">${vehicle.lastAlertTime}</td>
            </tr>
            ${vehicle.incidentId ? `
              <tr>
                <th>Incident ID</th>
                <td class="font-mono" style="color: #DC2626; font-weight: 700;">${vehicle.incidentId}</td>
              </tr>
            ` : ''}
            <tr>
              <th>Current Speed</th>
              <td class="font-mono">${vehicle.speedKmph} km/h</td>
            </tr>
            <tr>
              <th>Device Battery</th>
              <td class="font-mono">${vehicle.batteryPercent}%</td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Accident Telemetry Details (if impact) -->
      ${vehicle.impactTelemetry ? `
        <div style="background-color: #F8FAFC; border: 1px solid #E2E8F0; border-radius: 4px; padding: 10px 12px;">
          <div style="font-size: 11px; font-weight: 700; color: #475569; text-transform: uppercase; margin-bottom: 6px;">
            ESP32 LoRa Sensor Telemetry
          </div>
          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 8px; font-size: 11px;">
            <div>
              <span style="color: #64748B;">Impact Force:</span><br/>
              <b style="color: #DC2626; font-size: 13px;">${vehicle.impactTelemetry.peakGForce}</b>
            </div>
            <div>
              <span style="color: #64748B;">Rollover Angle:</span><br/>
              <b style="color: #D97706; font-size: 13px;">${vehicle.impactTelemetry.rolloverAngle}</b>
            </div>
            <div>
              <span style="color: #64748B;">Rollover Status:</span><br/>
              <b style="color: ${vehicle.impactTelemetry.rolloverStatus === 'YES' ? '#DC2626' : '#16A34A'}; font-size: 13px;">${vehicle.impactTelemetry.rolloverStatus || 'NO'}</b>
            </div>
            <div>
              <span style="color: #64748B;">Pre-Crash Speed:</span><br/>
              <b>${vehicle.impactTelemetry.preCrashSpeed}</b>
            </div>
            <div>
              <span style="color: #64748B;">LoRa RSSI:</span><br/>
              <b style="color: #16A34A; font-family: var(--font-mono);">${vehicle.impactTelemetry.signalRssi}</b>
            </div>
            <div>
              <span style="color: #64748B;">GPS Lock:</span><br/>
              <b style="color: ${hasGps ? '#16A34A' : '#DC2626'};">${vehicle.impactTelemetry.gpsFixText || (hasGps ? 'Valid 3D Fix' : 'GPS FIX UNAVAILABLE')}</b>
            </div>
          </div>
        </div>
      ` : ''}

      <!-- Rider & Vehicle Registration -->
      <div style="background-color: #F8FAFC; border: 1px solid #E2E8F0; border-radius: 4px; padding: 10px 12px; font-size: 12px;">
        <div style="font-size: 11px; font-weight: 700; color: #475569; text-transform: uppercase; margin-bottom: 4px;">
          Registered Rider & Contact
        </div>
        <div style="display: flex; justify-content: space-between;">
          <span style="color: #64748B;">Rider Name:</span>
          <b>${vehicle.riderName}</b>
        </div>
        <div style="display: flex; justify-content: space-between; margin-top: 2px;">
          <span style="color: #64748B;">Emergency Phone:</span>
          <b class="font-mono">${vehicle.phone}</b>
        </div>
        <div style="display: flex; justify-content: space-between; margin-top: 2px;">
          <span style="color: #64748B;">Registration:</span>
          <b class="font-mono">${vehicle.regNumber}</b>
        </div>
      </div>

      <!-- Emergency CAD Buttons -->
      <div style="display: flex; flex-direction: column; gap: 8px; margin-top: auto; padding-top: 8px;">
        ${isAccident && vehicle.responseStatus !== 'Acknowledged' ? `
          <button id="btn-ack-alert" class="btn-action-primary">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"></polyline></svg>
            <span>Acknowledge Alert</span>
          </button>
        ` : ''}

        ${isAccident && vehicle.responseStatus === 'Acknowledged' ? `
          <div style="background-color: #EFF6FF; border: 1px solid #BFDBFE; color: #1E40AF; padding: 8px 10px; border-radius: 4px; font-size: 11px; font-weight: 600; text-align: center;">
            ✓ Alert Acknowledged by Operator. Units dispatched.
          </div>
          <button id="btn-resolve-scene" class="btn-action-secondary" style="color: #16A34A; border-color: #BBF7D0;">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"></polyline></svg>
            <span>Mark Scene as Cleared / Resolved</span>
          </button>
        ` : ''}

        <!-- Center on vehicle location -->
        <button id="btn-re-center" class="btn-action-secondary">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"></polygon></svg>
          <span>View Accident Location</span>
        </button>

        <!-- Back to Overall Map -->
        <button id="btn-return-overall-bottom" class="btn-action-secondary">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="15 18 9 12 15 6"></polyline></svg>
          <span>Return to Overall Map</span>
        </button>
      </div>

    </div>
  `;

  // Attach button event listeners
  const backBtnTop = document.getElementById('btn-back-to-overall');
  const backBtnBottom = document.getElementById('btn-return-overall-bottom');
  const ackBtn = document.getElementById('btn-ack-alert');
  const reCenterBtn = document.getElementById('btn-re-center');
  const resolveBtn = document.getElementById('btn-resolve-scene');

  if (backBtnTop) {
    backBtnTop.addEventListener('click', () => {
      store.clearSelectedVehicle();
    });
  }

  if (backBtnBottom) {
    backBtnBottom.addEventListener('click', () => {
      store.clearSelectedVehicle();
    });
  }

  if (ackBtn) {
    ackBtn.addEventListener('click', () => {
      store.acknowledgeAlert(vehicle.vehicleId);
    });
  }

  if (resolveBtn) {
    resolveBtn.addEventListener('click', () => {
      store.resolveAlert(vehicle.vehicleId);
    });
  }

  if (reCenterBtn) {
    reCenterBtn.addEventListener('click', () => {
      if (!hasGps) {
        store.showToast(`GPS FIX UNAVAILABLE for ${vehicle.vehicleId}. No satellite coordinates to center.`);
        return;
      }
      if (window.globalMapService) {
        window.globalMapService.zoomToVehicle(vehicle.vehicleId);
      }
    });
  }
}

window.renderVehicleInfoPanel = renderVehicleInfoPanel;

