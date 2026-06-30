// DevPulse Kanban Board Component

import db from '../utils/db.js';
import audio from '../utils/audio.js';

let activeFilters = {
  search: '',
  category: 'All',
  priority: 'All'
};

export default function renderKanban(container) {
  // Main Layout
  container.innerHTML = `
    <!-- Kanban Header Controls -->
    <div class="kanban-controls">
      <div style="display: flex; gap: 12px; align-items: center; width: 75%;">
        <!-- Search -->
        <div class="journal-search-wrap" style="width: 250px;">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
          <input type="text" id="kanban-search" class="journal-search-input" placeholder="Search tasks..." value="${activeFilters.search}">
        </div>
        
        <!-- Category Filter -->
        <select id="kanban-filter-cat" class="select-input" style="padding: 8px 12px; font-size: 0.8rem;">
          <option value="All" ${activeFilters.category === 'All' ? 'selected' : ''}>All Categories</option>
          <option value="Feature" ${activeFilters.category === 'Feature' ? 'selected' : ''}>Feature</option>
          <option value="Bug" ${activeFilters.category === 'Bug' ? 'selected' : ''}>Bug</option>
          <option value="Refactor" ${activeFilters.category === 'Refactor' ? 'selected' : ''}>Refactor</option>
          <option value="Learning" ${activeFilters.category === 'Learning' ? 'selected' : ''}>Learning</option>
        </select>
        
        <!-- Priority Filter -->
        <select id="kanban-filter-priority" class="select-input" style="padding: 8px 12px; font-size: 0.8rem;">
          <option value="All" ${activeFilters.priority === 'All' ? 'selected' : ''}>All Priorities</option>
          <option value="high" ${activeFilters.priority === 'high' ? 'selected' : ''}>High</option>
          <option value="medium" ${activeFilters.priority === 'medium' ? 'selected' : ''}>Medium</option>
          <option value="low" ${activeFilters.priority === 'low' ? 'selected' : ''}>Low</option>
        </select>
      </div>

      <button class="btn" id="add-task-btn">
        <svg width="16" height="16" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5" fill="none"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
        Create Task
      </button>
    </div>

    <!-- The Kanban Grid Board -->
    <div class="kanban-board" id="board-grid-container">
      <!-- Generated Columns -->
    </div>
  `;

  // Draw board content
  drawBoard(container);

  // Bind Control Events
  container.querySelector('#kanban-search').addEventListener('input', (e) => {
    activeFilters.search = e.target.value;
    drawBoard(container);
  });

  container.querySelector('#kanban-filter-cat').addEventListener('change', (e) => {
    activeFilters.category = e.target.value;
    drawBoard(container);
  });

  container.querySelector('#kanban-filter-priority').addEventListener('change', (e) => {
    activeFilters.priority = e.target.value;
    drawBoard(container);
  });

  container.querySelector('#add-task-btn').addEventListener('click', () => {
    audio.playTick();
    openTaskModal(null, container);
  });
}

