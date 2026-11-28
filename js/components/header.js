// HILLGUARD - Header Component
// Top navigation bar with synchronized clock, receiver status, audio toggle, and simulator

function renderHeader(container) {
  const store = window.hillguardStore;
  const metrics = store.getMetrics();
  const receiver = store.state.receiver;
  const operator = store.state.operator;

  container.innerHTML = `
    <header class="bg-slate-900 border-b border-slate-800 px-4 py-2.5 flex flex-wrap items-center justify-between gap-3 relative z-30">
      <!-- Title & Branding -->
      <div class="flex items-center gap-3">
        <button id="mobile-sidebar-toggle" class="lg:hidden text-slate-400 hover:text-white p-1.5 rounded bg-slate-800 border border-slate-700">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="3" y1="12" x2="21" y2="12"></line><line x1="3" y1="6" x2="21" y2="6"></line><line x1="3" y1="18" x2="21" y2="18"></line></svg>
        </button>
        <div>
          <div class="flex items-center gap-2">
            <h1 class="text-base font-extrabold tracking-wide text-white uppercase font-display flex items-center gap-2">
              <span class="text-blue-500">HILLGUARD</span>
              <span class="text-slate-400 text-xs font-semibold px-2 py-0.5 rounded bg-slate-800 border border-slate-700">CAD v2.8</span>
              <span class="hidden sm:inline-block text-slate-400 font-normal text-xs">• Emergency Response Command Center</span>
            </h1>
          </div>
          <p class="text-xs text-slate-400 hidden md:block">
            "Every Second Matters. Every Location Counts." — Kodaikanal Hill Sector
          </p>
        </div>
      </div>

      <!-- Center System Status -->
      <div class="flex items-center gap-2 sm:gap-3 flex-wrap">
        <!-- Live Clock -->
        <div class="bg-slate-950/80 px-3 py-1 rounded border border-slate-800 flex items-center gap-2">
          <span class="w-2 h-2 rounded-full bg-emerald-400 animate-beacon-dot"></span>
          <span id="live-system-clock" class="text-xs font-mono font-bold text-slate-200">10:48:32 AM IST</span>
          <span class="text-[10px] text-slate-500 font-mono hidden md:inline">UTC+05:30</span>
        </div>

        <!-- Base Receiver Status Pill -->
        <div class="hidden lg:flex items-center gap-2 bg-slate-950/80 px-3 py-1 rounded border border-slate-800 cursor-pointer hover:border-slate-700" onclick="window.hillguardStore.setView('receiver-status')">
          <div class="flex items-center gap-1.5">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#10B981" stroke-width="2.5"><path d="M4 11a9 9 0 0 1 9 9"></path><path d="M4 4a16 16 0 0 1 16 16"></path><circle cx="5" cy="19" r="1"></circle></svg>
            <span class="text-xs font-semibold text-slate-300">RECEIVER:</span>
            <span class="text-xs font-bold text-emerald-400">${receiver.status}</span>
          </div>
          <span class="text-[10px] text-slate-400 border-l border-slate-800 pl-2 font-mono">LoRa 868MHz (99.8%)</span>
        </div>

        <!-- Operational Indicator Badge -->
        <div class="hidden sm:flex items-center gap-1.5 bg-blue-950/40 border border-blue-900/60 px-2.5 py-1 rounded text-blue-400 text-xs font-bold">
          <span class="w-1.5 h-1.5 rounded-full bg-blue-400 animate-pulse"></span>
          <span>SYSTEM ARMED</span>
        </div>
      </div>

      <!-- Actions & Operator Profile -->
      <div class="flex items-center gap-2 sm:gap-2.5">
        <!-- Trigger Simulated Crash Alert Button -->
        <button id="btn-simulate-crash" class="btn-command btn-critical text-xs shadow-lg" title="Simulate incoming vehicle crash alert">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"></polygon></svg>
          <span class="hidden sm:inline">Simulate Crash Alert</span>
          <span class="sm:hidden">Simulate</span>
        </button>

        <!-- Audio Alert Mute Toggle -->
        <button id="btn-toggle-sound" class="p-2 rounded bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-300" title="Toggle Tactical Alert Sound">
          <svg id="sound-icon-on" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon><path d="M15.54 8.46a5 5 0 0 1 0 7.07"></path><path d="M19.07 4.93a10 10 0 0 1 0 14.14"></path></svg>
          <svg id="sound-icon-off" class="hidden" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#ef4444" stroke-width="2"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon><line x1="23" y1="9" x2="17" y2="15"></line><line x1="17" y1="9" x2="23" y2="15"></line></svg>
        </button>

        <!-- Duty Operator Profile -->
        <div class="hidden xl:flex items-center gap-2 pl-2 border-l border-slate-800 text-xs">
          <div class="w-7 h-7 rounded bg-blue-600/20 border border-blue-500/40 flex items-center justify-center font-bold text-blue-400">
            RR
          </div>
          <div>
            <div class="font-bold text-slate-200 leading-tight">${operator.name}</div>
            <div class="text-[10px] text-slate-400 font-mono">${operator.badge} • ${operator.shift}</div>
          </div>
        </div>
      </div>
    </header>
  `;

  // Bind live clock
  const clockEl = document.getElementById('live-system-clock');
  if (clockEl) {
    const updateTime = () => {
      const d = new Date();
      clockEl.textContent = d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }) + ' IST';
    };
    updateTime();
    setInterval(updateTime, 1000);
  }

  // Bind simulation button
  const simBtn = document.getElementById('btn-simulate-crash');
  if (simBtn) {
    simBtn.addEventListener('click', () => {
      window.hillguardStore.simulateNewAccident();
    });
  }

  // Bind sound toggle
  const soundBtn = document.getElementById('btn-toggle-sound');
  const soundOn = document.getElementById('sound-icon-on');
  const soundOff = document.getElementById('sound-icon-off');
  if (soundBtn && window.tacticalAudio) {
    soundBtn.addEventListener('click', () => {
      const isMuted = window.tacticalAudio.toggleMute();
      if (isMuted) {
        soundOn.classList.add('hidden');
        soundOff.classList.remove('hidden');
        window.hillguardStore.addToast({
          type: 'warning',
          title: 'AUDIO ALERT MUTED',
          message: 'Tactical siren is silenced. Visual beacon will continue flashing.'
        });
      } else {
        soundOn.classList.remove('hidden');
        soundOff.classList.add('hidden');
        window.tacticalAudio.playClick();
        window.hillguardStore.addToast({
          type: 'info',
          title: 'AUDIO ALERT ENABLED',
          message: 'High-priority crash audible alerts are active.'
        });
      }
    });
  }

  // Bind mobile sidebar toggle
  const mobileToggle = document.getElementById('mobile-sidebar-toggle');
  if (mobileToggle) {
    mobileToggle.addEventListener('click', () => {
      const sidebar = document.getElementById('app-sidebar');
      if (sidebar) {
        sidebar.classList.toggle('mobile-open');
      }
    });
  }
}

window.renderHeader = renderHeader;

