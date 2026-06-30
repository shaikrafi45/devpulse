// DevPulse LocalStorage Database Manager

const DB_KEY = 'devpulse_db_state';

// Pre-seeded mock data to make the dashboard look beautiful instantly
const MOCK_DATA = {
  tasks: [
    {
      id: 'task-1',
      title: 'Implement OAuth2 login flows',
      description: 'Configure passport.js, setup redirect routes, and handle secure JWT cookie storage.',
      status: 'done',
      priority: 'high',
      category: 'Feature',
      estimatedPomodoros: 4,
      completedPomodoros: 4,
      createdAt: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString()
    },
    {
      id: 'task-2',
      title: 'Fix race conditions in WebSockets connection helper',
      description: 'Add exponential backoff retry mechanism and queue events during disconnection.',
      status: 'done',
      priority: 'medium',
      category: 'Bug',
      estimatedPomodoros: 2,
      completedPomodoros: 2,
      createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString()
    },
    {
      id: 'task-3',
      title: 'Refactor database indexing profiles',
      description: 'Analyze query plans and optimize joint indexes for user workspace query pipelines.',
      status: 'in_progress',
      priority: 'high',
      category: 'Refactor',
      estimatedPomodoros: 3,
      completedPomodoros: 2,
      createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString()
    },
    {
      id: 'task-4',
      title: 'Learn WebGL shaders basics',
      description: 'Go through tutorial series on fragment shaders and build a simple reactive grid effect.',
      status: 'todo',
      priority: 'low',
      category: 'Learning',
      estimatedPomodoros: 5,
      completedPomodoros: 0,
      createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString()
    },
    {
      id: 'task-5',
      title: 'Integrate SVG chart system into DevPulse',
      description: 'Implement dynamic SVG coordinate calculations, gradients, and custom interaction gridlines.',
      status: 'in_progress',
      priority: 'high',
      category: 'Feature',
      estimatedPomodoros: 4,
      completedPomodoros: 3,
      createdAt: new Date().toISOString()
    },
    {
      id: 'task-6',
      title: 'Document API routes using Swagger',
      description: 'Write spec annotations for the accounts module and export postman collections.',
      status: 'backlog',
      priority: 'low',
      category: 'Refactor',
      estimatedPomodoros: 3,
      completedPomodoros: 0,
      createdAt: new Date().toISOString()
    }
  ],
  focusLogs: [
    // 5 days ago: 100 minutes of focus (4 pomodoros)
    { id: 'f-1', taskId: 'task-1', taskTitle: 'Implement OAuth2 login flows', durationMinutes: 25, completedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000 - 4 * 60 * 60 * 1000).toISOString(), category: 'Feature' },
    { id: 'f-2', taskId: 'task-1', taskTitle: 'Implement OAuth2 login flows', durationMinutes: 25, completedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000 - 3 * 60 * 60 * 1000).toISOString(), category: 'Feature' },
    { id: 'f-3', taskId: 'task-1', taskTitle: 'Implement OAuth2 login flows', durationMinutes: 25, completedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000 - 2 * 60 * 60 * 1000).toISOString(), category: 'Feature' },
    { id: 'f-4', taskId: 'task-1', taskTitle: 'Implement OAuth2 login flows', durationMinutes: 25, completedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000 - 1 * 60 * 60 * 1000).toISOString(), category: 'Feature' },
    // 4 days ago: 125 minutes of focus (5 pomodoros)
    { id: 'f-5', taskId: 'task-1', taskTitle: 'Implement OAuth2 login flows', durationMinutes: 25, completedAt: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000 - 3 * 60 * 60 * 1000).toISOString(), category: 'Feature' },
    { id: 'f-6', taskId: 'task-2', taskTitle: 'Fix race conditions in WebSockets connection helper', durationMinutes: 25, completedAt: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000 - 2 * 60 * 60 * 1000).toISOString(), category: 'Bug' },
    { id: 'f-7', taskId: 'task-2', taskTitle: 'Fix race conditions in WebSockets connection helper', durationMinutes: 25, completedAt: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000 - 1 * 60 * 60 * 1000).toISOString(), category: 'Bug' },
    { id: 'f-8', taskId: 'task-3', taskTitle: 'Refactor database indexing profiles', durationMinutes: 25, completedAt: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString(), category: 'Refactor' },
    // 3 days ago: 75 minutes of focus (3 pomodoros)
    { id: 'f-9', taskId: 'task-3', taskTitle: 'Refactor database indexing profiles', durationMinutes: 25, completedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000 - 2 * 60 * 60 * 1000).toISOString(), category: 'Refactor' },
    { id: 'f-10', taskId: 'task-5', taskTitle: 'Integrate SVG chart system into DevPulse', durationMinutes: 25, completedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000 - 1 * 60 * 60 * 1000).toISOString(), category: 'Feature' },
    // 2 days ago: 150 minutes of focus (6 pomodoros)
    { id: 'f-11', taskId: 'task-5', taskTitle: 'Integrate SVG chart system into DevPulse', durationMinutes: 25, completedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000 - 4 * 60 * 60 * 1000).toISOString(), category: 'Feature' },
    { id: 'f-12', taskId: 'task-5', taskTitle: 'Integrate SVG chart system into DevPulse', durationMinutes: 25, completedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000 - 3 * 60 * 60 * 1000).toISOString(), category: 'Feature' },
    { id: 'f-13', taskId: 'task-3', taskTitle: 'Refactor database indexing profiles', durationMinutes: 25, completedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000 - 2 * 60 * 60 * 1000).toISOString(), category: 'Refactor' },
    { id: 'f-14', taskId: 'task-3', taskTitle: 'Refactor database indexing profiles', durationMinutes: 25, completedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000 - 1 * 60 * 60 * 1000).toISOString(), category: 'Refactor' },
    // 1 day ago: 175 minutes of focus (7 pomodoros)
    { id: 'f-15', taskId: 'task-5', taskTitle: 'Integrate SVG chart system into DevPulse', durationMinutes: 25, completedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000 - 5 * 60 * 60 * 1000).toISOString(), category: 'Feature' },
    { id: 'f-16', taskId: 'task-5', taskTitle: 'Integrate SVG chart system into DevPulse', durationMinutes: 25, completedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000 - 4 * 60 * 60 * 1000).toISOString(), category: 'Feature' },
    { id: 'f-17', taskId: 'task-5', taskTitle: 'Integrate SVG chart system into DevPulse', durationMinutes: 25, completedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000 - 3 * 60 * 60 * 1000).toISOString(), category: 'Feature' },
    { id: 'f-18', taskId: 'task-3', taskTitle: 'Refactor database indexing profiles', durationMinutes: 25, completedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000 - 2 * 60 * 60 * 1000).toISOString(), category: 'Refactor' },
    { id: 'f-19', taskId: 'task-3', taskTitle: 'Refactor database indexing profiles', durationMinutes: 25, completedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000 - 1 * 60 * 60 * 1000).toISOString(), category: 'Refactor' },
    // Today: 100 minutes of focus (4 pomodoros)
    { id: 'f-20', taskId: 'task-5', taskTitle: 'Integrate SVG chart system into DevPulse', durationMinutes: 25, completedAt: new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString(), category: 'Feature' },
    { id: 'f-21', taskId: 'task-5', taskTitle: 'Integrate SVG chart system into DevPulse', durationMinutes: 25, completedAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(), category: 'Feature' },
    { id: 'f-22', taskId: 'task-3', taskTitle: 'Refactor database indexing profiles', durationMinutes: 25, completedAt: new Date(Date.now() - 1 * 60 * 60 * 1000).toISOString(), category: 'Refactor' }
  ],
  journalEntries: [
    {
      date: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      mood: 'focused',
      productivityRating: 5,
      tags: ['oauth', 'passport', 'backend'],
      content: '# OAuth2 Setup Success!\n\nSuccessfully integrated Google and GitHub OAuth flow inside passport handler middleware. Had some initial friction with session cookie settings on Chrome (needed `sameSite: "lax"` for dev, will need `"none"` + secure HTTPS in production).\n\n- [x] Write strategy handlers\n- [x] Configure profile callbacks\n- [x] Implement JWT state packaging\n\nTomorrow, I\'ll transition into optimizing the database indexes to support fast workspaces scans.'
    },
    {
      date: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      mood: 'neutral',
      productivityRating: 3,
      tags: ['refactor', 'postgres', 'optimization'],
      content: '# SQL Optimization Session\n\nDid a major deep-dive into database schema logs. Realized the query scanning `workspace_projects` was doing full sequential scans instead of indexed scans because our filter clauses combined strings without casting correctly. \n\nFixed by creating a partial index: \n```sql\nCREATE INDEX idx_active_projects \nON workspace_projects(user_id) \nWHERE status = \'active\';\n```\nResponse time dropped from 340ms to 9ms! Still feeling a bit tired after looking at logs for 4 hours, but highly productive.'
    }
  ],
  settings: {
    username: 'Code Voyager',
    workDuration: 25,
    shortBreakDuration: 5,
    longBreakDuration: 15,
    themeColor: 'cyan',
    showQuotes: true
  }
};

