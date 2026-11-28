// HILLGUARD - Live Emergency Alerts Panel
// Prominent incoming incidents feed with acknowledge, view location, and CAD dispatch

function renderLiveAlerts(container) {
  const store = window.hillguardStore;
  const incidents = store.state.incidents;
  const activeIncidents = incidents.filter(i => i.status !== 'Resolved').slice(0, 4);

  container.innerHTML = `
    <div class="card-command p-4 flex flex-col h-full border-slate-800">
      <!-- Section Header -->
      <div class="flex items-center justify-between pb-3 mb-3 border-b border-slate-800">
        <div class="flex items-center gap-2">
          <span class="w-2.5 h-2.5 rounded-full bg-red-500 animate-beacon-dot"></span>
          <h2 class="text-sm font-bold text-white uppercase tracking-wider font-display">Live Emergency Alerts</h2>
          <span class="text-[11px] font-mono px-2 py-0.5 rounded bg-red-500/20 text-red-400 border border-red-500/30">
            ${activeIncidents.length} ACTIVE STREAM
          </span>
        </div>
        <div class="text-[11px] text-slate-400 font-mono hidden sm:block">
          RX FREQ: <span class="text-blue-400">868.100 MHz</span>
        </div>
      </div>

      <!-- Alerts List -->
      <div class="space-y-3 overflow-y-auto flex-1 pr-1">
        ${activeIncidents.length === 0 ? `
          <div class="p-6 text-center text-slate-500 text-xs bg-slate-950/40 rounded border border-slate-800/60">
            No active emergencies reported. All hill station sectors operational.
          </div>
        ` : activeIncidents.map(inc => {
          const isCritical = inc.severity === 'CRITICAL' && !inc.acknowledged;
          const isHigh = inc.severity === 'HIGH';
          
          let severityBadge = 'badge-critical';
          if (inc.severity === 'HIGH') severityBadge = 'badge-warning';
          if (inc.severity === 'WARNING') severityBadge = 'badge-info';

          let statusBadge = 'badge-critical';
          if (inc.status === 'Acknowledged') statusBadge = 'badge-warning';
          if (inc.status === 'Dispatched') statusBadge = 'badge-info';
          if (inc.status === 'On Scene') statusBadge = 'badge-cyan';

          return `
            <div 
              class="p-3.5 rounded-lg border transition-all relative ${
                isCritical 
                  ? 'bg-red-950/30 border-red-500/80 animate-alert-pulse' 
                  : 'bg-slate-900/90 border-slate-800 hover:border-slate-700'
              }"
            >
              <!-- Top Row: Incident ID, Severity, Status -->
              <div class="flex items-center justify-between mb-2">
                <div class="flex items-center gap-2">
                  <span class="font-mono font-bold text-sm text-white">${inc.id}</span>
                  <span class="text-[10px] font-bold px-2 py-0.5 rounded uppercase ${severityBadge}">
                    ${inc.severity}
                  </span>
                </div>
                <div class="flex items-center gap-2">
                  <span class="text-[10px] font-bold px-2 py-0.5 rounded ${statusBadge}">
                    ${inc.status}
                  </span>
                  <span class="text-[11px] font-mono text-slate-400">${inc.detectionTime}</span>
                </div>
              </div>

              <!-- Vehicle & Location Details -->
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs mb-2.5">
                <div>
                  <div class="text-[10px] text-slate-400 uppercase font-semibold">Vehicle Monitored:</div>
                  <div class="text-slate-200 font-semibold flex items-center gap-1.5">
                    <span class="text-cyan-400 font-mono font-bold">${inc.vehicleId}</span>
                    <span class="text-slate-400 text-[11px]">(${inc.vehicleModel})</span>
                  </div>
                </div>
                <div>
                  <div class="text-[10px] text-slate-400 uppercase font-semibold">Location / Ghat Section:</div>
                  <div class="text-slate-200 font-medium truncate" title="${inc.location}">
                    📍 ${inc.location}
                  </div>
                </div>
              </div>

              <!-- GPS Coordinates & Telemetry Bar -->
              <div class="bg-slate-950/80 p-2 rounded border border-slate-800/80 mb-3 text-[11px] font-mono grid grid-cols-2 sm:grid-cols-4 gap-2">
                <div>
                  <span class="text-slate-500">LAT:</span>
                  <span class="text-blue-400 font-bold">${inc.coords[0].toFixed(4)}°N</span>
                </div>
                <div>
                  <span class="text-slate-500">LNG:</span>
                  <span class="text-blue-400 font-bold">${inc.coords[1].toFixed(4)}°E</span>
                </div>
                <div>
                  <span class="text-slate-500">IMPACT:</span>
                  <span class="text-red-400 font-bold">${inc.telemetry.impactForceG} G</span>
                </div>
                <div>
                  <span class="text-slate-500">TILT:</span>
                  <span class="text-amber-400 font-bold">${inc.telemetry.rolloverAngleDeg}°</span>
                </div>
              </div>

              <!-- Assigned Units preview if any -->
              ${inc.assignedUnits.length > 0 ? `
                <div class="mb-2.5 flex items-center gap-1.5 text-[11px]">
                  <span class="text-slate-400">Assigned CAD Units:</span>
                  <div class="flex gap-1">
                    ${inc.assignedUnits.map(u => `
                      <span class="px-1.5 py-0.5 rounded bg-blue-500/20 text-blue-300 font-mono text-[10px] border border-blue-500/30">
                        ${u}
                      </span>
                    `).join('')}
                  </div>
                </div>
              ` : ''}

              <!-- Actions Bar -->
              <div class="flex items-center justify-between pt-2 border-t border-slate-800/80 gap-2 flex-wrap">
                <div class="flex items-center gap-1.5">
                  <!-- View Location -->
                  <button 
                    onclick="window.hillguardStore.selectIncident('${inc.id}'); if(window.globalMapInstance) window.globalMapInstance.flyToIncident('${inc.id}');"
                    class="btn-command btn-secondary text-[11px] py-1 px-2.5"
                  >
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"></polygon></svg>
                    View Location
                  </button>

                  <!-- View Details -->
                  <button 
                    onclick="window.hillguardStore.selectIncident('${inc.id}'); if(window.openIncidentModal) window.openIncidentModal('${inc.id}');"
                    class="btn-command btn-secondary text-[11px] py-1 px-2.5"
                  >
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="16" x2="12" y2="12"></line><line x1="12" y1="8" x2="12.01" y2="8"></line></svg>
                    View Details
                  </button>
                </div>

                <!-- Acknowledge Alert or Dispatch Action -->
                <div>
                  ${!inc.acknowledged ? `
                    <button 
                      onclick="window.hillguardStore.acknowledgeIncident('${inc.id}')"
                      class="btn-command btn-critical text-[11px] py-1 px-3 shadow"
                    >
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"></polyline></svg>
                      Acknowledge Alert
                    </button>
                  ` : `
                    <button 
                      onclick="window.hillguardStore.selectIncident('${inc.id}'); if(window.openIncidentModal) window.openIncidentModal('${inc.id}');"
                      class="btn-command btn-primary text-[11px] py-1 px-3"
                    >
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2"></path><path d="M15 18H9"></path><path d="M19 18h2a1 1 0 0 0 1-1v-3.28a1 1 0 0 0-.684-.948l-1.923-.641a1 1 0 0 1-.578-.502l-1.539-3.076A1 1 0 0 0 16.382 8H14v10"></path><circle cx="17" cy="18" r="2"></circle><circle cx="7" cy="18" r="2"></circle></svg>
                      Coordinate Dispatch
                    </button>
                  `}
                </div>
              </div>
            </div>
          `;
        }).join('')}
      </div>
    </div>
  `;
}

window.renderLiveAlerts = renderLiveAlerts;

