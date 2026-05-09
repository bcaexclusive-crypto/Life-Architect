// ── LIFE ARCHITECT APP ──

// ── TOAST ──
function toast(msg, type = 'success') {
  const c = document.getElementById('toast-container');
  const t = document.createElement('div');
  t.className = `toast ${type}`;
  t.innerHTML = `<span>${type === 'success' ? '✓' : '⚠'}</span> ${msg}`;
  c.appendChild(t);
  setTimeout(() => t.remove(), 3000);
}

// ── MODAL ──
function openModal(html, title = '') {
  document.getElementById('modal-content').innerHTML =
    (title ? `<div class="modal-title">${title}</div>` : '') + html;
  document.getElementById('modal-overlay').classList.remove('hidden');
}
function closeModal() {
  document.getElementById('modal-overlay').classList.add('hidden');
}

// ── SIDEBAR TOGGLE ──
document.getElementById('sidebarToggle').addEventListener('click', () => {
  document.getElementById('sidebar').classList.toggle('collapsed');
});

// ── NAV ──
function activateNav(viewId) {
  document.querySelectorAll('.nav-link').forEach(l => {
    l.classList.toggle('active', l.dataset.view === viewId);
  });
  document.querySelectorAll('.view').forEach(v => {
    v.classList.toggle('active', v.id === `view-${viewId}`);
  });
  document.getElementById('mainContent').scrollTop = 0;
  renderView(viewId);
}

document.querySelectorAll('.nav-link').forEach(link => {
  link.addEventListener('click', e => {
    e.preventDefault();
    activateNav(link.dataset.view);
  });
});

document.getElementById('modalClose').addEventListener('click', closeModal);
document.getElementById('modal-overlay').addEventListener('click', e => {
  if (e.target === e.currentTarget) closeModal();
});

// ── ROUTER ──
function renderView(view) {
  const data = db.get();
  switch (view) {
    case 'dashboard':   renderDashboard(data); break;
    case 'goals':       renderGoals(data); break;
    case 'habits':      renderHabits(data); break;
    case 'journal':     renderJournal(data); break;
    case 'vision':      renderVision(data); break;
    case 'analytics':   renderAnalytics(data); break;
    case 'settings':    renderSettings(data); break;
  }
}

// ══════════════════════════════════════════
// DASHBOARD
// ══════════════════════════════════════════
function renderDashboard(data) {
  const today = todayKey();
  const goals = data.goals || [];
  const habits = data.habits || [];

  const completedGoals = goals.filter(g => g.progress >= 100).length;
  const avgProgress = goals.length
    ? Math.round(goals.reduce((s, g) => s + g.progress, 0) / goals.length)
    : 0;
  const habitsDoneToday = habits.filter(h => h.log && h.log[today]).length;
  const journalCount = (data.journal || []).length;

  const todayDate = new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';

  // Upcoming goals (by deadline, not done)
  const upcoming = goals
    .filter(g => g.progress < 100 && g.deadline)
    .sort((a, b) => new Date(a.deadline) - new Date(b.deadline))
    .slice(0, 3);

  // Recent journal
  const recentJournal = [...(data.journal || [])].reverse().slice(0, 2);

  // Today's habits checklist
  const habitChecklist = habits.slice(0, 5).map(h => {
    const done = !!(h.log && h.log[today]);
    return `<div class="checklist-item ${done ? 'done' : ''}" onclick="toggleHabitToday('${h.id}')">
      <div class="checklist-box">${done ? '✓' : ''}</div>
      <span class="checklist-text">${h.icon} ${h.name}</span>
    </div>`;
  }).join('');

  // Area scores ring — simple SVG ring
  const vision = data.vision || {};
  const areaColors = { health: '#4ade80', career: '#7c6ff7', finance: '#fbbf24', relationships: '#f472b6', growth: '#22d3ee', creativity: '#f87171' };

  document.getElementById('view-dashboard').innerHTML = `
    <div class="welcome-banner">
      <div class="welcome-text">
        <h2>${greeting}, ${data.userName || 'Architect'} 👋</h2>
        <p>${todayDate} &mdash; You have ${habits.length - habitsDoneToday} habit${habits.length - habitsDoneToday !== 1 ? 's' : ''} remaining today.</p>
      </div>
      <div class="welcome-emoji">🏗️</div>
    </div>

    <div class="grid-4" style="margin-bottom:24px">
      <div class="stat-card">
        <div class="stat-label">Active Goals</div>
        <div class="stat-value" style="color:var(--accent)">${goals.filter(g => g.progress < 100).length}</div>
        <div class="stat-delta">${completedGoals} completed</div>
      </div>
      <div class="stat-card">
        <div class="stat-label">Avg Progress</div>
        <div class="stat-value" style="color:var(--cyan)">${avgProgress}%</div>
        <div class="stat-delta">across all goals</div>
      </div>
      <div class="stat-card">
        <div class="stat-label">Habits Today</div>
        <div class="stat-value" style="color:var(--green)">${habitsDoneToday}/${habits.length}</div>
        <div class="stat-delta up">${habits.length > 0 ? Math.round(habitsDoneToday/habits.length*100) : 0}% done</div>
      </div>
      <div class="stat-card">
        <div class="stat-label">Journal Entries</div>
        <div class="stat-value" style="color:var(--pink)">${journalCount}</div>
        <div class="stat-delta">total reflections</div>
      </div>
    </div>

    <div class="grid-2" style="margin-bottom:24px">
      <div class="card">
        <div class="card-title">Today's Habits</div>
        <div class="checklist">${habitChecklist || '<div class="text-muted text-sm">No habits yet — add some in the Habits tab.</div>'}</div>
      </div>
      <div class="card">
        <div class="card-title">Life Balance</div>
        <div class="area-scores">
          ${AREAS.map(a => {
            const s = ((vision[a.id] || {}).score || 0) * 10;
            return `<div class="area-score-row">
              <div class="area-score-name">${a.icon} ${a.label}</div>
              <div class="area-score-bar"><div class="area-score-fill" style="width:${s}%;background:${a.color}"></div></div>
              <div class="area-score-val" style="color:${a.color}">${(vision[a.id]||{}).score || 0}</div>
            </div>`;
          }).join('')}
        </div>
      </div>
    </div>

    <div class="grid-2">
      <div class="card">
        <div class="card-title" style="display:flex;align-items:center;justify-content:space-between">
          Upcoming Goals
          <button class="btn btn-ghost btn-sm" onclick="activateNav('goals')">View all →</button>
        </div>
        ${upcoming.length ? upcoming.map(g => {
          const area = getArea(g.area);
          const days = daysUntil(g.deadline);
          return `<div style="padding:12px 0;border-bottom:1px solid var(--border)">
            <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:8px">
              <span style="font-size:14px;font-weight:600">${g.title}</span>
              <span class="area-badge ${area.cls}">${area.icon} ${area.label}</span>
            </div>
            <div class="progress-bar" style="margin-bottom:6px"><div class="progress-fill" style="width:${g.progress}%"></div></div>
            <div style="display:flex;justify-content:space-between;font-size:12px;color:var(--text-muted)">
              <span>${g.progress}% complete</span>
              <span>${days !== null ? (days > 0 ? `${days}d left` : `${Math.abs(days)}d overdue`) : ''}</span>
            </div>
          </div>`;
        }).join('') : '<div class="text-muted text-sm" style="padding:12px 0">No upcoming goals. Create one in Goals!</div>'}
      </div>
      <div class="card">
        <div class="card-title" style="display:flex;align-items:center;justify-content:space-between">
          Recent Journal
          <button class="btn btn-ghost btn-sm" onclick="activateNav('journal')">View all →</button>
        </div>
        ${recentJournal.length ? recentJournal.map(e => `
          <div style="padding:12px 0;border-bottom:1px solid var(--border)">
            <div style="font-size:12px;color:var(--text-muted);margin-bottom:4px">${e.mood || ''} ${formatDate(e.date)}</div>
            <div style="font-size:14px;font-weight:600;margin-bottom:4px">${e.title}</div>
            <div style="font-size:13px;color:var(--text-muted);overflow:hidden;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical">${e.body}</div>
          </div>
        `).join('') : '<div class="text-muted text-sm" style="padding:12px 0">No journal entries yet. Start writing!</div>'}
      </div>
    </div>
  `;
}

