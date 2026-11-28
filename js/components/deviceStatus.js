/**
 * HILLGUARD - Receiver Device Status Component
 * Real-time monitoring of ESP32 DevKit + SX1278 LoRa Receiver (USB Serial) & Gateway Hub
 */

function renderDeviceStatus(container) {
  const store = window.hillguardStore;
  const hw = store.state.hardware || {};
  const loraReceivers = store.state.loraReceivers || [];
  const isConnected = Boolean(hw.receiverConnected);
  const activePort = hw.activePort || 'Not Connected';
  const packetCount = hw.packetCount || 0;
  const lastPacketTime = hw.lastPacketTime || 'None';
  const lastPacketRaw = hw.lastPacketRaw || 'No packets received yet';

  container.innerHTML = `
    <div style="padding: 16px; display: flex; flex-direction: column; gap: 14px; height: 100%; overflow-y: auto;">

      <!-- Live ESP32 Hardware Status Card (Laptop 2 USB) -->
      <div style="background: #FFFFFF; border: 1px solid ${isConnected ? '#BBF7D0' : '#FECACA'}; padding: 16px 18px; border-radius: 6px; box-shadow: 0 1px 3px rgba(0,0,0,0.05);">
        <div style="display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 10px;">
          <div>
            <div style="display: flex; align-items: center; gap: 8px;">
              <span style="width: 10px; height: 10px; border-radius: 50%; background-color: ${isConnected ? '#16A34A' : '#DC2626'}; ${isConnected ? 'box-shadow: 0 0 8px #16A34A;' : ''}"></span>
              <div style="font-size: 15px; font-weight: 800; color: #0F172A;">
                ESP32 DevKit + SX1278 LoRa Receiver
              </div>
              <span class="badge ${isConnected ? 'badge-normal' : 'badge-accident'}" style="font-size: 11px;">
                ${isConnected ? `RECEIVER CONNECTED (${activePort})` : 'RECEIVER DISCONNECTED'}
              </span>
              <span class="badge" style="background: #F1F5F9; color: #475569; font-size: 11px;">
                Mode: ${(hw.mode || 'auto').toUpperCase()}
              </span>
            </div>
            <div style="font-size: 11px; color: #64748B; margin-top: 4px;">
              Laptop 2 USB Serial Bridge • 115200 Baud • 433 MHz SX1278 • Packets: <b>${packetCount}</b> • Last Rx: <b>${lastPacketTime}</b>
            </div>
          </div>

          <!-- Port Management Controls -->
          <div style="display: flex; align-items: center; gap: 8px; flex-wrap: wrap;">
            <select id="sel-com-port" style="padding: 6px 10px; border: 1px solid #CBD5E1; border-radius: 4px; font-size: 12px; font-family: var(--font-mono); background: #FFFFFF;">
              <option value="">Scanning ports...</option>
            </select>
            <button id="btn-connect-port" class="btn-action-primary" style="width: auto; padding: 6px 14px; font-size: 12px;">
              Connect Port
            </button>
            <button id="btn-refresh-ports" class="btn-action-secondary" style="width: auto; padding: 6px 10px; font-size: 12px;" title="Scan available USB COM ports">
              🔄 Scan
            </button>
            <button id="btn-test-packet" class="btn-action-secondary" style="width: auto; padding: 6px 12px; font-size: 12px; color: #B91C1C; border-color: #FECACA;" title="Inject a test ACC packet via local API">
              🧪 Test ACC Packet
            </button>
          </div>
        </div>

        <!-- ESP32 Hardware Specifications & Pinout -->
        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(210px, 1fr)); gap: 10px; margin-top: 14px;">
          <div style="background: #F8FAFC; border: 1px solid #E2E8F0; padding: 8px 12px; border-radius: 4px; font-size: 11px;">
            <div style="color: #64748B; font-weight: 600;">SX1278 LoRa Configuration</div>
            <div style="font-size: 13px; font-weight: 700; color: #0F172A; margin-top: 2px;">433.000 MHz • SF 10</div>
            <div style="color: #5B21B6; font-size: 10px;">BW: 125 kHz • Sync: 0x34</div>
          </div>
          <div style="background: #F8FAFC; border: 1px solid #E2E8F0; padding: 8px 12px; border-radius: 4px; font-size: 11px;">
            <div style="color: #64748B; font-weight: 600;">Hardware Pin Connections</div>
            <div style="font-size: 12px; font-weight: 700; color: #0F172A; margin-top: 2px; font-family: var(--font-mono);">
              SS:5 • RST:14 • DIO0:26
            </div>
            <div style="color: #64748B; font-size: 10px; font-family: var(--font-mono);">SCK:18 • MISO:19 • MOSI:23</div>
          </div>
          <div style="background: #F8FAFC; border: 1px solid #E2E8F0; padding: 8px 12px; border-radius: 4px; font-size: 11px;">
            <div style="color: #64748B; font-weight: 600;">USB Serial Settings</div>
            <div style="font-size: 13px; font-weight: 700; color: #0F172A; margin-top: 2px; font-family: var(--font-mono);">115200 Baud</div>
            <div style="color: #16A34A; font-size: 10px;">Newline-terminated (ACC packet)</div>
          </div>
          <div style="background: #F8FAFC; border: 1px solid #E2E8F0; padding: 8px 12px; border-radius: 4px; font-size: 11px;">
            <div style="color: #64748B; font-weight: 600;">Operating Mode</div>
            <div style="font-size: 13px; font-weight: 700; color: #0F172A; margin-top: 2px;">
              ${(hw.mode || 'auto').toUpperCase()}
            </div>
            <div style="color: #2563EB; font-size: 10px; cursor: pointer;" id="lnk-toggle-mode">Click to switch mode</div>
          </div>
        </div>
      </div>

      <!-- Secondary Metrics -->
      <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 12px;">
        <!-- 1. Coverage Range -->
        <div style="background: #FFFFFF; border: 1px solid #E2E8F0; padding: 12px 14px; border-radius: 4px;">
          <div style="font-size: 11px; font-weight: 600; color: #64748B; text-transform: uppercase;">LoRa RF Coverage</div>
          <div style="font-size: 15px; font-weight: 700; color: #0F172A; margin-top: 4px;">20 km Mountain Radius</div>
          <div style="font-size: 11px; color: #16A34A; margin-top: 2px;">Line of Sight / Ghat Road Fresnel Clear</div>
        </div>

        <!-- 2. Packet Pipeline -->
        <div style="background: #FFFFFF; border: 1px solid #E2E8F0; padding: 12px 14px; border-radius: 4px;">
          <div style="font-size: 11px; font-weight: 600; color: #64748B; text-transform: uppercase;">Packet Status</div>
          <div style="font-size: 15px; font-weight: 700; color: #0F172A; margin-top: 4px;">
            ${packetCount > 0 ? `${packetCount} Packets Ingested` : 'Waiting for Accident Data'}
          </div>
          <div style="font-size: 11px; color: #2563EB; margin-top: 2px;">Local Flask Polling: 1s Interval</div>
        </div>

        <!-- 3. GPS Synchronization -->
        <div style="background: #FFFFFF; border: 1px solid #E2E8F0; padding: 12px 14px; border-radius: 4px;">
          <div style="font-size: 11px; font-weight: 600; color: #64748B; text-transform: uppercase;">Vehicle GPS Monitor</div>
          <div style="font-size: 15px; font-weight: 700; color: ${hw.gpsStatus === 'GPS Available' ? '#16A34A' : (hw.gpsStatus === 'GPS Unavailable' ? '#DC2626' : '#64748B')}; margin-top: 4px;">
            ${hw.gpsStatus || 'Waiting for Data'}
          </div>
          <div style="font-size: 11px; color: #64748B; margin-top: 2px;">Zero (0,0) coordinate filter active</div>
        </div>

        <!-- 4. Central Hub Station -->
        <div style="background: #FFFFFF; border: 1px solid #E2E8F0; padding: 12px 14px; border-radius: 4px;">
          <div style="font-size: 11px; font-weight: 600; color: #64748B; text-transform: uppercase;">Base Station Gateway</div>
          <div style="font-size: 15px; font-weight: 700; color: #0F172A; margin-top: 4px;">Kodaikanal Central CAD</div>
          <div style="font-size: 11px; color: #16A34A; margin-top: 2px;">Single LoRa Master Node Active</div>
        </div>
      </div>

      <!-- Raw Diagnostic Serial Packet Log -->
      <div style="background: #0F172A; border-radius: 4px; padding: 14px; color: #CBD5E1; font-family: var(--font-mono); font-size: 11px; display: flex; flex-direction: column; gap: 4px;">
        <div style="display: flex; justify-content: space-between; color: #64748B; border-bottom: 1px solid #1E293B; padding-bottom: 6px; margin-bottom: 4px;">
          <span>// ESP32 Serial Live Stream (115200 baud)</span>
          <span style="color: #94A3B8;">Format: ACC,&lt;id&gt;,&lt;lat&gt;,&lt;lon&gt;,&lt;fix&gt;,&lt;impact_g&gt;,&lt;tilt&gt;,&lt;rollover&gt;,&lt;speed&gt;,RSSI=&lt;rssi&gt;</span>
        </div>
        <div id="device-raw-log" style="line-height: 1.6; max-height: 200px; overflow-y: auto;">
          <div style="color: #38BDF8;">[BRIDGE] Serial port listener: ${isConnected ? `Connected on ${activePort}` : 'Disconnected / Scanning'}</div>
          <div style="color: #A855F7;">[CONFIG] 433 MHz | SF10 | BW 125kHz | Sync 0x34 | Pins: SS 5, RST 14, DIO0 26</div>
          ${lastPacketRaw ? `<div style="color: #4ADE80;">[LATEST RX] ${lastPacketRaw}</div>` : ''}
          <div style="color: #64748B;">[AWAITING] Listening for incoming crash distress beacons from two-wheelers...</div>
        </div>
      </div>

      <!-- Return / Map Shortcuts -->
      <div style="display: flex; gap: 8px;">
        <button id="btn-device-view-map" class="btn-action-primary" style="width: auto; padding: 8px 16px;">
          🗺 Return to Live Map
        </button>
      </div>

    </div>
  `;

  // Fetch available COM ports and populate dropdown
  const portSelect = document.getElementById('sel-com-port');
  const loadPorts = async () => {
    try {
      const res = await fetch('/api/ports');
      if (res.ok) {
        const data = await res.json();
        if (portSelect) {
          portSelect.innerHTML = '';
          if (data.ports && data.ports.length > 0) {
            data.ports.forEach(p => {
              const opt = document.createElement('option');
              opt.value = p.port;
              opt.textContent = `${p.port} (${p.description})`;
              if (p.port === hw.activePort) opt.selected = true;
              portSelect.appendChild(opt);
            });
          } else {
            portSelect.innerHTML = '<option value="">No COM ports detected</option>';
          }
        }
      }
    } catch (e) {
      if (portSelect) {
        portSelect.innerHTML = '<option value="">Offline</option>';
      }
    }
  };
  loadPorts();

  // Attach refresh ports button
  const refreshBtn = document.getElementById('btn-refresh-ports');
  if (refreshBtn) {
    refreshBtn.addEventListener('click', () => {
      loadPorts();
      store.showToast('Scanning for connected ESP32 USB ports...');
    });
  }

  // Attach connect port button
  const connectBtn = document.getElementById('btn-connect-port');
  if (connectBtn) {
    connectBtn.addEventListener('click', async () => {
      const selected = portSelect ? portSelect.value : '';
      if (!selected) {
        store.showToast('Please select a valid COM port.');
        return;
      }
      try {
        const res = await fetch('/api/ports/select', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ port: selected })
        });
        const respData = await res.json();
        if (respData.success) {
          store.showToast(`Connecting to ESP32 on ${selected}...`);
        } else {
          store.showToast(`Error: ${respData.message}`);
        }
      } catch (e) {
        store.showToast('Failed to reach local Python backend.');
      }
    });
  }

  // Attach test packet simulator button
  const testPacketBtn = document.getElementById('btn-test-packet');
  if (testPacketBtn) {
    testPacketBtn.addEventListener('click', async () => {
      try {
        const testPayload = {
          packet: "ACC,VEH01,10.238100,77.489200,1,4.2,68,1,42",
          rssi: -72
        };
        const res = await fetch('/api/simulate-packet', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(testPayload)
        });
        if (res.ok) {
          store.showToast('Injected test ACC packet: ACC,VEH01,10.2381,77.4892,1,4.2,68,1,42');
        }
      } catch (e) {
        store.showToast('Failed to send test packet to backend.');
      }
    });
  }

  // Attach mode toggle link
  const modeLnk = document.getElementById('lnk-toggle-mode');
  if (modeLnk) {
    modeLnk.addEventListener('click', () => {
      const nextMode = hw.mode === 'hardware' ? 'demo' : (hw.mode === 'demo' ? 'auto' : 'hardware');
      store.setHardwareMode(nextMode);
      store.showToast(`Mode switched to: ${nextMode.toUpperCase()}`);
    });
  }

  // Attach return to map button
  const viewMapBtn = document.getElementById('btn-device-view-map');
  if (viewMapBtn) {
    viewMapBtn.addEventListener('click', () => {
      store.setView('live-map');
    });
  }
}

window.renderDeviceStatus = renderDeviceStatus;
