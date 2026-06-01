/* =============================================
   SUBJECTS.JS — Gestión de materias
   Conteo real por nombre de materia (texto libre)
   ============================================= */

function openSubjectModal(subjectId = null) {
  document.getElementById('editSubjectId').value = subjectId || '';
  const user = Storage.getCurrentUser();

  if (subjectId) {
    const subj = Storage.getSubjects(user.email).find(s => s.id === subjectId);
    if (subj) {
      document.getElementById('subjectName').value    = subj.name;
      document.getElementById('subjectColor').value   = subj.color || '#9b59b6';
      document.getElementById('subjectTeacher').value = subj.teacher || '';
    }
  } else {
    document.getElementById('subjectName').value    = '';
    document.getElementById('subjectColor').value   = '#9b59b6';
    document.getElementById('subjectTeacher').value = '';
  }
  openModal('modalSubject');
}

function saveSubject() {
  const user    = Storage.getCurrentUser();
  const id      = document.getElementById('editSubjectId').value;
  const name    = document.getElementById('subjectName').value.trim();
  const color   = document.getElementById('subjectColor').value;
  const teacher = document.getElementById('subjectTeacher').value.trim();

  if (!name) return showToast('Escribe el nombre de la materia', 'error');

  if (id) {
    // Si cambia el nombre, actualizar también las tareas que la usen
    const subjects = Storage.getSubjects(user.email);
    const old = subjects.find(s => s.id === id);
    if (old && old.name !== name) {
      const tasks = Storage.getTasks(user.email);
      tasks.forEach(t => {
        if ((t.subject || '').toLowerCase() === old.name.toLowerCase()) {
          Storage.updateTask(user.email, t.id, { subject: name });
        }
      });
    }
    Storage.updateSubject(user.email, id, { name, color, teacher });
    showToast('Materia actualizada 📚', 'success');
  } else {
    Storage.addSubject(user.email, { name, color, teacher });
    showToast(`¡Materia "${name}" creada! 🎓`, 'success');
  }

  closeModal('modalSubject');
  renderSubjects();
  updateStats();
}

function deleteSubject(subjectId) {
  if (!confirm('¿Eliminar esta materia?')) return;
  const user = Storage.getCurrentUser();
  Storage.deleteSubject(user.email, subjectId);
  showToast('Materia eliminada', 'info');
  renderSubjects();
  updateStats();
}

function renderSubjects() {
  const user = Storage.getCurrentUser();
  if (!user) return;

  const subjects  = Storage.getSubjects(user.email);
  const tasks     = Storage.getTasks(user.email);
  const container = document.getElementById('subjectsGrid');
  if (!container) return;

  if (!subjects.length) {
    container.innerHTML = '<div class="no-tasks-msg" style="grid-column:1/-1">No tienes materias aún. ¡Crea la primera! 🎓</div>';
    return;
  }

  container.innerHTML = subjects.map(subj => {
    // Comparar por nombre (insensible a mayúsculas) — así conecta con tareas de texto libre
    const subjTasks    = tasks.filter(t => (t.subject || '').toLowerCase() === subj.name.toLowerCase());
    const pendingCount = subjTasks.filter(t => t.status !== 'done').length;
    const doneCount    = subjTasks.filter(t => t.status === 'done').length;
    const totalCount   = subjTasks.length;

    // Calcular la más próxima
    const pending = subjTasks.filter(t => t.status !== 'done').sort((a,b) => new Date(a.deadline) - new Date(b.deadline));
    const next    = pending[0];
    const nextDays = next ? getDaysUntil(next.deadline) : null;
    const nextText = next
      ? (nextDays < 0  ? `⚠️ Atrasada ${Math.abs(nextDays)}d` :
         nextDays === 0 ? '🔥 ¡Entrega hoy!' :
         nextDays === 1 ? '⚠️ ¡Entrega mañana!' :
         `📅 Próxima en ${nextDays}d`)
      : null;
    const nextColor = nextDays !== null && nextDays <= 1 ? 'var(--accent-pink)' :
                      nextDays !== null && nextDays <= 7 ? 'var(--accent-gold)' : 'var(--accent-green)';

    // Barra de progreso
    const progress = totalCount > 0 ? Math.round((doneCount / totalCount) * 100) : 0;

    return `
      <div class="subject-card" style="border-color:${subj.color}55">
        <div class="subject-header">
          <div class="subject-name">${escHtml(subj.name)}</div>
          <div class="subject-dot" style="background:${subj.color}; box-shadow:0 0 8px ${subj.color}88"></div>
        </div>

        ${subj.teacher ? `<div class="subject-teacher">👩‍🏫 ${escHtml(subj.teacher)}</div>` : ''}

        <!-- Contadores -->
        <div class="subject-counters">
          <div class="subject-counter">
            <span class="counter-num" style="color:var(--purple-light)">${totalCount}</span>
            <span class="counter-label">Total</span>
          </div>
          <div class="subject-counter">
            <span class="counter-num" style="color:var(--accent-gold)">${pendingCount}</span>
            <span class="counter-label">Pendientes</span>
          </div>
          <div class="subject-counter">
            <span class="counter-num" style="color:var(--accent-green)">${doneCount}</span>
            <span class="counter-label">Entregadas</span>
          </div>
        </div>

        <!-- Barra de progreso -->
        <div class="subject-progress-wrap" title="${progress}% completado">
          <div class="subject-progress-bar">
            <div class="subject-progress-fill" style="width:${progress}%; background:${subj.color}"></div>
          </div>
          <span class="subject-progress-label">${progress}%</span>
        </div>

        <!-- Próxima entrega -->
        ${nextText ? `<div class="subject-next" style="color:${nextColor}">
          ${nextText}: <strong>${escHtml(next.name)}</strong>
        </div>` : '<div class="subject-next" style="color:var(--accent-green)">✅ ¡Todo al día!</div>'}

        <div class="subject-actions">
          <button class="task-action-btn btn-edit"   onclick="openSubjectModal('${subj.id}')" title="Editar">✏️</button>
          <button class="task-action-btn btn-delete" onclick="deleteSubject('${subj.id}')"    title="Eliminar">🗑️</button>
        </div>
      </div>`;
  }).join('');
}