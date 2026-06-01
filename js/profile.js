/* =============================================
   PROFILE.JS — Perfil de usuario y personalización
   ============================================= */

function loadProfile() {
  const user = Storage.getCurrentUser();
  if (!user) return;

  const prefs = Storage.getPrefs(user.email);

  const nameEl  = document.getElementById('profileName');
  const emailEl = document.getElementById('profileEmail');
  if (nameEl)  nameEl.value  = user.name  || '';
  if (emailEl) emailEl.value = user.email || '';

  // Cargar imagen del chibi en perfil
  const profImg = document.getElementById('profileChibiImg');
  if (profImg && prefs.chibiImg) {
    profImg.src = prefs.chibiImg;
  }

  // Aplicar tema guardado
  if (prefs.bgPrimary) {
    applyBgTheme(prefs.bgPrimary, prefs.bgSecondary || '#2d1b69');
  }
}

function saveProfile() {
  const user  = Storage.getCurrentUser();
  if (!user) return;

  const newName = document.getElementById('profileName')?.value.trim();
  if (!newName) return showToast('El nombre no puede estar vacío', 'error');

  Storage.updateUser(user.email, { name: newName });
  showToast('Perfil actualizado 💾', 'success');
  chibiReact('excited', `¡Hola, ${newName}! 💜`);
  updateUserAvatar();
}

function uploadChibiImage(event) {
  const file = event.target.files[0];
  if (!file) return;
  if (!file.type.startsWith('image/')) return showToast('Selecciona una imagen válida', 'error');
  if (file.size > 3 * 1024 * 1024) return showToast('La imagen es muy grande (máx. 3MB)', 'error');

  const reader = new FileReader();
  reader.onload = (e) => {
    const dataUrl = e.target.result;
    const user    = Storage.getCurrentUser();

    Storage.savePrefs(user.email, { chibiImg: dataUrl });

    // Actualizar todas las imágenes del chibi
    const ids = ['chibiImg', 'celebrateChibiImg', 'profileChibiImg', 'authChibiImg'];
    ids.forEach(id => {
      const el = document.getElementById(id);
      if (el) el.src = dataUrl;
    });

    showToast('¡Chibi personalizado! 🎨', 'success');
    chibiReact('excited', '¡Me encanta mi nuevo look! ✨');
  };
  reader.readAsDataURL(file);
}

function resetChibiImage() {
  const user = Storage.getCurrentUser();
  Storage.savePrefs(user.email, { chibiImg: null });

  const defaultSrc = '../assets/chibi-base.jpg';
  const ids = ['chibiImg', 'celebrateChibiImg', 'profileChibiImg'];
  ids.forEach(id => {
    const el = document.getElementById(id);
    if (el) el.src = defaultSrc;
  });

  showToast('Chibi restablecido ↩', 'info');
}

function setBgTheme(primary, secondary) {
  const user = Storage.getCurrentUser();
  Storage.savePrefs(user.email, { bgPrimary: primary, bgSecondary: secondary });
  applyBgTheme(primary, secondary);
  showToast('Tema actualizado 🎨', 'success');
}

function applyBgTheme(primary, secondary) {
  const root = document.documentElement;
  root.style.setProperty('--bg-primary', primary);
  root.style.setProperty('--bg-secondary', secondary);
  document.body.style.background = `radial-gradient(ellipse at 20% 10%, ${secondary} 0%, ${primary} 50%, #080410 100%)`;
}

function updateUserAvatar() {
  const user  = Storage.getCurrentUser();
  if (!user) return;
  const el = document.getElementById('userAvatarSmall');
  if (el) el.textContent = (user.name || 'U').charAt(0).toUpperCase();
}