function toggleHabitToday(id) {
  const data = db.get();
  const habit = data.habits.find(h => h.id === id);
  if (!habit) return;
  const key = todayKey();
  if (!habit.log) habit.log = {};
  if (habit.log[key]) delete habit.log[key];
  else habit.log[key] = true;
  db.save();
  renderDashboard(data);
}

// ══════════════════════════════════════════
// GOALS
// ══════════════════════════════════════════
function renderGoals(data) {
  const goals = data.goals || [];
  const filter = window._goalsFilter || 'all';

  const filtered = filter === 'all' ? goals
    : filter === 'active' ? goals.filter(g => g.progress < 100)
    : filter === 'done'   ? goals.filter(g => g.progress >= 100)
    : goals.filter(g => g.area === filter);

  document.getElementById('view-goals').innerHTML = `
    <div class="page-header">
      <div>
        <div class="page-title">Goals</div>
        <div class="page-subtitle">Track progress toward what matters most</div>
      </div>
      <div class="header-actions">
        <button class="btn btn-primary" onclick="openAddGoalModal()">+ New Goal</button>
      </div>
    </div>
    <div class="tabs">
      ${[['all','All'],['active','Active'],['done','Completed'],
         ...AREAS.map(a => [a.id, a.icon + ' ' + a.label])
        ].map(([v, l]) =>
          `<button class="tab-btn ${filter===v?'active':''}" onclick="setGoalsFilter('${v}')">${l}</button>`
        ).join('')}
    </div>
    <div class="grid-auto">
      ${filtered.length ? filtered.map(g => goalCard(g)).join('')
        : `<div class="empty-state" style="grid-column:1/-1">
            <div class="empty-state-icon">◎</div>
            <div class="empty-state-title">No goals here yet</div>
            <div class="empty-state-desc">Click "New Goal" to start designing your future.</div>
           </div>`}
    </div>
  `;
}

function setGoalsFilter(f) {
  window._goalsFilter = f;
  renderGoals(db.get());
}

function goalCard(g) {
  const area = getArea(g.area);
  const days = daysUntil(g.deadline);
  const doneCount = (g.milestones || []).filter(m => m.done).length;
  const total = (g.milestones || []).length;
  return `<div class="goal-card">
    <div class="goal-card-header">
      <span class="area-badge ${area.cls}">${area.icon} ${area.label}</span>
      <div class="goal-actions">
        <button class="btn btn-ghost btn-sm btn-icon" onclick="openEditGoalModal('${g.id}')" title="Edit">✎</button>
        <button class="btn btn-danger btn-sm btn-icon" onclick="deleteGoal('${g.id}')" title="Delete">✕</button>
      </div>
    </div>
    <div class="goal-title">${g.title}</div>
    <div class="goal-desc">${g.description || ''}</div>
    <div class="progress-bar"><div class="progress-fill" style="width:${g.progress}%"></div></div>
    <div class="goal-meta">
      <span class="goal-percent">${g.progress}%</span>
      <span class="goal-deadline">${days !== null ? (days > 0 ? `${days}d left` : days === 0 ? 'Due today' : `${Math.abs(days)}d overdue`) : (g.deadline ? formatDate(g.deadline) : '')}</span>
    </div>
    ${total ? `<ul class="milestone-list">
      ${(g.milestones || []).slice(0,4).map(m => `
        <li class="milestone-item">
          <div class="milestone-check ${m.done?'done':''}" onclick="toggleMilestone('${g.id}','${m.id}')">${m.done?'✓':''}</div>
          <span class="milestone-text ${m.done?'done':''}">${m.text}</span>
        </li>
      `).join('')}
      ${total > 4 ? `<li style="font-size:12px;color:var(--text-muted);padding:4px 12px">${total-4} more milestones…</li>` : ''}
    </ul>` : ''}
    <div style="font-size:12px;color:var(--text-muted);margin-top:12px">${doneCount}/${total} milestones</div>
  </div>`;
}

function toggleMilestone(goalId, msId) {
  const data = db.get();
  const goal = data.goals.find(g => g.id === goalId);
  if (!goal) return;
  const ms = goal.milestones.find(m => m.id === msId);
  if (!ms) return;
  ms.done = !ms.done;
  // Auto-update progress from milestones
  const total = goal.milestones.length;
  const done = goal.milestones.filter(m => m.done).length;
  goal.progress = total ? Math.round(done / total * 100) : goal.progress;
  db.save();
  renderGoals(data);
  toast('Milestone updated');
}

