/* =============================================
   CHIBI.JS — Chibi kawaii peluche con capucha
   Animaciones, expresiones y seguimiento del cursor
   ============================================= */

let chibiCurrentMood = 'happy';
let chibiTrackingActive = false;
let speechTimeout = null;
let origHairData = null;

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

// ===== INICIALIZAR =====
function initChibi() {
  const user  = Storage.getCurrentUser();
  if (!user) return;
  const prefs = Storage.getPrefs(user.email);

  // Renderizar el chibi SVG en el panel
  renderChibiSVG();

  // Aplicar preferencias guardadas
  if (prefs.chibiSkin)  setChibiSkin(prefs.chibiSkin);
  if (prefs.chibiSuit)  setChibiSuit(prefs.chibiSuit);
  if (prefs.chibiEye)   setChibiEye(prefs.chibiEye);
  if (prefs.chibiHair)  setChibiHairColor(prefs.chibiHair);
  if (prefs.chibiImg)   applyChibiHairPng(prefs.chibiImg);

  // Saludo inicial
  setTimeout(() => {
    const tasks   = Storage.getTasks(user.email);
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
      setSpeech(Math.random() > 0.5 ? getPhrase('bored') : getPhrase('idle'));
    }
  }, 18000);

  // Seguimiento mouse
  document.addEventListener('mousemove', onMouseMove);

  // Giroscopio móvil
  if (window.DeviceOrientationEvent) {
    window.addEventListener('deviceorientation', onDeviceOrientation);
  }

  // Click en chibi
  const wrap = document.getElementById('chibiSceneWrap');
  if (wrap) wrap.addEventListener('click', onChibiClick);
}