class DB {
  constructor() {
    this.state = this._load();
  }

  // Load state from localStorage or initialize with mock data
  _load() {
    try {
      const stored = localStorage.getItem(DB_KEY);
      if (stored) {
        return JSON.parse(stored);
      }
    } catch (e) {
      console.error('Failed to parse localStorage data', e);
    }
    
    // Seed initial state
    this._saveState(MOCK_DATA);
    return MOCK_DATA;
  }

  _saveState(state) {
    try {
      localStorage.setItem(DB_KEY, JSON.stringify(state));
    } catch (e) {
      console.error('Failed to write to localStorage', e);
    }
  }

  // Generic state updates
  commit() {
    this._saveState(this.state);
  }

  // --- TASKS API ---
  getTasks() {
    return this.state.tasks;
  }

  getTask(id) {
    return this.state.tasks.find(t => t.id === id) || null;
  }

  saveTask(task) {
    if (task.id) {
      const idx = this.state.tasks.findIndex(t => t.id === task.id);
      if (idx !== -1) {
        this.state.tasks[idx] = { ...this.state.tasks[idx], ...task };
      }
    } else {
      task.id = 'task-' + Math.random().toString(36).substr(2, 9);
      task.createdAt = new Date().toISOString();
      task.completedPomodoros = 0;
      this.state.tasks.push(task);
    }
    this.commit();
    return task;
  }