function deleteGoal(id) {
  const data = db.get();
  data.goals = data.goals.filter(g => g.id !== id);
  db.save();
  renderGoals(data);
  toast('Goal deleted');
}

function openAddGoalModal() {
  openModal(goalForm(), 'New Goal');
  document.getElementById('goal-form').addEventListener('submit', e => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const data = db.get();
    const milestoneLines = (fd.get('milestones') || '').split('\n').map(s => s.trim()).filter(Boolean);
    data.goals.push({
      id: uid(), area: fd.get('area'), title: fd.get('title'),
      description: fd.get('description'), progress: 0,
      deadline: fd.get('deadline'),
      milestones: milestoneLines.map(t => ({ id: uid(), text: t, done: false })),
    });
    db.save();
    closeModal();
    renderGoals(data);
    toast('Goal created!');
  });
}

function openEditGoalModal(id) {
  const data = db.get();
  const goal = data.goals.find(g => g.id === id);
  if (!goal) return;
  openModal(goalForm(goal), 'Edit Goal');
  document.getElementById('goal-form').addEventListener('submit', e => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const milestoneLines = (fd.get('milestones') || '').split('\n').map(s => s.trim()).filter(Boolean);
    goal.area = fd.get('area');
    goal.title = fd.get('title');
    goal.description = fd.get('description');
    goal.deadline = fd.get('deadline');
    goal.progress = parseInt(fd.get('progress'), 10) || 0;
    if (milestoneLines.length) {
      goal.milestones = milestoneLines.map(t => {
        const existing = goal.milestones.find(m => m.text === t);
        return existing || { id: uid(), text: t, done: false };
      });
    }
    db.save();
    closeModal();
    renderGoals(data);
    toast('Goal updated!');
  });
}

function goalForm(g = {}) {
  const msText = (g.milestones || []).map(m => m.text).join('\n');
  return `<form id="goal-form">
    <div class="form-group">
      <label class="form-label">Title</label>
      <input class="form-input" name="title" required placeholder="What do you want to achieve?" value="${g.title || ''}">
    </div>
    <div class="form-row">
      <div class="form-group">
        <label class="form-label">Life Area</label>
        <select class="form-select" name="area">
          ${AREAS.map(a => `<option value="${a.id}" ${g.area===a.id?'selected':''}>${a.icon} ${a.label}</option>`).join('')}
        </select>
      </div>
      <div class="form-group">
        <label class="form-label">Deadline</label>
        <input class="form-input" name="deadline" type="date" value="${g.deadline || ''}">
      </div>
    </div>
    <div class="form-group">
      <label class="form-label">Description</label>
      <textarea class="form-textarea" name="description" rows="2" placeholder="Why does this goal matter?">${g.description || ''}</textarea>
    </div>
    ${g.id ? `<div class="form-group">
      <label class="form-label">Progress (0–100)</label>
      <input class="form-input" name="progress" type="number" min="0" max="100" value="${g.progress || 0}">
    </div>` : '<input type="hidden" name="progress" value="0">'}
    <div class="form-group">
      <label class="form-label">Milestones (one per line)</label>
      <textarea class="form-textarea" name="milestones" rows="4" placeholder="Complete first draft&#10;Get 10 users&#10;Hit revenue goal">${msText}</textarea>
    </div>
    <div class="form-footer">
      <button type="button" class="btn btn-secondary" onclick="closeModal()">Cancel</button>
      <button type="submit" class="btn btn-primary">${g.id ? 'Save Changes' : 'Create Goal'}</button>
    </div>
  </form>`;
}

// ══════════════════════════════════════════
// HABITS
// ══════════════════════════════════════════
function renderHabits(data) {
  const habits = data.habits || [];
  const today = todayKey();
  // Build last 7 days
  const days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    return { key: d.toISOString().slice(0, 10), label: d.toLocaleDateString('en-US', { weekday: 'short' }).slice(0,1) };
  });

  const habitsDoneToday = habits.filter(h => h.log && h.log[today]).length;
  const totalStreaks = habits.reduce((s, h) => s + calcStreak(h.log || {}), 0);

  document.getElementById('view-habits').innerHTML = `
    <div class="page-header">
      <div>
        <div class="page-title">Habits</div>
        <div class="page-subtitle">Build the systems that shape your life</div>
      </div>
      <div class="header-actions">
        <button class="btn btn-primary" onclick="openAddHabitModal()">+ New Habit</button>
      </div>
    </div>
    <div class="grid-3" style="margin-bottom:24px">
      <div class="stat-card">
        <div class="stat-label">Done Today</div>
        <div class="stat-value" style="color:var(--green)">${habitsDoneToday}/${habits.length}</div>
        <div class="stat-delta up">${habits.length ? Math.round(habitsDoneToday/habits.length*100) : 0}% completion</div>
      </div>
      <div class="stat-card">
        <div class="stat-label">Total Streaks</div>
        <div class="stat-value" style="color:var(--amber)">${totalStreaks}</div>
        <div class="stat-delta">combined streak days</div>
      </div>
      <div class="stat-card">
        <div class="stat-label">Total Habits</div>
        <div class="stat-value" style="color:var(--accent)">${habits.length}</div>
        <div class="stat-delta">being tracked</div>
      </div>
    </div>

    ${habits.length ? `
    <div style="display:flex;align-items:center;gap:8px;margin-bottom:16px;padding:0 20px">
      <div style="flex:1;font-size:12px;font-weight:600;color:var(--text-muted)">HABIT</div>
      <div style="display:flex;gap:5px">
        ${days.map(d => `<div style="width:28px;text-align:center;font-size:10px;color:${d.key===today?'var(--accent)':'var(--text-muted)'};font-weight:${d.key===today?'700':'400'}">${d.label}</div>`).join('')}
      </div>
      <div style="width:80px"></div>
    </div>
    <div class="habit-grid">
      ${habits.map(h => {
        const streak = calcStreak(h.log || {});
        const area = getArea(h.area);
        return `<div class="habit-row">
          <div class="habit-icon">${h.icon}</div>
          <div class="habit-info">
            <div class="habit-name">${h.name}</div>
            <div class="habit-streak">🔥 ${streak} day streak · <span class="area-badge ${area.cls}" style="padding:1px 6px;font-size:10px">${area.label}</span></div>
          </div>
          <div class="habit-dots">
            ${days.map(d => {
              const done = !!(h.log && h.log[d.key]);
              return `<div class="habit-dot ${done?'done':''} ${d.key===today?'today':''}" onclick="toggleHabit('${h.id}','${d.key}')" title="${d.key}">${done ? '✓' : ''}</div>`;
            }).join('')}
          </div>
          <div class="habit-actions">
            <button class="btn btn-ghost btn-sm btn-icon" onclick="openEditHabitModal('${h.id}')" title="Edit">✎</button>
            <button class="btn btn-danger btn-sm btn-icon" onclick="deleteHabit('${h.id}')" title="Delete">✕</button>
          </div>
        </div>`;
      }).join('')}
    </div>` : `<div class="empty-state">
      <div class="empty-state-icon">◷</div>
      <div class="empty-state-title">No habits yet</div>
      <div class="empty-state-desc">Add daily habits to start building streaks and momentum.</div>
    </div>`}
  `;
}