// ===== RENDER SVG DEL CHIBI =====
function renderChibiSVG() {
  const container = document.getElementById('chibiContainer');
  if (!container) return;

  container.innerHTML = `
  <svg id="chibiSvg" viewBox="0 0 240 310" width="200" height="258"
    style="overflow:visible;display:block;filter:drop-shadow(0 8px 24px rgba(168,85,247,0.35))" role="img">
    <title>Chibi asistente</title>
    <defs>
      <radialGradient id="blushG" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stop-color="#ffb8d0" stop-opacity="0.65"/>
        <stop offset="100%" stop-color="#ffb8d0" stop-opacity="0"/>
      </radialGradient>
      <linearGradient id="eyeGL" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#0a0820" id="ceg1a"/>
        <stop offset="100%" stop-color="#3730a3" id="ceg1b"/>
      </linearGradient>
      <linearGradient id="eyeGR" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#0a0820" id="ceg2a"/>
        <stop offset="100%" stop-color="#3730a3" id="ceg2b"/>
      </linearGradient>
      <radialGradient id="hoodShade" cx="35%" cy="25%" r="55%">
        <stop offset="0%" stop-color="#ffffff" stop-opacity="0.1"/>
        <stop offset="100%" stop-color="#ffffff" stop-opacity="0"/>
      </radialGradient>
      <radialGradient id="capeShade" cx="40%" cy="30%" r="60%">
        <stop offset="0%" stop-color="#ffffff" stop-opacity="0.08"/>
        <stop offset="100%" stop-color="#ffffff" stop-opacity="0"/>
      </radialGradient>
    </defs>

    <!-- sombra suelo -->
    <ellipse cx="120" cy="302" rx="58" ry="9" fill="#00000022"/>

    <!-- PIEL: cara y patitas -->
    <g id="chibBase">
      <path class="c-skin" id="c-faceBase"
        d="M120 52 C160 52 180 78 180 108 C180 143 158 166 120 168 C82 166 60 143 60 108 C60 78 80 52 120 52Z"
        fill="#f5d6c8" stroke="#c8917a" stroke-width="2" stroke-linejoin="round"/>

      <!-- orejas -->
      <path class="c-skin" d="M57 100 C46 94 40 104 42 116 C44 126 52 132 62 128 C64 122 62 110 57 100Z"
        fill="#f5d6c8" stroke="#c8917a" stroke-width="1.8" stroke-linejoin="round"/>
      <path d="M55 104 C48 100 45 108 47 118 C49 124 55 127 60 124 C61 119 59 111 55 104Z"
        fill="#e8b0a0" stroke="none" opacity="0.5"/>
      <path class="c-skin" d="M183 100 C194 94 200 104 198 116 C196 126 188 132 178 128 C176 122 178 110 183 100Z"
        fill="#f5d6c8" stroke="#c8917a" stroke-width="1.8" stroke-linejoin="round"/>
      <path d="M185 104 C192 100 195 108 193 118 C191 124 185 127 180 124 C179 119 181 111 185 104Z"
        fill="#e8b0a0" stroke="none" opacity="0.5"/>

      <!-- patitas -->
      <path class="c-skin" id="c-patitaL"
        d="M88 286 C78 280 72 268 76 256 C80 248 90 246 96 250 C100 254 100 262 100 270 C100 280 96 288 88 286Z"
        fill="#f5d6c8" stroke="#c8917a" stroke-width="1.8" stroke-linejoin="round"/>
      <ellipse cx="86" cy="284" rx="10" ry="5" fill="#e8b0a0" opacity="0.3"/>
      <path class="c-skin" id="c-patitaR"
        d="M152 286 C162 280 168 268 164 256 C160 248 150 246 144 250 C140 254 140 262 140 270 C140 280 144 288 152 286Z"
        fill="#f5d6c8" stroke="#c8917a" stroke-width="1.8" stroke-linejoin="round"/>
      <ellipse cx="154" cy="284" rx="10" ry="5" fill="#e8b0a0" opacity="0.3"/>
    </g>

    <!-- ROPA: capa, brazos, dobladillo — separados de la piel -->
    <g id="chibSuit">
      <!-- cuerpo capa -->
      <path class="c-suit" id="c-capeBody"
        d="M68 168 C52 172 40 186 38 206 C36 228 44 252 56 266 C70 280 92 288 120 288 C148 288 170 280 184 266 C196 252 204 228 202 206 C200 186 188 172 172 168 C160 164 142 162 120 162 C98 162 80 164 68 168Z"
        fill="#1e1b4b" stroke="#0f0c2e" stroke-width="2.2" stroke-linejoin="round"/>
      <path d="M68 168 C52 172 40 186 38 206 C36 228 44 252 56 266 C70 280 92 288 120 288 C148 288 170 280 184 266 C196 252 204 228 202 206 C200 186 188 172 172 168 C160 164 142 162 120 162 C98 162 80 164 68 168Z"
        fill="url(#capeShade)" stroke="none" pointer-events="none"/>

      <!-- dobladillo inferior -->
      <path class="c-suit-light" id="c-capeRim"
        d="M56 266 C70 281 92 290 120 290 C148 290 170 281 184 266 C188 274 182 284 172 290 C158 298 140 302 120 302 C100 302 82 298 68 290 C58 284 52 274 56 266Z"
        fill="#4338ca" stroke="#312e81" stroke-width="1.8" stroke-linejoin="round"/>

      <!-- botón -->
      <circle cx="120" cy="210" r="7" fill="white" stroke="#c7d2fe" stroke-width="1.2" opacity="0.9"/>
      <circle cx="120" cy="210" r="2.5" fill="#818cf8" opacity="0.7"/>

      <!-- patrón decorativo -->
      <path d="M78 190 C82 185 88 182 92 185 C96 188 95 195 90 198 C86 200 80 198 78 193Z" fill="white" opacity="0.18"/>
      <path d="M74 202 C78 196 85 193 89 196 C93 200 91 207 86 210 C81 213 74 210 74 204Z" fill="white" opacity="0.12"/>
      <path d="M72 215 C76 208 84 205 88 209 C91 213 89 221 83 224 C78 226 71 222 72 216Z" fill="white" opacity="0.08"/>

      <!-- brazos -->
      <path class="c-suit" id="c-armL"
        d="M50 190 C38 188 28 196 26 208 C24 220 30 234 40 238 C50 242 60 236 64 226 C68 216 64 204 56 198 C54 194 52 191 50 190Z"
        fill="#1e1b4b" stroke="#0f0c2e" stroke-width="2" stroke-linejoin="round"/>
      <path class="c-suit" id="c-armR"
        d="M190 190 C202 188 212 196 214 208 C216 220 210 234 200 238 C190 242 180 236 176 226 C172 216 176 204 184 198 C186 194 188 191 190 190Z"
        fill="#1e1b4b" stroke="#0f0c2e" stroke-width="2" stroke-linejoin="round"/>

      <!-- manitas (piel, no ropa) -->
      <path class="c-skin" d="M32 222 C28 228 28 238 34 244 C40 250 50 250 56 244 C60 238 58 228 52 224 C46 220 36 218 32 222Z"
        fill="#f5d6c8" stroke="#c8917a" stroke-width="1.8" stroke-linejoin="round"/>
      <path class="c-skin" d="M208 222 C212 228 212 238 206 244 C200 250 190 250 184 244 C180 238 182 228 188 224 C194 220 204 218 208 222Z"
        fill="#f5d6c8" stroke="#c8917a" stroke-width="1.8" stroke-linejoin="round"/>
    </g>

    <!-- PELO -->
    <g id="chibHair">
      <path class="c-hair"
        d="M120 42 C70 42 40 68 38 105 C36 125 42 148 50 160 C58 164 68 162 70 155 C72 148 65 135 64 118 C63 105 68 88 80 78 C92 68 106 62 120 62 C134 62 148 68 160 78 C172 88 177 105 176 118 C175 135 168 148 170 155 C172 162 182 164 190 160 C198 148 204 125 202 105 C200 68 170 42 120 42Z"
        fill="#2d1b4e" stroke="#1a0d30" stroke-width="1.8" stroke-linejoin="round"/>
      <path class="c-hair"
        d="M66 95 C64 82 70 68 80 60 C88 52 98 46 110 44 C116 43 118 50 112 56 C108 60 102 64 98 70 C94 76 92 83 94 89 C96 94 92 98 88 96 C82 94 76 96 72 100 C70 102 67 100 66 95Z"
        fill="#2d1b4e" stroke="#1a0d30" stroke-width="1.5" stroke-linejoin="round"/>
      <path class="c-hair"
        d="M118 43 C120 38 124 36 126 40 C128 44 126 50 122 54 C118 58 114 58 112 54 C110 50 112 44 118 43Z"
        fill="#2d1b4e" stroke="#1a0d30" stroke-width="1.2" stroke-linejoin="round"/>
      <path class="c-hair"
        d="M130 44 C138 42 148 46 154 54 C160 62 162 74 158 82 C155 88 150 92 145 90 C140 88 138 82 140 76 C142 70 148 66 150 60 C152 54 148 46 142 46 C136 46 132 50 130 44Z"
        fill="#2d1b4e" stroke="#1a0d30" stroke-width="1.5" stroke-linejoin="round"/>
      <!-- PNG del pelo encima -->
      <image id="c-hairPng" x="26" y="18" width="188" height="130"
        preserveAspectRatio="xMidYMax meet" opacity="0" style="pointer-events:none"/>
    </g>

    <!-- CAPUCHA -->
    <g id="chibHood">
      <path class="c-suit" id="c-hoodMain"
        d="M120 36 C60 36 28 70 28 110 C28 155 58 182 90 186 C90 178 82 170 76 158 C68 143 62 124 62 108 C62 80 88 56 120 56 C152 56 178 80 178 108 C178 124 172 143 164 158 C158 170 150 178 150 186 C182 182 212 155 212 110 C212 70 180 36 120 36Z"
        fill="#1e1b4b" stroke="#0f0c2e" stroke-width="2.5" stroke-linejoin="round"/>
      <path d="M120 36 C60 36 28 70 28 110 C28 155 58 182 90 186 C90 178 82 170 76 158 C68 143 62 124 62 108 C62 80 88 56 120 56 C152 56 178 80 178 108 C178 124 172 143 164 158 C158 170 150 178 150 186 C182 182 212 155 212 110 C212 70 180 36 120 36Z"
        fill="url(#hoodShade)" stroke="none" pointer-events="none"/>

      <!-- orejas de gato -->
      <path class="c-suit" id="c-earCatL"
        d="M56 70 C50 54 42 38 48 26 C52 18 62 16 68 22 C74 28 74 42 72 56 C68 64 60 70 56 70Z"
        fill="#1e1b4b" stroke="#0f0c2e" stroke-width="2.2" stroke-linejoin="round"/>
      <path class="c-suit-light" id="c-earCatLi"
        d="M58 66 C53 52 47 38 52 28 C55 22 63 20 67 26 C71 32 70 46 68 58 C65 64 60 68 58 66Z"
        fill="#4338ca" stroke="none" opacity="0.85"/>
      <path d="M62 60 C59 50 56 38 60 30 C62 25 67 24 70 28 C72 33 71 46 68 57"
        stroke="#818cf8" stroke-width="1" fill="none" opacity="0.7"/>

      <path class="c-suit" id="c-earCatR"
        d="M184 70 C190 54 198 38 192 26 C188 18 178 16 172 22 C166 28 166 42 168 56 C172 64 180 70 184 70Z"
        fill="#1e1b4b" stroke="#0f0c2e" stroke-width="2.2" stroke-linejoin="round"/>
      <path class="c-suit-light" id="c-earCatRi"
        d="M182 66 C187 52 193 38 188 28 C185 22 177 20 173 26 C169 32 170 46 172 58 C175 64 180 68 182 66Z"
        fill="#4338ca" stroke="none" opacity="0.85"/>
      <path d="M178 60 C181 50 184 38 180 30 C178 25 173 24 170 28 C168 33 169 46 172 57"
        stroke="#818cf8" stroke-width="1" fill="none" opacity="0.7"/>

      <!-- borde frontal capucha -->
      <path class="c-suit" id="c-hoodBrim"
        d="M90 186 C94 190 106 194 120 194 C134 194 146 190 150 186 C158 182 168 174 174 162 C180 150 182 136 180 122 C178 110 174 100 170 94 C166 88 162 86 160 90 C158 94 160 102 160 110 C160 122 156 138 148 150 C140 162 132 170 120 172 C108 170 100 162 92 150 C84 138 80 122 80 110 C80 102 82 94 80 90 C78 86 74 88 70 94 C66 100 62 110 60 122 C58 136 60 150 66 162 C72 174 82 182 90 186Z"
        fill="#1e1b4b" stroke="#0f0c2e" stroke-width="2" stroke-linejoin="round"/>
    </g>

    <!-- MEJILLAS Y OJOS (siempre encima) -->
    <g id="chibFace">
      <ellipse cx="82" cy="128" rx="20" ry="13" fill="url(#blushG)" id="c-blushL"/>
      <ellipse cx="158" cy="128" rx="20" ry="13" fill="url(#blushG)" id="c-blushR"/>

      <g id="c-eyes">
        <!-- ojo izq -->
        <path d="M92 108 Q98 104 106 108" fill="none" stroke="#0a0820" stroke-width="2" stroke-linecap="round"/>
        <path d="M86 114 C86 104 92 98 99 98 C106 98 112 104 112 114 C112 124 106 130 99 130 C92 130 86 124 86 114Z" fill="url(#eyeGL)"/>
        <path d="M86 114 C86 104 92 98 99 98 C106 98 112 104 112 114 C112 124 106 130 99 130 C92 130 86 124 86 114Z" stroke="#0a0820" stroke-width="1.5" fill="none"/>
        <ellipse cx="94" cy="106" rx="5" ry="4" fill="white" opacity="0.95" transform="rotate(-15,94,106)"/>

        <!-- ojo der -->
        <path d="M134 108 Q140 104 148 108" fill="none" stroke="#0a0820" stroke-width="2" stroke-linecap="round"/>
        <path d="M128 114 C128 104 134 98 141 98 C148 98 154 104 154 114 C154 124 148 130 141 130 C134 130 128 124 128 114Z" fill="url(#eyeGR)"/>
        <path d="M128 114 C128 104 134 98 141 98 C148 98 154 104 154 114 C154 124 148 130 141 130 C134 130 128 124 128 114Z" stroke="#0a0820" stroke-width="1.5" fill="none"/>
        <ellipse cx="136" cy="106" rx="5" ry="4" fill="white" opacity="0.95" transform="rotate(-15,136,106)"/>
      </g>
    </g>

    <g id="c-particles"></g>
  </svg>`;
}

