// DevPulse Application Orchestrator & Router

import db from './utils/db.js';
import audio from './utils/audio.js';
import Dashboard from './components/dashboard.js';
import Kanban from './components/kanban.js';
import Pomodoro from './components/pomodoro.js';
import Journal from './components/journal.js';

// Route definitions map
const routes = {
  '#/dashboard': { title: 'Analytics Dashboard', renderer: Dashboard, navId: 'nav-dashboard' },
  '#/kanban': { title: 'Project Kanban Board', renderer: Kanban, navId: 'nav-kanban' },
  '#/pomodoro': { title: 'Focus Station', renderer: Pomodoro, navId: 'nav-pomodoro' },
  '#/journal': { title: 'Developer Journal', renderer: Journal, navId: 'nav-journal' },
  '#/settings': { title: 'System Settings', renderer: renderSettingsView, navId: 'nav-settings' }
};

// Global App State
const state = {
  currentRoute: null,
  activeTimer: null // Info about ticking timer, if any
};

// Initialize Application on Load
function init() {
  // Apply theme settings immediately
  applyThemeColor();
  updateUserDisplay();

  // Setup routing
  window.addEventListener('hashchange', routeHandler);
  
  // Default redirect to dashboard if hash is empty or invalid
  if (!window.location.hash || !routes[window.location.hash]) {
    window.location.hash = '#/dashboard';
  } else {
    routeHandler();
  }

  // Setup UI event listeners
  setupGlobalEvents();
  
  // Start clock
  startClock();
}

// Route Handler
function routeHandler() {
  const hash = window.location.hash;
  const route = routes[hash] || routes['#/dashboard'];

  // Update header and active class
  document.getElementById('current-view-title').innerText = route.title;
  
  // Navigation active state classes
  document.querySelectorAll('.nav-item').forEach(item => item.classList.remove('active'));
  const activeNavItem = document.getElementById(route.navId);
  if (activeNavItem) activeNavItem.classList.add('active');

  // Close mobile navigation drawer if open
  document.getElementById('sidebar-navigation').classList.remove('mobile-open');
  document.getElementById('mobile-menu-toggle').classList.remove('open');
  document.querySelector('.nav-menu').classList.remove('mobile-open');

  // Switch display panels
  const panelIds = {
    '#/dashboard': 'dashboard-view',
    '#/kanban': 'kanban-view',
    '#/pomodoro': 'pomodoro-view',
    '#/journal': 'journal-view',
    '#/settings': 'settings-view'
  };

  Object.entries(panelIds).forEach(([path, id]) => {
    const el = document.getElementById(id);
    if (path === hash) {
      el.classList.add('active');
      // Execute the component's render method
      route.renderer(el);
    } else {
      el.classList.remove('active');
    }
  });

  state.currentRoute = hash;
}

// Apply theme color based on db settings
function applyThemeColor() {
  const settings = db.getSettings();
  const theme = settings.themeColor || 'cyan';
  
  // Remove existing themes
  document.body.className = '';
  document.body.classList.add(`theme-${theme}`);
}

// Update User Display Name & Avatar
function updateUserDisplay() {
  const settings = db.getSettings();
  const name = settings.username || 'Developer';
  
  document.getElementById('user-display-name').innerText = name;
  
  // Make avatar initials
  const initials = name.split(' ').map(n => n[0]).join('').substr(0, 2).toUpperCase();
  document.getElementById('avatar-display').innerText = initials || 'DV';
}

// Setup Global Event Listeners
function setupGlobalEvents() {
  // Mobile menu button toggle
  const toggleBtn = document.getElementById('mobile-menu-toggle');
  const navMenu = document.querySelector('.nav-menu');
  const sidebar = document.getElementById('sidebar-navigation');
  
  toggleBtn.addEventListener('click', () => {
    toggleBtn.classList.toggle('open');
    navMenu.classList.toggle('mobile-open');
    sidebar.classList.toggle('mobile-open');
  });

  // Sound station controls
  const muteBtn = document.getElementById('sound-mute-btn');
  muteBtn.addEventListener('click', () => {
    audio.init();
    const isMuted = audio.toggleMute();
    
    // Toggle icon views
    document.getElementById('mute-icon-unmuted').style.display = isMuted ? 'none' : 'block';
    document.getElementById('mute-icon-muted').style.display = isMuted ? 'block' : 'none';
  });

  // Sound noise preset buttons
  document.querySelectorAll('.sound-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      audio.init();
      audio.playTick();
      
      document.querySelectorAll('.sound-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      
      const soundType = btn.getAttribute('data-sound');
      audio.setNoiseType(soundType);
    });
  });

  // Global modal closing
  document.getElementById('modal-close-btn').addEventListener('click', closeModal);
  
  // Close modal when clicking overlay background
  document.getElementById('global-modal').addEventListener('click', (e) => {
    if (e.target.id === 'global-modal') {
      closeModal();
    }
  });

  // Keybindings (e.g. Esc closes modal)
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeModal();
  });
}