  deleteTask(id) {
    this.state.tasks = this.state.tasks.filter(t => t.id !== id);
    this.commit();
  }

  updateTaskStatus(id, newStatus) {
    const task = this.getTask(id);
    if (task) {
      task.status = newStatus;
      this.commit();
    }
    return task;
  }

  incrementTaskPomodoro(id) {
    const task = this.getTask(id);
    if (task) {
      task.completedPomodoros = (task.completedPomodoros || 0) + 1;
      this.commit();
    }
    return task;
  }

  // --- FOCUS LOGS API ---
  getFocusLogs() {
    return this.state.focusLogs;
  }

  addFocusLog(taskId, durationMinutes) {
    const task = taskId ? this.getTask(taskId) : null;
    const log = {
      id: 'log-' + Math.random().toString(36).substr(2, 9),
      taskId: taskId || null,
      taskTitle: task ? task.title : 'General Focus',
      durationMinutes: durationMinutes,
      completedAt: new Date().toISOString(),
      category: task ? task.category : 'General'
    };
    
    this.state.focusLogs.push(log);
    
    if (task) {
      task.completedPomodoros = (task.completedPomodoros || 0) + 1;
      // If task was in todo/backlog, move to in_progress automatically
      if (task.status === 'todo' || task.status === 'backlog') {
        task.status = 'in_progress';
      }
    }
    
    this.commit();
    return log;
  }

  // --- JOURNAL API ---
  getJournalEntries() {
    return this.state.journalEntries.sort((a, b) => new Date(b.date) - new Date(a.date));
  }

  getJournalEntry(date) {
    return this.state.journalEntries.find(j => j.date === date) || null;
  }