// ===== COLORES =====
function setChibiSkin(c) {
  const sk = shadeHex(c, -18);
  document.querySelectorAll('#chibiSvg .c-skin').forEach(el => {
    el.setAttribute('fill', c);
    if (el.getAttribute('stroke') && el.getAttribute('stroke') !== 'none') {
      el.setAttribute('stroke', sk);
    }
  });
  // inner ear
  document.querySelectorAll('#chibiSvg [fill="#e8b0a0"]').forEach(el => el.setAttribute('fill', shadeHex(c, -20)));
}

function setChibiSuit(c) {
  const dark  = shadeHex(c, -40);
  const light = shadeHex(c, 55);

  // ropa principal (capucha + cuerpo + brazos)
  document.querySelectorAll('#chibiSvg .c-suit').forEach(el => {
    el.setAttribute('fill', c);
    if (el.getAttribute('stroke') && el.getAttribute('stroke') !== 'none') {
      el.setAttribute('stroke', dark);
    }
  });

  // interior orejas de gato (más claro)
  document.querySelectorAll('#chibiSvg .c-suit-light').forEach(el => {
    el.setAttribute('fill', light);
  });

  // dobladillo inferior
  const rim = document.getElementById('c-capeRim');
  if (rim) {
    rim.setAttribute('fill', light);
    rim.setAttribute('stroke', shadeHex(light, -20));
  }

  // líneas de detalle internas de las orejas
  document.querySelectorAll('#chibHood path[stroke="#818cf8"]').forEach(p => {
    p.setAttribute('stroke', shadeHex(light, 30));
  });
}

