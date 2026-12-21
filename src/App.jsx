import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  LayoutDashboard,
  Calendar,
  Compass,
  BookOpen,
  Wallet,
  HeartPulse,
  Home,
  CheckCircle2,
  Film,
  Target,
  TrendingUp,
  Settings,
  Sparkles,
  Sun,
  Moon,
  Plus,
  Trash2,
  Pencil,
  Play,
  Pause,
  RotateCcw,
  ChevronLeft,
  ChevronRight,
  Check,
  Clock,
  Download,
  Upload,
  Camera,
  X,
  Menu,
} from 'lucide-react';

const STORAGE_KEY = 'meu_planner_v1_state';

const DEFAULT_STATE = {
  profile: {
    name: 'Alana',
    avatar: '', // base64 data URL
    examTitle: 'Concurso TRT / Magistratura',
    examDate: '2027-06-15',
    waterGoalLiters: 2.5,
  },
  darkMode: false,
  activeTab: 'dashboard',
  focusToday: 'Revisar Direito Constitucional e fechar 30 questões.',
  moodToday: 'Bem',
  tasks: [
    { id: 't1', title: 'Revisar resumo de Atos Administrativos', category: 'Estudos', done: false },
    { id: 't2', title: 'Pagar fatura do cartão principal', category: 'Finanças', done: true },
    { id: 't3', title: 'Organizar lista de compras da semana', category: 'Casa', done: false },
  ],
  habits: [
    { id: 'h1', title: 'Ler 15 páginas', category: 'Estudos', done: true },
    { id: 'h2', title: '2L de água antes das 18h', category: 'Saúde', done: true },
    { id: 'h3', title: 'Revisar gastos do dia', category: 'Finanças', done: false },
  ],
  agenda: [
    { id: 'a1', date: new Date().toISOString().slice(0, 10), time: '08:00', title: 'Bloco de Direito Constitucional', tag: 'Estudos' },
    { id: 'a2', date: new Date().toISOString().slice(0, 10), time: '18:30', title: 'Treino / Muay Thai', tag: 'Saúde' },
  ],
  annualGoals: [
    { id: 'g1', title: 'Concluir ciclo básico do edital', quarter: 'Q1–Q2', progress: 65 },
    { id: 'g2', title: 'Reserva de emergência de 6 meses', quarter: 'Q3', progress: 45 },
  ],
  studies: {
    subjects: [
      { id: 's1', name: 'Direito Constitucional', questions: 240, correct: 192 },
      { id: 's2', name: 'Direito Administrativo', questions: 180, correct: 140 },
    ],
  },
  finances: [
    { id: 'f1', desc: 'Salário / Renda', amount: 6500, type: 'income' },
    { id: 'f2', desc: 'Moradia e contas', amount: 2100, type: 'expense' },
    { id: 'f3', desc: 'Mercado', amount: 850, type: 'expense' },
  ],
  health: {
    waterConsumed: 1.5,
    workouts: [
      { id: 'w1', title: 'Treino Costas e Bíceps', date: 'Hoje', done: true },
      { id: 'w2', title: 'Mobilidade + Cardio leve', date: 'Amanhã', done: false },
    ],
  },
  homeItems: [
    { id: 'm1', title: 'Frango / proteína', bought: false },
    { id: 'm2', title: 'Frutas e legumes', bought: true },
    { id: 'm3', title: 'Café e detergente', bought: false },
  ],
  media: [
    { id: 'md1', title: 'Hábitos Atómicos', type: 'Livro', status: 'Lendo' },
    { id: 'md2', title: 'O Poder do Hábito', type: 'Livro', status: 'Concluído' },
  ],
  wheelOfLife: {
    Saúde: 8,
    Carreira: 7,
    Finanças: 7,
    Estudos: 8,
    Lazer: 6,
    Relacionamentos: 7,
  },
  goals: [
    { id: 'mt1', title: 'Manter constância de estudos por 30 dias', target: '30 dias', current: 18 },
    { id: 'mt2', title: 'Ler 12 livros no ano', target: '12', current: 5 },
  ],
  evolutionNotes: [
    { id: 'e1', date: 'Semana 1', note: 'Boa adaptação ao novo cronograma matinal.' },
  ],
};

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    const parsed = JSON.parse(raw);
    return {
      ...DEFAULT_STATE,
      ...parsed,
      profile: { ...DEFAULT_STATE.profile, ...(parsed.profile || {}) },
      health: { ...DEFAULT_STATE.health, ...(parsed.health || {}) },
      studies: { ...DEFAULT_STATE.studies, ...(parsed.studies || {}) },
      wheelOfLife: { ...DEFAULT_STATE.wheelOfLife, ...(parsed.wheelOfLife || {}) },
      // Garante modo claro por defeito se não houver preferência explícita
      darkMode: typeof parsed.darkMode === 'boolean' ? parsed.darkMode : false,
    };
  } catch {
    return DEFAULT_STATE;
  }
}

