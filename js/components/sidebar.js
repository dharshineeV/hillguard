/**
 * HILLGUARD - Navigation Sidebar Component
 * Dark navy / charcoal professional emergency dispatch menu
 */

function renderSidebar(container) {
  const store = window.hillguardStore;
  const currentView = store.state.currentView;
  const isCollapsed = Boolean(store.state.sidebarCollapsed);
  const stats = store.getSummaryStats();

  container.classList.toggle('collapsed', isCollapsed);
  container.setAttribute('aria-hidden', isCollapsed ? 'true' : 'false');

  const navItems = [
    {
      id: 'overview',
      label: 'Overview',
      icon: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="7" height="9" rx="1"></rect><rect x="14" y="3" width="7" height="5" rx="1"></rect><rect x="14" y="12" width="7" height="9" rx="1"></rect><rect x="3" y="16" width="7" height="5" rx="1"></rect></svg>`,
      badge: stats.accidents > 0 ? `${stats.accidents} ALERT` : null,
      badgeColor: 'background: #DC2626; color: #FFFFFF;'
    },
    {
      id: 'live-map',
      label: 'Live Map',
      icon: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="1 6 1 22 8 18 16 22 23 18 23 2 16 6 8 2 1 6"></polygon><line x1="8" y1="2" x2="8" y2="18"></line><line x1="16" y1="6" x2="16" y2="22"></line></svg>`,
      badge: 'LIVE',
      badgeColor: 'background: #16A34A; color: #FFFFFF;'
    },
    {
      id: 'alerts',
      label: 'Accident Alerts',
      icon: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"></path><line x1="12" y1="9" x2="12" y2="13"></line><line x1="12" y1="17" x2="12.01" y2="17"></line></svg>`,
      badge: stats.accidents > 0 ? `${stats.accidents}` : null,
      badgeColor: 'background: #DC2626; color: #FFFFFF;'
    },
    {
      id: 'history',
      label: 'Incident History',
      icon: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>`,
      badge: null
    },
    {
      id: 'device-status',
      label: 'Device Status',
      icon: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"></path></svg>`,
      badge: 'ONLINE',
      badgeColor: 'background: #334155; color: #94A3B8;'
    },
    {
      id: 'settings',
      label: 'Settings',
      icon: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="3"></circle><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"></path></svg>`,
      badge: null
    }
  ];

  container.innerHTML = `
    <aside class="app-sidebar">
      <!-- Sidebar Header -->
      <div class="sidebar-header">
        <div class="brand-badge">HG</div>
        <div class="brand-text" style="flex: 1; min-width: 0;">
          <div class="brand-title">HILLGUARD</div>
          <div class="brand-subtitle">Two-Wheeler Emergency CAD</div>
        </div>
        <button id="btn-close-sidebar" class="sidebar-close-btn" type="button" title="Close Navigation Menu" aria-label="Close Navigation Menu">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
            <polyline points="15 18 9 12 15 6"></polyline>
          </svg>
        </button>
      </div>

      <!-- Navigation Menu -->
      <nav class="sidebar-nav">
        ${navItems.map(item => {
          const isActive = currentView === item.id || (item.id === 'overview' && currentView === 'live-map');
          return `
            <button class="nav-item ${isActive ? 'active' : ''}" data-nav="${item.id}">
              <div class="nav-item-left">
                ${item.icon}
                <span>${item.label}</span>
              </div>
              ${item.badge ? `
                <span style="font-size: 9px; font-weight: 700; padding: 1px 5px; border-radius: 3px; font-family: monospace; ${item.badgeColor}">
                  ${item.badge}
                </span>
              ` : ''}
            </button>
          `;
        }).join('')}
      </nav>

      <!-- Sidebar Footer -->
      <div class="sidebar-footer">
        <div style="font-weight: 600; color: #CBD5E1; margin-bottom: 2px;">Kodaikanal Sector</div>
        <div style="font-size: 10px; color: #64748B;">Central Station Base CR-01</div>
      </div>
    </aside>
  `;

  // Attach navigation listeners
  container.querySelectorAll('[data-nav]').forEach(btn => {
    btn.addEventListener('click', () => {
      const target = btn.getAttribute('data-nav');
      store.setView(target);
    });
  });

  // Attach sidebar close button listener
  const closeBtn = document.getElementById('btn-close-sidebar');
  if (closeBtn) {
    closeBtn.addEventListener('click', () => {
      store.toggleSidebar(true);
    });
  }
}

window.renderSidebar = renderSidebar;
