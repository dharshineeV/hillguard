// HILLGUARD - Summary Metric Cards Component
// High-level operational status metrics

function renderSummaryCards(container) {
  const store = window.hillguardStore;
  const metrics = store.getMetrics();

  container.innerHTML = `
    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 mb-4">
      <!-- Total Incidents Today -->
      <div 
        class="card-command p-3.5 cursor-pointer hover:border-blue-500/50 hud-corner"
        onclick="window.hillguardStore.setView('incident-history')"
      >
        <div class="flex items-center justify-between mb-1.5">
          <span class="text-xs font-semibold text-slate-400 uppercase tracking-wider">Total Incidents Today</span>
          <span class="p-1.5 rounded bg-blue-500/10 text-blue-400 border border-blue-500/20">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line><polyline points="10 9 9 9 8 9"></polyline></svg>
          </span>
        </div>
        <div class="flex items-baseline justify-between">
          <div class="text-2xl font-extrabold text-white font-mono-numbers">${metrics.todayIncidents}</div>
          <div class="text-xs text-blue-400 font-medium">Ghat + Town Sectors</div>
        </div>
        <div class="mt-2 flex items-center gap-1.5 text-[11px] text-slate-400">
          <span class="text-emerald-400 font-bold">100%</span>
          <span>automated GPS detection rate</span>
        </div>
      </div>

      <!-- Active Emergencies (Critical Highlight) -->
      <div 
        class="card-command p-3.5 cursor-pointer border-red-500/60 bg-red-950/20 hover:border-red-400 hud-corner ${metrics.unacknowledged > 0 ? 'animate-alert-pulse' : ''}"
        onclick="window.hillguardStore.setView('live-incidents')"
      >
        <div class="flex items-center justify-between mb-1.5">
          <div class="flex items-center gap-1.5">
            <span class="w-2 h-2 rounded-full bg-red-500 animate-beacon-dot"></span>
            <span class="text-xs font-bold text-red-300 uppercase tracking-wider">Active Emergencies</span>
          </div>
          <span class="p-1.5 rounded bg-red-500/20 text-red-400 border border-red-500/30">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polygon points="7.86 2 16.14 2 22 7.86 22 16.14 16.14 22 7.86 22 2 16.14 2 7.86 7.86 2"></polygon><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line></svg>
          </span>
        </div>
        <div class="flex items-baseline justify-between">
          <div class="text-2xl font-extrabold text-red-400 font-mono-numbers">${metrics.activeEmergencies}</div>
          <div class="text-xs text-red-300 font-bold px-2 py-0.5 rounded bg-red-500/20 border border-red-500/40">
            ${metrics.unacknowledged} AWAITING
          </div>
        </div>
        <div class="mt-2 flex items-center gap-1.5 text-[11px] text-red-300/80">
          <span>Priority CAD response required</span>
        </div>
      </div>

      <!-- Resolved Incidents -->
      <div 
        class="card-command p-3.5 cursor-pointer hover:border-emerald-500/50 hud-corner"
        onclick="window.hillguardStore.setView('live-incidents')"
      >
        <div class="flex items-center justify-between mb-1.5">
          <span class="text-xs font-semibold text-slate-400 uppercase tracking-wider">Resolved Incidents</span>
          <span class="p-1.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg>
          </span>
        </div>
        <div class="flex items-baseline justify-between">
          <div class="text-2xl font-extrabold text-emerald-400 font-mono-numbers">${metrics.resolvedIncidents}</div>
          <div class="text-xs text-emerald-400 font-medium">Cleared & Closed</div>
        </div>
        <div class="mt-2 flex items-center gap-1.5 text-[11px] text-slate-400">
          <span>Average Clearance:</span>
          <span class="text-slate-200 font-mono font-bold">24 mins</span>
        </div>
      </div>

      <!-- Available Response Units -->
      <div 
        class="card-command p-3.5 cursor-pointer hover:border-cyan-500/50 hud-corner"
        onclick="window.hillguardStore.setView('emergency-response')"
      >
        <div class="flex items-center justify-between mb-1.5">
          <span class="text-xs font-semibold text-slate-400 uppercase tracking-wider">Available Response Units</span>
          <span class="p-1.5 rounded bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect width="16" height="16" x="4" y="4" rx="2"></rect><rect width="6" height="6" x="9" y="9" rx="1"></rect><path d="M15 2v2"></path><path d="M15 20v2"></path><path d="M2 15h2"></path><path d="M2 9h2"></path><path d="M20 15h2"></path><path d="M20 9h2"></path><path d="M9 2v2"></path><path d="M9 20v2"></path></svg>
          </span>
        </div>
        <div class="flex items-baseline justify-between">
          <div class="text-2xl font-extrabold text-cyan-400 font-mono-numbers">
            ${metrics.availableUnits} <span class="text-xs text-slate-400 font-normal">/ ${metrics.totalUnits} Total</span>
          </div>
          <div class="text-xs text-cyan-300 font-semibold px-2 py-0.5 rounded bg-cyan-500/10 border border-cyan-500/30">
            FLEET READY
          </div>
        </div>
        <div class="mt-2 flex items-center justify-between text-[11px] text-slate-400">
          <span>Ambulance • Police • Fire</span>
          <span class="text-cyan-400 font-bold">Dispatch CAD &rarr;</span>
        </div>
      </div>
    </div>
  `;
}

window.renderSummaryCards = renderSummaryCards;

