/* =============================================
   TASKS.JS — CRUD de tareas y entregas
   Materia como texto libre con sugerencias
   ============================================= */

let editingTaskId = null;

function openNewTaskModal() {
  editingTaskId = null;
  document.getElementById('modalTaskTitle').textContent = '✨ Nueva Tarea';
  document.getElementById('taskName').value = '';
  document.getElementById('taskDeadline').value = '';
  document.getElementById('taskDesc').value = '';
  document.getElementById('taskPriority').value = 'medium';
  document.getElementById('editTaskId').value = '';
  document.getElementById('taskSubject').value = '';
  populateSubjectSuggestions();
  openModal('modalTask');
}

function openEditTaskModal(taskId) {
  const user  = Storage.getCurrentUser();
  const tasks = Storage.getTasks(user.email);
  const task  = tasks.find(t => t.id === taskId);
  if (!task) return;

  editingTaskId = taskId;
  document.getElementById('modalTaskTitle').textContent = '✏️ Editar Tarea';
  document.getElementById('editTaskId').value   = taskId;
  document.getElementById('taskName').value     = task.name;
  document.getElementById('taskDeadline').value = task.deadline;
  document.getElementById('taskDesc').value     = task.description || '';
  document.getElementById('taskPriority').value = task.priority || 'medium';
  document.getElementById('taskSubject').value  = task.subject || '';
  populateSubjectSuggestions();
  openModal('modalTask');
}

// Llenar datalist con materias usadas anteriormente
function populateSubjectSuggestions() {
  const user     = Storage.getCurrentUser();
  if (!user) return;
  const tasks    = Storage.getTasks(user.email);
  const used     = [...new Set(tasks.map(t => t.subject).filter(Boolean))];
  const saved    = Storage.getSubjects(user.email).map(s => s.name);
  const all      = [...new Set([...saved, ...used])];

  const dl = document.getElementById('subjectSuggestions');
  if (dl) dl.innerHTML = all.map(s => `<option value="${escHtml(s)}">`).join('');

  // También actualizar filtro
  const filterDl = document.getElementById('subjectFilterList');
  if (filterDl) filterDl.innerHTML = all.map(s => `<option value="${escHtml(s)}">`).join('');
}

function saveTask() {
  const user     = Storage.getCurrentUser();
  const name     = document.getElementById('taskName').value.trim();
  const subject  = document.getElementById('taskSubject').value.trim();
  const deadline = document.getElementById('taskDeadline').value;
  const priority = document.getElementById('taskPriority').value;
  const desc     = document.getElementById('taskDesc').value.trim();

  if (!name)     return showToast('Escribe el nombre de la tarea', 'error');
  if (!deadline) return showToast('Selecciona una fecha de entrega', 'error');

  if (editingTaskId) {
    Storage.updateTask(user.email, editingTaskId, { name, subject, deadline, priority, description: desc });
    showToast('Tarea actualizada 📝', 'success');
  } else {
    Storage.addTask(user.email, { name, subject, deadline, priority, description: desc });
    showToast('¡Tarea guardada! 📌', 'success');
    chibiReact('excited', '¡Nueva tarea guardada! 💜');
  }

  closeModal('modalTask');
  renderTasks();
  updateStats();
  renderUpcoming();
}

function renderTasks() {
  const user = Storage.getCurrentUser();
  if (!user) return;

  const tasks     = Storage.getTasks(user.email);
  const container = document.getElementById('tasksList');
  if (!container) return;

  const filterSubj   = document.getElementById('filterSubject')?.value.trim().toLowerCase() || '';
  const filterStatus = document.getElementById('filterStatus')?.value  || '';
  const searchVal    = document.getElementById('searchTask')?.value.toLowerCase() || '';

  let filtered = tasks.filter(t => {
    const matchSubj   = !filterSubj   || (t.subject || '').toLowerCase().includes(filterSubj);
    const matchStatus = !filterStatus || t.status === filterStatus;
    const matchSearch = !searchVal    || t.name.toLowerCase().includes(searchVal);
    return matchSubj && matchStatus && matchSearch;
  });

  filtered.sort((a, b) => {
    if (a.status === 'done' && b.status !== 'done') return 1;
    if (a.status !== 'done' && b.status === 'done') return -1;
    return new Date(a.deadline) - new Date(b.deadline);
  });

  if (!filtered.length) {
    container.innerHTML = '<div class="no-tasks-msg">No hay tareas aquí todavía 🌸</div>';
    return;
  }

  container.innerHTML = filtered.map(task => {
    const days      = getDaysUntil(task.deadline);
    const daysClass = days < 0 ? 'urgent' : days <= 3 ? 'urgent' : days <= 7 ? 'soon' : 'ok';
    const daysText  = task.status === 'done' ? '✅ Entregada' :
                      days < 0  ? `⚠️ ${Math.abs(days)}d atrasada` :
                      days === 0 ? '🔥 ¡Hoy!' :
                      `${days}d restantes`;
    const isDone = task.status === 'done';

    return `
      <div class="task-card priority-${task.priority} ${isDone ? 'done-card' : ''}" id="taskCard_${task.id}">
        <div class="task-check ${isDone ? 'checked' : ''}" onclick="toggleTaskDone('${task.id}')" title="Marcar como completada">
          ${isDone ? '✓' : ''}
        </div>
        <div class="task-info">
          <div class="task-name">${escHtml(task.name)}</div>
          <div class="task-meta">
            ${task.subject ? `<span class="task-badge task-subject-badge">${escHtml(task.subject)}</span>` : ''}
            <span class="task-date">📅 ${formatDate(task.deadline)}</span>
            <span class="task-days-badge ${isDone ? '' : daysClass}">${daysText}</span>
            ${isDone ? '<span class="task-badge task-done-badge">Entregada ✅</span>' : ''}
          </div>
          ${task.description ? `<div style="font-size:0.8rem;color:var(--text-muted);margin-top:4px">${escHtml(task.description)}</div>` : ''}
        </div>
        <div class="task-actions">
          ${!isDone ? `<button class="task-action-btn btn-deliver" onclick="deliverTask('${task.id}')" title="Marcar como entregada">🚀</button>` : ''}
          <button class="task-action-btn btn-edit" onclick="openEditTaskModal('${task.id}')" title="Editar">✏️</button>
          <button class="task-action-btn btn-delete" onclick="deleteTask('${task.id}')" title="Eliminar">🗑️</button>
        </div>
      </div>`;
  }).join('');
}

