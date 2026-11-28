/**
 * HILLGUARD - Receiver Device Status Component
 * Real-time health monitoring of central HILLGUARD base receiver and all LoRa receiver towers
 */

function renderDeviceStatus(container) {
  const store = window.hillguardStore;
  const receiver = store.state.receiver;
  const loraReceivers = store.state.loraReceivers || [];

  container.innerHTML = `
    <div style="padding: 16px; display: flex; flex-direction: column; gap: 14px; height: 100%; overflow-y: auto;">
      <!-- Receiver Header Card -->
      <div style="background: #FFFFFF; border: 1px solid #E2E8F0; padding: 14px 18px; border-radius: 4px; display: flex; align-items: center; justify-content: space-between;">
        <div>
          <div style="display: flex; align-items: center; gap: 8px;">
            <span style="width: 9px; height: 9px; border-radius: 50%; background-color: #16A34A;"></span>
            <div style="font-size: 14px; font-weight: 700; color: #0F172A;">
              Central HILLGUARD LoRa Base Receiver (${loraReceivers[0] ? loraReceivers[0].id : 'LORA-RX-01'})
            </div>
            <span class="badge badge-normal" style="font-size: 10px;">ONLINE • CONNECTED</span>
          </div>
          <div style="font-size: 11px; color: #64748B; margin-top: 3px;">
            Master Station: Coaker's Peak Mountain Hub (ID: HGRD-BASE-KODAI-01 • 20 km Coverage Radius)
          </div>
        </div>
        <div style="display: flex; gap: 8px;">
          <button id="btn-show-receivers-map" class="btn-action-secondary" style="width: auto; padding: 6px 12px; color: #6D28D9; border-color: #DDD6FE;">
            📡 View Receiver on Map
          </button>
          <button id="btn-ping-gateway" class="btn-action-secondary" style="width: auto; padding: 6px 12px;">
            Ping Master Gateway
          </button>
        </div>
      </div>

      <!-- Grid of Hardware Metrics -->
      <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 12px;">
        <!-- 1. Frequency & Radio -->
        <div style="background: #FFFFFF; border: 1px solid #E2E8F0; padding: 12px 14px; border-radius: 4px;">
          <div style="font-size: 11px; font-weight: 600; color: #64748B; text-transform: uppercase;">Radio Link & Range</div>
          <div style="font-size: 15px; font-weight: 700; color: #0F172A; margin-top: 4px;">868.100 MHz • 20 km</div>
          <div style="font-size: 11px; color: #16A34A; margin-top: 2px;">99.8% Packet Integrity (IN865 Band)</div>
        </div>

        <!-- 2. Cellular GSM Fallback -->
        <div style="background: #FFFFFF; border: 1px solid #E2E8F0; padding: 12px 14px; border-radius: 4px;">
          <div style="font-size: 11px; font-weight: 600; color: #64748B; text-transform: uppercase;">Communication Fallback</div>
          <div style="font-size: 15px; font-weight: 700; color: #0F172A; margin-top: 4px;">4G M2M Cellular Mesh</div>
          <div style="font-size: 11px; color: #2563EB; margin-top: 2px;">Airtel / Jio Hill Tower Connected</div>
        </div>

        <!-- 3. GPS Satellite Constellation -->
        <div style="background: #FFFFFF; border: 1px solid #E2E8F0; padding: 12px 14px; border-radius: 4px;">
          <div style="font-size: 11px; font-weight: 600; color: #64748B; text-transform: uppercase;">GPS GNSS Sync</div>
          <div style="font-size: 15px; font-weight: 700; color: #0F172A; margin-top: 4px;">15 Satellites Locked</div>
          <div style="font-size: 11px; color: #16A34A; margin-top: 2px;">HDOP 0.82 (Stratum-1 Atomic PPS)</div>
        </div>

        <!-- 4. Receiver Power System -->
        <div style="background: #FFFFFF; border: 1px solid #E2E8F0; padding: 12px 14px; border-radius: 4px;">
          <div style="font-size: 11px; font-weight: 600; color: #64748B; text-transform: uppercase;">Receiver Power Status</div>
          <div style="font-size: 15px; font-weight: 700; color: #0F172A; margin-top: 4px;">Grid 230V + Solar 24.6V</div>
          <div style="font-size: 11px; color: #16A34A; margin-top: 2px;">LiFePO4 Reserve: 98% (48 hrs backup)</div>
        </div>
      </div>

      <!-- LoRa Receiver Nodes Table -->
      <div style="background: #FFFFFF; border: 1px solid #E2E8F0; border-radius: 4px; overflow: hidden;">
        <div style="padding: 10px 14px; background-color: #F8FAFC; border-bottom: 1px solid #E2E8F0; font-size: 12px; font-weight: 700; color: #0F172A;">
          LoRa Base Receiver Station (20 km Coverage Radius)
        </div>
        <table style="width: 100%; border-collapse: collapse; font-size: 12px; text-align: left;">
          <thead>
            <tr style="border-bottom: 1px solid #E2E8F0; color: #64748B; font-size: 11px;">
              <th style="padding: 8px 14px;">RECEIVER ID</th>
              <th style="padding: 8px 14px;">LOCATION & ELEVATION</th>
              <th style="padding: 8px 14px;">GPS COORDINATES</th>
              <th style="padding: 8px 14px;">FREQUENCY & RSSI</th>
              <th style="padding: 8px 14px;">RANGE</th>
              <th style="padding: 8px 14px;">STATUS</th>
              <th style="padding: 8px 14px; text-align: right;">MAP</th>
            </tr>
          </thead>
          <tbody>
            ${loraReceivers.map(rx => `
              <tr style="border-bottom: 1px solid #F1F5F9;">
                <td style="padding: 8px 14px; font-family: var(--font-mono); font-weight: 700; color: #5B21B6;">${rx.id}</td>
                <td style="padding: 8px 14px;">
                  <div style="font-weight: 600; color: #0F172A;">${rx.name}</div>
                  <div style="font-size: 10px; color: #64748B;">${rx.role} • ${rx.elevation}</div>
                </td>
                <td style="padding: 8px 14px; font-family: var(--font-mono); color: #2563EB;">
                  ${rx.coords.lat.toFixed(4)}°N, ${rx.coords.lng.toFixed(4)}°E
                </td>
                <td style="padding: 8px 14px; font-family: var(--font-mono);">
                  <div>${rx.frequency}</div>
                  <div style="font-size: 10px; color: #16A34A;">${rx.rssi} (${rx.snr})</div>
                </td>
                <td style="padding: 8px 14px; font-family: var(--font-mono); font-weight: 700; color: #5B21B6;">
                  ${((rx.coverageRadiusMeters || 20000) / 1000).toFixed(0)} km
                </td>
                <td style="padding: 8px 14px;"><span class="badge badge-normal">● ${rx.status}</span></td>
                <td style="padding: 8px 14px; text-align: right;">
                  <button
                    onclick="window.hillguardStore.focusLoraReceiver('${rx.id}')"
                    class="btn-action-secondary"
                    style="width: auto; display: inline-flex; padding: 4px 8px; font-size: 11px;"
                  >
                    Show on Map
                  </button>
                </td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>

      <!-- Raw Diagnostic Log -->
      <div style="background: #0F172A; border-radius: 4px; padding: 12px; color: #CBD5E1; font-family: var(--font-mono); font-size: 11px;">
        <div style="color: #64748B; margin-bottom: 6px;">// Central HILLGUARD Base Packet Console</div>
        <div>[10:48:32] RX LORA-RX-01: $HGBIKE,003,10.2381,77.4892,G4.8,R72,T104231*7A [CRC OK]</div>
        <div>[10:48:18] RX LORA-RX-01: $HGBIKE,002,10.2245,77.4810,G1.2,R44,T104812*3F [WARN TILT]</div>
        <div>[10:47:55] PING LORA-RX-01: COAKER'S PEAK HUB 2155M [20KM COVERAGE OK • 18ms]</div>
        <div>[10:47:10] HEARTBEAT: ${store.state.vehicles.length} TWO-WHEELERS MONITORED • LORA-RX-01 ONLINE</div>
      </div>
    </div>
  `;

  const primaryRxId = loraReceivers[0] ? loraReceivers[0].id : 'LORA-RX-01';

  const pingBtn = document.getElementById('btn-ping-gateway');
  if (pingBtn) {
    pingBtn.addEventListener('click', () => {
      store.showToast(`Central LoRa Receiver (${primaryRxId}) Online — 20 km Range Active (18ms latency).`);
    });
  }

  const showAllBtn = document.getElementById('btn-show-receivers-map');
  if (showAllBtn) {
    showAllBtn.addEventListener('click', () => {
      store.focusLoraReceiver(primaryRxId);
    });
  }
}

window.renderDeviceStatus = renderDeviceStatus;
