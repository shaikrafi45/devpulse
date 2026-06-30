// DevPulse Dashboard Component

import db from '../utils/db.js';

// Seeded motivational quotes for developers
const QUOTES = [
  { text: "First, solve the problem. Then, write the code.", author: "John Johnson" },
  { text: "Talk is cheap. Show me the code.", author: "Linus Torvalds" },
  { text: "Clean code always looks like it was written by someone who cares.", author: "Michael Feathers" },
  { text: "Simplicity is the soul of efficiency.", author: "Austin Freeman" },
  { text: "Make it work, make it right, make it fast.", author: "Kent Beck" },
  { text: "Any fool can write code that a computer can understand. Good programmers write code that humans can understand.", author: "Martin Fowler" },
  { text: "Software is a gas; it expands to fill its container.", author: "Nathan Myhrvold" }
];

export default function renderDashboard(container) {
  const stats = db.getStats();
  const settings = db.getSettings();
  const weeklyData = db.getWeeklyFocusData();
  const categoryData = db.getCategoryDistribution();
  
  // Pick quote of the day based on day index
  const dayIndex = new Date().getDay();
  const quote = QUOTES[dayIndex % QUOTES.length];

  // Render stats cards, charts placeholders, and list layout
  container.innerHTML = `
    <!-- Summary Stats Row -->
    <div class="dashboard-grid">
      <div class="glass-card metric-card">
        <div class="metric-icon">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg>
        </div>
        <div class="metric-data">
          <span class="metric-value" id="stat-completed-tasks">${stats.completedTasks}</span>
          <span class="metric-label">Tasks Completed</span>
        </div>
      </div>
      <div class="glass-card metric-card">
        <div class="metric-icon">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>
        </div>
        <div class="metric-data">
          <span class="metric-value" id="stat-focus-hours">${stats.totalFocusHours}h</span>
          <span class="metric-label">Focus Tracked</span>
        </div>
      </div>
      <div class="glass-card metric-card">
        <div class="metric-icon">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M13 2L3 14H12L11 22L21 10H12L13 2Z"></path></svg>
        </div>
        <div class="metric-data">
          <span class="metric-value" id="stat-focus-streak">${stats.streak} Days</span>
          <span class="metric-label">Daily Streak</span>
        </div>
      </div>
      <div class="glass-card metric-card">
        <div class="metric-icon">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line><polyline points="10 9 9 9 8 9"></polyline></svg>
        </div>
        <div class="metric-data">
          <span class="metric-value" id="stat-journal-entries">${stats.journalCount} Logs</span>
          <span class="metric-label">Journal Entries</span>
        </div>
      </div>
    </div>

    <!-- Analytics Charts Row -->
    <div class="dashboard-charts-grid">
      
      <!-- Focus Minutes Line Chart -->
      <div class="glass-card">
        <div class="chart-header">
          <div>
            <h4 class="chart-title">Weekly Coding Velocity</h4>
            <span class="chart-subtitle">Focus activity (minutes) over the last 7 days</span>
          </div>
        </div>
        <div class="chart-body" id="weekly-line-chart-container">
          <!-- Inject dynamic line chart -->
        </div>
      </div>

      <!-- Category Allocation Donut Chart -->
      <div class="glass-card">
        <div class="chart-header">
          <div>
            <h4 class="chart-title">Focus Category Mix</h4>
            <span class="chart-subtitle">Time breakdown by activity type</span>
          </div>
        </div>
        <div class="chart-body-ring" id="category-donut-chart-container">
          <!-- Inject dynamic donut chart -->
        </div>
      </div>

    </div>

    <!-- Dev Quote & Today's Summary -->
    <div class="dashboard-grid" style="grid-template-columns: 1.5fr 2.5fr; gap: 24px;">
      <!-- Quote Card -->
      <div class="glass-card quote-card">
        <p class="quote-text">"${quote.text}"</p>
        <span class="quote-author">— ${quote.author}</span>
      </div>

      <!-- Recent Focus logs list -->
      <div class="glass-card">
        <div class="chart-header" style="margin-bottom: 12px;">
          <h4 class="chart-title">Recent Focus Log Sessions</h4>
          <a href="#/pomodoro" class="btn btn-secondary" style="font-size: 0.75rem; padding: 4px 10px;">Start New Session</a>
        </div>
        <div class="recent-logs-list" id="dashboard-recent-logs" style="max-height: 120px; overflow-y: auto; display: flex; flex-direction: column; gap: 8px;">
          <!-- Dynamically filled logs -->
        </div>
      </div>
    </div>
  `;

  // Draw the graphs
  drawWeeklyLineChart(weeklyData, document.getElementById('weekly-line-chart-container'));
  drawCategoryDonutChart(categoryData, document.getElementById('category-donut-chart-container'));
  renderRecentLogs(document.getElementById('dashboard-recent-logs'));
}

