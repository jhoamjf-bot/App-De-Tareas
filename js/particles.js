/* =============================================
   PARTICLES.JS — Partículas animadas de fondo
   Funciona en login y dashboard
   ============================================= */

function generateParticles(containerId) {
  const container = document.getElementById(containerId);
  if (!container) return;

  const colors   = ['#a855f7','#c084fc','#ddd6fe','#f472b6','#818cf8'];
  const count    = window.innerWidth < 768 ? 18 : 30;

  container.innerHTML = '';

  for (let i = 0; i < count; i++) {
    const p = document.createElement('div');
    p.className = 'particle';

    const size    = 3 + Math.random() * 6;
    const color   = colors[Math.floor(Math.random() * colors.length)];
    const left    = Math.random() * 100;
    const delay   = Math.random() * 12;
    const duration = 8 + Math.random() * 14;

    p.style.cssText = `
      width: ${size}px;
      height: ${size}px;
      background: ${color};
      left: ${left}%;
      bottom: -10px;
      animation-duration: ${duration}s;
      animation-delay: ${delay}s;
      opacity: 0;
      box-shadow: 0 0 ${size * 2}px ${color};
    `;
    container.appendChild(p);
  }
}

// Auto-inicializar en ambas páginas
window.addEventListener('DOMContentLoaded', () => {
  generateParticles('bgParticles');
});