function Avatar({ name, src, size = 'md', onClick, title = 'Alterar foto de perfil' }) {
  const dims = size === 'sm' ? 'w-9 h-9 text-xs' : size === 'lg' ? 'w-16 h-16 text-lg' : 'w-10 h-10 text-sm';
  const initials = (name || 'U')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0].toUpperCase())
    .join('');

  return (
    <button
      type="button"
      onClick={onClick}
      title={title}
      className={`relative shrink-0 rounded-full overflow-hidden border border-stone-300 dark:border-stone-700 bg-[#6b7f73] text-white font-semibold flex items-center justify-center hover:ring-2 hover:ring-[#6b7f73]/40 transition ${dims}`}
    >
      {src ? (
        <img src={src} alt={`Foto de ${name || 'perfil'}`} className="w-full h-full object-cover" />
      ) : (
        <span>{initials}</span>
      )}
    </button>
  );
}

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Meu painel', icon: LayoutDashboard },
  { id: 'agenda', label: 'Agenda', icon: Calendar },
  { id: 'annual', label: 'Planeamento anual', icon: Compass },
  { id: 'studies', label: 'Estudos', icon: BookOpen },
  { id: 'finances', label: 'Finanças', icon: Wallet },
  { id: 'health', label: 'Saúde e treinos', icon: HeartPulse },
  { id: 'home', label: 'Casa e mercado', icon: Home },
  { id: 'habits', label: 'Hábitos', icon: CheckCircle2 },
  { id: 'media', label: 'Leituras & Filmes', icon: Film },
  { id: 'wheel', label: 'Roda da vida', icon: Target },
  { id: 'goals', label: 'Metas', icon: Sparkles },
  { id: 'evolution', label: 'Minha evolução', icon: TrendingUp },
  { id: 'settings', label: 'Configurações', icon: Settings },
];

