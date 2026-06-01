/* =============================================
   AUTH.JS — Login, registro y sesión
   ============================================= */

function switchTab(tab) {
  document.getElementById('formLogin').classList.toggle('active', tab === 'login');
  document.getElementById('formRegister').classList.toggle('active', tab === 'register');
  document.getElementById('tabLogin').classList.toggle('active', tab === 'login');
  document.getElementById('tabRegister').classList.toggle('active', tab === 'register');

  const bubble = document.getElementById('chibiBubble');
  if (tab === 'login') {
    bubble.textContent = '¡Hola! Inicia sesión 👋';
  } else {
    bubble.textContent = '¡Crea tu cuenta! ✨';
  }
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
  document.getElementById('chibiBubble').textContent = `¡Bienvenid@, ${name}! 🌟`;
  setTimeout(() => goToDashboard(), 1200);
}

function handleLogin(e) {
  e.preventDefault();
  const email = document.getElementById('loginEmail').value.trim().toLowerCase();
  const pass  = document.getElementById('loginPass').value;

  if (!email || !pass) return showToast('Completa todos los campos', 'error');

  const user = Storage.findUser(email);
  if (!user || user.password !== pass) {
    return showToast('Correo o contraseña incorrectos', 'error');
  }

  Storage.setCurrentUser(user);
  showToast(`¡Bienvenid@, ${user.name}! ✨`, 'success');
  document.getElementById('chibiBubble').textContent = `¡Hola, ${user.name}! 💜`;
  setTimeout(() => goToDashboard(), 1000);
}

function goToDashboard() {
  // Detectar ruta base automáticamente — funciona con Live Server, doble clic o cualquier servidor
  const path = window.location.pathname;
  const base = path.substring(0, path.lastIndexOf('/') + 1);
  window.location.href = base + 'pages/dashboard.html';
}

function logout() {
  Storage.clearSession();
  // Volver al index desde pages/
  const path = window.location.pathname;
  const base = path.substring(0, path.lastIndexOf('/pages/') + 1);
  window.location.href = base + 'index.html';
}

// Redirigir si ya hay sesión activa
window.addEventListener('DOMContentLoaded', () => {
  const user = Storage.getCurrentUser();
  if (user) {
    const path = window.location.pathname;
    // Solo redirigir si estamos en index, no en dashboard
    if (!path.includes('dashboard')) {
      goToDashboard();
    }
  }
});

function showToast(msg, type = 'info') {
  const t = document.getElementById('toast');
  if (!t) return;
  t.textContent = msg;
  t.className = `toast show ${type}`;
  setTimeout(() => t.classList.remove('show'), 3000);
}