  saveJournalEntry(entry) {
    const idx = this.state.journalEntries.findIndex(j => j.date === entry.date);
    if (idx !== -1) {
      this.state.journalEntries[idx] = { ...this.state.journalEntries[idx], ...entry };
    } else {
      this.state.journalEntries.push(entry);
    }
    this.commit();
    return entry;
  }

  deleteJournalEntry(date) {
    this.state.journalEntries = this.state.journalEntries.filter(j => j.date !== date);
    this.commit();
  }

  // --- SETTINGS API ---
  getSettings() {
    return this.state.settings;
  }

  saveSettings(settings) {
    this.state.settings = { ...this.state.settings, ...settings };
    this.commit();
    return this.state.settings;
  }

  // --- ANALYTICS/STATS HELPERS ---
  getStats() {
    const tasks = this.state.tasks;
    const logs = this.state.focusLogs;
    
    // Active tasks count (todo + in_progress)
    const activeTasks = tasks.filter(t => t.status === 'todo' || t.status === 'in_progress').length;
    
    // Completed tasks count
    const completedTasks = tasks.filter(t => t.status === 'done').length;

    // Total focus minutes
    const totalFocusMinutes = logs.reduce((sum, log) => sum + log.durationMinutes, 0);
    const totalFocusHours = parseFloat((totalFocusMinutes / 60).toFixed(1));

    // Focus sessions count (completed Pomodoros)
    const totalSessions = logs.length;

    // Current daily focus streak
    const streak = this._calculateStreak(logs);

    return {
      activeTasks,
      completedTasks,
      totalFocusHours,
      totalSessions,
      streak,
      journalCount: this.state.journalEntries.length
    };
  }

  _calculateStreak(logs) {
    if (logs.length === 0) return 0;
    
    // Extract unique dates of logs in YYYY-MM-DD local format
    const activeDates = new Set(logs.map(log => {
      const date = new Date(log.completedAt);
      return date.toLocaleDateString('en-CA'); // YYYY-MM-DD
    }));

    let streak = 0;
    let checkDate = new Date();
    
    // Check if there was activity today
    let todayStr = checkDate.toLocaleDateString('en-CA');
    
    // If no activity today, check if there was activity yesterday. If not, streak is 0.
    if (!activeDates.has(todayStr)) {
      checkDate.setDate(checkDate.getDate() - 1);
      const yesterdayStr = checkDate.toLocaleDateString('en-CA');
      if (!activeDates.has(yesterdayStr)) {
        return 0;
      }
    }

    // Trace back day-by-day
    while (true) {
      const dateStr = checkDate.toLocaleDateString('en-CA');
      if (activeDates.has(dateStr)) {
        streak++;
        checkDate.setDate(checkDate.getDate() - 1);
      } else {
        break;
      }
    }
    
    return streak;
  }

  // Group focus minutes by the last 7 days for line chart
  getWeeklyFocusData() {
    const data = [];
    const logs = this.state.focusLogs;
    
    for (let i = 6; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      const dateStr = date.toLocaleDateString('en-CA');
      
      // Calculate minutes on this day
      const dailyMinutes = logs
        .filter(log => new Date(log.completedAt).toLocaleDateString('en-CA') === dateStr)
        .reduce((sum, log) => sum + log.durationMinutes, 0);

      // Label as short day name, e.g. "Mon"
      const label = date.toLocaleDateString('en-US', { weekday: 'short' });
      data.push({ label, minutes: dailyMinutes, dateStr });
    }
    
    return data;
  }

  // Get distribution of focus sessions by Category
  getCategoryDistribution() {
    const distribution = {
      Feature: 0,
      Bug: 0,
      Refactor: 0,
      Learning: 0,
      General: 0
    };

    this.state.focusLogs.forEach(log => {
      const cat = log.category || 'General';
      if (distribution[cat] !== undefined) {
        distribution[cat] += log.durationMinutes;
      } else {
        distribution.General += log.durationMinutes;
      }
    });

    return Object.entries(distribution).map(([category, minutes]) => ({
      category,
      minutes
    })).filter(item => item.minutes > 0);
  }
}

// Global DB instance
const db = new DB();
export default db;