// Draw the columns and place cards
function drawBoard(container) {
  const tasks = db.getTasks();
  const boardGrid = container.querySelector('#board-grid-container');
  
  // Filter tasks
  const filteredTasks = tasks.filter(task => {
    const matchesSearch = task.title.toLowerCase().includes(activeFilters.search.toLowerCase()) || 
                          task.description.toLowerCase().includes(activeFilters.search.toLowerCase());
    const matchesCat = activeFilters.category === 'All' || task.category === activeFilters.category;
    const matchesPriority = activeFilters.priority === 'All' || task.priority === activeFilters.priority;
    return matchesSearch && matchesCat && matchesPriority;
  });

  const columns = [
    { id: 'backlog', title: 'Backlog', colorClass: 'col-backlog' },
    { id: 'todo', title: 'To Do', colorClass: 'col-todo' },
    { id: 'in_progress', title: 'In Progress', colorClass: 'col-in_progress' },
    { id: 'done', title: 'Completed', colorClass: 'col-done' }
  ];

  let boardHTML = '';
  columns.forEach(col => {
    const colTasks = filteredTasks.filter(t => t.status === col.id);
    
    let cardsHTML = '';
    colTasks.forEach(task => {
      // Generate Pomodoro tomato dots
      const completed = task.completedPomodoros || 0;
      const estimated = Math.max(0, (task.estimatedPomodoros || 1) - completed);
      let tomatoesHTML = '';
      
      for (let i = 0; i < completed; i++) {
        tomatoesHTML += `<span class="tomato-dot" title="Completed Session"></span>`;
      }
      for (let i = 0; i < estimated; i++) {
        tomatoesHTML += `<span class="tomato-dot estimated" title="Estimated Session"></span>`;
      }

      cardsHTML += `
        <div class="kanban-card" draggable="true" data-id="${task.id}">
          <div class="card-tags">
            <span class="tag-label tag-priority-${task.priority}">${task.priority}</span>
            <span class="tag-cat">
              <span class="cat-bullet cat-${task.category.toLowerCase()}"></span>
              ${task.category}
            </span>
          </div>
          <h5 class="card-title">${escapeHTML(task.title)}</h5>
          <p class="card-desc">${escapeHTML(task.description)}</p>
          
          <div class="card-footer">
            <div class="card-pomodoros">
              <div class="pomodoro-icon-wrap">${tomatoesHTML}</div>
              <span>${completed}/${task.estimatedPomodoros || 1}</span>
            </div>
            <div class="card-actions-row">
              <button class="card-action-btn btn-edit" data-id="${task.id}" title="Edit Task">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M12 20h9"></path><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"></path></svg>
              </button>
              <button class="card-action-btn btn-delete" data-id="${task.id}" title="Delete Task">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
              </button>
            </div>
          </div>
        </div>
      `;
    });

    boardHTML += `
      <div class="kanban-column ${col.colorClass}" data-status="${col.id}">
        <div class="column-header">
          <div class="column-title-wrap">
            <span class="column-indicator"></span>
            <span class="column-title">${col.title}</span>
          </div>
          <span class="column-count">${colTasks.length}</span>
        </div>
        <div class="column-cards-container">
          ${cardsHTML || `<div style="text-align: center; color: var(--text-muted); font-size: 0.72rem; padding: 24px 0; border: 1px dashed var(--border-color); border-radius: var(--border-radius-sm);">Drop tasks here</div>`}
        </div>
      </div>
    `;
  });

  boardGrid.innerHTML = boardHTML;

  // Bind card and drag events
  setupDragAndDrop(container);
  
  // Bind card actions (edit / delete)
  container.querySelectorAll('.btn-edit').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      audio.playTick();
      const id = btn.getAttribute('data-id');
      openTaskModal(id, container);
    });
  });

  container.querySelectorAll('.btn-delete').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      audio.playTick();
      const id = btn.getAttribute('data-id');
      if (confirm('Delete this task? Any logged Pomodoro sessions will remain in your metrics.')) {
        db.deleteTask(id);
        drawBoard(container);
      }
    });
  });
}

// Setup HTML5 Drag & Drop
function setupDragAndDrop(container) {
  const cards = container.querySelectorAll('.kanban-card');
  const columns = container.querySelectorAll('.kanban-column');

  cards.forEach(card => {
    card.addEventListener('dragstart', (e) => {
      card.classList.add('dragging');
      e.dataTransfer.setData('text/plain', card.getAttribute('data-id'));
      e.dataTransfer.effectAllowed = 'move';
    });

    card.addEventListener('dragend', () => {
      card.classList.remove('dragging');
      columns.forEach(col => col.classList.remove('drag-over'));
    });
  });

  columns.forEach(col => {
    col.addEventListener('dragover', (e) => {
      e.preventDefault(); // Required to allow drop
      col.classList.add('drag-over');
    });

    col.addEventListener('dragenter', (e) => {
      e.preventDefault();
      col.classList.add('drag-over');
    });

    col.addEventListener('dragleave', () => {
      col.classList.remove('drag-over');
    });

    col.addEventListener('drop', (e) => {
      e.preventDefault();
      col.classList.remove('drag-over');
      
      const id = e.dataTransfer.getData('text/plain');
      const newStatus = col.getAttribute('data-status');
      
      if (id && newStatus) {
        db.updateTaskStatus(id, newStatus);
        drawBoard(container);
      }
    });
  });
}

