// HILLGUARD - Map Selected Incident Inspector Side Panel
// Shows real-time telemetry, transmission status, GPS coordinates, and quick response actions

function renderMapIncidentDrawer(container) {
  const store = window.hillguardStore;
  const selectedId = store.state.selectedIncidentId;
  const inc = store.state.incidents.find(i => i.id === selectedId) || store.state.incidents[0];

  if (!inc) {
    container.innerHTML = `
      <div class="card-command p-4 text-center text-slate-500 text-xs">
        No incident selected. Click any accident marker on the map to inspect.
      </div>
    `;
    return;
  }

  const isCritical = inc.severity === 'CRITICAL';
  const isResolved = inc.status === 'Resolved';

  let severityColor = '#EF4444';
  if (inc.severity === 'HIGH') severityColor = '#F59E0B';
  if (inc.severity === 'WARNING') severityColor = '#3B82F6';
  if (inc.severity === 'MINOR') severityColor = '#10B981';

  container.innerHTML = `
    <div class="card-command p-4 flex flex-col h-full border-slate-800">
      <!-- Header -->
      <div class="flex items-center justify-between pb-2.5 mb-3 border-b border-slate-800">
        <div>
          <div class="text-[10px] font-bold text-slate-400 uppercase tracking-wider font-display">SELECTED INCIDENT INSPECTOR</div>
          <div class="text-base font-extrabold text-white font-mono flex items-center gap-2">
            <span>${inc.id}</span>
            <span class="text-[10px] font-bold px-2 py-0.5 rounded font-sans uppercase" style="background: ${severityColor}20; color: ${severityColor}; border: 1px solid ${severityColor}40;">
              ${inc.severity}
            </span>
          </div>
        </div>
        <div class="text-right">
          <div class="text-[10px] text-slate-400">STATUS</div>
          <div class="text-xs font-bold font-mono ${isResolved ? 'text-emerald-400' : 'text-blue-400'}">
            ${inc.status}
          </div>
        </div>
      </div>

      <!-- Core Accident Identity -->
      <div class="space-y-3 flex-1 overflow-y-auto pr-1">
        <!-- Vehicle Specification -->
        <div class="bg-slate-950/70 p-2.5 rounded border border-slate-800/80">
          <div class="text-[10px] text-slate-400 uppercase font-semibold mb-1">Vehicle Monitored:</div>
          <div class="flex items-baseline justify-between">
            <div class="text-white font-bold text-sm">${inc.vehicleModel}</div>
            <div class="text-cyan-400 font-mono font-bold text-xs">${inc.vehicleId}</div>
          </div>
          <div class="flex items-center justify-between mt-1 text-[11px] text-slate-400 font-mono">
            <span>REG: <b class="text-slate-200">${inc.regNumber}</b></span>
            <span>TYPE: <b class="text-slate-200">${inc.vehicleType}</b></span>
          </div>
        </div>

        <!-- Location & GPS Coordinates -->
        <div class="bg-slate-950/70 p-2.5 rounded border border-slate-800/80">
          <div class="text-[10px] text-slate-400 uppercase font-semibold mb-1">Location / Coordinates:</div>
          <div class="text-slate-200 text-xs font-semibold mb-1.5 flex items-start gap-1">
            <span>📍</span>
            <span>${inc.location}</span>
          </div>
          <div class="grid grid-cols-2 gap-2 text-[11px] font-mono bg-slate-900 p-2 rounded border border-slate-800">
            <div>
              <span class="text-slate-500">LATITUDE:</span><br/>
              <span class="text-blue-400 font-bold">${inc.coords[0].toFixed(5)}° N</span>
            </div>
            <div>
              <span class="text-slate-500">LONGITUDE:</span><br/>
              <span class="text-blue-400 font-bold">${inc.coords[1].toFixed(5)}° E</span>
            </div>
            <div>
              <span class="text-slate-500">ELEVATION:</span><br/>
              <span class="text-slate-300 font-bold">${inc.elevation}</span>
            </div>
            <div>
              <span class="text-slate-500">DETECTION TIME:</span><br/>
              <span class="text-amber-400 font-bold">${inc.detectionTime}</span>
            </div>
          </div>
        </div>

        <!-- Crash Telemetry Gauge Visuals -->
        <div class="bg-slate-950/70 p-2.5 rounded border border-slate-800/80">
          <div class="text-[10px] text-slate-400 uppercase font-semibold mb-2">Sensor Telemetry at Impact:</div>
          <div class="grid grid-cols-3 gap-2 text-center">
            <!-- G-Force -->
            <div class="bg-slate-900 p-2 rounded border border-slate-800">
              <div class="text-[10px] text-slate-400">IMPACT G-FORCE</div>
              <div class="text-lg font-black font-mono" style="color: ${severityColor};">${inc.telemetry.impactForceG} G</div>
              <div class="text-[9px] text-slate-500">3-Axis Accel</div>
            </div>
            <!-- Rollover Tilt -->
            <div class="bg-slate-900 p-2 rounded border border-slate-800">
              <div class="text-[10px] text-slate-400">TILT ANGLE</div>
              <div class="text-lg font-black font-mono text-amber-400">${inc.telemetry.rolloverAngleDeg}°</div>
              <div class="text-[9px] text-slate-500">Gyro Rollover</div>
            </div>
            <!-- Pre-Crash Speed -->
            <div class="bg-slate-900 p-2 rounded border border-slate-800">
              <div class="text-[10px] text-slate-400">PRE-CRASH</div>
              <div class="text-lg font-black font-mono text-blue-400">${inc.telemetry.preCrashSpeedKmph}</div>
              <div class="text-[9px] text-slate-500">km/h speed</div>
            </div>
          </div>

          <div class="mt-2.5 grid grid-cols-2 gap-2 text-[10px] font-mono text-slate-400">
            <div>AIRBAG: <b class="${inc.telemetry.airbagDeployed ? 'text-red-400' : 'text-slate-300'}">${inc.telemetry.airbagDeployed ? 'DEPLOYED' : 'INACTIVE'}</b></div>
            <div>OCCUPANTS: <b class="text-white">${inc.telemetry.occupantsDetected} DETECTED</b></div>
            <div>BATTERY CUTOFF: <b class="text-emerald-400">${inc.telemetry.batteryCutoff}</b></div>
            <div>SOS TRIGGER: <b class="${inc.telemetry.sosButtonPressed ? 'text-red-400' : 'text-slate-400'}">${inc.telemetry.sosButtonPressed ? 'ACTIVE' : 'AUTO'}</b></div>
          </div>
        </div>

        <!-- Transmission Status -->
        <div class="bg-slate-950/70 p-2.5 rounded border border-slate-800/80 text-[11px]">
          <div class="text-[10px] text-slate-400 uppercase font-semibold mb-1">Alert Transmission Link:</div>
          <div class="flex items-center justify-between text-slate-300 mb-0.5">
            <span>Gateway Base:</span>
            <span class="text-emerald-400 font-semibold font-mono">${inc.transmission.gateway}</span>
          </div>
          <div class="flex items-center justify-between text-slate-400 font-mono text-[10px]">
            <span>LINK: ${inc.transmission.protocol} • ${inc.transmission.frequency}</span>
            <span class="text-blue-400">RSSI: ${inc.transmission.rssi} (${inc.transmission.snr})</span>
          </div>
        </div>

        <!-- Assigned Response Units -->
        <div class="bg-slate-950/70 p-2.5 rounded border border-slate-800/80 text-xs">
          <div class="text-[10px] text-slate-400 uppercase font-semibold mb-1">Dispatched CAD Units:</div>
          ${inc.assignedUnits.length === 0 ? `
            <div class="text-amber-400 text-[11px] font-medium">⚠️ No units dispatched yet. Assign an ambulance or patrol unit below.</div>
          ` : `
            <div class="flex flex-wrap gap-1.5 mt-1">
              ${inc.assignedUnits.map(uid => {
                const u = store.state.units.find(x => x.id === uid);
                return `
                  <div class="bg-blue-900/30 border border-blue-500/40 rounded px-2 py-1 flex items-center gap-1.5 text-[11px]">
                    <span class="font-bold text-white font-mono">${uid}</span>
                    <span class="text-blue-300 text-[10px]">(${u ? u.type : 'Unit'})</span>
                    ${u && u.etaMinutes ? `<span class="text-emerald-400 font-bold font-mono text-[10px]">ETA ${u.etaMinutes}m</span>` : ''}
                  </div>
                `;
              }).join('')}
            </div>
          `}
        </div>
      </div>

      <!-- Action Footer -->
      <div class="pt-3 mt-3 border-t border-slate-800 space-y-2">
        <div class="flex gap-2">
          ${!inc.acknowledged ? `
            <button 
              onclick="window.hillguardStore.acknowledgeIncident('${inc.id}')"
              class="btn-command btn-critical flex-1 text-xs py-2"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"></polyline></svg>
              Acknowledge Alert
            </button>
          ` : ''}

          <button 
            onclick="if(window.openIncidentModal) window.openIncidentModal('${inc.id}')"
            class="btn-command btn-primary flex-1 text-xs py-2"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2"></path><path d="M15 18H9"></path><path d="M19 18h2a1 1 0 0 0 1-1v-3.28a1 1 0 0 0-.684-.948l-1.923-.641a1 1 0 0 1-.578-.502l-1.539-3.076A1 1 0 0 0 16.382 8H14v10"></path><circle cx="17" cy="18" r="2"></circle><circle cx="7" cy="18" r="2"></circle></svg>
            Dispatch & Telemetry CAD
          </button>
        </div>

        ${!isResolved ? `
          <button 
            onclick="window.hillguardStore.resolveIncident('${inc.id}')"
            class="btn-command btn-secondary w-full text-xs py-1.5 text-slate-400 hover:text-emerald-400"
          >
            Mark Incident as Resolved / Cleared
          </button>
        ` : `
          <div class="text-center text-xs font-bold text-emerald-400 bg-emerald-950/30 py-1.5 rounded border border-emerald-500/30">
            ✓ INCIDENT RESOLVED & ARCHIVED
          </div>
        `}
      </div>
    </div>
  `;
}

window.renderMapIncidentDrawer = renderMapIncidentDrawer;