function toggleHabit(id, dateKey) {
  const data = db.get();
  const habit = data.habits.find(h => h.id === id);
  if (!habit) return;
  if (!habit.log) habit.log = {};
  if (habit.log[dateKey]) delete habit.log[dateKey];
  else habit.log[dateKey] = true;
  db.save();
  renderHabits(data);
}

function deleteHabit(id) {
  const data = db.get();
  data.habits = data.habits.filter(h => h.id !== id);
  db.save();
  renderHabits(data);
  toast('Habit deleted');
}

function openAddHabitModal() {
  openModal(habitForm(), 'New Habit');
  document.getElementById('habit-form').addEventListener('submit', e => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const data = db.get();
    data.habits.push({
      id: uid(), name: fd.get('name'), icon: fd.get('icon') || '⭐',
      area: fd.get('area'), log: {},
    });
    db.save();
    closeModal();
    renderHabits(data);
    toast('Habit created!');
  });
}

function openEditHabitModal(id) {
  const data = db.get();
  const habit = data.habits.find(h => h.id === id);
  if (!habit) return;
  openModal(habitForm(habit), 'Edit Habit');
  document.getElementById('habit-form').addEventListener('submit', e => {
    e.preventDefault();
    const fd = new FormData(e.target);
    habit.name = fd.get('name');
    habit.icon = fd.get('icon') || '⭐';
    habit.area = fd.get('area');
    db.save();
    closeModal();
    renderHabits(data);
    toast('Habit updated!');
  });
}

function habitForm(h = {}) {
  const ICONS = ['🧘','📚','🏋️','🥗','💻','💧','🚶','🎯','✍️','🎵','🧹','💊','🌅','😴','🤝'];
  return `<form id="habit-form">
    <div class="form-group">
      <label class="form-label">Habit Name</label>
      <input class="form-input" name="name" required placeholder="e.g. Morning meditation" value="${h.name || ''}">
    </div>
    <div class="form-row">
      <div class="form-group">
        <label class="form-label">Icon</label>
        <input class="form-input" name="icon" placeholder="Emoji icon" value="${h.icon || '⭐'}" maxlength="4">
      </div>
      <div class="form-group">
        <label class="form-label">Life Area</label>
        <select class="form-select" name="area">
          ${AREAS.map(a => `<option value="${a.id}" ${h.area===a.id?'selected':''}>${a.icon} ${a.label}</option>`).join('')}
        </select>
      </div>
    </div>
    <div class="form-group">
      <label class="form-label">Quick Pick Icon</label>
      <div style="display:flex;flex-wrap:wrap;gap:6px">
        ${ICONS.map(ic => `<button type="button" class="mood-btn" style="font-size:20px;padding:6px 10px" onclick="this.closest('form').querySelector('[name=icon]').value='${ic}'">${ic}</button>`).join('')}
      </div>
    </div>
    <div class="form-footer">
      <button type="button" class="btn btn-secondary" onclick="closeModal()">Cancel</button>
      <button type="submit" class="btn btn-primary">${h.id ? 'Save Changes' : 'Create Habit'}</button>
    </div>
  </form>`;
}

// ══════════════════════════════════════════
// JOURNAL
// ══════════════════════════════════════════
function renderJournal(data) {
  const entries = [...(data.journal || [])].reverse();

  document.getElementById('view-journal').innerHTML = `
    <div class="page-header">
      <div>
        <div class="page-title">Journal</div>
        <div class="page-subtitle">Reflect, process, and grow through writing</div>
      </div>
      <div class="header-actions">
        <button class="btn btn-primary" onclick="openAddJournalModal()">+ New Entry</button>
      </div>
    </div>
    ${entries.length ? `<div class="journal-list">
      ${entries.map(e => `
        <div class="journal-entry">
          <div class="journal-header">
            <div>
              <div class="journal-date">${e.mood || ''} ${formatDate(e.date)}</div>
              <div class="journal-title">${e.title}</div>
            </div>
            <div class="journal-actions">
              <button class="btn btn-ghost btn-sm btn-icon" onclick="openEditJournalModal('${e.id}')" title="Edit">✎</button>
              <button class="btn btn-danger btn-sm btn-icon" onclick="deleteJournalEntry('${e.id}')" title="Delete">✕</button>
            </div>
          </div>
          <div class="journal-body">${e.body.replace(/\n/g, '<br>')}</div>
          ${(e.tags||[]).length ? `<div class="journal-tags">${e.tags.map(t=>`<span class="journal-tag">#${t}</span>`).join('')}</div>` : ''}
        </div>
      `).join('')}
    </div>` : `<div class="empty-state">
      <div class="empty-state-icon">◻</div>
      <div class="empty-state-title">No journal entries yet</div>
      <div class="empty-state-desc">Start writing to capture your thoughts, wins, and lessons. Your future self will thank you.</div>
      <button class="btn btn-primary" style="margin-top:20px" onclick="openAddJournalModal()">Write First Entry</button>
    </div>`}
  `;
}

function deleteJournalEntry(id) {
  const data = db.get();
  data.journal = data.journal.filter(e => e.id !== id);
  db.save();
  renderJournal(data);
  toast('Entry deleted');
}

function openAddJournalModal() {
  openModal(journalForm(), 'New Journal Entry');
  setupJournalForm();
}

function openEditJournalModal(id) {
  const data = db.get();
  const entry = data.journal.find(e => e.id === id);
  if (!entry) return;
  openModal(journalForm(entry), 'Edit Entry');
  setupJournalForm(entry);
}