function setChibiEye(c) {
  const dark = shadeHex(c, -70);
  ['ceg1a','ceg2a'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.setAttribute('stop-color', dark);
  });
  ['ceg1b','ceg2b'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.setAttribute('stop-color', c);
  });
  document.querySelectorAll('#c-eyes path[stroke="#0a0820"]').forEach(p => p.setAttribute('stroke', dark));
}

function setChibiHairColor(c) {
  document.querySelectorAll('#chibHair .c-hair').forEach(p => {
    p.setAttribute('fill', c);
    p.setAttribute('stroke', shadeHex(c, -40));
  });
}

function shadeHex(hex, amt) {
  let r = parseInt(hex.slice(1,3),16),
      g = parseInt(hex.slice(3,5),16),
      b = parseInt(hex.slice(5,7),16);
  r = Math.max(0, Math.min(255, r+amt));
  g = Math.max(0, Math.min(255, g+amt));
  b = Math.max(0, Math.min(255, b+amt));
  return '#'+[r,g,b].map(v=>v.toString(16).padStart(2,'0')).join('');
}

// ===== PELO PNG =====
function applyChibiHairPng(dataUrl) {
  const img = document.getElementById('c-hairPng');
  if (!img) return;
  if (!dataUrl) { img.style.opacity = '0'; return; }
  img.setAttribute('href', dataUrl);
  img.style.opacity = '1';
  document.querySelectorAll('#chibHair .c-hair').forEach(p => p.style.opacity = '0');
}

