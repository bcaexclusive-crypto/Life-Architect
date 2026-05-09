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

// ── INIT ──
(function init() {
  const data = db.get();
  const name = data.userName || 'Architect';
  document.getElementById('userName').textContent = name;
  document.getElementById('userAvatar').textContent = name.charAt(0).toUpperCase();
  activateNav('dashboard');
})();