// Draw line chart using dynamic SVG coordinates
function drawWeeklyLineChart(data, container) {
  const width = container.clientWidth || 550;
  const height = 220;
  
  // Calculate padding bounds
  const paddingLeft = 40;
  const paddingRight = 20;
  const paddingTop = 20;
  const paddingBottom = 30;
  
  const chartWidth = width - paddingLeft - paddingRight;
  const chartHeight = height - paddingTop - paddingBottom;
  
  // Find maximum data value
  const maxVal = Math.max(...data.map(d => d.minutes), 60); // min scale of 60m (1h)
  const roundedMax = Math.ceil(maxVal / 30) * 30; // Round to nearest 30 mins
  
  // X scale spacing
  const xStep = chartWidth / (data.length - 1);
  
  // Generate data coordinates
  const points = data.map((d, i) => {
    const x = paddingLeft + i * xStep;
    const y = paddingTop + chartHeight - (d.minutes / roundedMax) * chartHeight;
    return { x, y, label: d.label, minutes: d.minutes };
  });

  // Build gridlines and y-axis ticks
  let gridHTML = '';
  const yTicks = 4;
  for (let i = 0; i <= yTicks; i++) {
    const y = paddingTop + (chartHeight / yTicks) * i;
    const value = Math.round(roundedMax - (roundedMax / yTicks) * i);
    gridHTML += `
      <line class="chart-grid-line" x1="${paddingLeft}" y1="${y}" x2="${width - paddingRight}" y2="${y}"></line>
      <text class="chart-axis-text-y" x="${paddingLeft - 8}" y="${y + 4}">${value}m</text>
    `;
  }

  // Build x-axis labels
  let labelsHTML = '';
  points.forEach((p) => {
    labelsHTML += `
      <text class="chart-axis-text" x="${p.x}" y="${height - 8}">${p.label}</text>
      <line class="chart-grid-line" x1="${p.x}" y1="${paddingTop}" x2="${p.x}" y2="${height - paddingBottom}"></line>
    `;
  });

  // Calculate paths
  let linePath = `M ${points[0].x} ${points[0].y}`;
  let areaPath = `M ${points[0].x} ${points[0].y}`;
  
  for (let i = 1; i < points.length; i++) {
    linePath += ` L ${points[i].x} ${points[i].y}`;
    areaPath += ` L ${points[i].x} ${points[i].y}`;
  }
  
  // Complete the area under the curve
  areaPath += ` L ${points[points.length - 1].x} ${height - paddingBottom} L ${points[0].x} ${height - paddingBottom} Z`;

  // Draw interactive dots
  let dotsHTML = '';
  points.forEach((p, idx) => {
    dotsHTML += `
      <circle class="chart-point" cx="${p.x}" cy="${p.y}" r="5" data-index="${idx}">
        <title>${p.label}: ${p.minutes} mins focus</title>
      </circle>
      <text class="chart-point-label" x="${p.x}" y="${p.y - 10}" font-family="var(--font-mono)" font-size="10" fill="var(--accent)" text-anchor="middle" style="display: none;" id="tooltip-${idx}">${p.minutes}m</text>
    `;
  });

  container.innerHTML = `
    <svg class="svg-chart" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
      <defs>
        <linearGradient id="chart-gradient" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="var(--accent)" stop-opacity="0.25"/>
          <stop offset="100%" stop-color="var(--accent)" stop-opacity="0.0"/>
        </linearGradient>
      </defs>
      <!-- Gridlines -->
      ${gridHTML}
      <!-- Labels -->
      ${labelsHTML}
      <!-- Border lines -->
      <line class="chart-axis-line" x1="${paddingLeft}" y1="${height - paddingBottom}" x2="${width - paddingRight}" y2="${height - paddingBottom}"></line>
      <line class="chart-axis-line" x1="${paddingLeft}" y1="${paddingTop}" x2="${paddingLeft}" y2="${height - paddingBottom}"></line>
      <!-- Paths -->
      <path class="chart-area" d="${areaPath}"></path>
      <path class="chart-line" d="${linePath}"></path>
      <!-- Dots -->
      ${dotsHTML}
    </svg>
  `;

  // Event handlers to show values on dot hovers
  const dots = container.querySelectorAll('.chart-point');
  dots.forEach(dot => {
    dot.addEventListener('mouseenter', (e) => {
      const idx = e.target.getAttribute('data-index');
      const tooltip = container.querySelector(`#tooltip-${idx}`);
      if (tooltip) tooltip.style.display = 'block';
    });
    dot.addEventListener('mouseleave', (e) => {
      const idx = e.target.getAttribute('data-index');
      const tooltip = container.querySelector(`#tooltip-${idx}`);
      if (tooltip) tooltip.style.display = 'none';
    });
  });
}

