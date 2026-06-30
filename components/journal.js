// DevPulse Developer Journal Component

import db from '../utils/db.js';
import audio from '../utils/audio.js';

let activeSearchQuery = '';
let selectedDate = new Date().toLocaleDateString('en-CA'); // default to local YYYY-MM-DD
let activeMood = 'focused';

const MOODS = [
  { id: 'focused', emoji: '🎯', label: 'Focused' },
  { id: 'happy', emoji: '🚀', label: 'Productive' },
  { id: 'neutral', emoji: '😐', label: 'Neutral' },
  { id: 'tired', emoji: '😴', label: 'Tired' },
  { id: 'stressed', emoji: '🤯', label: 'Stressed' }
];

export default function renderJournal(container) {
  // Load initial active date details
  const entry = db.getJournalEntry(selectedDate);
  if (entry) {
    activeMood = entry.mood || 'focused';
  } else {
    activeMood = 'focused';
  }

  container.innerHTML = `
    <div class="journal-layout">
      
      <!-- Left sidebar: List of past journals -->
      <div class="journal-sidebar glass-card" style="padding: 16px;">
        <button class="btn" id="new-journal-btn" style="width: 100%; margin-bottom: 12px;">
          <svg width="14" height="14" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5" fill="none"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
          Write New Log
        </button>

        <div class="journal-search-wrap" style="margin-bottom: 12px;">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
          <input type="text" id="journal-search" class="journal-search-input" placeholder="Search logs..." value="${activeSearchQuery}">
        </div>

        <div class="journal-list" id="journal-sidebar-list">
          <!-- Populated by JS -->
        </div>
      </div>

      <!-- Right main workspace: The Editor + Preview Split Panel -->
      <div class="journal-workspace glass-card">
        <div class="journal-meta-row">
          
          <!-- Date Picker -->
          <div class="form-group">
            <label for="journal-date">Log Date</label>
            <input type="date" id="journal-date" class="input-field" value="${selectedDate}">
          </div>

          <!-- Mood Emoji Radio -->
          <div class="form-group">
            <label>Current Vibe</label>
            <div class="mood-radio-group" id="journal-mood-select">
              ${MOODS.map(m => `
                <span class="mood-option ${activeMood === m.id ? 'selected' : ''}" 
                      data-mood="${m.id}" 
                      title="${m.label}">
                  ${m.emoji}
                </span>
              `).join('')}
            </div>
          </div>

          <!-- Productivity rating -->
          <div class="form-group">
            <label for="journal-rating">Productivity Score (1-5)</label>
            <select id="journal-rating" class="select-input">
              <option value="5" ${entry && entry.productivityRating === 5 ? 'selected' : ''}>5 - Elite Focus</option>
              <option value="4" ${entry && entry.productivityRating === 4 ? 'selected' : ''}>4 - High Output</option>
              <option value="3" ${!entry || entry.productivityRating === 3 ? 'selected' : ''}>3 - Average</option>
              <option value="2" ${entry && entry.productivityRating === 2 ? 'selected' : ''}>2 - Slow Pace</option>
              <option value="1" ${entry && entry.productivityRating === 1 ? 'selected' : ''}>1 - Blocked</option>
            </select>
          </div>

        </div>

        <!-- Tags comma list -->
        <div class="form-group" style="margin-bottom: 16px;">
          <label for="journal-tags">Tags (Comma Separated)</label>
          <input type="text" id="journal-tags" class="input-field" 
                 placeholder="e.g. backend, oauth, bug-fix" 
                 value="${entry ? entry.tags.join(', ') : ''}">
        </div>

        <!-- Split Pane Editor -->
        <div class="journal-editor-preview-container">
          <div class="journal-editor-wrap">
            <textarea id="journal-editor" class="journal-textarea" 
                      placeholder="# Coding log header&#10;&#10;Describe your technical accomplishments today...&#10;&#10;## Successes&#10;- [ ] Built feature X&#10;- [ ] Fixed issue Y&#10;&#10;## Blocks&#10;> Stuck on API headers CORS validation.">${entry ? escapeHTML(entry.content) : ''}</textarea>
          </div>
          <div id="journal-preview" class="journal-preview-pane">
            <!-- Rendered Markdown HTML goes here -->
          </div>
        </div>

        <div class="modal-actions" style="margin-top: 16px; border-top: 1px solid var(--border-color); padding-top: 14px;">
          <button class="btn btn-secondary" id="journal-delete-btn" style="display: ${entry ? 'block' : 'none'}; color: var(--priority-high);">Delete Log</button>
          <button class="btn" id="journal-save-btn" style="margin-left: auto;">Save Journal Log</button>
        </div>
      </div>

    </div>
  `;

  const sidebarList = container.querySelector('#journal-sidebar-list');
  const dateInput = container.querySelector('#journal-date');
  const editor = container.querySelector('#journal-editor');
  const preview = container.querySelector('#journal-preview');
  const ratingInput = container.querySelector('#journal-rating');
  const tagsInput = container.querySelector('#journal-tags');
  const saveBtn = container.querySelector('#journal-save-btn');
  const deleteBtn = container.querySelector('#journal-delete-btn');
  const searchInput = container.querySelector('#journal-search');
  const newBtn = container.querySelector('#new-journal-btn');

  // Initial loads
  drawSidebarList(sidebarList);
  updateMarkdownPreview();

  // Search input binder
  searchInput.addEventListener('input', (e) => {
    activeSearchQuery = e.target.value;
    drawSidebarList(sidebarList);
  });

  // Editor typing updates markdown preview in real-time
  editor.addEventListener('input', updateMarkdownPreview);

  // Mood options listener
  container.querySelectorAll('.mood-option').forEach(opt => {
    opt.addEventListener('click', () => {
      audio.playTick();
      container.querySelectorAll('.mood-option').forEach(o => o.classList.remove('selected'));
      opt.classList.add('selected');
      activeMood = opt.getAttribute('data-mood');
    });
  });

  // Date input listener loads data
  dateInput.addEventListener('change', (e) => {
    selectedDate = e.target.value;
    const existing = db.getJournalEntry(selectedDate);
    
    // Reset view variables
    activeMood = existing ? existing.mood : 'focused';
    ratingInput.value = existing ? existing.productivityRating : 3;
    tagsInput.value = existing ? existing.tags.join(', ') : '';
    editor.value = existing ? existing.content : '';

    // Repaint elements
    container.querySelectorAll('.mood-option').forEach(o => {
      if (o.getAttribute('data-mood') === activeMood) {
        o.classList.add('selected');
      } else {
        o.classList.remove('selected');
      }
    });

    deleteBtn.style.display = existing ? 'block' : 'none';
    updateMarkdownPreview();
    drawSidebarList(sidebarList);
  });

  // Save entry
  saveBtn.addEventListener('click', () => {
    audio.playTick();
    const content = editor.value.trim();
    if (!content) {
      alert('Please write some content before saving.');
      return;
    }

    const tags = tagsInput.value.split(',')
      .map(t => t.trim().toLowerCase())
      .filter(t => t.length > 0);

    const saved = db.saveJournalEntry({
      date: selectedDate,
      mood: activeMood,
      productivityRating: parseInt(ratingInput.value) || 3,
      tags: tags,
      content: content
    });

    deleteBtn.style.display = 'block';
    drawSidebarList(sidebarList);
    window.refreshCurrentRoute(); // Refresh main dashboard stats if needed

    // Trigger saved toast
    saveBtn.innerText = 'Log Saved!';
    saveBtn.style.background = 'var(--col-done)';
    setTimeout(() => {
      saveBtn.innerText = 'Save Journal Log';
      saveBtn.style.background = 'var(--accent)';
    }, 1500);
  });

  // Delete entry
  deleteBtn.addEventListener('click', () => {
    audio.playTick();
    if (confirm('Are you sure you want to delete this log?')) {
      db.deleteJournalEntry(selectedDate);
      
      // Clear inputs
      editor.value = '';
      tagsInput.value = '';
      ratingInput.value = 3;
      activeMood = 'focused';
      container.querySelectorAll('.mood-option').forEach(o => o.classList.remove('selected'));
      const activeMoodOpt = container.querySelector('[data-mood="focused"]');
      if (activeMoodOpt) activeMoodOpt.classList.add('selected');

      deleteBtn.style.display = 'none';
      updateMarkdownPreview();
      drawSidebarList(sidebarList);
      window.refreshCurrentRoute();
    }
  });

  // New log button click helper resets date to today
  newBtn.addEventListener('click', () => {
    audio.playTick();
    selectedDate = new Date().toLocaleDateString('en-CA');
    dateInput.value = selectedDate;
    
    // trigger state reset
    const event = new Event('change');
    dateInput.dispatchEvent(event);
  });

  // Compile markdown and write to preview pane
  function updateMarkdownPreview() {
    const raw = editor.value;
    preview.innerHTML = compileMarkdown(raw);
  }
}

