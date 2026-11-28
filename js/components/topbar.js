/**
 * HILLGUARD - Top Bar Component
 * Clean, minimal emergency command header with receiver status, audio alert toggle, and simulator
 */

function renderTopBar(container) {
  const store = window.hillguardStore;
  const stats = store.getSummaryStats();
  const hw = store.state.hardware || {};
  const isKeyActive = window.globalMapService && window.globalMapService.apiKey;
  const isMuted = window.tacticalAudio ? window.tacticalAudio.isMuted : false;
  const isSidebarCollapsed = Boolean(store.state.sidebarCollapsed);

  // Connection status formatting
  const isRxConnected = Boolean(hw.receiverConnected);
  const isWaitingData = Boolean(hw.waitingForData);
  const gpsStatus = hw.gpsStatus || 'Waiting for Data';
  const portName = hw.activePort ? ` (${hw.activePort})` : '';

  let rxStatusText = isRxConnected ? `Receiver Connected${portName}` : 'Receiver Disconnected';
  let rxDotColor = isRxConnected ? '#16A34A' : '#DC2626';
  let rxPillBg = isRxConnected ? '#F0FDF4' : '#FEF2F2';
  let rxBorderColor = isRxConnected ? '#BBF7D0' : '#FECACA';
  let rxTextColor = isRxConnected ? '#15803D' : '#DC2626';

  let gpsDotColor = '#94A3B8';
  let gpsPillBg = '#F8FAFC';
  let gpsBorderColor = '#E2E8F0';
  let gpsTextColor = '#475569';

  if (gpsStatus === 'GPS Available') {
    gpsDotColor = '#16A34A';
    gpsPillBg = '#F0FDF4';
    gpsBorderColor = '#BBF7D0';
    gpsTextColor = '#15803D';
  } else if (gpsStatus === 'GPS Unavailable') {
    gpsDotColor = '#DC2626';
    gpsPillBg = '#FEF2F2';
    gpsBorderColor = '#FECACA';
    gpsTextColor = '#DC2626';
  }

  const currentMode = hw.mode || 'auto';

  container.innerHTML = `
    <header class="top-bar">
      <!-- Left: Menu Toggle & Title -->
      <div class="top-bar-title">
        <button
          id="btn-toggle-sidebar"
          class="btn-menu-toggle ${isSidebarCollapsed ? 'is-closed' : ''}"
          type="button"
          title="${isSidebarCollapsed ? 'Open Navigation Menu' : 'Close Navigation Menu'}"
          aria-label="${isSidebarCollapsed ? 'Open Navigation Menu' : 'Close Navigation Menu'}"
          aria-expanded="${!isSidebarCollapsed}"
        >
          ${isSidebarCollapsed ? `
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
              <line x1="3" y1="6" x2="21" y2="6"></line>
              <line x1="3" y1="12" x2="21" y2="12"></line>
              <line x1="3" y1="18" x2="21" y2="18"></line>
            </svg>
            <span>Menu</span>
          ` : `
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect>
              <line x1="9" y1="3" x2="9" y2="21"></line>
              <polyline points="16 9 13 12 16 15"></polyline>
            </svg>
          `}
        </button>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#2563EB" stroke-width="2.5"><path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"></path></svg>
        <span>Emergency Response Center</span>
        <span style="font-size: 11px; font-weight: 500; color: #64748B; border-left: 1px solid #E2E8F0; padding-left: 8px;">
          Two-Wheeler Hill-Station Monitoring
        </span>
      </div>

      <!-- Right: Hardware Statuses, Mode Switch, Simulator, Sound Toggle -->
      <div class="top-bar-right">

        <!-- Mode Toggle Pill (Hardware vs Demo) -->
        <button id="btn-top-mode" class="status-pill" style="cursor: pointer; background: ${currentMode === 'hardware' ? '#F0FDF4' : '#FAF5FF'}; border-color: ${currentMode === 'hardware' ? '#86EFAC' : '#E9D5FF'}; color: ${currentMode === 'hardware' ? '#15803D' : '#6B21A8'}; font-weight: 700;" title="Click to toggle: Hardware Only (live ESP32 packets only) vs Demo Mode">
          <span>${currentMode === 'hardware' ? '📡' : '⚙'}</span>
          <span>${currentMode === 'hardware' ? 'Mode: Hardware Only (Live)' : (currentMode === 'demo' ? 'Mode: Demo' : 'Mode: Auto')}</span>
        </button>

        <!-- Receiver Connection Status -->
        <button id="btn-top-receiver" class="status-pill" style="cursor: pointer; background: ${rxPillBg}; border-color: ${rxBorderColor}; color: ${rxTextColor};" title="ESP32 SX1278 LoRa Receiver (USB Serial @ 115200 baud) — Click to view Device Status">
          <span class="status-dot" style="background-color: ${rxDotColor};"></span>
          <span style="font-weight: 700;">${rxStatusText}</span>
        </button>

        <!-- Waiting for Accident Data indicator (if connected but no alerts yet) -->
        ${isRxConnected && isWaitingData ? `
          <div class="status-pill" style="background: #EFF6FF; border-color: #BFDBFE; color: #1D4ED8;" title="ESP32 receiver listening on 433 MHz SX1278">
            <span class="status-dot" style="background-color: #2563EB; animation: pulse 1.5s infinite;"></span>
            <span>Waiting for Accident Data</span>
          </div>
        ` : ''}

        <!-- GPS Constellation Status Pill -->
        <div class="status-pill" style="background: ${gpsPillBg}; border-color: ${gpsBorderColor}; color: ${gpsTextColor};" title="Vehicle NEO-6M GPS Status">
          <span class="status-dot" style="background-color: ${gpsDotColor};"></span>
          <span style="font-weight: 600;">${gpsStatus}</span>
        </div>

        <!-- Simulate Incoming Crash Alert Button -->
        <button id="btn-top-simulate" class="status-pill" style="cursor: pointer; background-color: #FEF2F2; border-color: #FCA5A5; color: #DC2626;" title="${currentMode === 'hardware' ? 'Hardware Mode Active — Waiting for ESP32 packets' : 'Trigger simulated two-wheeler crash alert with emergency siren'}">
          <span>🚨</span>
          <span style="font-weight: 700;">${currentMode === 'hardware' ? 'Live Hardware' : 'Simulate Alert'}</span>
        </button>

        <!-- Audio Alert Sound Toggle -->
        <button id="btn-top-sound" class="status-pill" style="cursor: pointer; background: #FFFFFF;" title="Toggle Emergency Siren Sound">
          <span>${isMuted ? '🔇' : '🔊'}</span>
          <span style="font-size: 11px; font-weight: 600; color: ${isMuted ? '#94A3B8' : '#16A34A'};">
            ${isMuted ? 'Muted' : 'Sound On'}
          </span>
        </button>

        <!-- Google Maps API Key Config Pill -->
        <button id="btn-config-key" class="status-pill" style="cursor: pointer; background: #FFFFFF;" title="Configure Google Maps JavaScript API Key">
          <span style="font-size: 10px; color: ${isKeyActive ? '#16A34A' : '#64748B'}; font-weight: 700;">
            ${isKeyActive ? '● Google Maps API Active' : '⚙ Google Maps API Key'}
          </span>
        </button>

        <!-- Notification Bell -->
        <button id="btn-top-alerts" class="status-pill" style="cursor: pointer; position: relative;" title="Active Emergencies">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path><path d="M13.73 21a2 2 0 0 1-3.46 0"></path></svg>
          <span style="background: ${stats.accidents > 0 ? '#DC2626' : '#64748B'}; color: #fff; border-radius: 50%; font-size: 9px; width: 14px; height: 14px; display: inline-flex; align-items: center; justify-content: center; font-weight: 700;">${stats.accidents}</span>
        </button>
      </div>
    </header>
  `;

  // Attach mode toggle listener
  const modeBtn = document.getElementById('btn-top-mode');
  if (modeBtn) {
    modeBtn.addEventListener('click', () => {
      const modes = ['auto', 'hardware', 'demo'];
      const nextIndex = (modes.indexOf(currentMode) + 1) % modes.length;
      const nextMode = modes[nextIndex];
      store.setHardwareMode(nextMode);
      store.showToast(`Switched to ${nextMode.toUpperCase()} Mode.`);
    });
  }

  // Attach key config modal listener
  const keyBtn = document.getElementById('btn-config-key');
  if (keyBtn) {
    keyBtn.addEventListener('click', () => {
      if (window.openSettingsModal) {
        window.openSettingsModal();
      }
    });
  }

  // Attach LoRa Receiver status pill to open Device Status view
  const rxBtn = document.getElementById('btn-top-receiver');
  if (rxBtn) {
    rxBtn.addEventListener('click', () => {
      store.setView('device-status');
    });
  }

  // Attach notifications button to jump to highest-priority active alert
  const alertBtn = document.getElementById('btn-top-alerts');
  if (alertBtn) {
    alertBtn.addEventListener('click', () => {
      const priorityVeh =
        store.state.vehicles.find(v => v.status === 'Accident Detected') ||
        store.state.vehicles.find(v => v.status === 'Warning');
      if (priorityVeh) {
        store.selectVehicle(priorityVeh.vehicleId);
      } else {
        store.showToast('No active emergency alerts right now.');
      }
    });
  }

  // Attach simulate alert button
  const simBtn = document.getElementById('btn-top-simulate');
  if (simBtn) {
    simBtn.addEventListener('click', () => {
      store.triggerSimulatedCrash();
    });
  }

  // Attach sidebar navigation toggle button
  const menuToggleBtn = document.getElementById('btn-toggle-sidebar');
  if (menuToggleBtn) {
    menuToggleBtn.addEventListener('click', () => {
      store.toggleSidebar();
    });
  }

  // Attach sound toggle button
  const soundBtn = document.getElementById('btn-top-sound');
  if (soundBtn && window.tacticalAudio) {
    soundBtn.addEventListener('click', () => {
      const isMutedNow = window.tacticalAudio.toggleMute();
      if (!isMutedNow) {
        window.tacticalAudio.playAcknowledgeBeep();
        store.showToast('Audio Alert Siren Enabled.');
      } else {
        store.showToast('Audio Alert Siren Muted.');
      }
      renderTopBar(container); // Refresh pill display
    });
  }
}

window.renderTopBar = renderTopBar;
