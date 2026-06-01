/* =============================================
   CALENDAR-VIEW.JS — Vista de calendario mensual
   ============================================= */

let calYear  = new Date().getFullYear();
let calMonth = new Date().getMonth(); // 0-indexed

function renderCalendar() {
  const user = Storage.getCurrentUser();
  if (!user) return;

  const tasks    = Storage.getTasks(user.email);
  const subjects = Storage.getSubjects(user.email);

  const monthNames = ['Enero','Febrero','Marzo','Abril','Mayo','Junio',
                      'Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre'];

  const titleEl = document.getElementById('calMonthYear');
  if (titleEl) titleEl.textContent = `${monthNames[calMonth]} ${calYear}`;

  const grid = document.getElementById('calGrid');
  if (!grid) return;

  const firstDay  = new Date(calYear, calMonth, 1).getDay();
  const daysInMonth = new Date(calYear, calMonth + 1, 0).getDate();
  const today = new Date();

  // Tareas del mes (indexed by day)
  const tasksByDay = {};
  tasks.forEach(t => {
    const d = new Date(t.deadline + 'T00:00:00');
    if (d.getFullYear() === calYear && d.getMonth() === calMonth) {
      const day = d.getDate();
      if (!tasksByDay[day]) tasksByDay[day] = [];
      tasksByDay[day].push(t);
    }
  });

  let html = '';

  // Días del mes anterior
  const prevDays = new Date(calYear, calMonth, 0).getDate();
  for (let i = firstDay - 1; i >= 0; i--) {
    html += `<div class="cal-day other-month">${prevDays - i}</div>`;
  }

  // Días del mes actual
  for (let d = 1; d <= daysInMonth; d++) {
    const isToday   = today.getDate() === d && today.getMonth() === calMonth && today.getFullYear() === calYear;
    const dayTasks  = tasksByDay[d] || [];
    const hasUrgent = dayTasks.some(t => t.status !== 'done' && getDaysUntil(t.deadline) <= 3);
    const hasTask   = dayTasks.length > 0;

    let cls = 'cal-day';
    if (isToday)   cls += ' today';
    if (hasUrgent) cls += ' has-urgent';
    else if (hasTask) cls += ' has-task';

    html += `<div class="${cls}" onclick="showCalDayEvents(${d})" title="${dayTasks.length} tarea${dayTasks.length!==1?'s':''}">${d}</div>`;
  }

  // Días del mes siguiente
  const totalCells = Math.ceil((firstDay + daysInMonth) / 7) * 7;
  let nextD = 1;
  for (let i = firstDay + daysInMonth; i < totalCells; i++, nextD++) {
    html += `<div class="cal-day other-month">${nextD}</div>`;
  }

  grid.innerHTML = html;
  showCalDayEvents(today.getDate());
}

function showCalDayEvents(day) {
  const user = Storage.getCurrentUser();
  if (!user) return;

  const tasks    = Storage.getTasks(user.email);
  const subjects = Storage.getSubjects(user.email);

  const dayTasks = tasks.filter(t => {
    const d = new Date(t.deadline + 'T00:00:00');
    return d.getFullYear() === calYear && d.getMonth() === calMonth && d.getDate() === day;
  });

  const container = document.getElementById('calEvents');
  if (!container) return;

  const monthNames = ['Enero','Febrero','Marzo','Abril','Mayo','Junio',
                      'Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre'];

  if (!dayTasks.length) {
    container.innerHTML = `
      <div class="cal-events-title">${day} de ${monthNames[calMonth]}</div>
      <div class="no-tasks-msg">Sin entregas este día 🌸</div>`;
    return;
  }

  container.innerHTML = `
    <div class="cal-events-title">📅 ${day} de ${monthNames[calMonth]} — ${dayTasks.length} entrega${dayTasks.length!==1?'s':''}</div>
    ${dayTasks.map(t => {
      const subj = subjects.find(s => s.id === t.subjectId);
      return `
        <div class="cal-event-item" style="border-left-color:${subj ? subj.color : 'var(--purple-mid)'}">
          <div>
            <div class="cal-event-name">${escHtml(t.name)}</div>
            <div class="cal-event-sub">${subj ? escHtml(subj.name) : 'Sin materia'} · ${t.status === 'done' ? '✅ Entregada' : '⏳ Pendiente'}</div>
          </div>
        </div>`;
    }).join('')}`;
}

function prevMonth() {
  calMonth--;
  if (calMonth < 0) { calMonth = 11; calYear--; }
  renderCalendar();
}
function nextMonth() {
  calMonth++;
  if (calMonth > 11) { calMonth = 0; calYear++; }
  renderCalendar();
}