export default function App() {
  const [state, setState] = useState(loadState);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskCat, setNewTaskCat] = useState('Estudos');
  const [newHabitTitle, setNewHabitTitle] = useState('');
  const [newAgendaTitle, setNewAgendaTitle] = useState('');
  const [newAgendaTime, setNewAgendaTime] = useState('10:00');
  const [newFinanceDesc, setNewFinanceDesc] = useState('');
  const [newFinanceAmount, setNewFinanceAmount] = useState('');
  const [newFinanceType, setNewFinanceType] = useState('expense');
  const [newHomeItem, setNewHomeItem] = useState('');
  const [newMediaTitle, setNewMediaTitle] = useState('');
  const [newMediaType, setNewMediaType] = useState('Livro');
  const [newNote, setNewNote] = useState('');

  // Pomodoro simples
  const [secondsLeft, setSecondsLeft] = useState(25 * 60);
  const [timerRunning, setTimerRunning] = useState(false);

  const fileInputRef = useRef(null);
  const importInputRef = useRef(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignora quota excedida
    }
  }, [state]);

  useEffect(() => {
    const root = document.documentElement;
    if (state.darkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [state.darkMode]);

  useEffect(() => {
    if (!timerRunning) return;
    const id = setInterval(() => {
      setSecondsLeft((s) => (s > 0 ? s - 1 : 0));
    }, 1000);
    return () => clearInterval(id);
  }, [timerRunning]);

  const daysRemaining = useMemo(() => {
    const target = new Date(`${state.profile.examDate}T00:00:00`);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const diff = Math.ceil((target - today) / (1000 * 60 * 60 * 24));
    return Number.isFinite(diff) ? diff : 0;
  }, [state.profile.examDate]);

  const handleAvatarUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        // Redimensiona para caber confortavelmente no localStorage
        const canvas = document.createElement('canvas');
        const maxSize = 240;
        let { width, height } = img;
        if (width > height) {
          if (width > maxSize) {
            height = (height * maxSize) / width;
            width = maxSize;
          }
        } else if (height > maxSize) {
          width = (width * maxSize) / height;
          height = maxSize;
        }
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);
        const dataUrl = canvas.toDataURL('image/jpeg', 0.85);
        setState((prev) => ({
          ...prev,
          profile: { ...prev.profile, avatar: dataUrl },
        }));
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const removeAvatar = () => {
    setState((prev) => ({
      ...prev,
      profile: { ...prev.profile, avatar: '' },
    }));
  };

  const addTask = (e) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;
    setState((prev) => ({
      ...prev,
      tasks: [
        { id: `t-${Date.now()}`, title: newTaskTitle.trim(), category: newTaskCat, done: false },
        ...prev.tasks,
      ],
    }));
    setNewTaskTitle('');
  };

  const toggleTask = (id) => {
    setState((prev) => ({
      ...prev,
      tasks: prev.tasks.map((t) => (t.id === id ? { ...t, done: !t.done } : t)),
    }));
  };

  const deleteTask = (id) => {
    setState((prev) => ({
      ...prev,
      tasks: prev.tasks.filter((t) => t.id !== id),
    }));
  };

  const toggleHabit = (id) => {
    setState((prev) => ({
      ...prev,
      habits: prev.habits.map((h) => (h.id === id ? { ...h, done: !h.done } : h)),
    }));
  };

  const addHabit = (e) => {
    e.preventDefault();
    if (!newHabitTitle.trim()) return;
    setState((prev) => ({
      ...prev,
      habits: [
        ...prev.habits,
        { id: `h-${Date.now()}`, title: newHabitTitle.trim(), category: 'Geral', done: false },
      ],
    }));
    setNewHabitTitle('');
  };

  const balance = useMemo(() => {
    return state.finances.reduce(
      (acc, item) => (item.type === 'income' ? acc + item.amount : acc - item.amount),
      0
    );
  }, [state.finances]);

  const exportJson = () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `meu-planner-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const importJson = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(reader.result);
        setState({ ...DEFAULT_STATE, ...parsed });
      } catch {
        // ignora ficheiro inválido
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const tasksDoneCount = state.tasks.filter((t) => t.done).length;
  const habitsDoneCount = state.habits.filter((h) => h.done).length;

  return (
    <div className="min-h-screen bg-[#f6f5f2] dark:bg-[#121312] text-stone-800 dark:text-stone-100 flex">
      {/* Input oculto para foto de perfil */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleAvatarUpload}
        className="hidden"
      />
      <input
        ref={importInputRef}
        type="file"
        accept="application/json"
        onChange={importJson}
        className="hidden"
      />

      {/* Sidebar Desktop */}
      <aside className="hidden md:flex w-64 shrink-0 flex-col border-r border-stone-200 dark:border-stone-800 bg-[#fbfaf8] dark:bg-[#171817] p-4 sticky top-0 h-screen">
        <div className="flex items-center justify-between gap-2 pb-5 border-b border-stone-200/80 dark:border-stone-800">
          <div className="flex items-center gap-2.5 min-w-0">
            <Avatar
              name={state.profile.name}
              src={state.profile.avatar}
              size="sm"
              onClick={() => fileInputRef.current?.click()}
            />
            <div className="min-w-0">
              <div className="font-semibold text-sm truncate">Meu Planner</div>
              <div className="text-[11px] text-stone-500 dark:text-stone-400 truncate">
                Organização & leveza
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setState((prev) => ({ ...prev, darkMode: !prev.darkMode }))}
            title={state.darkMode ? 'Mudar para modo claro' : 'Mudar para modo noturno'}
            className="p-2 rounded-lg border border-stone-200 dark:border-stone-700 hover:bg-stone-100 dark:hover:bg-stone-800 transition"
          >
            {state.darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
        </div>

        <nav className="mt-4 space-y-1 overflow-y-auto flex-1 pr-1">
          {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
            const active = state.activeTab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setState((prev) => ({ ...prev, activeTab: id }))}
                className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm transition ${
                  active
                    ? 'bg-[#6b7f73] text-white font-medium'
                    : 'text-stone-600 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800/70'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className="truncate">{label}</span>
              </button>
            );
          })}
        </nav>
      </aside>

      {/* Conteúdo Principal */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Topbar Mobile */}
        <header className="md:hidden sticky top-0 z-30 flex items-center justify-between px-4 py-3 bg-[#fbfaf8]/95 dark:bg-[#171817]/95 backdrop-blur border-b border-stone-200 dark:border-stone-800">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              className="p-2 rounded-lg border border-stone-200 dark:border-stone-700"
            >
              {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
            <Avatar
              name={state.profile.name}
              src={state.profile.avatar}
              size="sm"
              onClick={() => fileInputRef.current?.click()}
            />
            <span className="font-semibold text-sm truncate">Meu Planner</span>
          </div>
          <button
            type="button"
            onClick={() => setState((prev) => ({ ...prev, darkMode: !prev.darkMode }))}
            className="p-2 rounded-lg border border-stone-200 dark:border-stone-700"
          >
            {state.darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
        </header>

        {/* Drawer Mobile */}
        {mobileMenuOpen && (
          <div className="md:hidden border-b border-stone-200 dark:border-stone-800 bg-[#fbfaf8] dark:bg-[#171817] p-3 grid grid-cols-2 gap-1.5">
            {NAV_ITEMS.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                type="button"
                onClick={() => {
                  setState((prev) => ({ ...prev, activeTab: id }));
                  setMobileMenuOpen(false);
                }}
                className={`flex items-center gap-2 px-3 py-2 rounded-lg text-xs text-left ${
                  state.activeTab === id
                    ? 'bg-[#6b7f73] text-white font-medium'
                    : 'hover:bg-stone-100 dark:hover:bg-stone-800'
                }`}
              >
                <Icon className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">{label}</span>
              </button>
            ))}
          </div>
        )}

        <main className="max-w-6xl w-full mx-auto px-4 sm:px-7 py-6 space-y-6">
          {state.activeTab === 'dashboard' && (
            <>
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight">
                    Olá, {state.profile.name}
                  </h1>
                  <p className="text-sm text-stone-500 dark:text-stone-400">
                    O teu panorama essencial de hoje, com foco, hábitos, finanças e prova.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setState((prev) => ({ ...prev, activeTab: 'agenda' }))}
                  className="px-4 py-2 rounded-xl bg-[#6b7f73] text-white text-sm font-medium hover:opacity-95 transition"
                >
                  Abrir Agenda
                </button>
              </div>

              {/* Cards superiores */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="rounded-2xl bg-[#6b7f73] text-white p-5 flex flex-col justify-between">
                  <div className="text-[11px] uppercase tracking-wider opacity-85">
                    Contagem regressiva
                  </div>
                  <div className="my-2">
                    <div className="font-semibold text-base">{state.profile.examTitle}</div>
                    <div className="text-3xl font-bold mt-1">{daysRemaining} dias</div>
                  </div>
                  <div className="text-xs opacity-85">Data: {state.profile.examDate}</div>
                </div>

                <div className="rounded-2xl bg-white dark:bg-[#1a1c1b] border border-stone-200 dark:border-stone-800 p-5">
                  <div className="text-[11px] uppercase tracking-wider text-stone-500 dark:text-stone-400 mb-2">
                    Foco de hoje
                  </div>
                  <textarea
                    value={state.focusToday}
                    onChange={(e) => setState((prev) => ({ ...prev, focusToday: e.target.value }))}
                    rows={3}
                    className="w-full rounded-xl bg-stone-50 dark:bg-stone-900 border border-stone-200 dark:border-stone-700 p-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#6b7f73]/40"
                  />
                </div>

                <div className="rounded-2xl bg-white dark:bg-[#1a1c1b] border border-stone-200 dark:border-stone-800 p-5">
                  <div className="text-[11px] uppercase tracking-wider text-stone-500 dark:text-stone-400 mb-3">
                    Como estás hoje?
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    {['Radiante', 'Bem', 'Neutro', 'Cansada'].map((mood) => {
                      const active = state.moodToday === mood;
                      return (
                        <button
                          key={mood}
                          type="button"
                          onClick={() => setState((prev) => ({ ...prev, moodToday: mood }))}
                          className={`px-3 py-2 rounded-xl text-sm border transition ${
                            active
                              ? 'bg-[#6b7f73] text-white border-[#6b7f73] font-medium'
                              : 'border-stone-200 dark:border-stone-700 hover:bg-stone-50 dark:hover:bg-stone-800'
                          }`}
                        >
                          {mood}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Tarefas e Hábitos */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <section className="rounded-2xl bg-white dark:bg-[#1a1c1b] border border-stone-200 dark:border-stone-800 p-5 space-y-3">
                  <div className="flex items-center justify-between">
                    <h2 className="font-semibold">Tarefas de hoje</h2>
                    <span className="text-xs text-stone-500">
                      {tasksDoneCount}/{state.tasks.length} feitas
                    </span>
                  </div>
                  <form onSubmit={addTask} className="flex gap-2">
                    <input
                      type="text"
                      value={newTaskTitle}
                      onChange={(e) => setNewTaskTitle(e.target.value)}
                      placeholder="Adicionar tarefa rápida..."
                      className="flex-1 rounded-xl bg-stone-50 dark:bg-stone-900 border border-stone-200 dark:border-stone-700 px-3 py-2 text-sm"
                    />
                    <select
                      value={newTaskCat}
                      onChange={(e) => setNewTaskCat(e.target.value)}
                      className="rounded-xl bg-stone-50 dark:bg-stone-900 border border-stone-200 dark:border-stone-700 px-2.5 text-xs"
                    >
                      <option>Estudos</option>
                      <option>Finanças</option>
                      <option>Casa</option>
                      <option>Saúde</option>
                    </select>
                    <button
                      type="submit"
                      className="p-2.5 rounded-xl bg-[#6b7f73] text-white hover:opacity-95"
                      aria-label="Adicionar tarefa"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </form>
                  <div className="space-y-2">
                    {state.tasks.map((task) => (
                      <div
                        key={task.id}
                        className="flex items-center justify-between gap-2 rounded-xl border border-stone-200/80 dark:border-stone-800 px-3 py-2.5"
                      >
                        <button
                          type="button"
                          onClick={() => toggleTask(task.id)}
                          className="flex items-center gap-2.5 text-left flex-1 min-w-0"
                        >
                          <span
                            className={`w-4 h-4 rounded-full border flex items-center justify-center shrink-0 ${
                              task.done
                                ? 'bg-[#6b7f73] border-[#6b7f73] text-white'
                                : 'border-stone-400'
                            }`}
                          >
                            {task.done && <Check className="w-3 h-3" />}
                          </span>
                          <span
                            className={`text-sm truncate ${
                              task.done ? 'line-through text-stone-400' : ''
                            }`}
                          >
                            {task.title}
                          </span>
                        </button>
                        <span className="text-[11px] px-2 py-0.5 rounded-full bg-stone-100 dark:bg-stone-800 text-stone-600 dark:text-stone-300">
                          {task.category}
                        </span>
                        <button
                          type="button"
                          onClick={() => deleteTask(task.id)}
                          className="text-stone-400 hover:text-red-500 p-1"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                </section>

                <section className="rounded-2xl bg-white dark:bg-[#1a1c1b] border border-stone-200 dark:border-stone-800 p-5 space-y-3">
                  <div className="flex items-center justify-between">
                    <h2 className="font-semibold">Hábitos de hoje</h2>
                    <span className="text-xs text-stone-500">
                      {habitsDoneCount}/{state.habits.length} feitos
                    </span>
                  </div>
                  <div className="space-y-2">
                    {state.habits.map((habit) => (
                      <button
                        key={habit.id}
                        type="button"
                        onClick={() => toggleHabit(habit.id)}
                        className="w-full flex items-center justify-between gap-2 rounded-xl border border-stone-200/80 dark:border-stone-800 px-3 py-2.5 text-left hover:bg-stone-50 dark:hover:bg-stone-800/40 transition"
                      >
                        <div>
                          <div
                            className={`text-sm ${
                              habit.done ? 'line-through text-stone-400' : ''
                            }`}
                          >
                            {habit.title}
                          </div>
                          <div className="text-[11px] text-stone-500">{habit.category}</div>
                        </div>
                        <span
                          className={`w-5 h-5 rounded-full border flex items-center justify-center ${
                            habit.done
                              ? 'bg-[#6b7f73] border-[#6b7f73] text-white'
                              : 'border-stone-400'
                          }`}
                        >
                          {habit.done && <Check className="w-3 h-3" />}
                        </span>
                      </button>
                    ))}
                  </div>
                </section>
              </div>

              {/* Atalhos rápidos */}
              <div className="rounded-2xl bg-white dark:bg-[#1a1c1b] border border-stone-200 dark:border-stone-800 p-4 flex flex-wrap items-center justify-between gap-3">
                <span className="font-semibold text-sm">Atalhos rápidos</span>
                <div className="flex flex-wrap gap-2">
                  {[
                    { id: 'studies', label: 'Estudos' },
                    { id: 'finances', label: 'Finanças' },
                    { id: 'health', label: 'Saúde & Treinos' },
                    { id: 'goals', label: `Metas (${state.goals.length})` },
                  ].map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => setState((prev) => ({ ...prev, activeTab: s.id }))}
                      className="px-3 py-1.5 rounded-full text-xs border border-stone-200 dark:border-stone-700 hover:bg-stone-100 dark:hover:bg-stone-800"
                    >
                      {s.label}
                    </button>
                  ))}
                </div>
              </div>
            </>
          )}

          {state.activeTab === 'agenda' && (
            <section className="rounded-2xl bg-white dark:bg-[#1a1c1b] border border-stone-200 dark:border-stone-800 p-5 space-y-4">
              <h2 className="text-xl font-semibold">Agenda</h2>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!newAgendaTitle.trim()) return;
                  setState((prev) => ({
                    ...prev,
                    agenda: [
                      ...prev.agenda,
                      {
                        id: `a-${Date.now()}`,
                        date: new Date().toISOString().slice(0, 10),
                        time: newAgendaTime,
                        title: newAgendaTitle.trim(),
                        tag: 'Geral',
                      },
                    ],
                  }));
                  setNewAgendaTitle('');
                }}
                className="flex flex-wrap gap-2"
              >
                <input
                  type="time"
                  value={newAgendaTime}
                  onChange={(e) => setNewAgendaTime(e.target.value)}
                  className="rounded-xl bg-stone-50 dark:bg-stone-900 border border-stone-200 dark:border-stone-700 px-3 py-2 text-sm"
                />
                <input
                  type="text"
                  value={newAgendaTitle}
                  onChange={(e) => setNewAgendaTitle(e.target.value)}
                  placeholder="Novo compromisso..."
                  className="flex-1 min-w-[200px] rounded-xl bg-stone-50 dark:bg-stone-900 border border-stone-200 dark:border-stone-700 px-3 py-2 text-sm"
                />
                <button className="px-4 py-2 rounded-xl bg-[#6b7f73] text-white text-sm">
                  Adicionar
                </button>
              </form>
              <div className="space-y-2">
                {state.agenda.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between rounded-xl border border-stone-200 dark:border-stone-800 px-4 py-3"
                  >
                    <div>
                      <span className="text-xs font-mono text-[#6b7f73] mr-3">{item.time}</span>
                      <span className="text-sm font-medium">{item.title}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setState((prev) => ({
                          ...prev,
                          agenda: prev.agenda.filter((a) => a.id !== item.id),
                        }))
                      }
                      className="text-stone-400 hover:text-red-500"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </section>
          )}

          {state.activeTab === 'studies' && (
            <section className="rounded-2xl bg-white dark:bg-[#1a1c1b] border border-stone-200 dark:border-stone-800 p-5 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="text-xl font-semibold">Estudos & Pomodoro</h2>
                  <p className="text-sm text-stone-500">Foco por blocos com registo de desempenho.</p>
                </div>
                <div className="flex items-center gap-2 rounded-2xl border border-stone-200 dark:border-stone-700 px-4 py-2">
                  <Clock className="w-4 h-4 text-[#6b7f73]" />
                  <span className="font-mono text-lg font-semibold">
                    {String(Math.floor(secondsLeft / 60)).padStart(2, '0')}:
                    {String(secondsLeft % 60).padStart(2, '0')}
                  </span>
                  <button
                    type="button"
                    onClick={() => setTimerRunning((r) => !r)}
                    className="p-1.5 rounded-lg bg-[#6b7f73] text-white"
                  >
                    {timerRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setTimerRunning(false);
                      setSecondsLeft(25 * 60);
                    }}
                    className="p-1.5 rounded-lg border border-stone-200 dark:border-stone-700"
                  >
                    <RotateCcw className="w-4 h-4" />
                  </button>
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {state.studies.subjects.map((sub) => {
                  const pct = sub.questions ? Math.round((sub.correct / sub.questions) * 100) : 0;
                  return (
                    <div
                      key={sub.id}
                      className="rounded-xl border border-stone-200 dark:border-stone-800 p-4"
                    >
                      <div className="font-semibold">{sub.name}</div>
                      <div className="text-xs text-stone-500 mt-1">
                        {sub.correct}/{sub.questions} acertos ({pct}%)
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {state.activeTab === 'finances' && (
            <section className="rounded-2xl bg-white dark:bg-[#1a1c1b] border border-stone-200 dark:border-stone-800 p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-semibold">Finanças</h2>
                <div className="text-lg font-bold text-[#6b7f73]">
                  Saldo: R$ {balance.toLocaleString('pt-BR')}
                </div>
              </div>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const val = Number(newFinanceAmount);
                  if (!newFinanceDesc.trim() || !Number.isFinite(val) || val <= 0) return;
                  setState((prev) => ({
                    ...prev,
                    finances: [
                      { id: `f-${Date.now()}`, desc: newFinanceDesc.trim(), amount: val, type: newFinanceType },
                      ...prev.finances,
                    ],
                  }));
                  setNewFinanceDesc('');
                  setNewFinanceAmount('');
                }}
                className="flex flex-wrap gap-2"
              >
                <input
                  type="text"
                  value={newFinanceDesc}
                  onChange={(e) => setNewFinanceDesc(e.target.value)}
                  placeholder="Descrição..."
                  className="flex-1 min-w-[180px] rounded-xl bg-stone-50 dark:bg-stone-900 border border-stone-200 dark:border-stone-700 px-3 py-2 text-sm"
                />
                <input
                  type="number"
                  value={newFinanceAmount}
                  onChange={(e) => setNewFinanceAmount(e.target.value)}
                  placeholder="Valor"
                  className="w-32 rounded-xl bg-stone-50 dark:bg-stone-900 border border-stone-200 dark:border-stone-700 px-3 py-2 text-sm"
                />
                <select
                  value={newFinanceType}
                  onChange={(e) => setNewFinanceType(e.target.value)}
                  className="rounded-xl bg-stone-50 dark:bg-stone-900 border border-stone-200 dark:border-stone-700 px-3 py-2 text-sm"
                >
                  <option value="expense">Saída</option>
                  <option value="income">Entrada</option>
                </select>
                <button className="px-4 py-2 rounded-xl bg-[#6b7f73] text-white text-sm">
                  Adicionar
                </button>
              </form>
              <div className="space-y-2">
                {state.finances.map((f) => (
                  <div
                    key={f.id}
                    className="flex items-center justify-between rounded-xl border border-stone-200 dark:border-stone-800 px-4 py-2.5 text-sm"
                  >
                    <span>{f.desc}</span>
                    <span className={f.type === 'income' ? 'text-emerald-600 font-medium' : 'text-rose-600 font-medium'}>
                      {f.type === 'income' ? '+' : '-'} R$ {f.amount.toLocaleString('pt-BR')}
                    </span>
                  </div>
                ))}
              </div>
            </section>
          )}

          {state.activeTab === 'habits' && (
            <section className="rounded-2xl bg-white dark:bg-[#1a1c1b] border border-stone-200 dark:border-stone-800 p-5 space-y-4">
              <h2 className="text-xl font-semibold">Hábitos</h2>
              <form onSubmit={addHabit} className="flex gap-2">
                <input
                  type="text"
                  value={newHabitTitle}
                  onChange={(e) => setNewHabitTitle(e.target.value)}
                  placeholder="Novo hábito diário..."
                  className="flex-1 rounded-xl bg-stone-50 dark:bg-stone-900 border border-stone-200 dark:border-stone-700 px-3 py-2 text-sm"
                />
                <button className="px-4 py-2 rounded-xl bg-[#6b7f73] text-white text-sm">
                  Adicionar
                </button>
              </form>
              <div className="space-y-2">
                {state.habits.map((h) => (
                  <button
                    key={h.id}
                    type="button"
                    onClick={() => toggleHabit(h.id)}
                    className="w-full flex items-center justify-between rounded-xl border border-stone-200 dark:border-stone-800 px-4 py-3 text-left"
                  >
                    <span className={h.done ? 'line-through text-stone-400' : ''}>{h.title}</span>
                    <span className="text-xs text-[#6b7f73] font-medium">
                      {h.done ? 'Concluído' : 'Pendente'}
                    </span>
                  </button>
                ))}
              </div>
            </section>
          )}

          {state.activeTab === 'home' && (
            <section className="rounded-2xl bg-white dark:bg-[#1a1c1b] border border-stone-200 dark:border-stone-800 p-5 space-y-4">
              <h2 className="text-xl font-semibold">Casa e mercado</h2>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!newHomeItem.trim()) return;
                  setState((prev) => ({
                    ...prev,
                    homeItems: [...prev.homeItems, { id: `m-${Date.now()}`, title: newHomeItem.trim(), bought: false }],
                  }));
                  setNewHomeItem('');
                }}
                className="flex gap-2"
              >
                <input
                  type="text"
                  value={newHomeItem}
                  onChange={(e) => setNewHomeItem(e.target.value)}
                  placeholder="Adicionar item de compra..."
                  className="flex-1 rounded-xl bg-stone-50 dark:bg-stone-900 border border-stone-200 dark:border-stone-700 px-3 py-2 text-sm"
                />
                <button className="px-4 py-2 rounded-xl bg-[#6b7f73] text-white text-sm">
                  Adicionar
                </button>
              </form>
              <div className="space-y-2">
                {state.homeItems.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() =>
                      setState((prev) => ({
                        ...prev,
                        homeItems: prev.homeItems.map((m) =>
                          m.id === item.id ? { ...m, bought: !m.bought } : m
                        ),
                      }))
                    }
                    className="w-full flex items-center justify-between rounded-xl border border-stone-200 dark:border-stone-800 px-4 py-2.5 text-sm text-left"
                  >
                    <span className={item.bought ? 'line-through text-stone-400' : ''}>{item.title}</span>
                    <span className="text-xs text-stone-500">{item.bought ? 'Comprado' : 'Falta'}</span>
                  </button>
                ))}
              </div>
            </section>
          )}

          {state.activeTab === 'media' && (
            <section className="rounded-2xl bg-white dark:bg-[#1a1c1b] border border-stone-200 dark:border-stone-800 p-5 space-y-4">
              <h2 className="text-xl font-semibold">Leituras & Filmes</h2>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!newMediaTitle.trim()) return;
                  setState((prev) => ({
                    ...prev,
                    media: [
                      ...prev.media,
                      { id: `md-${Date.now()}`, title: newMediaTitle.trim(), type: newMediaType, status: 'Na fila' },
                    ],
                  }));
                  setNewMediaTitle('');
                }}
                className="flex flex-wrap gap-2"
              >
                <input
                  type="text"
                  value={newMediaTitle}
                  onChange={(e) => setNewMediaTitle(e.target.value)}
                  placeholder="Título..."
                  className="flex-1 min-w-[180px] rounded-xl bg-stone-50 dark:bg-stone-900 border border-stone-200 dark:border-stone-700 px-3 py-2 text-sm"
                />
                <select
                  value={newMediaType}
                  onChange={(e) => setNewMediaType(e.target.value)}
                  className="rounded-xl bg-stone-50 dark:bg-stone-900 border border-stone-200 dark:border-stone-700 px-3 py-2 text-sm"
                >
                  <option>Livro</option>
                  <option>Filme</option>
                  <option>Série</option>
                </select>
                <button className="px-4 py-2 rounded-xl bg-[#6b7f73] text-white text-sm">
                  Adicionar
                </button>
              </form>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {state.media.map((m) => (
                  <div key={m.id} className="rounded-xl border border-stone-200 dark:border-stone-800 p-3.5">
                    <div className="font-medium text-sm">{m.title}</div>
                    <div className="text-xs text-stone-500 mt-0.5">
                      {m.type} · {m.status}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {state.activeTab === 'wheel' && (
            <section className="rounded-2xl bg-white dark:bg-[#1a1c1b] border border-stone-200 dark:border-stone-800 p-5 space-y-4">
              <h2 className="text-xl font-semibold">Roda da vida</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {Object.entries(state.wheelOfLife).map(([area, score]) => (
                  <div key={area} className="rounded-xl border border-stone-200 dark:border-stone-800 p-4">
                    <div className="flex justify-between text-sm font-medium mb-2">
                      <span>{area}</span>
                      <span>{score}/10</span>
                    </div>
                    <input
                      type="range"
                      min={1}
                      max={10}
                      value={score}
                      onChange={(e) =>
                        setState((prev) => ({
                          ...prev,
                          wheelOfLife: { ...prev.wheelOfLife, [area]: Number(e.target.value) },
                        }))
                      }
                      className="w-full accent-[#6b7f73]"
                    />
                  </div>
                ))}
              </div>
            </section>
          )}

          {state.activeTab === 'evolution' && (
            <section className="rounded-2xl bg-white dark:bg-[#1a1c1b] border border-stone-200 dark:border-stone-800 p-5 space-y-4">
              <h2 className="text-xl font-semibold">Minha evolução</h2>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!newNote.trim()) return;
                  setState((prev) => ({
                    ...prev,
                    evolutionNotes: [
                      { id: `e-${Date.now()}`, date: new Date().toLocaleDateString('pt-BR'), note: newNote.trim() },
                      ...prev.evolutionNotes,
                    ],
                  }));
                  setNewNote('');
                }}
                className="flex gap-2"
              >
                <input
                  type="text"
                  value={newNote}
                  onChange={(e) => setNewNote(e.target.value)}
                  placeholder="Regista um avanço ou reflexão..."
                  className="flex-1 rounded-xl bg-stone-50 dark:bg-stone-900 border border-stone-200 dark:border-stone-700 px-3 py-2 text-sm"
                />
                <button className="px-4 py-2 rounded-xl bg-[#6b7f73] text-white text-sm">
                  Guardar
                </button>
              </form>
              <div className="space-y-2">
                {state.evolutionNotes.map((n) => (
                  <div key={n.id} className="rounded-xl border border-stone-200 dark:border-stone-800 p-3.5">
                    <div className="text-xs text-stone-500">{n.date}</div>
                    <div className="text-sm mt-1">{n.note}</div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {(state.activeTab === 'annual' || state.activeTab === 'health' || state.activeTab === 'goals') && (
            <section className="rounded-2xl bg-white dark:bg-[#1a1c1b] border border-stone-200 dark:border-stone-800 p-5 space-y-4">
              <h2 className="text-xl font-semibold">
                {state.activeTab === 'annual'
                  ? 'Planeamento anual'
                  : state.activeTab === 'health'
                  ? 'Saúde e treinos'
                  : 'Metas'}
              </h2>
              {state.activeTab === 'health' && (
                <div className="flex flex-wrap items-center gap-3">
                  <span className="text-sm">
                    Água hoje: <strong>{state.health.waterConsumed}L</strong> / {state.profile.waterGoalLiters}L
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setState((prev) => ({
                        ...prev,
                        health: { ...prev.health, waterConsumed: +(prev.health.waterConsumed + 0.25).toFixed(2) },
                      }))
                    }
                    className="px-3 py-1.5 rounded-xl bg-[#6b7f73] text-white text-xs"
                  >
                    +250 ml
                  </button>
                </div>
              )}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {(state.activeTab === 'annual' ? state.annualGoals : state.goals).map((item) => (
                  <div key={item.id} className="rounded-xl border border-stone-200 dark:border-stone-800 p-4">
                    <div className="font-medium text-sm">{item.title}</div>
                    <div className="text-xs text-stone-500 mt-1">
                      {'progress' in item ? `Progresso: ${item.progress}%` : `${item.current} / ${item.target}`}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {state.activeTab === 'settings' && (
            <section className="rounded-2xl bg-white dark:bg-[#1a1c1b] border border-stone-200 dark:border-stone-800 p-5 space-y-6">
              <div>
                <h2 className="text-xl font-semibold">Configurações & Perfil</h2>
                <p className="text-sm text-stone-500">
                  Personaliza a tua foto de perfil, tema e cópias de segurança.
                </p>
              </div>

              {/* Avatar & Nome */}
              <div className="flex flex-wrap items-center gap-4 pb-5 border-b border-stone-200 dark:border-stone-800">
                <Avatar
                  name={state.profile.name}
                  src={state.profile.avatar}
                  size="lg"
                  onClick={() => fileInputRef.current?.click()}
                />
                <div className="space-y-2">
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#6b7f73] text-white text-xs font-medium"
                    >
                      <Camera className="w-3.5 h-3.5" />
                      {state.profile.avatar ? 'Trocar foto' : 'Enviar foto'}
                    </button>
                    {state.profile.avatar && (
                      <button
                        type="button"
                        onClick={removeAvatar}
                        className="px-3.5 py-2 rounded-xl border border-stone-200 dark:border-stone-700 text-xs"
                      >
                        Remover foto
                      </button>
                    )}
                  </div>
                  <p className="text-[11px] text-stone-500">
                    Guardada localmente no navegador.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <label className="block space-y-1 text-sm">
                  <span className="text-stone-500">Nome</span>
                  <input
                    type="text"
                    value={state.profile.name}
                    onChange={(e) =>
                      setState((prev) => ({ ...prev, profile: { ...prev.profile, name: e.target.value } }))
                    }
                    className="w-full rounded-xl bg-stone-50 dark:bg-stone-900 border border-stone-200 dark:border-stone-700 px-3 py-2"
                  />
                </label>
                <label className="block space-y-1 text-sm">
                  <span className="text-stone-500">Título da prova/meta</span>
                  <input
                    type="text"
                    value={state.profile.examTitle}
                    onChange={(e) =>
                      setState((prev) => ({ ...prev, profile: { ...prev.profile, examTitle: e.target.value } }))
                    }
                    className="w-full rounded-xl bg-stone-50 dark:bg-stone-900 border border-stone-200 dark:border-stone-700 px-3 py-2"
                  />
                </label>
                <label className="block space-y-1 text-sm">
                  <span className="text-stone-500">Data alvo</span>
                  <input
                    type="date"
                    value={state.profile.examDate}
                    onChange={(e) =>
                      setState((prev) => ({ ...prev, profile: { ...prev.profile, examDate: e.target.value } }))
                    }
                    className="w-full rounded-xl bg-stone-50 dark:bg-stone-900 border border-stone-200 dark:border-stone-700 px-3 py-2"
                  />
                </label>
              </div>

              <div className="flex flex-wrap gap-2 pt-2">
                <button
                  type="button"
                  onClick={exportJson}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-stone-200 dark:border-stone-700 text-sm"
                >
                  <Download className="w-4 h-4" />
                  Exportar JSON
                </button>
                <button
                  type="button"
                  onClick={() => importInputRef.current?.click()}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-stone-200 dark:border-stone-700 text-sm"
                >
                  <Upload className="w-4 h-4" />
                  Importar JSON
                </button>
              </div>
            </section>
          )}
        </main>
      </div>
    </div>
  );
}
