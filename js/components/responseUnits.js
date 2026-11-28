// HILLGUARD - Emergency Response Units Fleet Component
// Dispatches and monitors Ambulances, Police Patrols, and Fire & Mountain Rescue units

function renderResponseUnits(container) {
  const store = window.hillguardStore;
  const units = store.state.units;
  const incidents = store.state.incidents;
  const activeIncidents = incidents.filter(i => i.status !== 'Resolved');

  // Count by category
  const medicalUnits = units.filter(u => u.category === 'medical');
  const policeUnits = units.filter(u => u.category === 'police');
  const fireUnits = units.filter(u => u.category === 'fire');

  container.innerHTML = `
    <div class="space-y-4">
      <!-- Title & Disclaimer -->
      <div class="card-command p-4 border-slate-800">
        <div class="flex flex-col md:flex-row md:items-center justify-between gap-3 mb-2">
          <div>
            <h2 class="text-base font-bold text-white font-display uppercase tracking-wide">Emergency Response Fleet & Dispatch CAD</h2>
            <p class="text-xs text-slate-400">Real-time status of mountain ambulances, police patrol interceptors, and mountain rescue units.</p>
          </div>
          <div class="text-[11px] font-mono bg-slate-950 px-3 py-1.5 rounded border border-slate-800 text-slate-400">
            TOTAL FLEET: <span class="text-white font-bold">${units.length} UNITS</span> • READY: <span class="text-emerald-400 font-bold">${store.getMetrics().availableUnits} READY</span>
          </div>
        </div>

        <div class="bg-blue-950/20 border border-blue-900/40 p-2.5 rounded text-[11px] text-blue-300 flex items-center gap-2">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="16" x2="12" y2="12"></line><line x1="12" y1="8" x2="12.01" y2="8"></line></svg>
          <span>SIMULATION MODE: Fictional demonstration units for Kodaikanal hill station emergency response training.</span>
        </div>
      </div>

      <!-- Quick Category Nav Tabs -->
      <div class="flex gap-2 border-b border-slate-800 pb-2">
        <button class="unit-tab-btn active px-3 py-1.5 rounded text-xs font-semibold bg-blue-600/20 text-blue-400 border border-blue-500/30" data-cat="all">
          All Units (${units.length})
        </button>
        <button class="unit-tab-btn px-3 py-1.5 rounded text-xs font-semibold text-slate-400 hover:text-white hover:bg-slate-800" data-cat="medical">
          🚑 Ambulance Units (${medicalUnits.length})
        </button>
        <button class="unit-tab-btn px-3 py-1.5 rounded text-xs font-semibold text-slate-400 hover:text-white hover:bg-slate-800" data-cat="police">
          🚓 Police Patrol Units (${policeUnits.length})
        </button>
        <button class="unit-tab-btn px-3 py-1.5 rounded text-xs font-semibold text-slate-400 hover:text-white hover:bg-slate-800" data-cat="fire">
          🚒 Fire & Mountain Rescue (${fireUnits.length})
        </button>
      </div>

      <!-- Units Grid -->
      <div id="units-fleet-grid" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
        ${renderUnitsGrid(units, activeIncidents)}
      </div>
    </div>
  `;

  // Attach tab switching
  container.querySelectorAll('.unit-tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      container.querySelectorAll('.unit-tab-btn').forEach(b => {
        b.classList.remove('bg-blue-600/20', 'text-blue-400', 'border', 'border-blue-500/30');
        b.classList.add('text-slate-400');
      });
      btn.classList.add('bg-blue-600/20', 'text-blue-400', 'border', 'border-blue-500/30');
      btn.classList.remove('text-slate-400');

      const cat = btn.getAttribute('data-cat');
      let filteredUnits = units;
      if (cat !== 'all') {
        filteredUnits = units.filter(u => u.category === cat);
      }
      const grid = document.getElementById('units-fleet-grid');
      if (grid) {
        grid.innerHTML = renderUnitsGrid(filteredUnits, activeIncidents);
      }
    });
  });
}

