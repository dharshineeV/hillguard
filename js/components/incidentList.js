// HILLGUARD - Incident Management & List Component
// Table & card view with multi-faceted filtering, searching, and quick actions

function renderIncidentList(container) {
  const store = window.hillguardStore;
  const filters = store.state.filters;

  // Filter incidents based on criteria
  const filtered = store.state.incidents.filter(inc => {
    // Severity filter
    if (filters.severity !== 'ALL' && inc.severity !== filters.severity) return false;
    // Status filter
    if (filters.status !== 'ALL' && inc.status !== filters.status) return false;
    // Search query
    if (filters.searchQuery) {
      const q = filters.searchQuery.toLowerCase();
      const matchId = inc.id.toLowerCase().includes(q);
      const matchVeh = inc.vehicleId.toLowerCase().includes(q) || inc.vehicleModel.toLowerCase().includes(q) || inc.regNumber.toLowerCase().includes(q);
      const matchLoc = inc.location.toLowerCase().includes(q);
      if (!matchId && !matchVeh && !matchLoc) return false;
    }
    return true;
  });

  container.innerHTML = `
    <div class="space-y-4">
      <!-- Title & Filters Bar -->
      <div class="card-command p-4 border-slate-800">
        <div class="flex flex-col md:flex-row md:items-center justify-between gap-3 mb-4">
          <div>
            <h2 class="text-base font-bold text-white font-display uppercase tracking-wide">Incident Management Board</h2>
            <p class="text-xs text-slate-400">Monitor, filter, and coordinate response for all vehicle accident detections across hill sectors.</p>
          </div>
          <div class="text-xs text-slate-400 font-mono">
            DISPLAYING: <span class="text-blue-400 font-bold">${filtered.length}</span> of <span class="text-white">${store.state.incidents.length}</span> RECORDS
          </div>
        </div>

        <!-- Filter Controls -->
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
          <!-- Search Input -->
          <div class="relative">
            <span class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
            </span>
            <input 
              type="text" 
              id="filter-search" 
              placeholder="Search ID, vehicle, or road..." 
              value="${filters.searchQuery}"
              class="w-full pl-9 pr-3 py-1.5 bg-slate-950 border border-slate-800 rounded text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-blue-500"
            />
          </div>

          <!-- Severity Filter -->
          <div>
            <select id="filter-severity" class="w-full px-3 py-1.5 bg-slate-950 border border-slate-800 rounded text-xs text-slate-200 focus:outline-none focus:border-blue-500">
              <option value="ALL" ${filters.severity === 'ALL' ? 'selected' : ''}>Severity: All Levels</option>
              <option value="CRITICAL" ${filters.severity === 'CRITICAL' ? 'selected' : ''}>Critical Severity</option>
              <option value="HIGH" ${filters.severity === 'HIGH' ? 'selected' : ''}>High Severity</option>
              <option value="WARNING" ${filters.severity === 'WARNING' ? 'selected' : ''}>Warning / Moderate</option>
              <option value="MINOR" ${filters.severity === 'MINOR' ? 'selected' : ''}>Minor Impact</option>
            </select>
          </div>

          <!-- Status Filter -->
          <div>
            <select id="filter-status" class="w-full px-3 py-1.5 bg-slate-950 border border-slate-800 rounded text-xs text-slate-200 focus:outline-none focus:border-blue-500">
              <option value="ALL" ${filters.status === 'ALL' ? 'selected' : ''}>Status: All Statuses</option>
              <option value="Awaiting Response" ${filters.status === 'Awaiting Response' ? 'selected' : ''}>Awaiting Response</option>
              <option value="Acknowledged" ${filters.status === 'Acknowledged' ? 'selected' : ''}>Acknowledged</option>
              <option value="Dispatched" ${filters.status === 'Dispatched' ? 'selected' : ''}>Dispatched</option>
              <option value="On Scene" ${filters.status === 'On Scene' ? 'selected' : ''}>On Scene</option>
              <option value="Resolved" ${filters.status === 'Resolved' ? 'selected' : ''}>Resolved</option>
            </select>
          </div>

          <!-- Reset Button -->
          <div>
            <button id="filter-reset" class="btn-command btn-secondary w-full text-xs py-1.5">
              Reset Filters
            </button>
          </div>
        </div>
      </div>

      <!-- Incident Table -->
      <div class="card-command border-slate-800 overflow-hidden">
        <div class="overflow-x-auto">
          <table class="w-full text-left text-xs border-collapse">
            <thead>
              <tr class="bg-slate-950/80 text-slate-400 font-mono text-[11px] border-b border-slate-800">
                <th class="py-3 px-3.5">INCIDENT ID</th>
                <th class="py-3 px-3.5">VEHICLE DETAILS</th>
                <th class="py-3 px-3.5">ACCIDENT LOCATION</th>
                <th class="py-3 px-3.5">SEVERITY</th>
                <th class="py-3 px-3.5">DETECTION TIME</th>
                <th class="py-3 px-3.5">RESPONSE STATUS</th>
                <th class="py-3 px-3.5 text-right">ACTIONS</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-800/60 font-sans">
              ${filtered.length === 0 ? `
                <tr>
                  <td colspan="7" class="py-8 text-center text-slate-500">
                    No incidents match your current search and filter criteria.
                  </td>
                </tr>
              ` : filtered.map(inc => {
                let sevBadge = 'badge-critical';
                if (inc.severity === 'HIGH') sevBadge = 'badge-warning';
                if (inc.severity === 'WARNING') sevBadge = 'badge-info';
                if (inc.severity === 'MINOR') sevBadge = 'badge-success';

                let statBadge = 'badge-critical';
                if (inc.status === 'Acknowledged') statBadge = 'badge-warning';
                if (inc.status === 'Dispatched') statBadge = 'badge-info';
                if (inc.status === 'On Scene') statBadge = 'badge-cyan';
                if (inc.status === 'Resolved') statBadge = 'badge-success';

                const isAwaiting = inc.status === 'Awaiting Response';

                return `
                  <tr class="hover:bg-slate-800/40 transition-colors ${isAwaiting ? 'bg-red-950/10' : ''}">
                    <!-- Incident ID -->
                    <td class="py-3 px-3.5 whitespace-nowrap">
                      <div class="font-mono font-bold text-white flex items-center gap-1.5">
                        ${isAwaiting ? '<span class="w-2 h-2 rounded-full bg-red-500 animate-beacon-dot"></span>' : ''}
                        <span>${inc.id}</span>
                      </div>
                      <div class="text-[10px] text-slate-500 font-mono">LoRa ${inc.transmission.gateway.split(' ')[0]}</div>
                    </td>

                    <!-- Vehicle ID & Specs -->
                    <td class="py-3 px-3.5">
                      <div class="font-semibold text-slate-200">${inc.vehicleModel}</div>
                      <div class="text-[11px] font-mono text-cyan-400">ID: ${inc.vehicleId} • ${inc.regNumber}</div>
                    </td>

                    <!-- Location -->
                    <td class="py-3 px-3.5">
                      <div class="text-slate-300 font-medium max-w-xs truncate" title="${inc.location}">
                        📍 ${inc.location}
                      </div>
                      <div class="text-[10px] font-mono text-slate-500">
                        ${inc.coords[0].toFixed(4)}°N, ${inc.coords[1].toFixed(4)}°E (${inc.elevation})
                      </div>
                    </td>

                    <!-- Severity -->
                    <td class="py-3 px-3.5 whitespace-nowrap">
                      <span class="text-[10px] font-bold px-2 py-0.5 rounded font-mono uppercase ${sevBadge}">
                        ${inc.severity}
                      </span>
                      <div class="text-[10px] text-slate-400 font-mono mt-0.5">${inc.telemetry.impactForceG}G Force</div>
                    </td>

                    <!-- Detection Time -->
                    <td class="py-3 px-3.5 whitespace-nowrap font-mono text-slate-300">
                      <div>${inc.detectionTime}</div>
                      <div class="text-[10px] text-slate-500">${inc.timeAgoMinutes > 0 ? inc.timeAgoMinutes + 'm ago' : 'Just now'}</div>
                    </td>

                    <!-- Response Status -->
                    <td class="py-3 px-3.5 whitespace-nowrap">
                      <span class="text-[10px] font-bold px-2 py-0.5 rounded ${statBadge}">
                        ${inc.status}
                      </span>
                      ${inc.assignedUnits.length > 0 ? `
                        <div class="text-[10px] text-blue-400 font-mono mt-0.5">
                          ${inc.assignedUnits.join(', ')}
                        </div>
                      ` : ''}
                    </td>

                    <!-- Actions -->
                    <td class="py-3 px-3.5 text-right whitespace-nowrap">
                      <div class="inline-flex items-center gap-1.5">
                        ${!inc.acknowledged ? `
                          <button 
                            onclick="window.hillguardStore.acknowledgeIncident('${inc.id}')"
                            class="btn-command btn-critical text-[10px] py-1 px-2"
                            title="Acknowledge Alert"
                          >
                            Ack
                          </button>
                        ` : ''}

                        <button 
                          onclick="window.hillguardStore.selectIncident('${inc.id}'); window.hillguardStore.setView('accident-locations');"
                          class="btn-command btn-secondary text-[10px] py-1 px-2 text-slate-300"
                          title="View on Map"
                        >
                          Map
                        </button>

                        <button 
                          onclick="window.hillguardStore.selectIncident('${inc.id}'); if(window.openIncidentModal) window.openIncidentModal('${inc.id}');"
                          class="btn-command btn-primary text-[10px] py-1 px-2.5"
                          title="Open Full Details & Dispatch"
                        >
                          Details & CAD
                        </button>
                      </div>
                    </td>
                  </tr>
                `;
              }).join('')}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `;

  // Attach search and filter event listeners
  const searchInput = document.getElementById('filter-search');
  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      store.setFilters({ searchQuery: e.target.value });
    });
  }

  const sevSelect = document.getElementById('filter-severity');
  if (sevSelect) {
    sevSelect.addEventListener('change', (e) => {
      store.setFilters({ severity: e.target.value });
    });
  }

  const statSelect = document.getElementById('filter-status');
  if (statSelect) {
    statSelect.addEventListener('change', (e) => {
      store.setFilters({ status: e.target.value });
    });
  }

  const resetBtn = document.getElementById('filter-reset');
  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      store.setFilters({ severity: 'ALL', status: 'ALL', searchQuery: '' });
    });
  }
}

window.renderIncidentList = renderIncidentList;

