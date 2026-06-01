/* =============================================
   CHIBI.JS — Animaciones, expresiones y seguimiento del cursor
   ============================================= */

let chibiCurrentMood = 'happy';
let chibiTrackingActive = false;
let speechTimeout = null;

// Frases del chibi según el contexto
const CHIBI_PHRASES = {
  greet: [
    name => `¡Hola, ${name}! 💜 ¿Lista/o para estudiar?`,
    name => `¡Bienvenida/o, ${name}! ✨ ¡Vamos con todo!`,
    name => `¡${name}! 💜 ¡Aquí estoy para ayudarte!`,
  ],
  noPending: [
    '¡Sin tareas pendientes! 🎉 ¡Eres increíble!',
    '¡Todo al día! 🌟 ¡Así se hace!',
  ],
  pending: [
    count => `Tienes ${count} tarea${count>1?'s':''} pendiente${count>1?'s':''}. ¡Tú puedes! 💪`,
    count => `¡Vamos! ${count} tarea${count>1?'s':''} por entregar 📚`,
  ],
  urgent: [
    '¡Cuidado! 🔥 Hay tareas urgentes. ¡A trabajar!',
    '⚠️ ¡Entregas muy pronto! No te descuides...',
  ],
  celebrate: [
    name => `🎉 ¡${name} entregaste! ¡Estoy orgullosa/o de ti!`,
    '🌟 ¡Lo lograste! ¡Eres la/el mejor!',
  ],
  bored: [
    '¿Todo bien? 👀 Aquí esperando...',
    'Pst... ¿me haces click? 🥺',
    '¡Adoro ayudarte! ✨',
  ],
  idle: [
    '*bailando* 💃🎵',
    '♪ La la la... ♪',
    '...zzz... 😴 ¡Sigo aquí!',
  ]
};

function getPhrase(type, arg = '') {
  const list = CHIBI_PHRASES[type];
  if (!list) return '';
  const item = list[Math.floor(Math.random() * list.length)];
  return typeof item === 'function' ? item(arg) : item;
}

// Inicializar chibi al cargar el dashboard
function initChibi() {
  const user  = Storage.getCurrentUser();
  if (!user) return;

  const prefs = Storage.getPrefs(user.email);

  // Actualizar imagen del chibi
  const chibiImg = document.getElementById('chibiImg');
  const celebImg = document.getElementById('celebrateChibiImg');
  const profImg  = document.getElementById('profileChibiImg');

  if (prefs.chibiImg) {
    if (chibiImg) chibiImg.src = prefs.chibiImg;
    if (celebImg) celebImg.src = prefs.chibiImg;
    if (profImg)  profImg.src  = prefs.chibiImg;
  }

  // Saludo inicial
  setTimeout(() => {
    const tasks  = Storage.getTasks(user.email);
    const pending = tasks.filter(t => t.status !== 'done').length;
    const urgent  = tasks.filter(t => t.status !== 'done' && getDaysUntil(t.deadline) <= 3).length;

    if (urgent > 0) {
      chibiReact('urgent', getPhrase('urgent'));
    } else if (pending === 0) {
      chibiReact('excited', getPhrase('noPending'));
    } else {
      chibiReact('happy', getPhrase('greet', user.name.split(' ')[0]));
    }
  }, 600);

  // Idle phrases
  setInterval(() => {
    if (chibiCurrentMood === 'happy' || chibiCurrentMood === 'normal') {
      const phrase = Math.random() > 0.5 ? getPhrase('bored') : getPhrase('idle');
      setSpeech(phrase);
    }
  }, 18000);

  // Seguimiento del cursor (desktop)
  document.addEventListener('mousemove', onMouseMove);

  // Seguimiento por giroscopio (móvil)
  if (window.DeviceOrientationEvent) {
    window.addEventListener('deviceorientation', onDeviceOrientation);
  }

  // Click en el chibi
  const chibiImg2 = document.getElementById('chibiImg');
  if (chibiImg2) {
    chibiImg2.addEventListener('click', onChibiClick);
  }
}

// Reaccionar con expresión y mensaje
function chibiReact(mood, text) {
  chibiCurrentMood = mood;
  const chibiImg = document.getElementById('chibiImg');
  const moodEl   = document.getElementById('chibiMood');

  if (chibiImg) {
    chibiImg.className = 'chibi-img';
    void chibiImg.offsetWidth; // reflow
    chibiImg.classList.add(`mood-${mood}`);
  }

  const moodMap = {
    happy:     '😊 Feliz',
    excited:   '🤩 Emocionado',
    worried:   '😟 Preocupado',
    urgent:    '😰 Urgente',
    celebrate: '🎉 Celebrando',
    normal:    '😊 Normal',
  };
  if (moodEl) moodEl.textContent = moodMap[mood] || '😊 Normal';

  setSpeech(text);
}