function toggleTaskDone(taskId) {
  const user  = Storage.getCurrentUser();
  const tasks = Storage.getTasks(user.email);
  const task  = tasks.find(t => t.id === taskId);
  if (!task) return;
  if (task.status === 'done') {
    Storage.updateTask(user.email, taskId, { status: 'pending' });
    showToast('Tarea marcada como pendiente', 'info');
    renderTasks(); updateStats(); renderUpcoming();
  } else {
    deliverTask(taskId);
  }
}

function deliverTask(taskId) {
  const user  = Storage.getCurrentUser();
  Storage.updateTask(user.email, taskId, { status: 'done', deliveredAt: new Date().toISOString() });
  const tasks = Storage.getTasks(user.email);
  const task  = tasks.find(t => t.id === taskId);
  showCelebration(task ? task.name : 'tu tarea');
  renderTasks(); updateStats(); renderUpcoming();
}

function deleteTask(taskId) {
  if (!confirm('¿Eliminar esta tarea?')) return;
  const user = Storage.getCurrentUser();
  Storage.deleteTask(user.email, taskId);
  showToast('Tarea eliminada', 'info');
  chibiReact('worried', 'Se borró una tarea 😢');
  renderTasks(); updateStats(); renderUpcoming();
}

function renderUpcoming() {
  const user = Storage.getCurrentUser();
  if (!user) return;

  const tasks     = Storage.getTasks(user.email).filter(t => t.status !== 'done');
  const container = document.getElementById('upcomingList');
  if (!container) return;

  const sorted = [...tasks].sort((a,b) => new Date(a.deadline) - new Date(b.deadline)).slice(0,5);

  if (!sorted.length) {
    container.innerHTML = '<div class="no-tasks-msg">¡Sin tareas pendientes! 🎉</div>';
    return;
  }

  container.innerHTML = sorted.map(task => {
    const days      = getDaysUntil(task.deadline);
    const isUrgent  = days <= 3;
    const daysClass = days <= 3 ? 'urgent' : days <= 7 ? 'soon' : 'ok';
    const daysText  = days < 0  ? `⚠️ ${Math.abs(days)}d atrasada` :
                      days === 0 ? '🔥 ¡Hoy!' : `${days}d`;

    return `
      <div class="upcoming-item ${isUrgent ? 'urgent' : ''}" onclick="showSection('tasks')">
        <div class="upcoming-dot" style="background:var(--purple-mid)"></div>
        <div class="upcoming-info">
          <div class="upcoming-name">${escHtml(task.name)}</div>
          <div class="upcoming-meta">${task.subject ? escHtml(task.subject) + ' · ' : ''}${formatDate(task.deadline)}</div>
        </div>
        <div class="upcoming-days ${daysClass}">${daysText}</div>
      </div>`;
  }).join('');
}

function updateStats() {
  const user = Storage.getCurrentUser();
  if (!user) return;

  const tasks    = Storage.getTasks(user.email);
  const subjects = [...new Set(tasks.map(t => t.subject).filter(Boolean))];

  const pending = tasks.filter(t => t.status !== 'done').length;
  const urgent  = tasks.filter(t => t.status !== 'done' && getDaysUntil(t.deadline) <= 3).length;
  const done    = tasks.filter(t => t.status === 'done').length;

  const elP = document.getElementById('statPending');
  const elU = document.getElementById('statUrgent');
  const elD = document.getElementById('statDone');
  const elS = document.getElementById('statSubjects');

  if (elP) elP.textContent = pending;
  if (elU) elU.textContent = urgent;
  if (elD) elD.textContent = done;
  if (elS) elS.textContent = subjects.length;
}

// Ya no se necesita populateSubjectSelect con select, pero se mantiene por compatibilidad
function populateSubjectSelect() {}
function populateFilterSubject() { populateSubjectSuggestions(); }

// ===== HELPERS =====
function getDaysUntil(dateStr) {
  const today    = new Date(); today.setHours(0,0,0,0);
  const deadline = new Date(dateStr + 'T00:00:00');
  return Math.round((deadline - today) / (1000 * 60 * 60 * 24));
}
function formatDate(dateStr) {
  const d = new Date(dateStr + 'T00:00:00');
  return d.toLocaleDateString('es-CO', { day:'2-digit', month:'short', year:'numeric' });
}
function escHtml(str) {
  if (!str) return '';
  return String(str).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}