/* =============================================
   DASHBOARD.JS — Inicialización y navegación principal
   ============================================= */

// ===== INICIALIZACIÓN =====
window.addEventListener('DOMContentLoaded', () => {
  const user = Storage.getCurrentUser();
  if (!user) {
    window.location.href = '../index.html';
    return;
  }

  // Avatar inicial
  updateUserAvatar();

  // Cargar preferencias (tema, chibi)
  loadProfile();

  // Inicializar chibi
  initChibi();

  // Renderizar datos
  renderTasks();
  renderSubjects();
  renderUpcoming();
  updateStats();
  renderCalendar();
  populateFilterSubject();

  // Sistema de notificaciones
  requestNotifPermission();
  startNotifChecker();

  // Generar partículas de fondo
  generateParticles('bgParticles');
});

// ===== NAVEGACIÓN DE SECCIONES =====
function showSection(name) {
  // Quitar clase active de todas las secciones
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
    home:     'Inicio',
    tasks:    'Mis Tareas',
    calendar: 'Calendario',
    subjects: 'Materias',
    profile:  'Mi Perfil',
  };

  const sec = document.getElementById(sectionMap[name]);
  if (sec) sec.classList.add('active');

  const titleEl = document.getElementById('sectionTitle');
  if (titleEl) titleEl.textContent = titleMap[name] || 'Inicio';

  // Marcar nav activo
  document.querySelectorAll('.nav-item').forEach(n => {
    if (n.getAttribute('onclick')?.includes(`'${name}'`)) {
      n.classList.add('active');
    }
  });

  // Acciones específicas por sección
  if (name === 'tasks') {
    populateFilterSubject();
    renderTasks();
  }
  if (name === 'subjects') renderSubjects();
  if (name === 'calendar') renderCalendar();
  if (name === 'profile')  loadProfile();
  if (name === 'home') {
    renderUpcoming();
    updateStats();
  }

  // Cerrar sidebar en móvil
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

// Cerrar modal al hacer click fuera
document.addEventListener('click', (e) => {
  document.querySelectorAll('.modal-overlay:not(.hidden)').forEach(modal => {
    if (e.target === modal) modal.classList.add('hidden');
  });
});

// Tecla ESC cierra modales
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    document.querySelectorAll('.modal-overlay:not(.hidden)').forEach(m => m.classList.add('hidden'));
    document.getElementById('notifPanel')?.classList.add('hidden');
  }
});

// ===== TOAST GLOBAL =====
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
    window.location.href = '../index.html';
  }
}
