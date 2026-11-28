// HILLGUARD - Incident History & Analytics Component
// High-tech charts for hill road accident frequency, severity distribution, and response times

function renderAnalytics(container) {
  const store = window.hillguardStore;
  const data = window.HILLGUARD_DATA.analytics;

  container.innerHTML = `
    <div class="space-y-4">
      <!-- Title -->
      <div class="card-command p-4 border-slate-800">
        <div class="flex flex-col md:flex-row md:items-center justify-between gap-2">
          <div>
            <h2 class="text-base font-bold text-white font-display uppercase tracking-wide">Hill Station Incident Analytics & Insights</h2>
            <p class="text-xs text-slate-400">Statistical patterns, high-risk hairpin hotspots, and automated emergency response time optimization.</p>
          </div>
          <div class="text-xs text-slate-400 font-mono">
            SECTOR: <span class="text-blue-400 font-bold">KODAIKANAL GHAT (SH-156)</span> • 30-DAY ROLLING WINDOW
          </div>
        </div>
      </div>

      <!-- Top Row: Daily Incidents Chart & Severity Breakdown -->
      <div class="grid grid-cols-1 lg:grid-cols-3 gap-3.5">
        <!-- Daily Incidents Bar Chart (2 Cols) -->
        <div class="card-command p-4 lg:col-span-2 border-slate-800 flex flex-col justify-between">
          <div>
            <div class="flex items-center justify-between mb-3">
              <div>
                <h3 class="text-xs font-bold text-white uppercase font-display">Total Accidents by Day of Week</h3>
                <p class="text-[11px] text-slate-400">Noting weekend tourist traffic volume spikes on Ghat ascent/descent</p>
              </div>
              <span class="text-[10px] font-mono px-2 py-0.5 rounded bg-blue-500/10 text-blue-400 border border-blue-500/30">
                PEAK: WEEKENDS
              </span>
            </div>

            <!-- SVG Bar Chart -->
            <div class="w-full h-48 pt-4">
              <svg viewBox="0 0 500 160" class="w-full h-full">
                <!-- Grid lines -->
                <line x1="40" y1="20" x2="480" y2="20" stroke="#1e293b" stroke-dasharray="3, 3"/>
                <line x1="40" y1="60" x2="480" y2="60" stroke="#1e293b" stroke-dasharray="3, 3"/>
                <line x1="40" y1="100" x2="480" y2="100" stroke="#1e293b" stroke-dasharray="3, 3"/>
                <line x1="40" y1="140" x2="480" y2="140" stroke="#334155" stroke-width="1.5"/>

                <!-- Y Axis labels -->
                <text x="30" y="24" font-size="9" fill="#64748b" text-anchor="end" font-family="monospace">15</text>
                <text x="30" y="64" font-size="9" fill="#64748b" text-anchor="end" font-family="monospace">10</text>
                <text x="30" y="104" font-size="9" fill="#64748b" text-anchor="end" font-family="monospace">5</text>
                <text x="30" y="144" font-size="9" fill="#64748b" text-anchor="end" font-family="monospace">0</text>

                <!-- Bars for each day -->
                ${data.dailyIncidents.map((d, idx) => {
                  const x = 60 + idx * 60;
                  const maxVal = 15;
                  const barH = (d.count / maxVal) * 120;
                  const y = 140 - barH;
                  const isWeekend = idx >= 5;

                  return `
                    <g class="cursor-pointer" style="transition: all 0.2s;">
                      <!-- Bar Rect -->
                      <rect 
                        x="${x}" 
                        y="${y}" 
                        width="32" 
                        height="${barH}" 
                        rx="4" 
                        fill="${isWeekend ? '#EF4444' : '#3B82F6'}" 
                        fill-opacity="0.85"
                        stroke="${isWeekend ? '#FCA5A5' : '#60A5FA'}"
                        stroke-width="1"
                      />
                      <!-- Count on top -->
                      <text x="${x + 16}" y="${y - 5}" font-size="10" font-weight="bold" fill="#f1f5f9" text-anchor="middle" font-family="monospace">${d.count}</text>
                      <!-- Day label -->
                      <text x="${x + 16}" y="155" font-size="10" fill="#94a3b8" text-anchor="middle" font-weight="600">${d.day.split(' ')[0]}</text>
                    </g>
                  `;
                }).join('')}
              </svg>
            </div>
          </div>

          <div class="mt-3 pt-2 border-t border-slate-800 flex justify-between text-[11px] text-slate-400">
            <span>🔵 Mon-Fri Commuter Baseline: ~4/day</span>
            <span class="text-red-400 font-bold">🔴 Sat-Sun Tourist Surge: ~14/day</span>
          </div>
        </div>

        <!-- Severity Distribution (1 Col) -->
        <div class="card-command p-4 border-slate-800 flex flex-col justify-between">
          <div>
            <div class="flex items-center justify-between mb-3">
              <h3 class="text-xs font-bold text-white uppercase font-display">Accident Severity Breakdown</h3>
              <span class="text-[10px] text-slate-500 font-mono">ALL-TIME</span>
            </div>

            <!-- Severity Progress Bars -->
            <div class="space-y-3 pt-1">
              ${data.severityDistribution.map(item => `
                <div>
                  <div class="flex justify-between text-xs mb-1">
                    <span class="font-semibold text-slate-200">${item.label}</span>
                    <span class="font-mono font-bold" style="color: ${item.color};">${item.count} (${item.percentage}%)</span>
                  </div>
                  <div class="w-full bg-slate-950 h-2.5 rounded-full overflow-hidden border border-slate-800">
                    <div class="h-full rounded-full" style="width: ${item.percentage}%; background-color: ${item.color};"></div>
                  </div>
                </div>
              `).join('')}
            </div>
          </div>

          <div class="mt-4 p-2.5 rounded bg-slate-950/80 border border-slate-800 text-[11px] text-slate-400">
            <span class="text-red-400 font-bold">Critical & High (57%)</span>: Typically involve sharp hairpin rollovers and cliff barrier impacts during heavy fog.
          </div>
        </div>
      </div>

      <!-- Bottom Row: High-Risk Hairpin Hotspots & Response Time -->
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-3.5">
        <!-- Most Accident-Prone Hill Road Locations -->
        <div class="card-command p-4 border-slate-800">
          <div class="flex items-center justify-between mb-3">
            <div>
              <h3 class="text-xs font-bold text-white uppercase font-display">Most Accident-Prone Road Locations</h3>
              <p class="text-[11px] text-slate-400">Ranked by frequency of automated crash trigger beacons</p>
            </div>
            <span class="text-[10px] font-mono text-red-400 font-bold bg-red-500/10 px-2 py-0.5 rounded border border-red-500/20">
              HIGH RISK ZONES
            </span>
          </div>

          <div class="space-y-2">
            ${data.highRiskRoads.map((r, i) => {
              let badgeColor = 'badge-critical';
              if (r.riskLevel === 'HIGH') badgeColor = 'badge-warning';
              if (r.riskLevel === 'MODERATE') badgeColor = 'badge-info';
              if (r.riskLevel.includes('LOW')) badgeColor = 'badge-success';

              return `
                <div class="p-2.5 rounded bg-slate-950/70 border border-slate-800/80 flex items-center justify-between">
                  <div>
                    <div class="text-xs font-bold text-white flex items-center gap-1.5">
                      <span class="font-mono text-slate-500">#${i + 1}</span>
                      <span>${r.road}</span>
                    </div>
                    <div class="text-[11px] text-slate-400 mt-0.5">${r.reason}</div>
                  </div>
                  <div class="text-right whitespace-nowrap pl-2">
                    <span class="text-[10px] font-bold px-2 py-0.5 rounded uppercase ${badgeColor}">
                      ${r.riskLevel}
                    </span>
                    <div class="text-xs font-mono font-bold text-slate-200 mt-1">${r.incidents} Crashes</div>
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        </div>

        <!-- Response Time Telemetry & Impact -->
        <div class="card-command p-4 border-slate-800 flex flex-col justify-between">
          <div>
            <div class="flex items-center justify-between mb-3">
              <div>
                <h3 class="text-xs font-bold text-white uppercase font-display">Average Emergency Response Time</h3>
                <p class="text-[11px] text-slate-400">Comparing manual passerby 108 calls vs HILLGUARD automated alerts</p>
              </div>
              <span class="text-[10px] font-mono text-emerald-400 font-bold bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
                -65% TIME SAVED
              </span>
            </div>

            <!-- Comparison Bars -->
            <div class="space-y-4 pt-2">
              <div class="bg-slate-950 p-3 rounded border border-slate-800">
                <div class="flex justify-between text-xs mb-1">
                  <span class="text-slate-400">Legacy Manual Reporting (Passerby Phone Calls):</span>
                  <span class="text-red-400 font-mono font-bold">19.4 Minutes Avg</span>
                </div>
                <div class="w-full bg-slate-900 h-3 rounded-full overflow-hidden border border-slate-800">
                  <div class="bg-red-500/80 h-full rounded-full" style="width: 100%;"></div>
                </div>
                <div class="text-[10px] text-slate-500 mt-1">Average 12.0 min delay just to discover vehicle fallen down cliff</div>
              </div>

              <div class="bg-slate-950 p-3 rounded border border-blue-900/50">
                <div class="flex justify-between text-xs mb-1">
                  <span class="text-blue-300 font-semibold">HILLGUARD Smart Automated Response:</span>
                  <span class="text-emerald-400 font-mono font-bold">6.8 Minutes Avg</span>
                </div>
                <div class="w-full bg-slate-900 h-3 rounded-full overflow-hidden border border-slate-800">
                  <div class="bg-emerald-400 h-full rounded-full" style="width: 35%;"></div>
                </div>
                <div class="text-[10px] text-emerald-400/90 mt-1">Instant LoRa beacon transmission within &lt; 10 seconds of impact!</div>
              </div>
            </div>
          </div>

          <div class="mt-4 p-3 rounded bg-blue-950/20 border border-blue-900/40 text-xs text-slate-300">
            <div class="font-bold text-blue-400 mb-0.5">Golden Hour Medical Protocol:</div>
            <div>On mountain ghat roads, reducing response time from 19.4m to 6.8m has reduced critical trauma fatality risks by an estimated 72%.</div>
          </div>
        </div>
      </div>
    </div>
  `;
}

window.renderAnalytics = renderAnalytics;