// Side list drawing
function drawSidebarList(sidebarEl) {
  const entries = db.getJournalEntries();
  
  const filtered = entries.filter(e => {
    const matchSearch = e.content.toLowerCase().includes(activeSearchQuery.toLowerCase()) ||
                        e.tags.some(t => t.toLowerCase().includes(activeSearchQuery.toLowerCase()));
    return matchSearch;
  });

  if (filtered.length === 0) {
    sidebarEl.innerHTML = `<span style="color: var(--text-muted); font-size: 0.72rem; text-align: center; display: block; padding: 20px 0;">No matching logs</span>`;
    return;
  }

  let html = '';
  filtered.forEach(entry => {
    const dateObj = new Date(entry.date);
    const label = dateObj.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
    const isActive = entry.date === selectedDate;

    // Grab snippet (first line, stripping # markdown headers)
    let snippet = entry.content.split('\n')[0] || '';
    snippet = snippet.replace(/^[#\s*>-]+/g, '').trim();
    if (snippet.length > 25) snippet = snippet.substr(0, 22) + '...';

    const moodEmoji = MOODS.find(m => m.id === entry.mood)?.emoji || '🎯';

    html += `
      <div class="journal-list-item ${isActive ? 'active' : ''}" data-date="${entry.date}">
        <div class="j-item-header">
          <span class="j-item-date">${label}</span>
          <span class="j-item-mood" title="${entry.mood}">${moodEmoji}</span>
        </div>
        <span class="j-item-title">${snippet || 'Untitled Log'}</span>
        <div class="j-item-tags">
          ${entry.tags.map(t => `<span class="j-tag">${t}</span>`).join('')}
        </div>
      </div>
    `;
  });

  sidebarEl.innerHTML = html;

  // Bind clicks
  sidebarEl.querySelectorAll('.journal-list-item').forEach(item => {
    item.addEventListener('click', () => {
      audio.playTick();
      selectedDate = item.getAttribute('data-date');
      
      const dateEl = sidebarEl.closest('.journal-layout').querySelector('#journal-date');
      dateEl.value = selectedDate;
      const event = new Event('change');
      dateEl.dispatchEvent(event);
    });
  });
}

// A simple client-side markdown regex parser
function compileMarkdown(markdown) {
  if (!markdown) return '<p style="color: var(--text-muted);">Live preview will display here...</p>';
  
  let html = markdown;

  // Clean script tags to prevent HTML injection XSS
  html = html.replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '');

  // 1. Codeblocks ```javascript ... ```
  html = html.replace(/```([a-zA-Z0-9]*)\n([\s\S]*?)\n```/g, (match, lang, code) => {
    return `<pre><code class="language-${lang}">${escapeHTML(code)}</code></pre>`;
  });

  // 2. Inline code `code`
  html = html.replace(/`([^`]+)`/g, '<code>$1</code>');

  // 3. Headers: h1, h2, h3
  html = html.replace(/^#\s+(.+)$/gm, '<h1>$1</h1>');
  html = html.replace(/^##\s+(.+)$/gm, '<h2>$1</h2>');
  html = html.replace(/^###\s+(.+)$/gm, '<h3>$1</h3>');

  // 4. Blockquotes > quote
  html = html.replace(/^>\s+(.+)$/gm, '<blockquote>$1</blockquote>');

  // 5. Task lists: - [ ] and - [x]
  html = html.replace(/^\s*-\s+\[\s*\]\s+(.+)$/gm, '<li style="list-style-type: none;"><input type="checkbox" disabled> $1</li>');
  html = html.replace(/^\s*-\s+\[[xX]\]\s+(.+)$/gm, '<li style="list-style-type: none;"><input type="checkbox" checked disabled> $1</li>');

  // 6. Unordered lists: - item or * item
  html = html.replace(/^\s*[-*]\s+(.+)$/gm, '<li>$1</li>');

  // 7. Bold: **text**
  html = html.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');

  // 8. Italic: *text*
  html = html.replace(/\*([^*]+)\*/g, '<em>$1</em>');

  // 9. Paragraph wraps (wrap adjacent lines in paragraphs, keeping double newlines)
  const lines = html.split('\n\n');
  const wrappedLines = lines.map(block => {
    const trimmed = block.trim();
    // Don't wrap headings, lists, quotes, pre sections in paragraphs
    if (trimmed.startsWith('<h') || trimmed.startsWith('<li') || trimmed.startsWith('<blockquote') || trimmed.startsWith('<pre') || trimmed.length === 0) {
      return trimmed;
    }
    return `<p>${trimmed.replace(/\n/g, '<br>')}</p>`;
  });

  return wrappedLines.join('\n');
}

// Escapes html
function escapeHTML(str) {
  if (!str) return '';
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}
