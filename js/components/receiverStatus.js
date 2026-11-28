// HILLGUARD - Receiver Device Status & Mountain Gateway Telemetry
// Detailed health diagnostics of the central base receiver and repeater towers

function renderReceiverStatus(container) {
  const store = window.hillguardStore;
  const receiver = store.state.receiver;

  container.innerHTML = `
    <div class="space-y-4">
      <!-- Title & Connection Banner -->
      <div class="card-command p-4 border-slate-800">
        <div class="flex flex-col md:flex-row md:items-center justify-between gap-3 mb-3">
          <div>
            <div class="flex items-center gap-2">
              <span class="w-3 h-3 rounded-full bg-emerald-400 animate-beacon-dot"></span>
              <h2 class="text-base font-bold text-white font-display uppercase tracking-wide">
                Central Base Receiver & Hill Mesh Health
              </h2>
            </div>
            <p class="text-xs text-slate-400 mt-0.5">
              HILLGUARD Master Base Station: ${receiver.stationName} (${receiver.stationId})
            </p>
          </div>
          <div class="flex items-center gap-2">
            <span class="text-xs font-mono font-bold px-3 py-1 rounded bg-emerald-500/20 text-emerald-400 border border-emerald-500/40">
              ● BASE RECEIVER ONLINE
            </span>
            <button id="btn-ping-receiver" class="btn-command btn-secondary text-xs py-1 px-3">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 11a9 9 0 0 1 9 9"></path><path d="M4 4a16 16 0 0 1 16 16"></path><circle cx="5" cy="19" r="1"></circle></svg>
              Ping Gateway
            </button>
          </div>
        </div>

        <!-- Metric Grid -->
        <div class="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
          <div class="bg-slate-950/80 p-2.5 rounded border border-slate-800">
            <div class="text-[10px] text-slate-400 uppercase font-semibold">UPTIME</div>
            <div class="text-base font-mono font-bold text-white mt-0.5">${receiver.uptimeHours} hrs</div>
            <div class="text-[10px] text-emerald-400">Continuous Service</div>
          </div>
          <div class="bg-slate-950/80 p-2.5 rounded border border-slate-800">
            <div class="text-[10px] text-slate-400 uppercase font-semibold">PACKET INTEGRITY</div>
            <div class="text-base font-mono font-bold text-emerald-400 mt-0.5">${receiver.packetIntegrityRate}</div>
            <div class="text-[10px] text-slate-400">Zero packet drop</div>
          </div>
          <div class="bg-slate-950/80 p-2.5 rounded border border-slate-800">
            <div class="text-[10px] text-slate-400 uppercase font-semibold">MESH HOP LATENCY</div>
            <div class="text-base font-mono font-bold text-blue-400 mt-0.5">${receiver.network.meshHopLatencyMs} ms</div>
            <div class="text-[10px] text-slate-400">868 MHz LoRaWAN</div>
          </div>
          <div class="bg-slate-950/80 p-2.5 rounded border border-slate-800">
            <div class="text-[10px] text-slate-400 uppercase font-semibold">CELLULAR 4G FALLBACK</div>
            <div class="text-base font-mono font-bold text-cyan-400 mt-0.5">STANDBY READY</div>
            <div class="text-[10px] text-slate-400">Dual SIM Hill Link</div>
          </div>
        </div>
      </div>

      <!-- Mountain Repeater Towers Grid -->
      <div>
        <h3 class="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2.5 font-display">
          Hill Station Mountain Repeater Towers (3 Nodes Active)
        </h3>
        <div class="grid grid-cols-1 md:grid-cols-3 gap-3.5">
          ${receiver.towers.map(tower => `
            <div class="card-command p-4 border-slate-800 flex flex-col justify-between">
              <div>
                <div class="flex items-center justify-between mb-2">
                  <span class="text-xs font-mono font-bold text-cyan-400">${tower.id}</span>
                  <span class="text-[10px] font-bold px-2 py-0.5 rounded badge-success">
                    ${tower.status}
                  </span>
                </div>
                <div class="text-sm font-bold text-white mb-0.5">${tower.name}</div>
                <div class="text-xs text-slate-400 font-mono mb-3">Elevation: ${tower.elevation}</div>

                <div class="bg-slate-950/80 p-2.5 rounded border border-slate-800/80 space-y-1.5 text-[11px] font-mono">
                  <div class="flex justify-between">
                    <span class="text-slate-400">FREQUENCY:</span>
                    <span class="text-slate-200 font-bold">${tower.frequency}</span>
                  </div>
                  <div class="flex justify-between">
                    <span class="text-slate-400">SIGNAL (RSSI):</span>
                    <span class="text-emerald-400 font-bold">${tower.rssi} (${tower.snr})</span>
                  </div>
                  <div class="flex justify-between">
                    <span class="text-slate-400">GPS SATELLITES:</span>
                    <span class="text-blue-400 font-bold">${tower.satellites} Locked (HDOP ${tower.hdop})</span>
                  </div>
                  <div class="flex justify-between">
                    <span class="text-slate-400">POWER SOURCE:</span>
                    <span class="text-slate-300">${tower.power}</span>
                  </div>
                </div>
              </div>

              <div class="mt-3 pt-2 border-t border-slate-800 flex justify-between items-center text-[10px] text-slate-500 font-mono">
                <span>LAST PACKET:</span>
                <span class="text-emerald-400">${tower.lastPacketSecAgo}s ago</span>
              </div>
            </div>
          `).join('')}
        </div>
      </div>

      <!-- Power & GNSS Telemetry Side by Side -->
      <div class="grid grid-cols-1 md:grid-cols-2 gap-3.5">
        <!-- Power & Solar Station -->
        <div class="card-command p-4 border-slate-800">
          <div class="flex items-center gap-2 mb-3">
            <span class="p-1.5 rounded bg-amber-500/10 text-amber-400 border border-amber-500/20">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"></polygon></svg>
            </span>
            <div>
              <div class="text-xs font-bold text-white uppercase font-display">Base Station Power & Solar Telemetry</div>
              <div class="text-[11px] text-slate-400">Dual Grid + High-Altitude Solar Array</div>
            </div>
          </div>

          <div class="space-y-2 text-xs font-mono">
            <div class="flex justify-between p-2 rounded bg-slate-950 border border-slate-800">
              <span class="text-slate-400">AC GRID VOLTAGE:</span>
              <span class="text-emerald-400 font-bold">${receiver.power.gridVoltage}</span>
            </div>
            <div class="flex justify-between p-2 rounded bg-slate-950 border border-slate-800">
              <span class="text-slate-400">SOLAR PV INPUT:</span>
              <span class="text-amber-400 font-bold">${receiver.power.solarInputVoltage} @ ${receiver.power.solarAmperage}</span>
            </div>
            <div class="flex justify-between p-2 rounded bg-slate-950 border border-slate-800">
              <span class="text-slate-400">LiFePO4 BATTERY BANK:</span>
              <span class="text-emerald-400 font-bold">${receiver.power.batteryVoltage} (${receiver.power.batteryHealth})</span>
            </div>
            <div class="flex justify-between p-2 rounded bg-slate-950 border border-slate-800">
              <span class="text-slate-400">OFF-GRID RUNTIME RESERVE:</span>
              <span class="text-blue-400 font-bold">~${receiver.power.estimatedRuntimeHours} Hours Full Load</span>
            </div>
          </div>
        </div>

        <!-- Live LoRa Packet Stream Console -->
        <div class="card-command p-4 border-slate-800 flex flex-col">
          <div class="flex items-center justify-between mb-3">
            <div class="flex items-center gap-2">
              <span class="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
              <div class="text-xs font-bold text-white uppercase font-display">Live Radio Packet Stream (LoRa 868)</div>
            </div>
            <span class="text-[10px] font-mono text-slate-500">HEX / ASCII DECODER</span>
          </div>

          <div id="packet-console" class="bg-slate-950 p-3 rounded border border-slate-800 flex-1 font-mono text-[11px] text-slate-300 space-y-1.5 overflow-y-auto max-h-48">
            <div class="text-slate-500">// HILLGUARD Packet Sniffer v2.8 (CRC-16 Verified)</div>
            <div>[10:48:29] <span class="text-blue-400">RX T01</span>: $HGRD,024,10.2381,77.4892,G5.4,R68,T104231*7A <span class="text-emerald-400">[CRC OK]</span></div>
            <div>[10:48:18] <span class="text-cyan-400">RX T02</span>: $HGRD,025,10.2224,77.4789,G3.8,R24,T102812*3F <span class="text-emerald-400">[CRC OK]</span></div>
            <div>[10:48:02] <span class="text-amber-400">PING T03</span>: ECHO 2440M PERUMAL PEAK RSSI=-72dBm <span class="text-emerald-400">[ACK 18ms]</span></div>
            <div>[10:47:45] <span class="text-slate-400">GNSS SYNC</span>: 15 SATELLITES LOCKED • PPS PULSE ACCURATE</div>
            <div>[10:47:12] <span class="text-blue-400">RX T01</span>: HEARTBEAT VEH-MONITORED=124 MESH-NODES=3</div>
          </div>
        </div>
      </div>
    </div>
  `;

  // Attach ping button
  const pingBtn = document.getElementById('btn-ping-receiver');
  if (pingBtn) {
    pingBtn.addEventListener('click', () => {
      const consoleEl = document.getElementById('packet-console');
      if (consoleEl) {
        const now = new Date();
        const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
        const latency = Math.floor(Math.random() * 8) + 16;
        const newEntry = document.createElement('div');
        newEntry.innerHTML = `[${timeStr}] <span class="text-emerald-400">PING RESPONSE</span>: MASTER BASE ACKNOWLEDGED • ROUNDTRIP ${latency}ms [OK]`;
        consoleEl.appendChild(newEntry);
        consoleEl.scrollTop = consoleEl.scrollHeight;
      }
      if (window.tacticalAudio) window.tacticalAudio.playClick();
      window.hillguardStore.addToast({
        type: 'success',
        title: 'RECEIVER PING SUCCESSFUL',
        message: 'Base Station Coaker\'s Peak responded with 18ms latency. Mesh signal strong.'
      });
    });
  }
}

window.renderReceiverStatus = renderReceiverStatus;