function setupJournalForm(entry = null) {
  document.querySelectorAll('.mood-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.mood-btn').forEach(b => b.classList.remove('selected'));
      btn.classList.add('selected');
    });
  });
  if (entry) {
    document.querySelectorAll('.mood-btn').forEach(btn => {
      if (btn.dataset.mood === entry.mood) btn.classList.add('selected');
    });
  }
  document.getElementById('journal-form').addEventListener('submit', e => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const selectedMood = document.querySelector('.mood-btn.selected');
    const data = db.get();
    const tags = (fd.get('tags') || '').split(',').map(t => t.trim()).filter(Boolean);
    if (entry) {
      const existing = data.journal.find(j => j.id === entry.id);
      if (existing) {
        existing.title = fd.get('title');
        existing.body = fd.get('body');
        existing.mood = selectedMood ? selectedMood.dataset.mood : '';
        existing.tags = tags;
      }
      toast('Entry updated!');
    } else {
      data.journal.push({
        id: uid(), date: todayKey(),
        title: fd.get('title'), body: fd.get('body'),
        mood: selectedMood ? selectedMood.dataset.mood : '',
        tags,
      });
      toast('Entry saved!');
    }
    db.save();
    closeModal();
    renderJournal(data);
  });
}

function journalForm(e = {}) {
  return `<form id="journal-form">
    <div class="form-group">
      <label class="form-label">How are you feeling?</label>
      <div class="mood-picker">
        ${MOODS.map(m => `<button type="button" class="mood-btn ${e.mood===m?'selected':''}" data-mood="${m}">${m}</button>`).join('')}
      </div>
    </div>
    <div class="form-group">
      <label class="form-label">Title</label>
      <input class="form-input" name="title" required placeholder="What's on your mind?" value="${e.title || ''}">
    </div>
    <div class="form-group">
      <label class="form-label">Entry</label>
      <textarea class="form-textarea" name="body" rows="6" required placeholder="Write freely… What happened today? What are you grateful for? What did you learn?">${e.body || ''}</textarea>
    </div>
    <div class="form-group">
      <label class="form-label">Tags (comma-separated)</label>
      <input class="form-input" name="tags" placeholder="gratitude, lessons, wins" value="${(e.tags||[]).join(', ')}">
    </div>
    <div class="form-footer">
      <button type="button" class="btn btn-secondary" onclick="closeModal()">Cancel</button>
      <button type="submit" class="btn btn-primary">${e.id ? 'Save Changes' : 'Save Entry'}</button>
    </div>
  </form>`;
}

// ══════════════════════════════════════════
// VISION
// ══════════════════════════════════════════
function renderVision(data) {
  const vision = data.vision || {};
  const overallScore = AREAS.reduce((s, a) => s + ((vision[a.id] || {}).score || 0), 0) / AREAS.length;

  document.getElementById('view-vision').innerHTML = `
    <div class="page-header">
      <div>
        <div class="page-title">Life Vision</div>
        <div class="page-subtitle">Score each area of your life and set your intentions</div>
      </div>
    </div>
    <div class="grid-2" style="margin-bottom:24px">
      <div class="stat-card" style="border-color:var(--accent);background:var(--accent-soft)">
        <div class="stat-label">Overall Life Score</div>
        <div class="stat-value" style="color:var(--accent);font-size:48px">${overallScore.toFixed(1)}<span style="font-size:20px;color:var(--text-muted)">/10</span></div>
        <div class="stat-delta">across all life areas</div>
      </div>
      <div class="card">
        <div class="card-title">Balance Wheel</div>
        <div class="area-scores">
          ${AREAS.map(a => {
            const s = (vision[a.id] || {}).score || 0;
            return `<div class="area-score-row">
              <div class="area-score-name">${a.icon} ${a.label}</div>
              <div class="area-score-bar"><div class="area-score-fill" style="width:${s*10}%;background:${a.color}"></div></div>
              <div class="area-score-val" style="color:${a.color}">${s}/10</div>
            </div>`;
          }).join('')}
        </div>
      </div>
    </div>

    <div class="vision-areas">
      ${AREAS.map(a => {
        const v = vision[a.id] || { score: 5, note: '' };
        return `<div class="vision-area-card">
          <div class="vision-area-header">
            <div class="vision-area-title">
              <span class="vision-area-icon">${a.icon}</span>
              ${a.label}
            </div>
            <div class="vision-score-wrap">
              <div class="vision-score" style="color:${a.color}">${v.score}</div>
              <div class="vision-score-label">/10</div>
            </div>
          </div>
          <div class="progress-bar" style="margin-bottom:12px">
            <div class="progress-fill" style="width:${v.score*10}%;background:${a.color}"></div>
          </div>
          <div style="display:flex;align-items:center;gap:8px;margin-bottom:12px">
            <span style="font-size:12px;color:var(--text-muted)">Score:</span>
            <input type="range" min="1" max="10" value="${v.score}"
              style="flex:1;accent-color:${a.color}"
              oninput="updateVisionScore('${a.id}', this.value)">
            <span style="font-size:12px;font-weight:700;color:${a.color};width:20px" id="vscore-${a.id}">${v.score}</span>
          </div>
          <textarea class="form-textarea" rows="2" placeholder="What does a 10/10 look like here? What's holding you back?"
            style="font-size:13px"
            onchange="updateVisionNote('${a.id}', this.value)">${v.note || ''}</textarea>
        </div>`;
      }).join('')}
    </div>
  `;
}

function updateVisionScore(areaId, val) {
  const data = db.get();
  if (!data.vision) data.vision = {};
  if (!data.vision[areaId]) data.vision[areaId] = { score: 5, note: '' };
  data.vision[areaId].score = parseInt(val, 10);
  db.save();
  document.getElementById(`vscore-${areaId}`).textContent = val;
  // Update the balance card score bars without full re-render
  const area = getArea(areaId);
  toast(`${area.icon} ${area.label} score updated to ${val}/10`);
}

function updateVisionNote(areaId, note) {
  const data = db.get();
  if (!data.vision) data.vision = {};
  if (!data.vision[areaId]) data.vision[areaId] = { score: 5, note: '' };
  data.vision[areaId].note = note;
  db.save();
}

