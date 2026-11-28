/**
 * HILLGUARD - Incident History Component
 * Professional chronological CAD log of resolved and historical accidents
 */

function renderIncidentHistory(container) {
  const store = window.hillguardStore;
  const history = store.state.resolvedIncidents;

  container.innerHTML = `
    <div style="padding: 16px; display: flex; flex-direction: column; gap: 14px; height: 100%; overflow-y: auto;">
      <!-- Header -->
      <div style="display: flex; align-items: center; justify-content: space-between; background: #FFFFFF; border: 1px solid #E2E8F0; padding: 12px 16px; border-radius: 4px;">
        <div>
          <div style="font-size: 14px; font-weight: 700; color: #0F172A;">Incident History & CAD Logs</div>
          <div style="font-size: 11px; color: #64748B;">Official audit record of two-wheeler accident detections and emergency resolutions.</div>
        </div>
        <button id="btn-export-csv" class="btn-action-secondary" style="width: auto; padding: 6px 12px;">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" y1="15" x2="12" y2="3"></line></svg>
          <span>Export CSV Log</span>
        </button>
      </div>

      <!-- History Table -->
      <div style="background: #FFFFFF; border: 1px solid #E2E8F0; border-radius: 4px; overflow: hidden;">
        <table style="width: 100%; border-collapse: collapse; font-size: 12px; text-align: left;">
          <thead>
            <tr style="background-color: #F8FAFC; border-bottom: 1px solid #E2E8F0; color: #475569; font-size: 11px; font-weight: 600;">
              <th style="padding: 10px 14px;">INCIDENT ID</th>
              <th style="padding: 10px 14px;">TWO-WHEELER VEHICLE</th>
              <th style="padding: 10px 14px;">LOCATION SECTOR</th>
              <th style="padding: 10px 14px;">SEVERITY</th>
              <th style="padding: 10px 14px;">DETECTION TIME</th>
              <th style="padding: 10px 14px;">RESOLUTION SUMMARY</th>
              <th style="padding: 10px 14px; text-align: right;">STATUS</th>
            </tr>
          </thead>
          <tbody>
            ${history.map(item => `
              <tr style="border-bottom: 1px solid #F1F5F9;">
                <td style="padding: 10px 14px; font-family: var(--font-mono); font-weight: 700; color: #0F172A;">
                  ${item.incidentId}
                </td>
                <td style="padding: 10px 14px;">
                  <div style="font-weight: 600; color: #0F172A;">${item.vehicleId}</div>
                  <div style="font-size: 11px; color: #64748B;">${item.model} (${item.riderName})</div>
                </td>
                <td style="padding: 10px 14px; color: #334155;">
                  📍 ${item.location}
                </td>
                <td style="padding: 10px 14px;">
                  <span class="badge ${item.severity === 'Critical' ? 'badge-accident' : 'badge-warning'}">
                    ${item.severity}
                  </span>
                </td>
                <td style="padding: 10px 14px; font-family: var(--font-mono); color: #64748B;">
                  ${item.time}
                </td>
                <td style="padding: 10px 14px; font-size: 11px; color: #475569; max-width: 260px;">
                  ${item.resolution}
                </td>
                <td style="padding: 10px 14px; text-align: right;">
                  <span class="badge badge-normal">✓ Resolved</span>
                </td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    </div>
  `;

  // Attach CSV export
  const exportBtn = document.getElementById('btn-export-csv');
  if (exportBtn) {
    exportBtn.addEventListener('click', () => {
      let csv = "IncidentID,VehicleID,VehicleModel,Rider,Location,Severity,Time,Status\n";
      history.forEach(h => {
        csv += `"${h.incidentId}","${h.vehicleId}","${h.model}","${h.riderName}","${h.location}","${h.severity}","${h.time}","${h.status}"\n`;
      });
      const blob = new Blob([csv], { type: 'text/csv' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `HILLGUARD_Incident_Audit_${Date.now()}.csv`;
      a.click();
      store.showToast('Incident CSV audit log downloaded.');
    });
  }
}

window.renderIncidentHistory = renderIncidentHistory;