// Draw dynamic donut pie chart using SVG stroke-dasharray properties
function drawCategoryDonutChart(data, container) {
  if (data.length === 0) {
    container.innerHTML = `<span style="color: var(--text-muted); font-size: 0.85rem;">No Focus Logs recorded yet.</span>`;
    return;
  }

  const radius = 55;
  const strokeWidth = 12;
  const circumference = 2 * Math.PI * radius; // ~345.57
  const total = data.reduce((sum, item) => sum + item.minutes, 0);

  // Map category colors based on variables
  const colorMap = {
    Feature: 'var(--category-feature)',
    Bug: 'var(--category-bug)',
    Refactor: 'var(--category-refactor)',
    Learning: 'var(--category-learning)',
    General: 'var(--category-general)'
  };

  let cumulativeOffset = 0;
  let slicesHTML = '';
  let legendHTML = '';

  data.forEach(item => {
    const fraction = item.minutes / total;
    const strokeDash = fraction * circumference;
    const color = colorMap[item.category] || 'var(--category-general)';
    const offset = circumference - strokeDash + cumulativeOffset;
    
    slicesHTML += `
      <circle class="chart-ring-slice"
        cx="75" cy="75" r="${radius}"
        stroke="${color}"
        stroke-dasharray="${strokeDash} ${circumference}"
        stroke-dashoffset="${offset}"
        style="filter: drop-shadow(0 0 4px ${color}33);">
        <title>${item.category}: ${item.minutes}m (${Math.round(fraction * 100)}%)</title>
      </circle>
    `;
    
    cumulativeOffset -= strokeDash;

    legendHTML += `
      <div class="legend-item">
        <span class="legend-color" style="background-color: ${color}; box-shadow: 0 0 6px ${color};"></span>
        <span>${item.category} (${Math.round((item.minutes / 60) * 10) / 10}h)</span>
      </div>
    `;
  });

  const totalHours = Math.round((total / 60) * 10) / 10;

  container.innerHTML = `
    <div style="display: flex; flex-direction: column; align-items: center; justify-content: center; width: 100%;">
      <div class="chart-body-ring" style="width: 150px; height: 150px;">
        <svg class="chart-ring-svg" width="150" height="150" viewBox="0 0 150 150">
          <circle class="chart-ring-bg" cx="75" cy="75" r="${radius}"></circle>
          ${slicesHTML}
        </svg>
        <div class="ring-center-text">
          <span class="ring-center-val">${totalHours}h</span>
          <span class="ring-center-lbl">Total</span>
        </div>
      </div>
      <div class="chart-legend" style="width: 100%;">
        ${legendHTML}
      </div>
    </div>
  `;
}

// Render recent focus logs list
function renderRecentLogs(container) {
  const logs = db.getFocusLogs().sort((a, b) => new Date(b.completedAt) - new Date(a.completedAt));
  
  if (logs.length === 0) {
    container.innerHTML = `<span style="color: var(--text-muted); font-size: 0.8rem; padding: 12px 0;">No active focus sessions logged yet. Choose a task and start focusing!</span>`;
    return;
  }

  // Display top 4 recent logs
  const displayLogs = logs.slice(0, 4);
  
  let html = '';
  displayLogs.forEach(log => {
    const dateObj = new Date(log.completedAt);
    const timeFormatted = dateObj.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
    const elapsed = getRelativeTime(dateObj);
    
    html += `
      <div style="display: flex; align-items: center; justify-content: space-between; padding: 8px 12px; background: rgba(255,255,255,0.01); border: 1px solid var(--border-color); border-radius: var(--border-radius-sm); font-size: 0.75rem;">
        <div style="display: flex; align-items: center; gap: 8px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; max-width: 70%;">
          <span style="color: var(--accent); flex-shrink: 0;">✔</span>
          <span style="font-weight: 500; overflow: hidden; text-overflow: ellipsis;">${log.taskTitle}</span>
        </div>
        <div style="display: flex; gap: 8px; align-items: center; color: var(--text-muted);">
          <span>${log.durationMinutes} mins</span>
          <span>•</span>
          <span style="font-size: 0.7rem;">${elapsed}</span>
        </div>
      </div>
    `;
  });

  container.innerHTML = html;
}

// Relative time helper
function getRelativeTime(date) {
  const diffMs = Date.now() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMins / 60);
  
  if (diffMins < 1) return 'just now';
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}
