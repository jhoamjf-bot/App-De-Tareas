/* =============================================
   AUTH.JS — Login, registro y sesión
   Rutas corregidas para estructura en raíz (GitHub Pages)
   ============================================= */

function switchTab(tab) {
  document.getElementById('formLogin').classList.toggle('active', tab === 'login');
  document.getElementById('formRegister').classList.toggle('active', tab === 'register');
  document.getElementById('tabLogin').classList.toggle('active', tab === 'login');
  document.getElementById('tabRegister').classList.toggle('active', tab === 'register');
  const bubble = document.getElementById('chibiBubble');
  if (bubble) bubble.textContent = tab === 'login' ? '¡Hola! Inicia sesión 👋' : '¡Crea tu cuenta! ✨';
}

function handleRegister(e) {
  e.preventDefault();
  const name  = document.getElementById('regName').value.trim();
  const email = document.getElementById('regEmail').value.trim().toLowerCase();
  const pass  = document.getElementById('regPass').value;

  if (!name || !email || !pass) return showToast('Completa todos los campos', 'error');
  if (pass.length < 6) return showToast('La contraseña debe tener al menos 6 caracteres', 'error');
  if (Storage.findUser(email)) return showToast('Este correo ya está registrado', 'error');

  const user = { name, email, password: pass, createdAt: new Date().toISOString() };
  Storage.addUser(user);
  Storage.setCurrentUser(user);
  showToast('¡Cuenta creada! 🎉', 'success');
  const bubble = document.getElementById('chibiBubble');
  if (bubble) bubble.textContent = `¡Bienvenid@, ${name}! 🌟`;
  setTimeout(() => goToDashboard(), 1200);
}

function handleLogin(e) {
  e.preventDefault();
  const email = document.getElementById('loginEmail').value.trim().toLowerCase();
  const pass  = document.getElementById('loginPass').value;

  if (!email || !pass) return showToast('Completa todos los campos', 'error');
  const user = Storage.findUser(email);
  if (!user || user.password !== pass) return showToast('Correo o contraseña incorrectos', 'error');

  Storage.setCurrentUser(user);
  showToast(`¡Bienvenid@, ${user.name}! ✨`, 'success');
  const bubble = document.getElementById('chibiBubble');
  if (bubble) bubble.textContent = `¡Hola, ${user.name}! 💜`;
  setTimeout(() => goToDashboard(), 1000);
}

function goToDashboard() {
  // Detectar base del sitio automáticamente
  // Funciona tanto en localhost como en jhoamjf-bot.github.io/App-De-Tareas/
  const origin = window.location.origin;
  const path   = window.location.pathname;
  // Obtener la carpeta base (todo antes del último segmento)
  const base   = path.substring(0, path.lastIndexOf('/') + 1);
  window.location.href = base + 'dashboard.html';
}

function logout() {
  Storage.clearSession();
  const origin = window.location.origin;
  const path   = window.location.pathname;
  const base   = path.substring(0, path.lastIndexOf('/') + 1);
  window.location.href = base + 'index.html';
}

// Redirigir si ya hay sesión activa al cargar index
window.addEventListener('DOMContentLoaded', () => {
  const user = Storage.getCurrentUser();
  if (user && !window.location.pathname.includes('dashboard')) {
    goToDashboard();
  }
});

function showToast(msg, type = 'info') {
  const t = document.getElementById('toast');
  if (!t) return;
  t.textContent = msg;
  t.className = `toast show ${type}`;
  setTimeout(() => t.classList.remove('show'), 3000);
}