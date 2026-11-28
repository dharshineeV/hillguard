// HILLGUARD - Command Center Settings Component
// Preferences, audio configuration, operator profile, and demonstration controls

function renderSettings(container) {
  const store = window.hillguardStore;
  const operator = store.state.operator;

  container.innerHTML = `
    <div class="space-y-4 max-w-4xl">
      <!-- Title -->
      <div class="card-command p-4 border-slate-800">
        <h2 class="text-base font-bold text-white font-display uppercase tracking-wide">Command Center System Configuration</h2>
        <p class="text-xs text-slate-400">Configure control room CAD operational parameters, audible alert sirens, and simulation modes.</p>
      </div>

      <!-- Operator Credentials & Station Profile -->
      <div class="card-command p-4 border-slate-800">
        <h3 class="text-xs font-bold text-white uppercase font-display mb-3 flex items-center gap-2">
          <span>Active Duty Operator Credentials</span>
        </h3>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          <div>
            <label class="block text-slate-400 text-[11px] font-semibold mb-1">OPERATOR FULL NAME</label>
            <input 
              type="text" 
              id="settings-op-name" 
              value="${operator.name}" 
              class="w-full bg-slate-950 border border-slate-800 rounded px-3 py-1.5 text-white font-medium focus:outline-none focus:border-blue-500"
            />
          </div>
          <div>
            <label class="block text-slate-400 text-[11px] font-semibold mb-1">CAD BADGE IDENTIFIER</label>
            <input 
              type="text" 
              id="settings-op-badge" 
              value="${operator.badge}" 
              class="w-full bg-slate-950 border border-slate-800 rounded px-3 py-1.5 text-white font-mono focus:outline-none focus:border-blue-500"
            />
          </div>
          <div>
            <label class="block text-slate-400 text-[11px] font-semibold mb-1">CONTROL ROOM SECTOR</label>
            <input 
              type="text" 
              id="settings-op-station" 
              value="${operator.station}" 
              class="w-full bg-slate-950 border border-slate-800 rounded px-3 py-1.5 text-white focus:outline-none focus:border-blue-500"
            />
          </div>
          <div>
            <label class="block text-slate-400 text-[11px] font-semibold mb-1">ACTIVE OPERATIONAL SHIFT</label>
            <input 
              type="text" 
              id="settings-op-shift" 
              value="${operator.shift}" 
              class="w-full bg-slate-950 border border-slate-800 rounded px-3 py-1.5 text-white font-mono focus:outline-none focus:border-blue-500"
            />
          </div>
        </div>

        <div class="mt-3 pt-3 border-t border-slate-800 text-right">
          <button id="btn-save-operator" class="btn-command btn-primary text-xs py-1.5 px-4">
            Save Profile
          </button>
        </div>
      </div>

      <!-- Tactical Audio Configuration -->
      <div class="card-command p-4 border-slate-800">
        <h3 class="text-xs font-bold text-white uppercase font-display mb-3">
          Tactical Audio & Emergency Sirens
        </h3>

        <div class="space-y-3 text-xs">
          <div class="flex items-center justify-between p-3 rounded bg-slate-950 border border-slate-800">
            <div>
              <div class="font-bold text-slate-200">Emergency Alert Siren</div>
              <div class="text-[11px] text-slate-400">Audible dual-tone frequency alarm on new incoming critical accidents</div>
            </div>
            <button id="btn-test-siren" class="btn-command btn-secondary text-xs py-1 px-3">
              Test Audio Siren
            </button>
          </div>

          <div class="flex items-center justify-between p-3 rounded bg-slate-950 border border-slate-800">
            <div>
              <div class="font-bold text-slate-200">Alert Volume Level</div>
              <div class="text-[11px] text-slate-400">Adjust synthesis amplitude for control room environment</div>
            </div>
            <input 
              type="range" 
              id="audio-volume-slider" 
              min="0" 
              max="100" 
              value="50" 
              class="w-36 accent-blue-500"
            />
          </div>
        </div>
      </div>

      <!-- Demonstration System Reset -->
      <div class="card-command p-4 border-slate-800">
        <h3 class="text-xs font-bold text-white uppercase font-display mb-2">
          Demonstration Environment Tools
        </h3>
        <p class="text-xs text-slate-400 mb-3">
          Reset all mock incidents and units to the original sample scenario state for presentation and evaluation.
        </p>

        <button id="btn-reset-demo" class="btn-command btn-secondary text-xs py-1.5 px-4 text-amber-400 hover:border-amber-500">
          Reset Demonstration State
        </button>
      </div>
    </div>
  `;

  // Attach profile save
  const saveBtn = document.getElementById('btn-save-operator');
  if (saveBtn) {
    saveBtn.addEventListener('click', () => {
      const name = document.getElementById('settings-op-name').value;
      const badge = document.getElementById('settings-op-badge').value;
      const station = document.getElementById('settings-op-station').value;
      const shift = document.getElementById('settings-op-shift').value;
      store.state.operator = { name, badge, station, shift };
      store.addToast({
        type: 'success',
        title: 'OPERATOR PROFILE UPDATED',
        message: `Duty officer registered as ${name} (${badge})`
      });
      store.notify();
    });
  }

  // Attach test siren
  const testSirenBtn = document.getElementById('btn-test-siren');
  if (testSirenBtn && window.tacticalAudio) {
    testSirenBtn.addEventListener('click', () => {
      window.tacticalAudio.playEmergencyAlert();
    });
  }

  // Volume slider
  const volSlider = document.getElementById('audio-volume-slider');
  if (volSlider && window.tacticalAudio) {
    volSlider.addEventListener('input', (e) => {
      window.tacticalAudio.setVolume(e.target.value / 100);
    });
  }

  // Reset Demo
  const resetBtn = document.getElementById('btn-reset-demo');
  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      if (confirm('Reset demonstration data to default sample state?')) {
        location.reload();
      }
    });
  }
}

window.renderSettings = renderSettings;

