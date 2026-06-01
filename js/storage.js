/* =============================================
   STORAGE.JS — Manejo de datos en localStorage
   Funciones para usuarios, tareas y materias
   ============================================= */

const Storage = {
  // ===== USUARIOS =====
  getUsers() {
    return JSON.parse(localStorage.getItem('tc_users') || '[]');
  },
  saveUsers(users) {
    localStorage.setItem('tc_users', JSON.stringify(users));
  },
  addUser(user) {
    const users = this.getUsers();
    users.push(user);
    this.saveUsers(users);
  },
  findUser(email) {
    return this.getUsers().find(u => u.email === email);
  },
  updateUser(email, data) {
    const users = this.getUsers();
    const idx = users.findIndex(u => u.email === email);
    if (idx !== -1) {
      users[idx] = { ...users[idx], ...data };
      this.saveUsers(users);
      // Si es el usuario activo, actualizar sesión
      const current = this.getCurrentUser();
      if (current && current.email === email) {
        localStorage.setItem('tc_session', JSON.stringify(users[idx]));
      }
    }
  },

  // ===== SESIÓN =====
  getCurrentUser() {
    return JSON.parse(localStorage.getItem('tc_session') || 'null');
  },
  setCurrentUser(user) {
    localStorage.setItem('tc_session', JSON.stringify(user));
  },
  clearSession() {
    localStorage.removeItem('tc_session');
  },

  // ===== TAREAS =====
  getTasks(email) {
    const all = JSON.parse(localStorage.getItem('tc_tasks') || '{}');
    return all[email] || [];
  },
  saveTasks(email, tasks) {
    const all = JSON.parse(localStorage.getItem('tc_tasks') || '{}');
    all[email] = tasks;
    localStorage.setItem('tc_tasks', JSON.stringify(all));
  },
  addTask(email, task) {
    const tasks = this.getTasks(email);
    task.id = 'task_' + Date.now() + '_' + Math.random().toString(36).substr(2,5);
    task.createdAt = new Date().toISOString();
    task.status = 'pending';
    tasks.push(task);
    this.saveTasks(email, tasks);
    return task;
  },
  updateTask(email, taskId, data) {
    const tasks = this.getTasks(email);
    const idx = tasks.findIndex(t => t.id === taskId);
    if (idx !== -1) {
      tasks[idx] = { ...tasks[idx], ...data };
      this.saveTasks(email, tasks);
      return tasks[idx];
    }
    return null;
  },
  deleteTask(email, taskId) {
    const tasks = this.getTasks(email).filter(t => t.id !== taskId);
    this.saveTasks(email, tasks);
  },

  // ===== MATERIAS =====
  getSubjects(email) {
    const all = JSON.parse(localStorage.getItem('tc_subjects') || '{}');
    return all[email] || [];
  },
  saveSubjects(email, subjects) {
    const all = JSON.parse(localStorage.getItem('tc_subjects') || '{}');
    all[email] = subjects;
    localStorage.setItem('tc_subjects', JSON.stringify(all));
  },
  addSubject(email, subject) {
    const subjects = this.getSubjects(email);
    subject.id = 'subj_' + Date.now();
    subjects.push(subject);
    this.saveSubjects(email, subjects);
    return subject;
  },
  deleteSubject(email, subjectId) {
    const subjects = this.getSubjects(email).filter(s => s.id !== subjectId);
    this.saveSubjects(email, subjects);
  },
  updateSubject(email, subjectId, data) {
    const subjects = this.getSubjects(email);
    const idx = subjects.findIndex(s => s.id === subjectId);
    if (idx !== -1) {
      subjects[idx] = { ...subjects[idx], ...data };
      this.saveSubjects(email, subjects);
    }
  },

  // ===== PREFERENCIAS =====
  getPrefs(email) {
    const all = JSON.parse(localStorage.getItem('tc_prefs') || '{}');
    return all[email] || { bgPrimary: '#1a0a2e', bgSecondary: '#2d1b69', chibiImg: null };
  },
  savePrefs(email, prefs) {
    const all = JSON.parse(localStorage.getItem('tc_prefs') || '{}');
    all[email] = { ...this.getPrefs(email), ...prefs };
    localStorage.setItem('tc_prefs', JSON.stringify(all));
  },

  // ===== NOTIFICACIONES ENVIADAS =====
  getSentNotifs(email) {
    return JSON.parse(localStorage.getItem('tc_notifs_sent_' + email) || '[]');
  },
  markNotifSent(email, key) {
    const sent = this.getSentNotifs(email);
    if (!sent.includes(key)) {
      sent.push(key);
      localStorage.setItem('tc_notifs_sent_' + email, JSON.stringify(sent));
    }
  },
  isNotifSent(email, key) {
    return this.getSentNotifs(email).includes(key);
  }
};