function removeChibiHairPng() {
  const img = document.getElementById('c-hairPng');
  if (img) { img.style.opacity = '0'; img.setAttribute('href',''); }
  document.querySelectorAll('#chibHair .c-hair').forEach(p => p.style.opacity = '1');
}

// ===== REACCIONES =====
function chibiReact(mood, text) {
  chibiCurrentMood = mood;
  const svg = document.getElementById('chibiSvg');
  if (!svg) return;
  svg.style.animation = 'none';
  void svg.offsetWidth;

  const moodAnim = {
    happy:     'chibiBob 3s ease-in-out infinite',
    excited:   'chibiExcited 0.4s ease infinite alternate',
    worried:   'chibiBob 3s ease-in-out infinite',
    urgent:    'chibiShake 0.3s ease infinite',
    celebrate: 'chibiCelebrate 0.5s ease infinite alternate',
    normal:    'chibiBob 3s ease-in-out infinite',
  };
  svg.style.animation = moodAnim[mood] || 'chibiBob 3s ease-in-out infinite';
  if (text) setSpeech(text);
}

function setSpeech(text) {
  const el = document.getElementById('speechText');
  if (!el) return;
  if (speechTimeout) clearTimeout(speechTimeout);
  el.textContent = text;
  speechTimeout = setTimeout(() => {
    const user = Storage.getCurrentUser();
    if (user) el.textContent = `¡Hola, ${user.name.split(' ')[0]}! 💜`;
  }, 8000);
}