// ══════════════════════════════════════════
// ANALYTICS
// ══════════════════════════════════════════
function renderAnalytics(data) {
  const habits = data.habits || [];
  const goals  = data.goals  || [];
  const journal = data.journal || [];

  // Build last 28 days
  const days28 = Array.from({ length: 28 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (27 - i));
    return d.toISOString().slice(0, 10);
  });

  // Heatmap cells: % of habits done each day
  const heatmapHTML = days28.map(key => {
    const done = habits.filter(h => h.log && h.log[key]).length;
    const pct = habits.length ? Math.round(done / habits.length * 100) : 0;
    const bucket = pct === 0 ? 0 : pct <= 25 ? 25 : pct <= 50 ? 50 : pct <= 75 ? 75 : 100;
    const label = key.slice(5); // MM-DD
    return `<div class="heatmap-cell" data-pct="${bucket}" title="${label}: ${done}/${habits.length} habits"></div>`;
  }).join('');

  // Weekly bar chart — last 8 weeks completion %
  const weeks = Array.from({ length: 8 }, (_, wi) => {
    const weekDays = Array.from({ length: 7 }, (_, di) => {
      const d = new Date();
      d.setDate(d.getDate() - (7 * (7 - wi) + (6 - di)));
      return d.toISOString().slice(0, 10);
    });
    const totalSlots = habits.length * 7;
    const done = weekDays.reduce((s, k) => s + habits.filter(h => h.log && h.log[k]).length, 0);
    const pct = totalSlots ? Math.round(done / totalSlots * 100) : 0;
    const label = (() => { const d = new Date(); d.setDate(d.getDate() - 7 * (7 - wi)); return `W${wi + 1}`; })();
    return { label, pct };
  });

  const chartH = 120, chartW = 400, barW = 36, gap = 14;
  const barsHTML = weeks.map((w, i) => {
    const barH = Math.max(2, (w.pct / 100) * chartH);
    const x = i * (barW + gap) + gap;
    const y = chartH - barH;
    const col = w.pct >= 80 ? 'var(--green)' : w.pct >= 50 ? 'var(--accent)' : 'var(--text-muted)';
    return `
      <rect x="${x}" y="${y}" width="${barW}" height="${barH}" rx="4" fill="${col}" opacity="0.85"/>
      <text x="${x + barW/2}" y="${chartH + 14}" text-anchor="middle" class="chart-bar-label">${w.label}</text>
      ${w.pct > 0 ? `<text x="${x + barW/2}" y="${y - 4}" text-anchor="middle" class="chart-bar-value">${w.pct}%</text>` : ''}
    `;
  }).join('');

  // Streak leaderboard
  const withStreaks = habits
    .map(h => ({ ...h, streak: calcStreak(h.log || {}) }))
    .sort((a, b) => b.streak - a.streak);

  const rankClass = (i) => i === 0 ? 'gold' : i === 1 ? 'silver' : i === 2 ? 'bronze' : '';
  const rankLabel = (i) => i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : `#${i + 1}`;

  // Goals by area pie-like summary
  const areaGoalMap = {};
  AREAS.forEach(a => { areaGoalMap[a.id] = { total: 0, done: 0, progress: 0 }; });
  goals.forEach(g => {
    if (!areaGoalMap[g.area]) return;
    areaGoalMap[g.area].total++;
    if (g.progress >= 100) areaGoalMap[g.area].done++;
    areaGoalMap[g.area].progress += g.progress;
  });

  // Journal per month (last 6 months)
  const monthBuckets = {};
  journal.forEach(e => {
    const m = (e.date || '').slice(0, 7);
    if (m) monthBuckets[m] = (monthBuckets[m] || 0) + 1;
  });
  const months6 = Array.from({ length: 6 }, (_, i) => {
    const d = new Date();
    d.setMonth(d.getMonth() - (5 - i));
    const key = d.toISOString().slice(0, 7);
    const label = d.toLocaleDateString('en-US', { month: 'short' });
    return { key, label, count: monthBuckets[key] || 0 };
  });
  const maxJCount = Math.max(...months6.map(m => m.count), 1);
  const journalBars = months6.map((m, i) => {
    const barH = Math.max(m.count ? 4 : 0, (m.count / maxJCount) * 80);
    const x = i * 54 + 14;
    return `
      <rect x="${x}" y="${80 - barH}" width="36" height="${barH}" rx="4" fill="var(--pink)" opacity="0.8"/>
      <text x="${x+18}" y="96" text-anchor="middle" class="chart-bar-label">${m.label}</text>
      ${m.count ? `<text x="${x+18}" y="${80 - barH - 4}" text-anchor="middle" class="chart-bar-value">${m.count}</text>` : ''}
    `;
  }).join('');

  document.getElementById('view-analytics').innerHTML = `
    <div class="page-header">
      <div>
        <div class="page-title">Analytics</div>
        <div class="page-subtitle">See the patterns behind your progress</div>
      </div>
    </div>

    <div class="card" style="margin-bottom:16px">
      <div class="card-title">Habit Completion — Last 28 Days</div>
      <div class="heatmap-grid" style="margin-bottom:10px">${heatmapHTML}</div>
      <div class="heatmap-legend">
        <span>Less</span>
        <div class="heatmap-legend-cell" style="background:var(--bg-input)"></div>
        <div class="heatmap-legend-cell" style="background:rgba(124,111,247,0.25)"></div>
        <div class="heatmap-legend-cell" style="background:rgba(124,111,247,0.5)"></div>
        <div class="heatmap-legend-cell" style="background:rgba(124,111,247,0.75)"></div>
        <div class="heatmap-legend-cell" style="background:var(--accent)"></div>
        <span>More</span>
      </div>
    </div>

    <div class="grid-2" style="margin-bottom:16px">
      <div class="card">
        <div class="card-title">Weekly Habit Completion Rate</div>
        <div class="chart-wrap">
          <svg width="100%" viewBox="0 0 ${weeks.length * (barW + gap) + gap} ${chartH + 28}"
               style="overflow:visible" xmlns="http://www.w3.org/2000/svg">
            <line x1="0" y1="${chartH}" x2="${weeks.length*(barW+gap)+gap}" y2="${chartH}" class="chart-axis"/>
            ${barsHTML}
          </svg>
        </div>
      </div>
      <div class="card">
        <div class="card-title">Journal Entries by Month</div>
        <div class="chart-wrap">
          <svg width="100%" viewBox="0 ${journal.length ? 0 : 30} ${months6.length * 54 + 14} 110"
               style="overflow:visible" xmlns="http://www.w3.org/2000/svg">
            <line x1="0" y1="80" x2="${months6.length * 54 + 14}" y2="80" class="chart-axis"/>
            ${journalBars}
          </svg>
        </div>
        ${!journal.length ? '<div class="text-muted text-sm" style="margin-top:8px">No entries yet — start journaling!</div>' : ''}
      </div>
    </div>

    <div class="grid-2" style="margin-bottom:16px">
      <div class="card">
        <div class="card-title">🔥 Streak Leaderboard</div>
        ${withStreaks.length ? `<div class="streak-board">
          ${withStreaks.map((h, i) => `
            <div class="streak-item">
              <div class="streak-rank ${rankClass(i)}">${rankLabel(i)}</div>
              <div class="streak-icon">${h.icon}</div>
              <div class="streak-name">${h.name}</div>
              <div>
                <div class="streak-count">${h.streak}</div>
                <div class="streak-label">day streak</div>
              </div>
            </div>
          `).join('')}
        </div>` : '<div class="text-muted text-sm">No habits tracked yet.</div>'}
      </div>
      <div class="card">
        <div class="card-title">Goals by Life Area</div>
        <div class="area-scores">
          ${AREAS.map(a => {
            const ag = areaGoalMap[a.id] || { total: 0, done: 0, progress: 0 };
            const avg = ag.total ? Math.round(ag.progress / ag.total) : 0;
            return `<div class="area-score-row">
              <div class="area-score-name">${a.icon} ${a.label}</div>
              <div class="area-score-bar"><div class="area-score-fill" style="width:${avg}%;background:${a.color}"></div></div>
              <div class="area-score-val" style="color:${a.color}">${ag.total ? avg + '%' : '—'}</div>
            </div>`;
          }).join('')}
        </div>
      </div>
    </div>
  `;
}

