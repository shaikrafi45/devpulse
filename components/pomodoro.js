// DevPulse Pomodoro Focus Timer Component

import db from '../utils/db.js';
import audio from '../utils/audio.js';

// Setup background timer state on window to persist across view navigation
if (!window.FocusTimerState) {
  const settings = db.getSettings();
  window.FocusTimerState = {
    timeLeft: (settings.workDuration || 25) * 60,
    totalDuration: (settings.workDuration || 25) * 60,
    isRunning: false,
    mode: 'work', // 'work' | 'short_break' | 'long_break'
    selectedTaskId: '',
    intervalId: null
  };
}

export default function renderPomodoro(container) {
  const settings = db.getSettings();
  const timerState = window.FocusTimerState;
  
  // Re-sync duration if the timer is idle and settings changed
  if (!timerState.isRunning && timerState.timeLeft === timerState.totalDuration) {
    let mins = settings.workDuration;
    if (timerState.mode === 'short_break') mins = settings.shortBreakDuration;
    if (timerState.mode === 'long_break') mins = settings.longBreakDuration;
    timerState.totalDuration = mins * 60;
    timerState.timeLeft = mins * 60;
  }

  const tasks = db.getTasks().filter(t => t.status !== 'done');

  container.innerHTML = `
    <div class="timer-container glass-card">
      <!-- Mode Selection Tabs -->
      <div class="timer-mode-selector">
        <button class="mode-btn ${timerState.mode === 'work' ? 'active' : ''}" data-mode="work">Focus Session</button>
        <button class="mode-btn ${timerState.mode === 'short_break' ? 'active' : ''}" data-mode="short_break">Short Break</button>
        <button class="mode-btn ${timerState.mode === 'long_break' ? 'active' : ''}" data-mode="long_break">Long Break</button>
      </div>

      <!-- Circle SVG Countdown Indicator -->
      <div class="timer-wheel">
        <svg class="timer-svg" viewBox="0 0 300 300">
          <circle class="timer-svg-bg" cx="150" cy="150" r="130"></circle>
          <circle class="timer-svg-progress" id="timer-ring" cx="150" cy="150" r="130"></circle>
        </svg>
        <div class="timer-digits-box">
          <span class="timer-digits" id="timer-countdown-text">25:00</span>
          <span class="timer-status-text" id="timer-state-label">Ready</span>
        </div>
      </div>

      <!-- Playback Controls -->
      <div class="timer-buttons">
        <button class="timer-reset-btn" id="timer-reset" title="Reset Session">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M21.5 2v6h-6M21.34 15.57a10 10 0 1 1-.57-8.38l5.67-5.67"/></svg>
        </button>
        
        <button class="timer-play-btn" id="timer-toggle-play" title="Play/Pause">
          <!-- Play icon (shown by default) -->
          <svg id="timer-play-icon" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>
          <!-- Pause icon (hidden by default) -->
          <svg id="timer-pause-icon" viewBox="0 0 24 24" fill="currentColor" style="display:none;"><path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z"/></svg>
        </button>

        <!-- DEBUG FAST-FORWARD BUTTON (Interview Demo Lifesaver!) -->
        <button class="timer-reset-btn" id="timer-fastforward" title="Simulate Timer Finish" style="color: var(--accent);">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polygon points="5 4 15 12 5 20 5 4"></polygon><polygon points="14 4 24 12 14 20 14 4"></polygon></svg>
        </button>
      </div>

      <!-- Associated Task Selector -->
      <div class="timer-task-selector" id="timer-task-binding-widget">
        <label for="timer-active-task">Link to Active Task</label>
        <select id="timer-active-task" class="select-input">
          <option value="">General Focus (No Task)</option>
          ${tasks.map(t => `<option value="${t.id}" ${timerState.selectedTaskId === t.id ? 'selected' : ''}>[${t.category}] ${escapeHTML(t.title)}</option>`).join('')}
        </select>
      </div>
    </div>
  `;

  // Grab UI Element References
  const ring = container.querySelector('#timer-ring');
  const countdownText = container.querySelector('#timer-countdown-text');
  const stateLabel = container.querySelector('#timer-state-label');
  const playBtn = container.querySelector('#timer-toggle-play');
  const playIcon = container.querySelector('#timer-play-icon');
  const pauseIcon = container.querySelector('#timer-pause-icon');
  const resetBtn = container.querySelector('#timer-reset');
  const ffBtn = container.querySelector('#timer-fastforward');
  const taskSelect = container.querySelector('#timer-active-task');

  const circumference = 2 * Math.PI * 130; // ~816.8

  // Render initialization
  updateTimerUI();

  // Mode click listeners
  container.querySelectorAll('.mode-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      audio.playTick();
      
      const newMode = btn.getAttribute('data-mode');
      if (newMode === timerState.mode) return;

      // Stop any running timer
      stopTimerInterval();
      
      timerState.mode = newMode;
      
      // Load duration
      let minutes = settings.workDuration || 25;
      if (newMode === 'short_break') minutes = settings.shortBreakDuration || 5;
      if (newMode === 'long_break') minutes = settings.longBreakDuration || 15;
      
      timerState.totalDuration = minutes * 60;
      timerState.timeLeft = minutes * 60;
      
      // Update UI active buttons
      container.querySelectorAll('.mode-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      updateTimerUI();
    });
  });

  // Play/Pause listener
  playBtn.addEventListener('click', () => {
    audio.playTick();
    if (timerState.isRunning) {
      pauseTimer();
    } else {
      startTimer();
    }
  });

  // Reset listener
  resetBtn.addEventListener('click', () => {
    audio.playTick();
    stopTimerInterval();
    
    let minutes = settings.workDuration || 25;
    if (timerState.mode === 'short_break') minutes = settings.shortBreakDuration || 5;
    if (timerState.mode === 'long_break') minutes = settings.longBreakDuration || 15;
    
    timerState.totalDuration = minutes * 60;
    timerState.timeLeft = minutes * 60;
    
    updateTimerUI();
  });

  // Fast forward simulator
  ffBtn.addEventListener('click', () => {
    audio.playTick();
    if (timerState.timeLeft > 2) {
      timerState.timeLeft = 2; // Jump to final 2 seconds
      updateTimerUI();
    }
  });

  // Task binder
  taskSelect.addEventListener('change', (e) => {
    timerState.selectedTaskId = e.target.value;
  });

  // Start the background countdown
  function startTimer() {
    audio.init(); // Satisfy Web Audio requirements
    timerState.isRunning = true;
    
    playIcon.style.display = 'none';
    pauseIcon.style.display = 'block';
    
    // Hide task selector once focus starts to maintain focus commitment
    taskSelect.disabled = true;

    timerState.intervalId = setInterval(() => {
      timerState.timeLeft--;
      
      if (timerState.timeLeft <= 0) {
        timerFinished();
      } else {
        updateTimerUI();
      }
    }, 1000);
  }

  function pauseTimer() {
    stopTimerInterval();
    updateTimerUI();
  }

  function stopTimerInterval() {
    timerState.isRunning = false;
    if (timerState.intervalId) {
      clearInterval(timerState.intervalId);
      timerState.intervalId = null;
    }
    
    if (playIcon) playIcon.style.display = 'block';
    if (pauseIcon) pauseIcon.style.display = 'none';
    if (taskSelect) taskSelect.disabled = false;
  }

  // Timer complete actions
  function timerFinished() {
    stopTimerInterval();
    
    const wasWork = timerState.mode === 'work';
    
    // Play chime sound
    audio.playChime(wasWork ? 'focus' : 'break');

    if (wasWork) {
      // Add log to DB
      const minutesSpent = Math.round(timerState.totalDuration / 60);
      db.addFocusLog(timerState.selectedTaskId, minutesSpent);
      
      alert('Focus session complete! Stored to your activity dashboard. Take a break.');
      
      // Auto switch to break mode
      timerState.mode = 'short_break';
      timerState.totalDuration = (settings.shortBreakDuration || 5) * 60;
    } else {
      alert('Break session complete! Ready to focus?');
      // Auto switch to work mode
      timerState.mode = 'work';
      timerState.totalDuration = (settings.workDuration || 25) * 60;
    }

    timerState.timeLeft = timerState.totalDuration;
    
    // Trigger route refresh to repaint Dashboard / Kanban if needed
    window.refreshCurrentRoute();
  }

  // Draw details
  function updateTimerUI() {
    // Format digits
    const minutes = Math.floor(timerState.timeLeft / 60);
    const seconds = timerState.timeLeft % 60;
    const formattedTime = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
    
    if (countdownText) countdownText.innerText = formattedTime;
    
    // Calculate offset
    // Circumference is 816.8. At 100% time, offset = 816.8 (progress circle empty)
    // At 0% time, offset = 0 (progress circle full)
    const progressFraction = timerState.timeLeft / timerState.totalDuration;
    const offset = progressFraction * circumference;
    if (ring) ring.style.strokeDashoffset = offset;
    
    // Set labels
    if (stateLabel) {
      if (timerState.isRunning) {
        stateLabel.innerText = timerState.mode === 'work' ? 'Focusing' : 'Resting';
        stateLabel.style.color = timerState.mode === 'work' ? 'var(--accent)' : 'var(--accent-secondary)';
      } else {
        stateLabel.innerText = 'Ready';
        stateLabel.style.color = 'var(--text-muted)';
      }
    }

    // Set page tab title and global header
    let modeLabel = timerState.mode === 'work' ? 'Work' : 'Break';
    document.title = timerState.isRunning ? `(${formattedTime}) DevPulse // ${modeLabel}` : 'DevPulse // Developer Productivity Hub';
    
    // Update global header details
    let currentTaskTitle = '';
    if (timerState.selectedTaskId) {
      const task = db.getTask(timerState.selectedTaskId);
      if (task) currentTaskTitle = task.title;
    } else {
      currentTaskTitle = 'General Session';
    }
    
    window.updateGlobalTimerIndicator(formattedTime, currentTaskTitle, timerState.isRunning);

    // Maintain icon switches
    if (playIcon && pauseIcon) {
      playIcon.style.display = timerState.isRunning ? 'none' : 'block';
      pauseIcon.style.display = timerState.isRunning ? 'block' : 'none';
    }
    if (taskSelect) {
      taskSelect.disabled = timerState.isRunning;
    }

    // Keep active tabs styled (supports cases where timer ticks in background and then page is reloaded)
    const btns = container.querySelectorAll('.mode-btn');
    if (btns.length > 0) {
      btns.forEach(b => {
        if (b.getAttribute('data-mode') === timerState.mode) {
          b.classList.add('active');
        } else {
          b.classList.remove('active');
        }
      });
    }
  }
}

// Helpers
function escapeHTML(str) {
  if (!str) return '';
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}