function setSpeech(text) {
  const el = document.getElementById('speechText');
  if (!el) return;
  if (speechTimeout) clearTimeout(speechTimeout);

  el.style.animation = 'none';
  void el.offsetWidth;
  el.style.animation = '';
  el.textContent = text;

  speechTimeout = setTimeout(() => {
    const user = Storage.getCurrentUser();
    if (user) el.textContent = `¡Hola, ${user.name.split(' ')[0]}! 💜`;
  }, 8000);
}

// Seguimiento del cursor
let lastMouseUpdate = 0;
function onMouseMove(e) {
  const now = Date.now();
  if (now - lastMouseUpdate < 50) return; // throttle
  lastMouseUpdate = now;

  const container = document.getElementById('chibiContainer');
  const wrapper   = document.getElementById('chibiWrapper');
  if (!container || !wrapper) return;

  const rect = wrapper.getBoundingClientRect();
  const cx   = rect.left + rect.width / 2;
  const cy   = rect.top  + rect.height / 2;
  const dx   = (e.clientX - cx) / window.innerWidth;
  const dy   = (e.clientY - cy) / window.innerHeight;

  const maxTilt = 12;
  const rotX = -dy * maxTilt;
  const rotY =  dx * maxTilt;

  container.style.transform = `perspective(600px) rotateX(${rotX}deg) rotateY(${rotY}deg)`;
}

// Giroscopio móvil
function onDeviceOrientation(e) {
  const container = document.getElementById('chibiContainer');
  if (!container) return;
  const gamma = Math.max(-30, Math.min(30, e.gamma || 0));
  const beta  = Math.max(-30, Math.min(30, (e.beta || 0) - 45));
  container.style.transform = `perspective(600px) rotateX(${beta * 0.3}deg) rotateY(${gamma * 0.3}deg)`;
}

// Click en el chibi — partículas
function onChibiClick() {
  const wrapper = document.getElementById('chibiWrapper');
  if (!wrapper) return;

  const emojis = ['✨','💜','⭐','🌸','💫','🎀','💕'];
  for (let i = 0; i < 6; i++) {
    const star = document.createElement('div');
    star.className = 'chibi-star';
    star.textContent = emojis[Math.floor(Math.random() * emojis.length)];
    star.style.cssText = `
      left: ${30 + Math.random()*40}%;
      top:  ${20 + Math.random()*40}%;
      animation-delay: ${Math.random() * 0.3}s;
    `;
    wrapper.appendChild(star);
    setTimeout(() => star.remove(), 1200);
  }

  chibiReact('excited', getPhrase('bored'));
}

// Celebración
function showCelebration(taskName) {
  const overlay = document.getElementById('modalCelebrate');
  const msg     = document.getElementById('celebrateMsg');
  const stars   = document.getElementById('celebrateStars');

  if (msg) msg.textContent = `¡Entregaste "${taskName}"! 🎉`;
  chibiReact('celebrate', '🎉 ¡Felicidades! ¡Lo lograste!');

  // Generar estrellas de celebración
  if (stars) {
    stars.innerHTML = '';
    const emojis = ['🌟','✨','🎉','💜','🎊','⭐','🌸'];
    for (let i = 0; i < 14; i++) {
      const el  = document.createElement('div');
      el.className = 'celebrate-star';
      el.textContent = emojis[Math.floor(Math.random() * emojis.length)];
      const angle = (i / 14) * 360;
      const dist  = 60 + Math.random() * 40;
      el.style.setProperty('--tx', `${Math.cos(angle * Math.PI/180) * dist}px`);
      el.style.setProperty('--ty', `${Math.sin(angle * Math.PI/180) * dist}px`);
      el.style.left = '50%';
      el.style.top  = '50%';
      el.style.animationDelay = (Math.random() * 0.4) + 's';
      stars.appendChild(el);
    }
  }

  if (overlay) overlay.classList.remove('hidden');
}

function closeCelebrate() {
  const overlay = document.getElementById('modalCelebrate');
  if (overlay) overlay.classList.add('hidden');
  chibiReact('happy', '¡Sigue así! 💜');
}
