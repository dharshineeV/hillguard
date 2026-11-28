/**
 * HILLGUARD - Settings & Google Maps API Key Configuration Modal
 */

function openSettingsModal() {
  const modalOverlay = document.getElementById('app-modal-overlay');
  const modalContent = document.getElementById('app-modal-content');
  if (!modalOverlay || !modalContent) return;

  const currentKey = window.globalMapService ? window.globalMapService.apiKey : '';

  modalContent.innerHTML = `
    <div style="padding: 16px 20px; border-bottom: 1px solid #E2E8F0; display: flex; align-items: center; justify-content: space-between;">
      <div style="font-size: 14px; font-weight: 700; color: #0F172A;">
        HILLGUARD System Configuration
      </div>
      <button onclick="closeSettingsModal()" style="background: none; border: none; font-size: 16px; cursor: pointer; color: #64748B;">
        ✕
      </button>
    </div>

    <div style="padding: 20px; display: flex; flex-direction: column; gap: 16px;">
      <!-- Google Maps JavaScript API Key -->
      <div style="background-color: #F8FAFC; border: 1px solid #E2E8F0; border-radius: 4px; padding: 14px;">
        <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 6px;">
          <label style="font-size: 12px; font-weight: 700; color: #0F172A;">
            Google Maps JavaScript API Key
          </label>
          <span style="font-size: 10px; font-weight: 600; color: #2563EB; font-family: var(--font-mono);">
            VITE_GOOGLE_MAPS_API_KEY
          </span>
        </div>
        <p style="font-size: 11px; color: #64748B; margin-bottom: 8px;">
          Enter your Google Maps API key to activate the official Google Maps JavaScript API (with satellite and terrain layers).
        </p>
        <div style="display: flex; gap: 8px;">
          <input 
            type="text" 
            id="input-google-maps-key" 
            placeholder="AIzaSy..." 
            value="${currentKey}"
            style="flex: 1; padding: 7px 10px; font-size: 12px; border: 1px solid #CBD5E1; border-radius: 4px; font-family: var(--font-mono);"
          />
          <button id="btn-save-maps-key" class="btn-action-primary" style="width: auto; padding: 7px 14px;">
            Apply Key
          </button>
        </div>
        <div style="font-size: 10px; color: #64748B; margin-top: 6px;">
          * When running locally without an API key, the system automatically runs the built-in Light Hill Map engine.
        </div>
      </div>

      <!-- Station Profile -->
      <div>
        <label style="font-size: 12px; font-weight: 700; color: #0F172A; display: block; margin-bottom: 4px;">
          Emergency Monitoring Control Room
        </label>
        <div style="font-size: 12px; color: #334155; line-height: 1.5;">
          • <b>Station:</b> Kodaikanal Central Emergency Command (CR-01)<br/>
          • <b>Sector:</b> Tamil Nadu Western Ghats Division (Elevation 2,133m)<br/>
          • <b>Operating Protocol:</b> Automated Two-Wheeler High-G Crash Alert System
        </div>
      </div>

      <!-- Simulation Action -->
      <div style="border-top: 1px solid #E2E8F0; padding-top: 12px; display: flex; justify-content: space-between; align-items: center;">
        <div>
          <div style="font-size: 12px; font-weight: 600; color: #0F172A;">Trigger Simulated Crash Alert</div>
          <div style="font-size: 11px; color: #64748B;">Simulates incoming crash detection from a new two-wheeler.</div>
        </div>
        <button id="btn-simulate-crash" class="btn-action-primary" style="background-color: #DC2626; width: auto; padding: 6px 12px;">
          Simulate Alert
        </button>
      </div>
    </div>

    <div style="padding: 12px 20px; background-color: #F8FAFC; border-top: 1px solid #E2E8F0; text-align: right;">
      <button onclick="closeSettingsModal()" class="btn-action-secondary" style="width: auto; padding: 6px 16px; display: inline-flex;">
        Close
      </button>
    </div>
  `;

  // Attach key save listener
  const saveKeyBtn = document.getElementById('btn-save-maps-key');
  if (saveKeyBtn) {
    saveKeyBtn.addEventListener('click', () => {
      const input = document.getElementById('input-google-maps-key');
      if (input && window.globalMapService) {
        window.globalMapService.setApiKey(input.value);
        window.hillguardStore.showToast('Google Maps configuration updated.');
        closeSettingsModal();
      }
    });
  }

  // Attach simulate crash listener
  const simBtn = document.getElementById('btn-simulate-crash');
  if (simBtn) {
    simBtn.addEventListener('click', () => {
      window.hillguardStore.triggerSimulatedCrash();
      closeSettingsModal();
    });
  }

  modalOverlay.classList.add('active');
}

function closeSettingsModal() {
  const modalOverlay = document.getElementById('app-modal-overlay');
  if (modalOverlay) {
    modalOverlay.classList.remove('active');
  }
}

window.openSettingsModal = openSettingsModal;
window.closeSettingsModal = closeSettingsModal;

