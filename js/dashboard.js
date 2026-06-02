/* =============================================
   DASHBOARD.JS — Inicialización y navegación principal
   ============================================= */

window.addEventListener('DOMContentLoaded', () => {
  const user = Storage.getCurrentUser();
  if (!user) {
    // Redirigir al login detectando la ruta base
    const path = window.location.pathname;
    const base = path.substring(0, path.lastIndexOf('/pages/') + 1);
    window.location.href = base + 'index.html';
    return;
  }

  updateUserAvatar();
  loadProfile();
  initChibi();
  renderTasks();
  renderSubjects();
  renderUpcoming();
  updateStats();
  renderCalendar();
  populateFilterSubject();
  requestNotifPermission();
  startNotifChecker();
  generateParticles('bgParticles');
});

// ===== NAVEGACIÓN =====
function showSection(name) {
  document.querySelectorAll('.section').forEach(s => s.classList.remove('active'));
  document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));

  const sectionMap = {
    home:     'secHome',
    tasks:    'secTasks',
    calendar: 'secCalendar',
    subjects: 'secSubjects',
    profile:  'secProfile',
  };
  const titleMap = {
    home:     '🏠 Inicio',
    tasks:    '📋 Mis Tareas',
    calendar: '📅 Calendario',
    subjects: '🎓 Materias',
    profile:  '👤 Mi Perfil',
  };

  const sec = document.getElementById(sectionMap[name]);
  if (sec) sec.classList.add('active');

  const titleEl = document.getElementById('sectionTitle');
  if (titleEl) titleEl.textContent = titleMap[name] || 'Inicio';

  document.querySelectorAll('.nav-item').forEach(n => {
    if (n.getAttribute('onclick')?.includes(`'${name}'`)) {
      n.classList.add('active');
    }
  });

  if (name === 'tasks')    { populateFilterSubject(); renderTasks(); }
  if (name === 'subjects') renderSubjects();
  if (name === 'calendar') renderCalendar();
  if (name === 'profile')  loadProfile();
  if (name === 'home')     { renderUpcoming(); updateStats(); }

  if (window.innerWidth <= 768) {
    document.getElementById('sidebar')?.classList.remove('open');
  }
}

// ===== SIDEBAR MÓVIL =====
function toggleSidebar() {
  document.getElementById('sidebar')?.classList.toggle('open');
}

// ===== MODALES =====
function openModal(id) {
  const el = document.getElementById(id);
  if (el) el.classList.remove('hidden');
}
function closeModal(id) {
  const el = document.getElementById(id);
  if (el) el.classList.add('hidden');
}

document.addEventListener('click', (e) => {
  document.querySelectorAll('.modal-overlay:not(.hidden)').forEach(modal => {
    if (e.target === modal) modal.classList.add('hidden');
  });
});

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    document.querySelectorAll('.modal-overlay:not(.hidden)').forEach(m => m.classList.add('hidden'));
    document.getElementById('notifPanel')?.classList.add('hidden');
  }
});

// ===== TOAST =====
function showToast(msg, type = 'info') {
  const t = document.getElementById('toast');
  if (!t) return;
  t.textContent = msg;
  t.className = `toast show ${type}`;
  setTimeout(() => t.classList.remove('show'), 3200);
}

// ===== LOGOUT =====
function logout() {
  if (confirm('¿Cerrar sesión?')) {
    Storage.clearSession();
    const path = window.location.pathname;
    const base = path.substring(0, path.lastIndexOf('/pages/') + 1);
    window.location.href = base + 'index.html';
  }
}