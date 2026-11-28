/**
 * HILLGUARD - Compact Statistics Bar Component
 * Displays essential metrics without charts or decorative bloat
 */

function renderStatsBar(container) {
  const store = window.hillguardStore;
  const stats = store.getSummaryStats();

  container.innerHTML = `
    <div class="stats-bar">
      <!-- 1. Total Two-Wheelers Monitored -->
      <div class="stat-item" style="cursor: pointer;" onclick="window.hillguardStore.clearSelectedVehicle()" title="Click to view all two-wheelers on overall map">
        <div style="width: 8px; height: 8px; border-radius: 50%; background-color: #2563EB;"></div>
        <div>
          <div class="stat-value">${stats.total}</div>
          <div class="stat-label">Total Two-Wheelers Monitored</div>
        </div>
      </div>

      <!-- 2. Active Accident Alerts (Red Highlight) -->
      <div 
        class="stat-item ${stats.accidents > 0 ? 'alert-highlight' : ''}" 
        style="cursor: pointer;"
        onclick="window.hillguardStore.selectVehicle('HG-BIKE-003')"
        title="Click to view critical accident vehicle HG-BIKE-003"
      >
        <div style="width: 8px; height: 8px; border-radius: 50%; background-color: #DC2626;"></div>
        <div>
          <div class="stat-value" style="color: ${stats.accidents > 0 ? '#DC2626' : '#0F172A'};">
            ${stats.accidents}
          </div>
          <div class="stat-label" style="color: ${stats.accidents > 0 ? '#B91C1C' : '#64748B'}; font-weight: ${stats.accidents > 0 ? '600' : '500'};">
            Active Accident Alerts
          </div>
        </div>
      </div>

      <!-- 3. Normal Vehicles -->
      <div class="stat-item">
        <div style="width: 8px; height: 8px; border-radius: 50%; background-color: #16A34A;"></div>
        <div>
          <div class="stat-value" style="color: #16A34A;">${stats.normal}</div>
          <div class="stat-label">Normal Vehicles</div>
        </div>
      </div>

      <!-- 4. Warnings (Minor tilt / speed drop) -->
      <div class="stat-item" style="cursor: pointer;" onclick="window.hillguardStore.selectVehicle('HG-BIKE-002')">
        <div style="width: 8px; height: 8px; border-radius: 50%; background-color: #D97706;"></div>
        <div>
          <div class="stat-value" style="color: #D97706;">${stats.warnings}</div>
          <div class="stat-label">Warning Status Vehicles</div>
        </div>
      </div>

      <!-- 5. Resolved Incidents -->
      <div class="stat-item" style="cursor: pointer;" onclick="window.hillguardStore.setView('history')">
        <div style="width: 8px; height: 8px; border-radius: 50%; background-color: #64748B;"></div>
        <div>
          <div class="stat-value">${stats.resolved}</div>
          <div class="stat-label">Resolved Incidents</div>
        </div>
      </div>
    </div>
  `;
}

window.renderStatsBar = renderStatsBar;

