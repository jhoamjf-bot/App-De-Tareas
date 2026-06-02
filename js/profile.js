/* =============================================
   PROFILE.JS — Perfil de usuario y personalización
   Incluye personalización del chibi kawaii
   ============================================= */

function loadProfile() {
  const user = Storage.getCurrentUser();
  if (!user) return;
  const prefs = Storage.getPrefs(user.email);

  const nameEl  = document.getElementById('profileName');
  const emailEl = document.getElementById('profileEmail');
  if (nameEl)  nameEl.value  = user.name  || '';
  if (emailEl) emailEl.value = user.email || '';

  if (prefs.bgPrimary) applyBgTheme(prefs.bgPrimary, prefs.bgSecondary || '#2d1b69');
}

function saveProfile() {
  const user = Storage.getCurrentUser();
  if (!user) return;
  const newName = document.getElementById('profileName')?.value.trim();
  if (!newName) return showToast('El nombre no puede estar vacío', 'error');
  Storage.updateUser(user.email, { name: newName });
  showToast('Perfil actualizado 💾', 'success');
  chibiReact('excited', `¡Hola, ${newName}! 💜`);
  updateUserAvatar();
}

// ===== CHIBI PERSONALIZACIÓN =====
function saveChibiPref(key, value) {
  const user = Storage.getCurrentUser();
  if (!user) return;
  Storage.savePrefs(user.email, { [key]: value });
}

function applyAndSaveSkin(c) {
  setChibiSkin(c);
  saveChibiPref('chibiSkin', c);
  showToast('Tono de piel actualizado 🎨');
}
function applyAndSaveSuit(c) {
  setChibiSuit(c);
  saveChibiPref('chibiSuit', c);
  showToast('Color de traje actualizado 🎨');
}
function applyAndSaveEye(c) {
  setChibiEye(c);
  saveChibiPref('chibiEye', c);
  showToast('Color de ojos actualizado 👀');
}
function applyAndSaveHair(c) {
  setChibiHairColor(c);
  saveChibiPref('chibiHair', c);
  showToast('Color de pelo actualizado 💇');
}

function uploadChibiHairPng(event) {
  const file = event.target.files[0];
  if (!file) return;
  if (!file.type.startsWith('image/')) return showToast('Selecciona una imagen válida', 'error');
  if (file.size > 3 * 1024 * 1024) return showToast('La imagen es muy grande (máx. 3MB)', 'error');

  const canvas = document.createElement('canvas');
  const ctx    = canvas.getContext('2d');
  const img    = new Image();
  const reader = new FileReader();

  reader.onload = ev => {
    img.onload = () => {
      canvas.width = img.width; canvas.height = img.height;
      ctx.clearRect(0, 0, img.width, img.height);
      ctx.drawImage(img, 0, 0);
      const d = ctx.getImageData(0, 0, img.width, img.height);
      const px = d.data;
      for (let i = 0; i < px.length; i += 4) {
        const avg = (px[i]+px[i+1]+px[i+2])/3;
        if (avg > 215 && Math.abs(px[i]-px[i+1])<30 && Math.abs(px[i+1]-px[i+2])<30) px[i+3]=0;
      }
      ctx.putImageData(d, 0, 0);
      const dataUrl = canvas.toDataURL('image/png');
      applyChibiHairPng(dataUrl);
      saveChibiPref('chibiImg', dataUrl);
      showToast('¡Pelo cargado! 🖼', 'success');
      chibiReact('excited', '¡Me gusta mi nuevo pelo! ✨');
    };
    img.src = ev.target.result;
  };
  reader.readAsDataURL(file);
}

function resetChibiHairPng() {
  removeChibiHairPng();
  saveChibiPref('chibiImg', null);
  showToast('Pelo restablecido ↩', 'info');
}

// ===== TEMA DE FONDO =====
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
  const user = Storage.getCurrentUser();
  if (!user) return;
  const el = document.getElementById('userAvatarSmall');
  if (el) el.textContent = (user.name || 'U').charAt(0).toUpperCase();
}