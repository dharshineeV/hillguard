/**
 * HILLGUARD - Main Application Bootstrapper
 * Coordinates desktop-first emergency CAD views, map engine, and two-wheeler selection
 */

document.addEventListener('DOMContentLoaded', () => {
  const store = window.hillguardStore;

  // DOM Mount Elements
  const sidebarContainer = document.getElementById('sidebar-container');
  const topbarContainer = document.getElementById('topbar-container');
  const statsContainer = document.getElementById('stats-bar-container');
  const mainWorkspace = document.getElementById('main-workspace');
  const infoPanelContainer = document.getElementById('vehicle-info-panel-container');

  // Initialize Global Map Engine
  window.globalMapService = new window.HillGuardMapService('map-container');

  function renderView(state) {
    // 1. Render Persistent Navigation & Headers
    if (sidebarContainer) window.renderSidebar(sidebarContainer);
    if (topbarContainer) window.renderTopBar(topbarContainer);

    // 2. Render View Specific Content
    switch (state.currentView) {
      case 'overview':
      case 'live-map':
        showMapView();
        if (statsContainer) {
          statsContainer.style.display = 'flex';
          window.renderStatsBar(statsContainer);
        }
        break;

      case 'alerts':
        showMapView();
        if (statsContainer) {
          statsContainer.style.display = 'flex';
          window.renderStatsBar(statsContainer);
        }
        // Auto select highest-priority active emergency vehicle if none is selected
        if (!state.selectedVehicleId) {
          const priorityVeh =
            state.vehicles.find(v => v.status === 'Accident Detected') ||
            state.vehicles.find(v => v.status === 'Warning');
          if (priorityVeh) {
            store.selectVehicle(priorityVeh.vehicleId);
          }
        }
        break;

      case 'history':
        hideMapView();
        if (statsContainer) statsContainer.style.display = 'none';
        if (mainWorkspace) window.renderIncidentHistory(mainWorkspace);
        break;

      case 'device-status':
        hideMapView();
        if (statsContainer) statsContainer.style.display = 'none';
        if (mainWorkspace) window.renderDeviceStatus(mainWorkspace);
        break;

      case 'settings':
        if (window.openSettingsModal) {
          window.openSettingsModal();
        }
        break;

      default:
        showMapView();
        if (statsContainer) window.renderStatsBar(statsContainer);
    }

    // 3. Render Vehicle Information Panel (Right-hand side)
    if (infoPanelContainer) {
      window.renderVehicleInfoPanel(infoPanelContainer);
    }
  }

  function showMapView() {
    const mapWorkspace = document.getElementById('map-workspace-root');
    const customWorkspace = document.getElementById('custom-view-root');
    const wasHidden = mapWorkspace && mapWorkspace.style.display === 'none';

    if (mapWorkspace) mapWorkspace.style.display = 'flex';
    if (customWorkspace) customWorkspace.style.display = 'none';

    // Render floating alerts panel over map
    const alertsContainer = document.getElementById('map-alerts-container');
    if (alertsContainer) {
      window.renderAlertsPanel(alertsContainer);
    }

    // Re-sync markers immediately when returning from another view; otherwise defer invalidateSize without cancelling flyTo
    if (wasHidden && window.globalMapService) {
      if (window.globalMapService.leafletMap) {
        window.globalMapService.leafletMap.invalidateSize({ animate: false, pan: false });
      }
      window.globalMapService.refreshAllMarkers();
    } else if (window.globalMapService && window.globalMapService.leafletMap) {
      setTimeout(() => {
        if (window.globalMapService && window.globalMapService.leafletMap) {
          window.globalMapService.leafletMap.invalidateSize({ animate: false, pan: false });
        }
      }, 100);
    }
  }

  function hideMapView() {
    const mapWorkspace = document.getElementById('map-workspace-root');
    const customWorkspace = document.getElementById('custom-view-root');

    if (mapWorkspace) mapWorkspace.style.display = 'none';
    if (customWorkspace) customWorkspace.style.display = 'block';
  }

  // Subscribe to store updates
  store.subscribe((state) => {
    renderView(state);
  });

  // Initial map initialization
  window.globalMapService.init();

  // Map banner controls: toggle LoRa coverage circles & return to overall map
  const coverageBtn = document.getElementById('btn-toggle-lora-coverage');
  if (coverageBtn && window.globalMapService) {
    const syncCoverageBtn = (isVisible) => {
      coverageBtn.textContent = isVisible ? '📡 LoRa 20km Range: ON' : '📡 LoRa 20km Range: OFF';
      coverageBtn.style.background = isVisible ? '#F5F3FF' : '#FFFFFF';
      coverageBtn.style.color = isVisible ? '#5B21B6' : '#64748B';
      coverageBtn.style.borderColor = isVisible ? '#C4B5FD' : '#CBD5E1';
    };
    syncCoverageBtn(window.globalMapService.showLoraCoverage);
    coverageBtn.addEventListener('click', () => {
      const nextState = window.globalMapService.toggleLoraCoverage();
      syncCoverageBtn(nextState);
    });
  }

  const overallBannerBtn = document.getElementById('btn-overall-map-banner');
  if (overallBannerBtn) {
    overallBannerBtn.addEventListener('click', () => {
      if (store.state.selectedVehicleId) {
        store.clearSelectedVehicle();
      } else if (window.globalMapService) {
        window.globalMapService.resetToOverallMap();
      }
      store.showToast('Showing overall Kodaikanal LoRa & two-wheeler grid.');
    });
  }

  // Initial render
  renderView(store.state);

  // Keyboard shortcut: Esc to return to overall map or close modals
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (store.state.selectedVehicleId) {
        store.clearSelectedVehicle();
      }
      if (window.closeSettingsModal) {
        window.closeSettingsModal();
      }
    }
  });
});