// ===== SEGUIMIENTO =====
let lastMouseUpdate = 0;
function onMouseMove(e) {
  const now = Date.now();
  if (now - lastMouseUpdate < 50) return;
  lastMouseUpdate = now;
  const wrap = document.getElementById('chibiSceneWrap');
  if (!wrap) return;
  const rect = wrap.getBoundingClientRect();
  const cx = rect.left + rect.width / 2;
  const cy = rect.top + rect.height / 2;
  const dx = (e.clientX - cx) / (window.innerWidth / 2);
  const dy = (e.clientY - cy) / (window.innerHeight / 2);
  const svg = document.getElementById('chibiSvg');
  if (svg && chibiCurrentMood !== 'urgent') {
    svg.style.transform = `perspective(600px) rotateY(${dx*12}deg) rotateX(${-dy*8}deg)`;
  }
}

function onDeviceOrientation(e) {
  const svg = document.getElementById('chibiSvg');
  if (!svg) return;
  const gamma = Math.max(-30, Math.min(30, e.gamma || 0));
  const beta  = Math.max(-30, Math.min(30, (e.beta || 0) - 45));
  svg.style.transform = `perspective(600px) rotateX(${beta*0.3}deg) rotateY(${gamma*0.3}deg)`;
}

function onChibiClick() {
  const emojis = ['✨','💜','⭐','🌸','💫'];
  const wrap = document.getElementById('chibiSceneWrap');
  if (!wrap) return;
  for (let i = 0; i < 6; i++) {
    const star = document.createElement('div');
    star.style.cssText = `
      position:absolute;font-size:${14+Math.random()*10}px;
      left:${30+Math.random()*40}%;top:${20+Math.random()*40}%;
      pointer-events:none;animation:starFloat 1s ease forwards;
      animation-delay:${Math.random()*0.3}s;z-index:10`;
    star.textContent = emojis[Math.floor(Math.random()*emojis.length)];
    wrap.appendChild(star);
    setTimeout(() => star.remove(), 1300);
  }
  chibiReact('excited', '¡Me tocaste! 💜');
}

// ===== CELEBRACIÓN =====
function showCelebration(taskName) {
  const overlay = document.getElementById('modalCelebrate');
  const msg     = document.getElementById('celebrateMsg');
  if (msg) msg.textContent = `¡Entregaste "${taskName}"! 🎉`;
  chibiReact('celebrate', '🎉 ¡Felicidades! ¡Lo lograste!');
  if (overlay) overlay.classList.remove('hidden');
}

function closeCelebrate() {
  const overlay = document.getElementById('modalCelebrate');
  if (overlay) overlay.classList.add('hidden');
  chibiReact('happy', '¡Sigue así! 💜');
}