// Global modal methods attached to window for easy component access
window.openModal = function(title, contentHTML, onRenderCallback) {
  document.getElementById('modal-title').innerText = title;
  const body = document.getElementById('modal-body-content');
  body.innerHTML = contentHTML;
  document.getElementById('global-modal').style.display = 'flex';
  
  if (typeof onRenderCallback === 'function') {
    onRenderCallback(body);
  }
};

window.closeModal = function() {
  document.getElementById('global-modal').style.display = 'none';
};

// Clock updater in header
function startClock() {
  const clockEl = document.getElementById('current-clock');
  const update = () => {
    const now = new Date();
    clockEl.innerText = now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  };
  update();
  setInterval(update, 1000);
}

// Global hook: update UI elements on focus changes
window.updateGlobalTimerIndicator = function(timeLeftFormatted, taskTitle, isRunning) {
  const display = document.getElementById('global-timer-display');
  const badge = document.getElementById('sidebar-timer-badge');
  
  if (isRunning && taskTitle) {
    display.style.display = 'flex';
    document.getElementById('global-timer-task').innerText = taskTitle;
    document.getElementById('global-timer-countdown').innerText = timeLeftFormatted;
    
    badge.style.display = 'inline-block';
    badge.innerText = timeLeftFormatted;
  } else {
    display.style.display = 'none';
    badge.style.display = 'none';
  }
};

// Trigger UI refreshes when data modifications happen
window.refreshCurrentRoute = function() {
  routeHandler();
};

// --- SETTINGS VIEW COMPONENT ---
function renderSettingsView(container) {
  const settings = db.getSettings();
  
  container.innerHTML = `
    <div class="settings-grid">
      <div class="settings-section-card glass-card">
        <h3 class="settings-section-title">Developer Identity</h3>
        <div class="form-group">
          <label for="settings-username">Developer Handle</label>
          <input type="text" id="settings-username" class="input-field" value="${settings.username || 'Code Voyager'}">
        </div>
        <div class="settings-row">
          <label>Interface Styling</label>
          <span class="row-desc">Select the neon system highlighting</span>
          <div class="theme-picker-row">
            <div class="theme-swatch swatch-cyan ${settings.themeColor === 'cyan' ? 'active' : ''}" data-theme="cyan"></div>
            <div class="theme-swatch swatch-purple ${settings.themeColor === 'purple' ? 'active' : ''}" data-theme="purple"></div>
            <div class="theme-swatch swatch-green ${settings.themeColor === 'green' ? 'active' : ''}" data-theme="green"></div>
            <div class="theme-swatch swatch-orange ${settings.themeColor === 'orange' ? 'active' : ''}" data-theme="orange"></div>
          </div>
        </div>
      </div>
      
      <div class="settings-section-card glass-card">
        <h3 class="settings-section-title">Timer Config</h3>
        <div class="settings-row">
          <div class="form-group">
            <label for="settings-work">Work Session (Minutes)</label>
            <input type="number" id="settings-work" class="input-field" value="${settings.workDuration || 25}" min="1" max="90">
          </div>
        </div>
        <div class="settings-row">
          <div class="form-group">
            <label for="settings-short">Short Break (Minutes)</label>
            <input type="number" id="settings-short" class="input-field" value="${settings.shortBreakDuration || 5}" min="1" max="30">
          </div>
        </div>
        <div class="settings-row">
          <div class="form-group">
            <label for="settings-long">Long Break (Minutes)</label>
            <input type="number" id="settings-long" class="input-field" value="${settings.longBreakDuration || 15}" min="1" max="45">
          </div>
        </div>
        <div class="modal-actions" style="margin-top: 10px;">
          <button class="btn" id="save-settings-btn">Save Configurations</button>
        </div>
      </div>
    </div>
  `;

  // Bind settings listeners
  const saveBtn = container.querySelector('#save-settings-btn');
  saveBtn.addEventListener('click', () => {
    audio.playTick();
    
    const newUsername = container.querySelector('#settings-username').value.trim() || 'Code Voyager';
    const workDuration = parseInt(container.querySelector('#settings-work').value) || 25;
    const shortBreakDuration = parseInt(container.querySelector('#settings-short').value) || 5;
    const longBreakDuration = parseInt(container.querySelector('#settings-long').value) || 15;
    
    const activeSwatch = container.querySelector('.theme-swatch.active');
    const themeColor = activeSwatch ? activeSwatch.getAttribute('data-theme') : 'cyan';

    db.saveSettings({
      username: newUsername,
      workDuration,
      shortBreakDuration,
      longBreakDuration,
      themeColor
    });

    applyThemeColor();
    updateUserDisplay();
    
    // Toast notification
    saveBtn.innerText = 'Saved!';
    saveBtn.style.background = 'var(--col-done)';
    setTimeout(() => {
      saveBtn.innerText = 'Save Configurations';
      saveBtn.style.background = 'var(--accent)';
    }, 1500);
  });

  // Swatch click handlers
  const swatches = container.querySelectorAll('.theme-swatch');
  swatches.forEach(sw => {
    sw.addEventListener('click', () => {
      audio.playTick();
      swatches.forEach(s => s.classList.remove('active'));
      sw.classList.add('active');
    });
  });
}

// Start routing execution
document.addEventListener('DOMContentLoaded', init);
export { state };
