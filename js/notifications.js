/* =============================================
   NOTIFICATIONS.JS — Alertas 7 días y 1 día antes
   ============================================= */

function checkNotifications() {
  const user  = Storage.getCurrentUser();
  if (!user) return;

  const tasks  = Storage.getTasks(user.email).filter(t => t.status !== 'done');
  const notifs = [];

  tasks.forEach(task => {
    const days = getDaysUntil(task.deadline);

    if (days === 7) {
      const key = `${task.id}_week`;
      if (!Storage.isNotifSent(user.email, key)) {
        Storage.markNotifSent(user.email, key);
        sendBrowserNotification(
          `📅 Entrega en 7 días: ${task.name}`,
          `${task.subject ? task.subject + ' · ' : ''}Fecha límite: ${formatDate(task.deadline)}`
        );
      }
    }

    if (days === 1) {
      const key = `${task.id}_day`;
      if (!Storage.isNotifSent(user.email, key)) {
        Storage.markNotifSent(user.email, key);
        sendBrowserNotification(
          `🔥 ¡Entrega MAÑANA: ${task.name}!`,
          `${task.subject ? task.subject + ' · ' : ''}¡No olvides entregar mañana!`
        );
      }
    }

    if (days <= 3 && days >= 0) notifs.push({ task, type: days === 0 ? 'today' : days === 1 ? 'day' : 'urgent', days });
    if (days < 0)               notifs.push({ task, type: 'overdue', days });
  });

  renderNotifPanel(notifs);
}

function renderNotifPanel(notifs) {
  const list  = document.getElementById('notifList');
  const badge = document.getElementById('notifBadge');
  if (!list) return;

  if (!notifs.length) {
    list.innerHTML = '<div class="notif-empty">¡Sin notificaciones! 🎉</div>';
    if (badge) badge.textContent = '0';
    return;
  }

  const seen   = new Set();
  const unique = notifs.filter(n => { if (seen.has(n.task.id)) return false; seen.add(n.task.id); return true; });

  if (badge) badge.textContent = unique.length > 9 ? '9+' : unique.length;

  list.innerHTML = unique.map(n => {
    const label = n.type === 'overdue' ? `<span class="notif-urgent">⚠️ ATRASADA ${Math.abs(n.days)}d</span>` :
                  n.type === 'today'   ? `<span class="notif-urgent">🔥 ¡HOY!</span>` :
                  n.type === 'day'     ? `<span class="notif-urgent">⚠️ ¡MAÑANA!</span>` :
                                         `<span class="notif-urgent">🔥 ${n.days}d</span>`;
    return `
      <div class="notif-item">
        <div class="notif-title">${escHtml(n.task.name)}</div>
        <div>${label}${n.task.subject ? ' · ' + escHtml(n.task.subject) : ''} · ${formatDate(n.task.deadline)}</div>
      </div>`;
  }).join('');
}

function toggleNotifPanel() {
  document.getElementById('notifPanel')?.classList.toggle('hidden');
}

function sendBrowserNotification(title, body) {
  if (!('Notification' in window)) return;
  if (Notification.permission === 'granted') {
    new Notification(title, { body, icon: '../assets/chibi-base.jpg' });
  } else if (Notification.permission !== 'denied') {
    Notification.requestPermission().then(p => {
      if (p === 'granted') new Notification(title, { body, icon: '../assets/chibi-base.jpg' });
    });
  }
}

function requestNotifPermission() {
  if ('Notification' in window && Notification.permission === 'default') {
    Notification.requestPermission();
  }
}

function startNotifChecker() {
  checkNotifications();
  setInterval(checkNotifications, 30 * 60 * 1000);
}

document.addEventListener('click', (e) => {
  const panel = document.getElementById('notifPanel');
  if (panel && !e.target.closest('.notif-bell') && !e.target.closest('.notif-panel')) {
    panel.classList.add('hidden');
  }
});