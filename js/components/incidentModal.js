// HILLGUARD - Incident Detail & Telemetry CAD Modal
// High-tech deep telemetry inspection, impact accelerometer, and emergency dispatch coordinator

function openIncidentModal(incidentId) {
  const store = window.hillguardStore;
  const inc = store.state.incidents.find(i => i.id === incidentId);
  if (!inc) return;

  const modalContainer = document.getElementById('incident-modal-content');
  const modalOverlay = document.getElementById('incident-modal-overlay');
  if (!modalContainer || !modalOverlay) return;

  const isResolved = inc.status === 'Resolved';
  const availableUnits = store.state.units.filter(u => u.status === 'Available');

  let sevColor = '#EF4444';
  if (inc.severity === 'HIGH') sevColor = '#F59E0B';
  if (inc.severity === 'WARNING') sevColor = '#3B82F6';
  if (inc.severity === 'MINOR') sevColor = '#10B981';

  modalContainer.innerHTML = `
    <div class="p-5 border-b border-slate-800 flex items-center justify-between bg-slate-900/80">
      <div class="flex items-center gap-3">
        <div class="w-9 h-9 rounded-lg flex items-center justify-center font-bold text-white shadow" style="background: ${sevColor}20; border: 1px solid ${sevColor}; color: ${sevColor};">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"></path><line x1="12" y1="9" x2="12" y2="13"></line><line x1="12" y1="17" x2="12.01" y2="17"></line></svg>
        </div>
        <div>
          <div class="flex items-center gap-2">
            <span class="text-xs font-bold text-slate-400 uppercase tracking-wider font-display">HILLGUARD CRASH TELEMETRY & CAD</span>
            <span class="text-[10px] font-bold px-2 py-0.5 rounded uppercase" style="background: ${sevColor}20; color: ${sevColor}; border: 1px solid ${sevColor}50;">
              ${inc.severity} IMPACT
            </span>
          </div>
          <div class="text-xl font-extrabold text-white font-mono flex items-center gap-2">
            <span>${inc.id}</span>
            <span class="text-xs text-slate-400 font-sans">• Vehicle: ${inc.vehicleId} (${inc.vehicleModel})</span>
          </div>
        </div>
      </div>
      <button onclick="closeIncidentModal()" class="text-slate-400 hover:text-white p-1 rounded hover:bg-slate-800">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
      </button>
    </div>

    <!-- Modal Body -->
    <div class="p-5 space-y-4 max-h-[75vh] overflow-y-auto">
      <!-- Crash Overview Banner -->
      <div class="grid grid-cols-1 md:grid-cols-3 gap-3">
        <!-- Location Box -->
        <div class="bg-slate-950/80 p-3 rounded-lg border border-slate-800">
          <div class="text-[10px] text-slate-400 uppercase font-bold mb-1">Accident Location</div>
          <div class="text-white font-semibold text-xs mb-1">📍 ${inc.location}</div>
          <div class="text-[11px] font-mono text-blue-400">
            ${inc.coords[0].toFixed(5)}°N, ${inc.coords[1].toFixed(5)}°E
          </div>
          <div class="text-[10px] font-mono text-slate-400 mt-1">Elevation: ${inc.elevation}</div>
        </div>

        <!-- Vehicle Details -->
        <div class="bg-slate-950/80 p-3 rounded-lg border border-slate-800">
          <div class="text-[10px] text-slate-400 uppercase font-bold mb-1">Vehicle Specification</div>
          <div class="text-white font-semibold text-xs">${inc.vehicleModel}</div>
          <div class="text-[11px] font-mono text-cyan-400 mt-0.5">REG: ${inc.regNumber}</div>
          <div class="text-[10px] text-slate-400 mt-1">Classification: ${inc.vehicleType}</div>
        </div>

        <!-- Time & Status -->
        <div class="bg-slate-950/80 p-3 rounded-lg border border-slate-800">
          <div class="text-[10px] text-slate-400 uppercase font-bold mb-1">Incident Status</div>
          <div class="text-amber-400 font-bold text-sm font-mono">${inc.status}</div>
          <div class="text-[11px] text-slate-400 font-mono mt-0.5">Detected: ${inc.detectionTime}</div>
          <div class="text-[10px] text-emerald-400 mt-1">LoRa Packet Received Instantly</div>
        </div>
      </div>

      <!-- Sensor Telemetry Display Grid -->
      <div class="bg-slate-950/90 p-4 rounded-lg border border-slate-800">
        <div class="flex items-center justify-between mb-3">
          <div class="text-xs font-bold text-white uppercase tracking-wider font-display flex items-center gap-2">
            <span class="w-2 h-2 rounded-full bg-blue-500 animate-pulse"></span>
            <span>HILLGUARD On-Board Telemetry Payload</span>
          </div>
          <div class="text-[10px] font-mono text-slate-400">IMPACT LOGGED AT T+0.00s</div>
        </div>

        <div class="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center mb-4">
          <!-- G-Force -->
          <div class="bg-slate-900/90 p-3 rounded border border-slate-800">
            <div class="text-[10px] text-slate-400 font-semibold">PEAK G-FORCE</div>
            <div class="text-2xl font-black font-mono mt-1" style="color: ${sevColor};">
              ${inc.telemetry.impactForceG} G
            </div>
            <div class="text-[9px] text-slate-500 mt-0.5">Threshold: > 3.0 G</div>
          </div>

          <!-- Rollover Angle -->
          <div class="bg-slate-900/90 p-3 rounded border border-slate-800">
            <div class="text-[10px] text-slate-400 font-semibold">ROLLOVER ANGLE</div>
            <div class="text-2xl font-black font-mono mt-1 text-amber-400">
              ${inc.telemetry.rolloverAngleDeg}°
            </div>
            <div class="text-[9px] text-slate-500 mt-0.5">${inc.telemetry.rolloverAngleDeg > 45 ? 'Severe Inversion' : 'Moderate Tilt'}</div>
          </div>

          <!-- Speed Delta -->
          <div class="bg-slate-900/90 p-3 rounded border border-slate-800">
            <div class="text-[10px] text-slate-400 font-semibold">SPEED DELTA</div>
            <div class="text-2xl font-black font-mono mt-1 text-blue-400">
              -${inc.telemetry.preCrashSpeedKmph}
            </div>
            <div class="text-[9px] text-slate-500 mt-0.5">km/h in ${inc.telemetry.impactDurationMs}ms</div>
          </div>

          <!-- Occupants Detected -->
          <div class="bg-slate-900/90 p-3 rounded border border-slate-800">
            <div class="text-[10px] text-slate-400 font-semibold">OCCUPANTS</div>
            <div class="text-2xl font-black font-mono mt-1 text-purple-400">
              ${inc.telemetry.occupantsDetected}
            </div>
            <div class="text-[9px] text-slate-500 mt-0.5">Seatbelt Sensors</div>
          </div>
        </div>

        <!-- Telemetry Status Badges -->
        <div class="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs font-mono">
          <div class="p-2 rounded bg-slate-900 border border-slate-800 flex justify-between">
            <span class="text-slate-400">AIRBAG:</span>
            <span class="${inc.telemetry.airbagDeployed ? 'text-red-400 font-bold' : 'text-slate-400'}">
              ${inc.telemetry.airbagDeployed ? 'DEPLOYED' : 'INACTIVE'}
            </span>
          </div>
          <div class="p-2 rounded bg-slate-900 border border-slate-800 flex justify-between">
            <span class="text-slate-400">HIGH-VOLTAGE:</span>
            <span class="text-emerald-400 font-bold">${inc.telemetry.batteryCutoff}</span>
          </div>
          <div class="p-2 rounded bg-slate-900 border border-slate-800 flex justify-between">
            <span class="text-slate-400">HAZARDS:</span>
            <span class="text-amber-400 font-bold">${inc.telemetry.hazardLights}</span>
          </div>
          <div class="p-2 rounded bg-slate-900 border border-slate-800 flex justify-between">
            <span class="text-slate-400">SOS SWITCH:</span>
            <span class="${inc.telemetry.sosButtonPressed ? 'text-red-400 font-bold' : 'text-slate-400'}">
              ${inc.telemetry.sosButtonPressed ? 'TRIPPED' : 'AUTO-ONLY'}
            </span>
          </div>
        </div>
      </div>

      <!-- Transmission Gateway & Network Details -->
      <div class="bg-slate-950/80 p-3 rounded-lg border border-slate-800 text-xs">
        <div class="text-[10px] text-slate-400 uppercase font-bold mb-2">Base Receiver Mesh Transmission</div>
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-2 font-mono text-[11px]">
          <div>
            <span class="text-slate-500">GATEWAY TOWER:</span><br/>
            <span class="text-slate-200 font-bold">${inc.transmission.gateway}</span>
          </div>
          <div>
            <span class="text-slate-500">RADIO FREQUENCY:</span><br/>
            <span class="text-cyan-400">${inc.transmission.frequency} (${inc.transmission.protocol})</span>
          </div>
          <div>
            <span class="text-slate-500">SIGNAL STRENGTH:</span><br/>
            <span class="text-emerald-400 font-bold">RSSI ${inc.transmission.rssi} • SNR ${inc.transmission.snr}</span>
          </div>
        </div>
      </div>

      <!-- Incident Dispatch CAD Coordinator Section -->
      <div class="bg-blue-950/20 p-4 rounded-lg border border-blue-900/60">
        <div class="text-xs font-bold text-blue-300 uppercase tracking-wider font-display mb-2 flex items-center justify-between">
          <span>Emergency Response Dispatch Coordinator</span>
          <span class="text-[10px] text-slate-400 font-mono">${inc.assignedUnits.length} Assigned</span>
        </div>

        <!-- Currently Assigned Units -->
        <div class="mb-3">
          <div class="text-[11px] text-slate-400 mb-1">Currently Dispatched Units:</div>
          ${inc.assignedUnits.length === 0 ? `
            <div class="text-xs text-amber-400 font-semibold bg-amber-500/10 p-2 rounded border border-amber-500/20">
              ⚠️ Urgent: No emergency response units have been dispatched to this accident yet.
            </div>
          ` : `
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
              ${inc.assignedUnits.map(uid => {
                const u = store.state.units.find(x => x.id === uid);
                return `
                  <div class="bg-slate-900 p-2.5 rounded border border-blue-500/30 flex items-center justify-between">
                    <div>
                      <div class="text-xs font-bold text-white font-mono">${uid} - ${u ? u.type : 'Unit'}</div>
                      <div class="text-[10px] text-slate-400">${u ? u.station : 'Station Base'}</div>
                    </div>
                    <div class="text-right">
                      <span class="text-[10px] font-bold px-1.5 py-0.5 rounded bg-blue-500/20 text-blue-300 font-mono">
                        ${u && u.etaMinutes ? `ETA ${u.etaMinutes}m` : 'EN ROUTE'}
                      </span>
                    </div>
                  </div>
                `;
              }).join('')}
            </div>
          `}
        </div>

        <!-- Assign New Available Unit -->
        ${!isResolved ? `
          <div class="flex flex-col sm:flex-row gap-2 items-stretch sm:items-center pt-2 border-t border-blue-900/40">
            <select id="dispatch-unit-select" class="flex-1 bg-slate-900 border border-slate-700 rounded px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-blue-500">
              <option value="">Select Available Ambulance / Patrol / Rescue Unit...</option>
              ${availableUnits.map(u => `
                <option value="${u.id}">${u.id} • ${u.type} (${u.station})</option>
              `).join('')}
            </select>
            <button id="btn-modal-dispatch" class="btn-command btn-primary text-xs py-2 px-4 whitespace-nowrap">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2"></path><path d="M15 18H9"></path><path d="M19 18h2a1 1 0 0 0 1-1v-3.28a1 1 0 0 0-.684-.948l-1.923-.641a1 1 0 0 1-.578-.502l-1.539-3.076A1 1 0 0 0 16.382 8H14v10"></path><circle cx="17" cy="18" r="2"></circle><circle cx="7" cy="18" r="2"></circle></svg>
              Dispatch Unit
            </button>
          </div>
        ` : ''}
      </div>
    </div>

    <!-- Modal Footer Actions -->
    <div class="p-4 border-t border-slate-800 bg-slate-900/90 flex flex-wrap items-center justify-between gap-2">
      <div class="flex gap-2">
        ${!inc.acknowledged ? `
          <button id="btn-modal-ack" class="btn-command btn-critical text-xs py-1.5 px-3">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"></polyline></svg>
            Acknowledge Alert
          </button>
        ` : ''}

        ${!isResolved ? `
          <button id="btn-modal-resolve" class="btn-command btn-secondary text-xs py-1.5 px-3 text-emerald-400 hover:border-emerald-500">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"></polyline></svg>
            Mark Scene Cleared / Resolved
          </button>
        ` : `
          <span class="text-xs font-bold text-emerald-400 font-mono">✓ CASE CLOSED</span>
        `}
      </div>

      <button onclick="closeIncidentModal()" class="btn-command btn-secondary text-xs py-1.5 px-4">
        Close CAD
      </button>
    </div>
  `;

  // Attach dispatch button listener
  const dispatchBtn = document.getElementById('btn-modal-dispatch');
  const unitSelect = document.getElementById('dispatch-unit-select');
  if (dispatchBtn && unitSelect) {
    dispatchBtn.addEventListener('click', () => {
      const chosenUnit = unitSelect.value;
      if (!chosenUnit) {
        alert('Please select an available emergency unit to dispatch.');
        return;
      }
      store.dispatchUnit(chosenUnit, inc.id);
      openIncidentModal(inc.id); // Re-render modal with updated assignments
    });
  }

  // Attach acknowledge listener
  const ackBtn = document.getElementById('btn-modal-ack');
  if (ackBtn) {
    ackBtn.addEventListener('click', () => {
      store.acknowledgeIncident(inc.id);
      openIncidentModal(inc.id);
    });
  }

  // Attach resolve listener
  const resBtn = document.getElementById('btn-modal-resolve');
  if (resBtn) {
    resBtn.addEventListener('click', () => {
      store.resolveIncident(inc.id);
      closeIncidentModal();
    });
  }

  modalOverlay.classList.add('active');
}

function closeIncidentModal() {
  const modalOverlay = document.getElementById('incident-modal-overlay');
  if (modalOverlay) {
    modalOverlay.classList.remove('active');
  }
}

// Close on Esc key
window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') closeIncidentModal();
});

window.openIncidentModal = openIncidentModal;
window.closeIncidentModal = closeIncidentModal;