// Edit/Add modal dialog
function openTaskModal(taskId = null, mainContainer) {
  const task = taskId ? db.getTask(taskId) : null;
  const isEdit = !!task;

  const html = `
    <form class="modal-form" id="task-modal-form">
      <div class="form-group">
        <label for="task-title">Task Title</label>
        <input type="text" id="task-title" class="input-field" value="${isEdit ? escapeHTML(task.title) : ''}" required placeholder="Explain this task...">
      </div>
      <div class="form-group">
        <label for="task-desc">Description</label>
        <textarea id="task-desc" class="input-field" style="height: 80px; resize: none;" placeholder="Provide technical details...">${isEdit ? escapeHTML(task.description) : ''}</textarea>
      </div>
      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px;">
        <div class="form-group">
          <label for="task-priority">Priority</label>
          <select id="task-priority" class="select-input">
            <option value="low" ${isEdit && task.priority === 'low' ? 'selected' : ''}>Low</option>
            <option value="medium" ${!isEdit || task.priority === 'medium' ? 'selected' : ''}>Medium</option>
            <option value="high" ${isEdit && task.priority === 'high' ? 'selected' : ''}>High</option>
          </select>
        </div>
        <div class="form-group">
          <label for="task-category">Category</label>
          <select id="task-category" class="select-input">
            <option value="Feature" ${!isEdit || task.category === 'Feature' ? 'selected' : ''}>Feature</option>
            <option value="Bug" ${isEdit && task.category === 'Bug' ? 'selected' : ''}>Bug</option>
            <option value="Refactor" ${isEdit && task.category === 'Refactor' ? 'selected' : ''}>Refactor</option>
            <option value="Learning" ${isEdit && task.category === 'Learning' ? 'selected' : ''}>Learning</option>
          </select>
        </div>
      </div>
      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px;">
        <div class="form-group">
          <label for="task-est">Est. Tomatoes (25m/ea)</label>
          <input type="number" id="task-est" class="input-field" value="${isEdit ? task.estimatedPomodoros : 2}" min="1" max="12">
        </div>
        <div class="form-group">
          <label for="task-status">Status</label>
          <select id="task-status" class="select-input">
            <option value="backlog" ${isEdit && task.status === 'backlog' ? 'selected' : ''}>Backlog</option>
            <option value="todo" ${!isEdit || task.status === 'todo' ? 'selected' : ''}>Todo</option>
            <option value="in_progress" ${isEdit && task.status === 'in_progress' ? 'selected' : ''}>In Progress</option>
            <option value="done" ${isEdit && task.status === 'done' ? 'selected' : ''}>Done</option>
          </select>
        </div>
      </div>
      <div class="modal-actions">
        <button type="button" class="btn btn-secondary" onclick="closeModal()">Cancel</button>
        <button type="submit" class="btn">${isEdit ? 'Update Task' : 'Create Task'}</button>
      </div>
    </form>
  `;

  window.openModal(isEdit ? 'Modify Focus Task' : 'Design New Task', html, (modalBody) => {
    modalBody.querySelector('#task-modal-form').addEventListener('submit', (e) => {
      e.preventDefault();
      audio.playTick();

      const title = modalBody.querySelector('#task-title').value.trim();
      const description = modalBody.querySelector('#task-desc').value.trim();
      const priority = modalBody.querySelector('#task-priority').value;
      const category = modalBody.querySelector('#task-category').value;
      const estimatedPomodoros = parseInt(modalBody.querySelector('#task-est').value) || 1;
      const status = modalBody.querySelector('#task-status').value;

      const updatedTask = {
        title,
        description,
        priority,
        category,
        estimatedPomodoros,
        status
      };

      if (isEdit) {
        updatedTask.id = taskId;
      }

      db.saveTask(updatedTask);
      window.closeModal();
      drawBoard(mainContainer);
    });
  });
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