// ══════════════════════════════════════════
// SETTINGS
// ══════════════════════════════════════════
function renderSettings(data) {
  const theme = document.documentElement.getAttribute('data-theme') || 'dark';

  document.getElementById('view-settings').innerHTML = `
    <div class="page-header">
      <div>
        <div class="page-title">Settings</div>
        <div class="page-subtitle">Manage your profile and data</div>
      </div>
    </div>

    <div class="settings-section">
      <div class="settings-section-title">Profile</div>
      <div class="settings-row">
        <div>
          <div class="settings-row-label">Your Name</div>
          <div class="settings-row-desc">Shown in the greeting and sidebar</div>
        </div>
        <div style="display:flex;gap:8px;align-items:center">
          <input class="form-input" id="settings-name" value="${data.userName || 'Architect'}" style="width:180px">
          <button class="btn btn-primary btn-sm" onclick="saveName()">Save</button>
        </div>
      </div>
    </div>

    <div class="settings-section">
      <div class="settings-section-title">Appearance</div>
      <div class="settings-row">
        <div>
          <div class="settings-row-label">Theme</div>
          <div class="settings-row-desc">Switch between dark and light mode</div>
        </div>
        <div style="display:flex;gap:8px">
          <button class="btn ${theme==='dark' ? 'btn-primary' : 'btn-secondary'} btn-sm" onclick="setTheme('dark')">🌙 Dark</button>
          <button class="btn ${theme==='light' ? 'btn-primary' : 'btn-secondary'} btn-sm" onclick="setTheme('light')">☀️ Light</button>
        </div>
      </div>
    </div>

    <div class="settings-section">
      <div class="settings-section-title">Data</div>
      <div class="settings-row">
        <div>
          <div class="settings-row-label">Export Data</div>
          <div class="settings-row-desc">Download all your data as a JSON file</div>
        </div>
        <button class="btn btn-secondary btn-sm" onclick="exportData()">⬇ Export JSON</button>
      </div>
      <div class="settings-row">
        <div>
          <div class="settings-row-label">Import Data</div>
          <div class="settings-row-desc">Restore from a previously exported JSON file</div>
        </div>
        <label class="btn btn-secondary btn-sm" style="cursor:pointer">
          ⬆ Import JSON
          <input type="file" accept=".json" style="display:none" onchange="importData(this)">
        </label>
      </div>
      <div class="settings-row">
        <div>
          <div class="settings-row-label">Reset to Demo Data</div>
          <div class="settings-row-desc">Restore example goals, habits, and vision scores</div>
        </div>
        <button class="btn btn-danger btn-sm" onclick="confirmReset()">↺ Reset</button>
      </div>
    </div>

    <div class="settings-section">
      <div class="settings-section-title">About</div>
      <div class="settings-row">
        <div class="settings-row-label">Life Architect</div>
        <div class="text-muted text-sm">v2.0 — built with ♥ and zero dependencies</div>
      </div>
      <div class="settings-row">
        <div>
          <div class="settings-row-label">Data Storage</div>
          <div class="settings-row-desc">All data is stored locally in your browser (localStorage). Nothing is sent to any server.</div>
        </div>
      </div>
    </div>
  `;
}

function saveName() {
  const val = document.getElementById('settings-name').value.trim();
  if (!val) return;
  const data = db.get();
  data.userName = val;
  db.save();
  document.getElementById('userName').textContent = val;
  document.getElementById('userAvatar').textContent = val.charAt(0).toUpperCase();
  toast('Name updated!');
}

function setTheme(t) {
  document.documentElement.setAttribute('data-theme', t);
  localStorage.setItem('la_theme', t);
  document.getElementById('themeToggle').textContent = t === 'dark' ? '☀' : '🌙';
  renderSettings(db.get());
}

