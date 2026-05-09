// ── DATA LAYER ──
const DB_KEY = 'life_architect_v1';

const AREAS = [
  { id: 'health',        label: 'Health',        icon: '🏃', color: 'var(--green)',  cls: 'area-health' },
  { id: 'career',        label: 'Career',        icon: '💼', color: 'var(--accent)', cls: 'area-career' },
  { id: 'finance',       label: 'Finance',       icon: '💰', color: 'var(--amber)',  cls: 'area-finance' },
  { id: 'relationships', label: 'Relationships', icon: '❤️', color: 'var(--pink)',   cls: 'area-relationships' },
  { id: 'growth',        label: 'Growth',        icon: '🌱', color: 'var(--cyan)',   cls: 'area-growth' },
  { id: 'creativity',    label: 'Creativity',    icon: '🎨', color: 'var(--red)',    cls: 'area-creativity' },
];

const MOODS = ['😄','😊','😐','😔','😤','🤩','😰','🥳'];

const SEED_DATA = {
  userName: 'Architect',
  goals: [
    {
      id: 'g1', area: 'health', title: 'Run a 5K', progress: 40,
      description: 'Build up to running a 5K without stopping by end of year.',
      deadline: '2026-12-31',
      milestones: [
        { id: 'm1', text: 'Run 1 km without stopping', done: true },
        { id: 'm2', text: 'Complete a 3 km run', done: true },
        { id: 'm3', text: 'Run 5 km with short breaks', done: false },
        { id: 'm4', text: 'Complete full 5K non-stop', done: false },
      ]
    },
    {
      id: 'g2', area: 'career', title: 'Ship a side project', progress: 65,
      description: 'Launch a product that solves a real problem and gets 100 users.',
      deadline: '2026-09-01',
      milestones: [
        { id: 'm5', text: 'Define the problem and audience', done: true },
        { id: 'm6', text: 'Build MVP in 30 days', done: true },
        { id: 'm7', text: 'Get first 10 users', done: false },
        { id: 'm8', text: 'Reach 100 active users', done: false },
      ]
    },
    {
      id: 'g3', area: 'finance', title: 'Build 6-month emergency fund', progress: 30,
      description: 'Save enough to cover 6 months of expenses in a liquid account.',
      deadline: '2026-12-31',
      milestones: [
        { id: 'm9', text: 'Open dedicated savings account', done: true },
        { id: 'm10', text: 'Save 1 month of expenses', done: false },
        { id: 'm11', text: 'Reach 3 months saved', done: false },
        { id: 'm12', text: 'Complete 6-month fund', done: false },
      ]
    },
  ],
  habits: [
    { id: 'h1', name: 'Morning meditation', icon: '🧘', area: 'growth',   log: {} },
    { id: 'h2', name: 'Read 30 minutes',    icon: '📚', area: 'growth',   log: {} },
    { id: 'h3', name: 'Exercise',           icon: '🏋️', area: 'health',   log: {} },
    { id: 'h4', name: 'No junk food',       icon: '🥗', area: 'health',   log: {} },
    { id: 'h5', name: 'Work on project',    icon: '💻', area: 'career',   log: {} },
  ],
  journal: [],
  vision: {
    health:        { score: 6, note: 'Working on consistency with workouts and sleep.' },
    career:        { score: 7, note: 'Feeling momentum. Need to stay focused on ship dates.' },
    finance:       { score: 5, note: 'Saving is improving but still volatile month to month.' },
    relationships: { score: 8, note: 'Strong connections. Scheduling regular check-ins.' },
    growth:        { score: 7, note: 'Reading daily, journaling consistently.' },
    creativity:    { score: 4, note: 'Neglected this area. Start a small creative project.' },
  },
};

const db = (() => {
  function load() {
    try {
      const raw = localStorage.getItem(DB_KEY);
      if (raw) return JSON.parse(raw);
    } catch {}
    return JSON.parse(JSON.stringify(SEED_DATA));
  }
  function save(data) {
    localStorage.setItem(DB_KEY, JSON.stringify(data));
  }
  let _data = load();
  return {
    get: () => _data,
    save: () => save(_data),
    reset: () => { _data = JSON.parse(JSON.stringify(SEED_DATA)); save(_data); return _data; },
  };
})();

function todayKey() {
  return new Date().toISOString().slice(0, 10);
}

function formatDate(iso) {
  if (!iso) return '';
  const d = new Date(iso + 'T00:00:00');
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

function daysUntil(iso) {
  if (!iso) return null;
  const diff = new Date(iso + 'T00:00:00') - new Date();
  return Math.ceil(diff / 86400000);
}

function getArea(id) { return AREAS.find(a => a.id === id) || AREAS[0]; }

function calcStreak(log) {
  let streak = 0;
  let d = new Date();
  while (true) {
    const key = d.toISOString().slice(0, 10);
    if (!log[key]) break;
    streak++;
    d.setDate(d.getDate() - 1);
  }
  return streak;
}

function uid() { return Math.random().toString(36).slice(2, 9); }
