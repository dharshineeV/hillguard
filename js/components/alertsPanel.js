/**
 * HILLGUARD - Compact Emergency Alerts Panel Component
 * Displays recent alerts. Selecting an alert zooms to the vehicle and opens its info panel.
 */

function renderAlertsPanel(container) {
  const store = window.hillguardStore;
  const vehicles = store.getVisibleVehicles ? store.getVisibleVehicles() : store.state.vehicles;
  const selectedId = store.state.selectedVehicleId;

  // Filter two-wheelers with alert or warning status and sort Accidents before Warnings
  const alertVehicles = vehicles
    .filter(v => v.status === 'Accident Detected' || v.status === 'Warning')
    .sort((a, b) => {
      if (a.status === 'Accident Detected' && b.status !== 'Accident Detected') return -1;
      if (a.status !== 'Accident Detected' && b.status === 'Accident Detected') return 1;
      return 0;
    });

  container.innerHTML = `
    <div class="map-alerts-panel" id="alerts-floating-panel">
      <!-- Header -->
      <div class="alerts-header">
        <div style="display: flex; align-items: center; gap: 6px;">
          <span style="width: 7px; height: 7px; border-radius: 50%; background-color: #DC2626;"></span>
          <span>Emergency Alerts (${alertVehicles.length})</span>
        </div>
        <div style="display: flex; align-items: center; gap: 6px;">
          <button id="btn-alert-sound-test" style="background: none; border: none; cursor: pointer; color: #DC2626; font-size: 11px; padding: 2px;" title="Test Audio Siren">
            🔔
          </button>
          <button id="btn-toggle-alerts" style="background: none; border: none; cursor: pointer; color: #64748B;" title="Toggle Alerts Panel">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="6 9 12 15 18 9"></polyline></svg>
          </button>
        </div>
      </div>

      <!-- Alerts List -->
      <div class="alerts-list">
        ${alertVehicles.length === 0 ? `
          <div style="padding: 16px; text-align: center; color: #64748B; font-size: 11px;">
            ${(store.state.hardware && store.state.hardware.mode === 'hardware') 
              ? '⚡ Hardware Mode Active: Waiting for live ESP32 LoRa transmitter packets (demo accidents hidden)...' 
              : 'No active emergencies detected on hill roads.'}
          </div>
        ` : alertVehicles.map(veh => {
          const isAccident = veh.status === 'Accident Detected';
          const isSelected = veh.vehicleId === selectedId;
          const nearest = !veh.receivingLora && window.findNearestLoraReceiver ? window.findNearestLoraReceiver(veh.coords) : null;
          const rxLabel = veh.receivingLora ? veh.receivingLora.receiverId : (nearest ? nearest.receiver.id : 'LORA-RX-01');
          const nearestHosp = window.findNearestHospital ? window.findNearestHospital(veh.coords, store.state.emergencyStations) : null;

          return `
            <div 
              class="alert-card ${isAccident ? 'critical' : 'warning'} ${isSelected ? 'selected' : ''}"
              onclick="window.hillguardStore.selectVehicle('${veh.vehicleId}')"
            >
              <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 2px;">
                <span style="font-weight: 700; font-family: var(--font-mono); font-size: 11px; color: #0F172A;">
                  ${veh.vehicleId}
                </span>
                <span class="badge ${isAccident ? 'badge-accident' : 'badge-warning'}" style="font-size: 10px; padding: 1px 5px;">
                  ${veh.severity.toUpperCase()}
                </span>
              </div>
              <div style="font-size: 11px; font-weight: 500; color: #334155; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;" title="${veh.location}">
                📍 ${veh.location}
              </div>
              <div style="display: flex; align-items: center; justify-content: space-between; gap: 6px; font-size: 10px; margin-top: 3px;">
                <span style="color: #5B21B6; font-weight: 600;">📡 ${rxLabel}</span>
                ${nearestHosp ? `<span style="color: #1D4ED8; font-weight: 600; font-family: var(--font-mono);" title="${nearestHosp.hospital.name}">🏥 ${nearestHosp.distanceText}</span>` : ''}
              </div>
              <div style="display: flex; align-items: center; justify-content: space-between; margin-top: 4px; font-size: 10px; color: #64748B;">
                <span>Time: <b class="font-mono">${veh.lastAlertTime}</b></span>
                <span style="font-weight: 600; color: ${isAccident ? '#DC2626' : '#D97706'};">
                  ${veh.responseStatus || veh.detectionStatus}
                </span>
              </div>
            </div>
          `;
        }).join('')}
      </div>
    </div>
  `;

  // Toggle collapse
  const toggleBtn = document.getElementById('btn-toggle-alerts');
  const panel = document.getElementById('alerts-floating-panel');
  if (toggleBtn && panel) {
    toggleBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      panel.classList.toggle('collapsed');
    });
  }

  // Audio test button
  const soundTestBtn = document.getElementById('btn-alert-sound-test');
  if (soundTestBtn && window.tacticalAudio) {
    soundTestBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      window.tacticalAudio.playEmergencyAlert();
      store.showToast('🚨 Playing Emergency Crash Siren Sound');
    });
  }
}

window.renderAlertsPanel = renderAlertsPanel;