function exportData() {
  const json = JSON.stringify(db.get(), null, 2);
  const blob = new Blob([json], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `life-architect-${todayKey()}.json`;
  a.click();
  URL.revokeObjectURL(url);
  toast('Data exported!');
}

function importData(input) {
  const file = input.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = e => {
    try {
      const parsed = JSON.parse(e.target.result);
      if (!parsed.goals || !parsed.habits) throw new Error('Invalid format');
      const data = db.get();
      Object.assign(data, parsed);
      db.save();
      updateHeader(data);
      toast('Data imported successfully!');
      activateNav('dashboard');
    } catch {
      toast('Invalid file — import failed.', 'error');
    }
  };
  reader.readAsText(file);
}

function confirmReset() {
  openModal(`
    <div style="text-align:center;padding:8px 0">
      <div style="font-size:40px;margin-bottom:16px">⚠️</div>
      <div class="modal-title" style="margin-bottom:8px">Reset all data?</div>
      <p style="color:var(--text-muted);font-size:14px;margin-bottom:24px">This will replace everything with the demo dataset. This cannot be undone.</p>
      <div style="display:flex;gap:10px;justify-content:center">
        <button class="btn btn-secondary" onclick="closeModal()">Cancel</button>
        <button class="btn btn-danger" onclick="doReset()">Yes, reset</button>
      </div>
    </div>
  `);
}

function doReset() {
  const data = db.reset();
  updateHeader(data);
  closeModal();
  toast('Data reset to demo.');
  activateNav('dashboard');
}

// ══════════════════════════════════════════
// ONBOARDING
// ══════════════════════════════════════════
function showOnboarding() {
  const overlay = document.getElementById('onboarding-overlay');
  overlay.classList.remove('hidden');
  renderOnboardingStep(0, {});
}

function renderOnboardingStep(step, collected) {
  const content = document.getElementById('onboarding-content');
  const steps = [
    {
      emoji: '🏗️',
      title: 'Welcome to Life Architect',
      subtitle: 'Design your ideal life — one goal, habit, and reflection at a time. Let\'s get you set up in 3 quick steps.',
      body: `<div class="onboarding-form">
        <div class="form-group">
          <label class="form-label">What should we call you?</label>
          <input class="form-input" id="ob-name" placeholder="Your name" autocomplete="off">
        </div>
      </div>`,
      next: (c) => {
        const name = document.getElementById('ob-name').value.trim() || 'Architect';
        return { ...c, name };
      },
    },
    {
      emoji: '🎯',
      title: 'Pick your first focus area',
      subtitle: 'Which area of your life do you most want to improve right now?',
      body: `<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:4px">
        ${AREAS.map(a => `
          <button type="button" class="btn btn-secondary" id="ob-area-${a.id}"
            style="justify-content:flex-start;gap:10px;padding:12px 14px"
            onclick="document.querySelectorAll('[id^=ob-area-]').forEach(b=>b.classList.remove('btn-primary','btn-secondary'));
                     this.classList.add('btn-primary');
                     window._obArea='${a.id}'">
            ${a.icon} ${a.label}
          </button>`).join('')}
      </div>`,
      next: (c) => ({ ...c, area: window._obArea || 'growth' }),
    },
    {
      emoji: '🔥',
      title: 'Set one keystone habit',
      subtitle: 'A single daily habit can anchor your entire routine. Start with one.',
      body: `<div class="onboarding-form">
        <div class="form-group">
          <label class="form-label">Habit name</label>
          <input class="form-input" id="ob-habit" placeholder="e.g. Morning walk, Read 20 min…">
        </div>
        <div class="form-group">
          <label class="form-label">Pick an icon</label>
          <div style="display:flex;flex-wrap:wrap;gap:6px">
            ${['🧘','📚','🏋️','🚶','💻','🥗','💧','🎵','✍️','🌅'].map(ic =>
              `<button type="button" class="mood-btn" onclick="window._obIcon='${ic}';document.querySelectorAll('.ob-icon-btn').forEach(b=>b.classList.remove('selected'));this.classList.add('selected')" class="mood-btn ob-icon-btn">${ic}</button>`
            ).join('')}
          </div>
        </div>
      </div>`,
      next: (c) => {
        const name = document.getElementById('ob-habit').value.trim();
        return { ...c, habit: name, habitIcon: window._obIcon || '⭐' };
      },
    },
  ];

  const s = steps[step];
  const isLast = step === steps.length - 1;
  const dots = steps.map((_, i) => `<div class="step-dot ${i <= step ? 'active' : ''}"></div>`).join('');

  content.innerHTML = `
    <div class="onboarding-step">
      <span class="onboarding-emoji">${s.emoji}</span>
      <div class="onboarding-title">${s.title}</div>
      <div class="onboarding-subtitle">${s.subtitle}</div>
      ${s.body}
      <div class="onboarding-nav">
        <div class="step-dots">${dots}</div>
        <button class="btn btn-primary" onclick="onboardingNext(${step}, ${JSON.stringify(collected).replace(/"/g,'&quot;')})">
          ${isLast ? '🚀 Let\'s go!' : 'Continue →'}
        </button>
      </div>
    </div>
  `;
}

function onboardingNext(step, collected) {
  const steps = 3;
  const s = [
    () => {
      const name = document.getElementById('ob-name').value.trim() || 'Architect';
      return { ...collected, name };
    },
    () => ({ ...collected, area: window._obArea || 'growth' }),
    () => {
      const habit = document.getElementById('ob-habit').value.trim();
      return { ...collected, habit, habitIcon: window._obIcon || '⭐' };
    },
  ];

  const next = s[step]();

  if (step < steps - 1) {
    renderOnboardingStep(step + 1, next);
    return;
  }

  // Finalize
  const data = db.get();
  if (next.name) {
    data.userName = next.name;
    updateHeader(data);
  }
  if (next.habit) {
    data.habits.unshift({ id: uid(), name: next.habit, icon: next.habitIcon, area: next.area || 'growth', log: {} });
  }
  db.save();
  document.getElementById('onboarding-overlay').classList.add('hidden');
  toast(`Welcome, ${next.name || 'Architect'}! 🎉`);
  activateNav('dashboard');
}

// ── THEME & HEADER HELPERS ──
function updateHeader(data) {
  const name = data.userName || 'Architect';
  document.getElementById('userName').textContent = name;
  document.getElementById('userAvatar').textContent = name.charAt(0).toUpperCase();
}

// ── INIT ──
(function init() {
  // Restore theme
  const savedTheme = localStorage.getItem('la_theme') || 'dark';
  document.documentElement.setAttribute('data-theme', savedTheme);
  document.getElementById('themeToggle').textContent = savedTheme === 'dark' ? '☀' : '🌙';

  // Wire theme toggle button
  document.getElementById('themeToggle').addEventListener('click', () => {
    const cur = document.documentElement.getAttribute('data-theme');
    setTheme(cur === 'dark' ? 'light' : 'dark');
  });

  // Wire settings nav
  document.querySelectorAll('.nav-link').forEach(link => {
    // already wired above — re-adding analytics/settings views to the router
  });

  const data = db.get();
  updateHeader(data);

  // Onboarding for first-time users (no journal, no custom name)
  const isFirstTime = !localStorage.getItem('la_theme') && data.userName === 'Architect' && data.journal.length === 0;
  if (isFirstTime) {
    activateNav('dashboard');
    setTimeout(showOnboarding, 600);
  } else {
    activateNav('dashboard');
  }
})();