function renderUnitsGrid(units, activeIncidents) {
  return units.map(unit => {
    let statBadge = 'badge-success';
    if (unit.status === 'Dispatched') statBadge = 'badge-info';
    if (unit.status === 'On Scene') statBadge = 'badge-cyan';
    if (unit.status === 'Standby') statBadge = 'bg-slate-800 text-slate-400 border border-slate-700';

    let iconSymbol = '🚑';
    if (unit.category === 'police') iconSymbol = '🚓';
    if (unit.category === 'fire') iconSymbol = '🚒';

    return `
      <div class="card-command p-4 flex flex-col justify-between border-slate-800 hover:border-slate-700">
        <div>
          <!-- Top Row: Unit ID, Category Icon, Availability Status -->
          <div class="flex items-center justify-between mb-2">
            <div class="flex items-center gap-2">
              <span class="text-base">${iconSymbol}</span>
              <span class="font-mono font-bold text-sm text-white">${unit.id}</span>
              <span class="text-[10px] text-slate-400 font-semibold uppercase">${unit.type}</span>
            </div>
            <span class="text-[10px] font-bold px-2 py-0.5 rounded ${statBadge}">
              ${unit.status}
            </span>
          </div>

          <!-- Vehicle Model & Station Base -->
          <div class="text-xs text-slate-300 font-medium mb-1">${unit.model}</div>
          <div class="text-[11px] text-slate-400 mb-2.5">
            Base: <span class="text-slate-200">${unit.station}</span>
          </div>

          <!-- VHF & Crew Details -->
          <div class="bg-slate-950/80 p-2.5 rounded border border-slate-800/80 mb-3 space-y-1 text-[11px] font-mono">
            <div class="flex justify-between text-slate-400">
              <span>VHF RADIO:</span>
              <span class="text-cyan-400">${unit.vhfChannel.split(' ')[0]}</span>
            </div>
            <div class="flex justify-between text-slate-400">
              <span>CREW:</span>
              <span class="text-slate-300 truncate max-w-[170px]" title="${unit.crew}">${unit.crew}</span>
            </div>
            <div class="flex justify-between text-slate-400">
              <span>CURRENT POS:</span>
              <span class="text-slate-300 truncate max-w-[170px]">${unit.locationCurrent}</span>
            </div>
          </div>

          <!-- Assigned Incident Status -->
          ${unit.assignedIncidentId ? `
            <div class="bg-blue-950/30 border border-blue-500/30 p-2 rounded text-xs mb-3">
              <div class="flex items-center justify-between text-[11px] text-blue-300 font-mono">
                <span>ASSIGNED CAD:</span>
                <span class="font-bold text-white">${unit.assignedIncidentId}</span>
              </div>
              <div class="flex items-center justify-between mt-1 text-[11px]">
                <span class="text-slate-400">ESTIMATED ARRIVAL:</span>
                <span class="text-emerald-400 font-bold font-mono">${unit.etaMinutes ? `${unit.etaMinutes} mins` : 'ON SCENE'}</span>
              </div>
            </div>
          ` : `
            <div class="text-[11px] text-emerald-400 font-semibold mb-3 flex items-center gap-1.5">
              <span class="w-2 h-2 rounded-full bg-emerald-400"></span>
              <span>Available for Immediate Dispatch</span>
            </div>
          `}
        </div>

        <!-- Action Dispatch Dropdown / Buttons -->
        <div class="pt-2 border-t border-slate-800">
          ${unit.status === 'Available' ? `
            <div class="flex gap-1.5">
              <select id="quick-dispatch-${unit.id}" class="flex-1 bg-slate-950 border border-slate-800 rounded px-2 py-1 text-[11px] text-slate-300 focus:outline-none">
                <option value="">Dispatch to Active Incident...</option>
                ${activeIncidents.map(i => `
                  <option value="${i.id}">${i.id} (${i.severity})</option>
                `).join('')}
              </select>
              <button 
                onclick="
                  const sel = document.getElementById('quick-dispatch-${unit.id}');
                  if (sel && sel.value) {
                    window.hillguardStore.dispatchUnit('${unit.id}', sel.value);
                  } else {
                    alert('Please select an active incident to dispatch to.');
                  }
                "
                class="btn-command btn-primary text-[11px] py-1 px-2.5"
              >
                Send
              </button>
            </div>
          ` : `
            <div class="flex justify-between items-center text-xs">
              <button 
                onclick="
                  const store = window.hillguardStore;
                  const u = store.state.units.find(x => x.id === '${unit.id}');
                  if (u) {
                    u.status = 'Available';
                    u.assignedIncidentId = null;
                    u.etaMinutes = null;
                    store.notify();
                  }
                "
                class="btn-command btn-secondary text-[11px] py-1 px-2 text-slate-400 hover:text-white"
              >
                Reset to Available
              </button>
              ${unit.assignedIncidentId ? `
                <button 
                  onclick="window.hillguardStore.selectIncident('${unit.assignedIncidentId}'); if(window.openIncidentModal) window.openIncidentModal('${unit.assignedIncidentId}');"
                  class="text-blue-400 hover:underline font-mono text-[11px]"
                >
                  View Incident &rarr;
                </button>
              ` : ''}
            </div>
          `}
        </div>
      </div>
    `;
  }).join('');
}

window.renderResponseUnits = renderResponseUnits;

