import React, { useState, useEffect, useRef } from 'react';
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
  Smile,
  Meh,
  Frown,
  PieChart,
} from 'lucide-react';

const STORAGE_KEY = 'meu_planner_de_vida_v2';

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Meu painel', icon: LayoutDashboard },
  { id: 'agenda', label: 'Agenda', icon: Calendar },
  { id: 'annual', label: 'Planejamento anual', icon: Compass },
  { id: 'studies', label: 'Estudos', icon: BookOpen },
  { id: 'finance', label: 'Finanças', icon: Wallet },
  { id: 'health', label: 'Saúde e treinos', icon: HeartPulse },
  { id: 'house', label: 'Casa e mercado', icon: Home },
  { id: 'habits', label: 'Hábitos', icon: CheckCircle2 },
  { id: 'media', label: 'Leituras & Filmes', icon: Film },
  { id: 'wheel', label: 'Roda da vida', icon: PieChart },
  { id: 'goals', label: 'Metas', icon: Target },
  { id: 'evolution', label: 'Minha evolução', icon: TrendingUp },
  { id: 'settings', label: 'Configurações', icon: Settings },
];

const MOOD_OPTIONS = [
  { id: 'radiante', label: 'Radiante', icon: Sparkles },
  { id: 'bem', label: 'Bem', icon: Smile },
  { id: 'neutro', label: 'Neutro', icon: Meh },
  { id: 'cansada', label: 'Cansada', icon: Frown },
];

function getTodayISO() {
  const now = new Date();
  const offset = now.getTimezoneOffset();
  const local = new Date(now.getTime() - offset * 60000);
  return local.toISOString().split('T')[0];
}

function getDaysUntil(dateISO) {
  if (!dateISO) return null;
  const today = new Date(`${getTodayISO()}T00:00:00`);
  const target = new Date(`${dateISO}T00:00:00`);
  if (Number.isNaN(target.getTime())) return null;
  return Math.ceil((target - today) / (1000 * 60 * 60 * 24));
}

function formatBRL(value) {
  const num = Number(value) || 0;
  return num.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

function uid(prefix = 'id') {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}

const INITIAL_DATA = {
  profile: {
    name: 'Alana',
    avatar: '',
    theme: 'light',
    waterGoal: 2500,
    hevyUrl: 'https://hevy.com',
  },
  examCountdown: {
    name: 'Concurso TRT / Magistratura',
    date: '2027-06-15',
  },
  dailyFocus: 'Revisar Direito Constitucional e fechar 30 questões.',
  moodByDate: {
    [getTodayISO()]: 'bem',
  },
  tasks: [
    { id: 't1', title: 'Revisar resumo de Atos Administrativos', date: getTodayISO(), done: false, tag: 'Estudos' },
    { id: 't2', title: 'Pagar fatura do cartão principal', date: getTodayISO(), done: true, tag: 'Finanças' },
    { id: 't3', title: 'Organizar lista de compras da semana', date: getTodayISO(), done: false, tag: 'Casa' },
  ],
  annualPlan: {
    motto: 'Constância silenciosa constrói resultados extraordinários.',
    projects: [
      { id: 'p1', title: 'Ciclo Completo de Edital', status: 'Em andamento', progress: 62 },
      { id: 'p2', title: 'Reorganização do Quarto & Escritório', status: 'Planejado', progress: 35 },
    ],
  },
  studies: {
    subjects: [
      { id: 's1', name: 'Direito Constitucional', questions: 110, correct: 90, minutes: 320 },
      { id: 's2', name: 'Direito Administrativo', questions: 75, correct: 50, minutes: 310 },
    ],
    exams: [
      {
        id: 'ex1',
        name: 'TRF 1ª Região',
        board: 'FCC',
        date: '2027-06-15',
        stages: [
          { id: 'st1', title: 'Inscrições', date: '2027-02-10', done: true },
          { id: 'st2', title: 'Prova Objetiva', date: '2027-06-15', done: false },
        ],
      },
    ],
  },
  finance: {
    transactions: [
      { id: 'tr1', description: 'Salário / Honorários', category: 'Renda', type: 'income', amount: 7200, date: getTodayISO() },
      { id: 'tr2', description: 'Material de Estudo & Assinatura', category: 'Estudos', type: 'expense', amount: 420, date: getTodayISO() },
      { id: 'tr3', description: 'Supermercado Semanal', category: 'Casa', type: 'expense', amount: 680, date: getTodayISO() },
    ],
  },
  health: {
    workoutsDoneYear: 112,
    workoutsGoalYear: 180,
    waterMl: 1750,
  },
  house: {
    items: [
      { id: 'h1', title: 'Azeite extra virgem', category: 'Mercado', done: false },
      { id: 'h2', title: 'Café em grãos', category: 'Mercado', done: true },
    ],
  },
  habits: {
    list: [
      { id: 'hb1', name: 'Ler 15 páginas', area: 'Estudos', frequency: 'Diário' },
      { id: 'hb2', name: '2L de água antes das 18h', area: 'Saúde', frequency: 'Diário' },
      { id: 'hb3', name: 'Revisar gastos do dia', area: 'Finanças', frequency: 'Semanal' },
    ],
    history: {
      [getTodayISO()]: ['hb1', 'hb2'],
    },
  },
  media: {
    books: [
      { id: 'b1', title: 'Hábitos Atômicos', type: 'Livro', status: 'Lendo' },
      { id: 'b2', title: 'Essencialismo', type: 'Livro', status: 'Lido' },
    ],
  },
  lifeWheel: {
    areas: [
      { name: 'Estudos', value: 8 },
      { name: 'Finanças', value: 7 },
      { name: 'Saúde', value: 8 },
      { name: 'Casa', value: 7 },
      { name: 'Hábitos', value: 8 },
      { name: 'Lazer & Cultura', value: 7 },
    ],
  },
  goals: [
    { id: 'g1', title: 'Questões resolvidas no ano', current: 1420, target: 3000 },
    { id: 'g2', title: 'Parcelas restantes de acordo', current: 6, target: 0 },
  ],
  evolution: {
    victories: [
      { id: 'v1', date: getTodayISO(), text: 'Fechei 80% de acertos em Controle de Constitucionalidade.' },
    ],
  },
};

function sanitizeData(raw) {
  const base = INITIAL_DATA;
  if (!raw || typeof raw !== 'object') return base;
  return {
    ...base,
    ...raw,
    profile: { ...base.profile, ...(raw.profile || {}) },
    examCountdown: { ...base.examCountdown, ...(raw.examCountdown || {}) },
    moodByDate: { ...base.moodByDate, ...(raw.moodByDate || {}) },
    tasks: Array.isArray(raw.tasks) ? raw.tasks : base.tasks,
    annualPlan: { ...base.annualPlan, ...(raw.annualPlan || {}) },
    studies: { ...base.studies, ...(raw.studies || {}) },
    finance: {
      ...base.finance,
      ...(raw.finance || {}),
      transactions: Array.isArray(raw.finance?.transactions) ? raw.finance.transactions : base.finance.transactions,
    },
    health: { ...base.health, ...(raw.health || {}) },
    house: { ...base.house, ...(raw.house || {}) },
    habits: {
      ...base.habits,
      ...(raw.habits || {}),
      list: Array.isArray(raw.habits?.list) ? raw.habits.list : base.habits.list,
      history: raw.habits?.history && typeof raw.habits.history === 'object' ? raw.habits.history : base.habits.history,
    },
    media: { ...base.media, ...(raw.media || {}) },
    lifeWheel: {
      areas: Array.isArray(raw.lifeWheel?.areas) ? raw.lifeWheel.areas : base.lifeWheel.areas,
    },
    goals: Array.isArray(raw.goals) ? raw.goals : base.goals,
    evolution: {
      victories: Array.isArray(raw.evolution?.victories) ? raw.evolution.victories : base.evolution.victories,
    },
  };
}

function Card({ children, className = '' }) {
  return (
    <div
      className={`rounded-3xl border border-[#DECEBF]/70 bg-white/85 p-5 shadow-sm backdrop-blur-sm dark:border-white/10 dark:bg-neutral-900/75 ${className}`}
    >
      {children}
    </div>
  );
}

function SectionTitle({ title, subtitle, right }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-3">
      <div>
        <h2 className="font-serif text-2xl font-semibold tracking-tight text-[#3E3A37] dark:text-[#F4F3F1]">
          {title}
        </h2>
        {subtitle && <p className="text-sm text-[#6E6760] dark:text-neutral-400">{subtitle}</p>}
      </div>
      {right}
    </div>
  );
}

function Avatar({ name, src, size = 'md', onClick, title = 'Alterar foto de perfil' }) {
  const dims = size === 'sm' ? 'h-9 w-9 text-xs' : size === 'lg' ? 'h-16 w-16 text-lg' : 'h-10 w-10 text-sm';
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
      className={`relative flex shrink-0 items-center justify-center overflow-hidden rounded-full border border-[#DECEBF] bg-[#68756D] font-semibold text-white transition hover:ring-2 hover:ring-[#68756D]/40 dark:border-white/15 ${dims}`}
    >
      {src ? (
        <img src={src} alt={`Foto de ${name || 'perfil'}`} className="h-full w-full object-cover" />
      ) : (
        <span>{initials}</span>
      )}
    </button>
  );
}

function DashboardView({ data, updateData, notify, onNavigate }) {
  const today = getTodayISO();
  const daysLeft = getDaysUntil(data.examCountdown?.date);
  const currentMood = data.moodByDate?.[today] || 'bem';
  const todayHabitsDone = data.habits.history?.[today] || [];
  const [quickTask, setQuickTask] = useState('');
  const [editingTaskId, setEditingTaskId] = useState(null);
  const [editingTaskTitle, setEditingTaskTitle] = useState('');

  const toggleHabitToday = (habitId) => {
    updateData((prev) => {
      const current = prev.habits.history?.[today] || [];
      const nextList = current.includes(habitId)
        ? current.filter((id) => id !== habitId)
        : [...current, habitId];
      return {
        ...prev,
        habits: {
          ...prev.habits,
          history: { ...(prev.habits.history || {}), [today]: nextList },
        },
      };
    });
    notify('Hábito de hoje atualizado.');
  };

  const setMoodToday = (moodId) => {
    updateData((prev) => ({
      ...prev,
      moodByDate: { ...(prev.moodByDate || {}), [today]: moodId },
    }));
    notify('Humor do dia salvo.');
  };

  const toggleTask = (taskId) => {
    updateData((prev) => ({
      ...prev,
      tasks: prev.tasks.map((t) => (t.id === taskId ? { ...t, done: !t.done } : t)),
    }));
  };

  const deleteTask = (taskId) => {
    updateData((prev) => ({
      ...prev,
      tasks: prev.tasks.filter((t) => t.id !== taskId),
    }));
    notify('Tarefa excluída.');
  };

  const saveTaskEdit = (taskId) => {
    if (!editingTaskTitle.trim()) return;
    updateData((prev) => ({
      ...prev,
      tasks: prev.tasks.map((t) =>
        t.id === taskId ? { ...t, title: editingTaskTitle.trim() } : t
      ),
    }));
    setEditingTaskId(null);
    setEditingTaskTitle('');
    notify('Tarefa atualizada.');
  };

  const addQuickTask = (e) => {
    e.preventDefault();
    if (!quickTask.trim()) return;
    updateData((prev) => ({
      ...prev,
      tasks: [
        { id: uid('task'), title: quickTask.trim(), date: today, done: false, tag: 'Geral' },
        ...prev.tasks,
      ],
    }));
    setQuickTask('');
    notify('Tarefa adicionada para hoje.');
  };

  return (
    <div className="space-y-6">
      <SectionTitle
        title={`Olá, ${data.profile.name || 'por aqui'}`}
        subtitle="Seu panorama essencial de hoje, com foco, hábitos, finanças e prova."
        right={
          <button
            type="button"
            onClick={() => onNavigate('agenda')}
            className="rounded-2xl bg-[#68756D] px-4 py-2 text-sm font-medium text-white transition hover:opacity-95"
          >
            Abrir Agenda
          </button>
        }
      />

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <Card className="border-none bg-gradient-to-br from-[#68756D] to-[#4E5A53] text-white">
          <p className="text-xs uppercase tracking-widest text-white/80">Contagem regressiva</p>
          <h3 className="mt-1 font-serif text-xl font-semibold">{data.examCountdown?.name || 'Concurso Alvo'}</h3>
          <p className="mt-3 text-4xl font-semibold">
            {daysLeft === null ? '—' : daysLeft >= 0 ? `${daysLeft} dias` : 'Prova realizada'}
          </p>
          <p className="mt-1 text-xs text-white/80">Data: {data.examCountdown?.date || 'Não definida'}</p>
        </Card>

        <Card>
          <p className="text-xs uppercase tracking-widest text-[#8C7A6B]">Foco de hoje</p>
          <textarea
            value={data.dailyFocus || ''}
            onChange={(e) => updateData((prev) => ({ ...prev, dailyFocus: e.target.value }))}
            rows={3}
            className="mt-2 w-full rounded-2xl border border-[#DECEBF] bg-[#F4F3F1]/70 p-3 text-sm text-[#3E3A37] focus:outline-none dark:border-white/10 dark:bg-neutral-800 dark:text-white"
            placeholder="Qual é a prioridade absoluta de hoje?"
          />
        </Card>

        <Card>
          <p className="text-xs uppercase tracking-widest text-[#8C7A6B]">Como você está hoje?</p>
          <div className="mt-3 grid grid-cols-2 gap-2">
            {MOOD_OPTIONS.map((m) => {
              const Icon = m.icon;
              const active = currentMood === m.id;
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setMoodToday(m.id)}
                  className={`flex items-center gap-2 rounded-2xl border px-3 py-2 text-sm font-medium transition ${
                    active
                      ? 'border-[#68756D] bg-[#68756D] text-white'
                      : 'border-[#DECEBF] bg-[#F4F3F1]/60 text-[#3E3A37] dark:border-white/10 dark:bg-neutral-800 dark:text-white'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  {m.label}
                </button>
              );
            })}
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card>
          <div className="flex items-center justify-between">
            <h3 className="font-serif text-lg font-semibold">Tarefas de hoje</h3>
            <span className="text-xs text-[#6E6760]">
              {data.tasks.filter((t) => t.done).length}/{data.tasks.length} feitas
            </span>
          </div>
          <form onSubmit={addQuickTask} className="mt-3 flex gap-2">
            <input
              value={quickTask}
              onChange={(e) => setQuickTask(e.target.value)}
              placeholder="Adicionar tarefa rápida..."
              className="flex-1 rounded-2xl border border-[#DECEBF] bg-[#F4F3F1]/70 px-3 py-1.5 text-sm focus:outline-none dark:border-white/10 dark:bg-neutral-800"
            />
            <button type="submit" className="rounded-2xl bg-[#68756D] px-3 py-1.5 text-white">
              <Plus className="h-4 w-4" />
            </button>
          </form>
          <div className="mt-3 space-y-2">
            {data.tasks.slice(0, 6).map((task) => (
              <div
                key={task.id}
                className="flex w-full items-center justify-between gap-2 rounded-2xl border border-[#DECEBF]/70 bg-white/60 px-4 py-2.5 text-left text-sm dark:border-white/10 dark:bg-neutral-800/60"
              >
                {editingTaskId === task.id ? (
                  <div className="flex flex-1 items-center gap-2">
                    <input
                      value={editingTaskTitle}
                      onChange={(e) => setEditingTaskTitle(e.target.value)}
                      className="flex-1 rounded-xl border border-[#DECEBF] bg-white px-2.5 py-1 text-sm focus:outline-none dark:border-white/10 dark:bg-neutral-900"
                    />
                    <button
                      type="button"
                      onClick={() => saveTaskEdit(task.id)}
                      className="rounded-xl bg-[#68756D] px-3 py-1 text-xs font-medium text-white"
                    >
                      Salvar
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingTaskId(null)}
                      className="rounded-xl border border-[#DECEBF] px-2 py-1 text-xs dark:border-white/10"
                    >
                      Cancelar
                    </button>
                  </div>
                ) : (
                  <>
                    <button type="button" onClick={() => toggleTask(task.id)} className="flex-1 text-left">
                      <span className={task.done ? 'line-through opacity-60' : ''}>{task.title}</span>
                    </button>
                    <span className="rounded-full bg-[#DECEBF]/50 px-2.5 py-0.5 text-xs text-[#3E3A37] dark:bg-white/10 dark:text-white">
                      {task.tag || 'Geral'}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setEditingTaskId(task.id);
                        setEditingTaskTitle(task.title);
                      }}
                      className="rounded-lg p-1 text-[#6E6760] hover:bg-[#DECEBF]/40"
                      title="Editar tarefa"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteTask(task.id)}
                      className="rounded-lg p-1 text-[#B57B66] hover:bg-[#B57B66]/15"
                      title="Excluir tarefa"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </>
                )}
              </div>
            ))}
          </div>
        </Card>

        <Card>
          <div className="flex items-center justify-between">
            <h3 className="font-serif text-lg font-semibold">Hábitos de hoje</h3>
            <span className="text-xs text-[#6E6760]">
              {todayHabitsDone.length}/{(data.habits?.list || []).length} feitos
            </span>
          </div>
          <div className="mt-3 space-y-2">
            {(data.habits?.list || []).map((hb) => {
              const done = todayHabitsDone.includes(hb.id);
              return (
                <button
                  key={hb.id}
                  type="button"
                  onClick={() => toggleHabitToday(hb.id)}
                  className={`flex w-full items-center justify-between rounded-2xl border px-4 py-3 text-left text-sm transition ${
                    done
                      ? 'border-[#68756D] bg-[#68756D]/15 text-[#3E3A37] dark:text-white'
                      : 'border-[#DECEBF]/70 bg-white/60 dark:border-white/10 dark:bg-neutral-800/60'
                  }`}
                >
                  <div>
                    <span className={done ? 'line-through opacity-75' : 'font-medium'}>{hb.name}</span>
                    <p className="text-[11px] opacity-60">{hb.area}</p>
                  </div>
                  <span
                    className={`flex h-5 w-5 items-center justify-center rounded-full border ${
                      done ? 'border-[#68756D] bg-[#68756D] text-white' : 'border-[#DECEBF] dark:border-white/20'
                    }`}
                  >
                    {done && <Check className="h-3 w-3" />}
                  </span>
                </button>
              );
            })}
          </div>
        </Card>
      </div>

      <Card>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-serif text-lg font-semibold">Atalhos rápidos</h3>
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={() => onNavigate('studies')} className="rounded-xl bg-[#68756D]/15 px-3 py-1.5 text-xs font-medium text-[#68756D]">
              Estudos
            </button>
            <button type="button" onClick={() => onNavigate('finance')} className="rounded-xl bg-[#B57B66]/15 px-3 py-1.5 text-xs font-medium text-[#B57B66]">
              Finanças
            </button>
            <button type="button" onClick={() => onNavigate('health')} className="rounded-xl bg-[#A1A79E]/25 px-3 py-1.5 text-xs font-medium text-[#3E3A37] dark:text-white">
              Saúde & Treinos
            </button>
            <button type="button" onClick={() => onNavigate('goals')} className="rounded-xl border border-[#DECEBF] px-3 py-1.5 text-xs font-medium">
              Metas ({data.goals.length})
            </button>
          </div>
        </div>
      </Card>
    </div>
  );
}

function AgendaView({ data, updateData, notify }) {
  const [selectedDate, setSelectedDate] = useState(getTodayISO());
  const [newTask, setNewTask] = useState('');
  const [newTag, setNewTag] = useState('Estudos');
  const [editingTaskId, setEditingTaskId] = useState(null);
  const [editingTaskTitle, setEditingTaskTitle] = useState('');
  const [monthCursor, setMonthCursor] = useState(() => {
    const d = new Date();
    return new Date(d.getFullYear(), d.getMonth(), 1);
  });

  const year = monthCursor.getFullYear();
  const month = monthCursor.getMonth();
  const firstDayWeek = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const monthLabel = monthCursor.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' });
  const dayTasks = (data.tasks || []).filter((t) => t.date === selectedDate);

  const addTask = (e) => {
    e.preventDefault();
    if (!newTask.trim()) return;
    updateData((prev) => ({
      ...prev,
      tasks: [
        { id: uid('task'), title: newTask.trim(), date: selectedDate, done: false, tag: newTag },
        ...(prev.tasks || []),
      ],
    }));
    setNewTask('');
    notify('Tarefa adicionada na data selecionada.');
  };

  const toggleTask = (taskId) => {
    updateData((prev) => ({
      ...prev,
      tasks: (prev.tasks || []).map((t) => (t.id === taskId ? { ...t, done: !t.done } : t)),
    }));
  };

  const deleteTask = (taskId) => {
    updateData((prev) => ({
      ...prev,
      tasks: (prev.tasks || []).filter((t) => t.id !== taskId),
    }));
    notify('Tarefa excluída.');
  };

  const saveTaskEdit = (taskId) => {
    if (!editingTaskTitle.trim()) return;
    updateData((prev) => ({
      ...prev,
      tasks: (prev.tasks || []).map((t) =>
        t.id === taskId ? { ...t, title: editingTaskTitle.trim() } : t
      ),
    }));
    setEditingTaskId(null);
    setEditingTaskTitle('');
    notify('Tarefa atualizada.');
  };

  return (
    <div className="space-y-6">
      <SectionTitle title="Agenda" subtitle="Calendário mensal interativo com tarefas editáveis." />
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <Card className="lg:col-span-5">
          <div className="mb-4 flex items-center justify-between">
            <button type="button" onClick={() => setMonthCursor(new Date(year, month - 1, 1))} className="rounded-xl border border-[#DECEBF] p-1.5 dark:border-white/10">
              <ChevronLeft className="h-4 w-4" />
            </button>
            <h3 className="font-serif text-lg font-semibold capitalize">{monthLabel}</h3>
            <button type="button" onClick={() => setMonthCursor(new Date(year, month + 1, 1))} className="rounded-xl border border-[#DECEBF] p-1.5 dark:border-white/10">
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
          <div className="grid grid-cols-7 gap-1 text-center text-[11px] font-medium opacity-60">
            {['D', 'S', 'T', 'Q', 'Q', 'S', 'S'].map((d, i) => (
              <div key={i} className="py-1">{d}</div>
            ))}
          </div>
          <div className="mt-1 grid grid-cols-7 gap-1">
            {Array.from({ length: firstDayWeek }).map((_, i) => <div key={`empty_${i}`} />)}
            {Array.from({ length: daysInMonth }).map((_, idx) => {
              const day = idx + 1;
              const iso = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
              const isSelected = iso === selectedDate;
              const isToday = iso === getTodayISO();
              return (
                <button
                  key={iso}
                  type="button"
                  onClick={() => setSelectedDate(iso)}
                  className={`flex h-10 items-center justify-center rounded-xl text-sm font-medium transition ${
                    isSelected
                      ? 'bg-[#68756D] text-white'
                      : isToday
                        ? 'border border-[#B57B66] text-[#B57B66]'
                        : 'hover:bg-[#DECEBF]/40 dark:hover:bg-white/10'
                  }`}
                >
                  {day}
                </button>
              );
            })}
          </div>
        </Card>

        <Card className="space-y-4 lg:col-span-7">
          <h3 className="font-serif text-lg font-semibold">Tarefas em {selectedDate}</h3>
          <form onSubmit={addTask} className="flex flex-wrap gap-2">
            <input
              value={newTask}
              onChange={(e) => setNewTask(e.target.value)}
              placeholder="Nova tarefa..."
              className="flex-1 rounded-xl border border-[#DECEBF] bg-[#F4F3F1]/70 px-3 py-2 text-sm dark:border-white/10 dark:bg-neutral-800"
            />
            <select
              value={newTag}
              onChange={(e) => setNewTag(e.target.value)}
              className="rounded-xl border border-[#DECEBF] bg-[#F4F3F1]/70 px-3 py-2 text-sm dark:border-white/10 dark:bg-neutral-800"
            >
              <option>Estudos</option>
              <option>Finanças</option>
              <option>Casa</option>
              <option>Saúde</option>
            </select>
            <button type="submit" className="rounded-xl bg-[#68756D] px-4 py-2 text-sm text-white">Adicionar</button>
          </form>

          <div className="space-y-2">
            {dayTasks.map((t) => (
              <div key={t.id} className="flex w-full items-center justify-between gap-2 rounded-2xl border border-[#DECEBF]/60 px-4 py-2 text-left text-sm dark:border-white/10">
                {editingTaskId === t.id ? (
                  <div className="flex flex-1 items-center gap-2">
                    <input
                      value={editingTaskTitle}
                      onChange={(e) => setEditingTaskTitle(e.target.value)}
                      className="flex-1 rounded-xl border border-[#DECEBF] bg-white px-2.5 py-1 text-sm dark:border-white/10 dark:bg-neutral-900"
                    />
                    <button type="button" onClick={() => saveTaskEdit(t.id)} className="rounded-xl bg-[#68756D] px-3 py-1 text-xs font-medium text-white">Salvar</button>
                    <button type="button" onClick={() => setEditingTaskId(null)} className="rounded-xl border border-[#DECEBF] px-2 py-1 text-xs dark:border-white/10">Cancelar</button>
                  </div>
                ) : (
                  <>
                    <button type="button" onClick={() => toggleTask(t.id)} className="flex-1 text-left">
                      <span className={t.done ? 'line-through opacity-60' : ''}>{t.title}</span>
                    </button>
                    <span className="rounded-full bg-[#DECEBF]/50 px-2.5 py-0.5 text-xs">{t.tag || 'Geral'}</span>
                    <button
                      type="button"
                      onClick={() => { setEditingTaskId(t.id); setEditingTaskTitle(t.title); }}
                      className="rounded-lg p-1 text-[#6E6760] hover:bg-[#DECEBF]/40"
                      title="Editar tarefa"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteTask(t.id)}
                      className="rounded-lg p-1 text-[#B57B66] hover:bg-[#B57B66]/15"
                      title="Excluir tarefa"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </>
                )}
              </div>
            ))}
            {dayTasks.length === 0 && <p className="text-xs opacity-65">Nenhuma tarefa cadastrada para esta data.</p>}
          </div>
        </Card>
      </div>
    </div>
  );
}

function FinanceView({ data, updateData, notify }) {
  const [desc, setDesc] = useState('');
  const [amount, setAmount] = useState('');
  const [type, setType] = useState('expense');
  const [category, setCategory] = useState('Casa');
  const [editingTxId, setEditingTxId] = useState(null);
  const [editingTxDesc, setEditingTxDesc] = useState('');
  const [editingTxAmount, setEditingTxAmount] = useState('');

  const transactions = data.finance?.transactions || [];
  const income = transactions.filter((t) => t.type === 'income').reduce((a, b) => a + Number(b.amount || 0), 0);
  const expense = transactions.filter((t) => t.type === 'expense').reduce((a, b) => a + Number(b.amount || 0), 0);

  const addTx = (e) => {
    e.preventDefault();
    if (!desc.trim() || !amount) return;
    updateData((prev) => ({
      ...prev,
      finance: {
        ...prev.finance,
        transactions: [
          {
            id: uid('tr'),
            description: desc.trim(),
            amount: Number(amount),
            type,
            category,
            date: getTodayISO(),
          },
          ...prev.finance.transactions,
        ],
      },
    }));
    setDesc('');
    setAmount('');
    notify('Lançamento adicionado.');
  };

  const deleteTx = (txId) => {
    updateData((prev) => ({
      ...prev,
      finance: {
        ...prev.finance,
        transactions: prev.finance.transactions.filter((tr) => tr.id !== txId),
      },
    }));
    notify('Lançamento excluído.');
  };

  const saveTxEdit = (txId) => {
    if (!editingTxDesc.trim() || !editingTxAmount) return;
    updateData((prev) => ({
      ...prev,
      finance: {
        ...prev.finance,
        transactions: prev.finance.transactions.map((tr) =>
          tr.id === txId ? { ...tr, description: editingTxDesc.trim(), amount: Number(editingTxAmount) } : tr
        ),
      },
    }));
    setEditingTxId(null);
    notify('Lançamento atualizado.');
  };

  return (
    <div className="space-y-6">
      <SectionTitle title="Finanças" subtitle="Controle de entradas, saídas e saldo com edição completa." />
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <Card><p className="text-xs opacity-65">Entradas</p><p className="mt-1 text-2xl font-semibold text-[#68756D]">{formatBRL(income)}</p></Card>
        <Card><p className="text-xs opacity-65">Saídas</p><p className="mt-1 text-2xl font-semibold text-[#B57B66]">{formatBRL(expense)}</p></Card>
        <Card><p className="text-xs opacity-65">Saldo</p><p className="mt-1 text-2xl font-semibold">{formatBRL(income - expense)}</p></Card>
      </div>

      <Card>
        <form onSubmit={addTx} className="flex flex-wrap gap-2">
          <input value={desc} onChange={(e) => setDesc(e.target.value)} placeholder="Descrição..." className="min-w-[180px] flex-1 rounded-xl border border-[#DECEBF] bg-[#F4F3F1]/70 px-3 py-2 text-sm dark:border-white/10 dark:bg-neutral-800" />
          <input type="number" step="0.01" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="Valor" className="w-32 rounded-xl border border-[#DECEBF] bg-[#F4F3F1]/70 px-3 py-2 text-sm dark:border-white/10 dark:bg-neutral-800" />
          <select value={category} onChange={(e) => setCategory(e.target.value)} className="rounded-xl border border-[#DECEBF] bg-[#F4F3F1]/70 px-3 py-2 text-sm dark:border-white/10 dark:bg-neutral-800">
            <option>Casa</option><option>Estudos</option><option>Saúde</option><option>Renda</option>
          </select>
          <select value={type} onChange={(e) => setType(e.target.value)} className="rounded-xl border border-[#DECEBF] bg-[#F4F3F1]/70 px-3 py-2 text-sm dark:border-white/10 dark:bg-neutral-800">
            <option value="expense">Saída</option><option value="income">Entrada</option>
          </select>
          <button type="submit" className="rounded-xl bg-[#68756D] px-4 py-2 text-sm text-white">Adicionar</button>
        </form>
      </Card>

      <Card className="space-y-3">
        <h3 className="font-serif text-lg font-semibold">Lançamentos</h3>
        <div className="space-y-2">
          {transactions.map((tr) => (
            <div key={tr.id} className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#DECEBF]/60 px-3 py-2 text-sm dark:border-white/10">
              {editingTxId === tr.id ? (
                <div className="flex flex-1 flex-wrap items-center gap-2">
                  <input value={editingTxDesc} onChange={(e) => setEditingTxDesc(e.target.value)} className="min-w-[120px] flex-1 rounded-xl border border-[#DECEBF] bg-white px-2.5 py-1 text-xs dark:border-white/10 dark:bg-neutral-900" />
                  <input type="number" step="0.01" value={editingTxAmount} onChange={(e) => setEditingTxAmount(e.target.value)} className="w-24 rounded-xl border border-[#DECEBF] bg-white px-2.5 py-1 text-xs dark:border-white/10 dark:bg-neutral-900" />
                  <button type="button" onClick={() => saveTxEdit(tr.id)} className="rounded-xl bg-[#68756D] px-2.5 py-1 text-xs text-white">Salvar</button>
                  <button type="button" onClick={() => setEditingTxId(null)} className="rounded-xl border border-[#DECEBF] px-2 py-1 text-xs dark:border-white/10">Cancelar</button>
                </div>
              ) : (
                <>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium">{tr.description}</p>
                    <p className="text-[11px] opacity-60">{tr.category} • {tr.date}</p>
                  </div>
                  <span className={`font-semibold ${tr.type === 'income' ? 'text-[#68756D]' : 'text-[#B57B66]'}`}>
                    {tr.type === 'income' ? '+' : '-'} {formatBRL(tr.amount)}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setEditingTxId(tr.id);
                      setEditingTxDesc(tr.description);
                      setEditingTxAmount(String(tr.amount));
                    }}
                    className="rounded-lg p-1 text-[#6E6760] hover:bg-[#DECEBF]/40"
                    title="Editar lançamento"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteTx(tr.id)}
                    className="rounded-lg p-1 text-[#B57B66] hover:bg-[#B57B66]/15"
                    title="Excluir lançamento"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </>
              )}
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}

function HabitsView({ data, updateData, notify }) {
  const today = getTodayISO();
  const [newHabitName, setNewHabitName] = useState('');
  const [newHabitArea, setNewHabitArea] = useState('Saúde');
  const [editingHabitId, setEditingHabitId] = useState(null);
  const [editingHabitName, setEditingHabitName] = useState('');

  const habits = data.habits?.list || [];
  const doneOnDate = data.habits?.history?.[today] || [];

  const toggleHabit = (habitId) => {
    updateData((prev) => {
      const current = prev.habits.history?.[today] || [];
      const next = current.includes(habitId) ? current.filter((id) => id !== habitId) : [...current, habitId];
      return { ...prev, habits: { ...prev.habits, history: { ...(prev.habits.history || {}), [today]: next } } };
    });
  };

  const addHabit = (e) => {
    e.preventDefault();
    if (!newHabitName.trim()) return;
    updateData((prev) => ({
      ...prev,
      habits: {
        ...prev.habits,
        list: [...(prev.habits?.list || []), { id: uid('hb'), name: newHabitName.trim(), area: newHabitArea, frequency: 'Diário' }],
      },
    }));
    setNewHabitName('');
    notify('Novo hábito cadastrado.');
  };

  const deleteHabit = (habitId) => {
    updateData((prev) => ({
      ...prev,
      habits: { ...prev.habits, list: (prev.habits?.list || []).filter((h) => h.id !== habitId) },
    }));
    notify('Hábito excluído.');
  };

  const saveHabitEdit = (habitId) => {
    if (!editingHabitName.trim()) return;
    updateData((prev) => ({
      ...prev,
      habits: {
        ...prev.habits,
        list: (prev.habits?.list || []).map((h) =>
          h.id === habitId ? { ...h, name: editingHabitName.trim() } : h
        ),
      },
    }));
    setEditingHabitId(null);
    setEditingHabitName('');
    notify('Hábito atualizado.');
  };

  return (
    <div className="space-y-6">
      <SectionTitle title="Hábitos" subtitle="Marque, edite ou exclua seus hábitos diários." />
      <Card>
        <form onSubmit={addHabit} className="flex flex-wrap gap-2">
          <input value={newHabitName} onChange={(e) => setNewHabitName(e.target.value)} placeholder="Novo hábito..." className="flex-1 rounded-xl border border-[#DECEBF] bg-[#F4F3F1]/70 px-3 py-2 text-sm dark:border-white/10 dark:bg-neutral-800" />
          <select value={newHabitArea} onChange={(e) => setNewHabitArea(e.target.value)} className="rounded-xl border border-[#DECEBF] bg-[#F4F3F1]/70 px-3 py-2 text-sm dark:border-white/10 dark:bg-neutral-800">
            <option>Saúde</option><option>Estudos</option><option>Finanças</option><option>Casa</option>
          </select>
          <button type="submit" className="rounded-xl bg-[#68756D] px-4 py-2 text-sm text-white">Adicionar</button>
        </form>
      </Card>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {habits.map((hb) => {
          const done = doneOnDate.includes(hb.id);
          return (
            <Card key={hb.id} className="flex items-center justify-between gap-3">
              {editingHabitId === hb.id ? (
                <div className="flex flex-1 items-center gap-2">
                  <input value={editingHabitName} onChange={(e) => setEditingHabitName(e.target.value)} className="flex-1 rounded-xl border border-[#DECEBF] bg-white px-2.5 py-1 text-sm dark:border-white/10 dark:bg-neutral-900" />
                  <button type="button" onClick={() => saveHabitEdit(hb.id)} className="rounded-xl bg-[#68756D] px-3 py-1 text-xs font-medium text-white">Salvar</button>
                  <button type="button" onClick={() => setEditingHabitId(null)} className="rounded-xl border border-[#DECEBF] px-2 py-1 text-xs dark:border-white/10">Cancelar</button>
                </div>
              ) : (
                <>
                  <div>
                    <h3 className="font-serif text-lg font-semibold">{hb.name}</h3>
                    <p className="text-xs opacity-65">{hb.area} • {hb.frequency}</p>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button type="button" onClick={() => toggleHabit(hb.id)} className={`rounded-2xl px-4 py-2 text-xs font-medium transition ${done ? 'bg-[#68756D] text-white' : 'border border-[#DECEBF] dark:border-white/10'}`}>
                      {done ? 'Feito' : 'Marcar'}
                    </button>
                    <button type="button" onClick={() => { setEditingHabitId(hb.id); setEditingHabitName(hb.name); }} className="rounded-lg p-1.5 text-[#6E6760] hover:bg-[#DECEBF]/40" title="Editar hábito">
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                    <button type="button" onClick={() => deleteHabit(hb.id)} className="rounded-lg p-1.5 text-[#B57B66] hover:bg-[#B57B66]/15" title="Excluir hábito">
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </>
              )}
            </Card>
          );
        })}
      </div>
    </div>
  );
}

function StudiesView({ data, updateData, notify }) {
  const [secondsLeft, setSecondsLeft] = useState(25 * 60);
  const [running, setRunning] = useState(false);
  const [subjectName, setSubjectName] = useState('');

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => setSecondsLeft((s) => (s > 0 ? s - 1 : 0)), 1000);
    return () => clearInterval(id);
  }, [running]);

  const addSubject = (e) => {
    e.preventDefault();
    if (!subjectName.trim()) return;
    updateData((prev) => ({
      ...prev,
      studies: {
        ...prev.studies,
        subjects: [
          ...(prev.studies?.subjects || []),
          { id: uid('sub'), name: subjectName.trim(), questions: 0, correct: 0, minutes: 0 },
        ],
      },
    }));
    setSubjectName('');
    notify('Disciplina adicionada.');
  };

  const deleteSubject = (id) => {
    updateData((prev) => ({
      ...prev,
      studies: {
        ...prev.studies,
        subjects: (prev.studies?.subjects || []).filter((s) => s.id !== id),
      },
    }));
    notify('Disciplina excluída.');
  };

  return (
    <div className="space-y-6">
      <SectionTitle
        title="Estudos"
        subtitle="Pomodoro e desempenho por disciplina."
        right={
          <div className="flex items-center gap-2 rounded-2xl border border-[#DECEBF] bg-white/80 px-4 py-2 dark:border-white/10 dark:bg-neutral-900">
            <Clock className="h-4 w-4 text-[#68756D]" />
            <span className="font-mono text-base font-semibold">
              {String(Math.floor(secondsLeft / 60)).padStart(2, '0')}:{String(secondsLeft % 60).padStart(2, '0')}
            </span>
            <button type="button" onClick={() => setRunning((r) => !r)} className="rounded-lg bg-[#68756D] p-1.5 text-white">
              {running ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
            </button>
            <button type="button" onClick={() => { setRunning(false); setSecondsLeft(25 * 60); }} className="rounded-lg border border-[#DECEBF] p-1.5 dark:border-white/10">
              <RotateCcw className="h-3.5 w-3.5" />
            </button>
          </div>
        }
      />
      <Card>
        <form onSubmit={addSubject} className="flex gap-2">
          <input
            value={subjectName}
            onChange={(e) => setSubjectName(e.target.value)}
            placeholder="Nova disciplina..."
            className="flex-1 rounded-xl border border-[#DECEBF] bg-[#F4F3F1]/70 px-3 py-2 text-sm dark:border-white/10 dark:bg-neutral-800"
          />
          <button type="submit" className="rounded-xl bg-[#68756D] px-4 py-2 text-sm text-white">Adicionar</button>
        </form>
      </Card>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {(data.studies?.subjects || []).map((s) => (
          <Card key={s.id} className="flex items-start justify-between gap-3">
            <div>
              <h3 className="font-serif text-lg font-semibold">{s.name}</h3>
              <p className="mt-1 text-xs opacity-70">{s.correct}/{s.questions} questões • {s.minutes} min</p>
            </div>
            <button
              type="button"
              onClick={() => deleteSubject(s.id)}
              className="rounded-lg p-1.5 text-[#B57B66] hover:bg-[#B57B66]/15"
              title="Excluir disciplina"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </Card>
        ))}
      </div>
    </div>
  );
}

function SimpleSectionView({ title, subtitle, items = [], onAdd, onDelete, onToggle, placeholder = 'Novo item...' }) {
  const [text, setText] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!onAdd || !text.trim()) return;
    onAdd(text.trim());
    setText('');
  };

  return (
    <div className="space-y-6">
      <SectionTitle title={title} subtitle={subtitle} />
      {onAdd && (
        <Card>
          <form onSubmit={handleSubmit} className="flex gap-2">
            <input
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder={placeholder}
              className="flex-1 rounded-xl border border-[#DECEBF] bg-[#F4F3F1]/70 px-3 py-2 text-sm dark:border-white/10 dark:bg-neutral-800"
            />
            <button type="submit" className="rounded-xl bg-[#68756D] px-4 py-2 text-sm text-white">Adicionar</button>
          </form>
        </Card>
      )}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {items.map((item, idx) => {
          const itemKey = item.id || item.name || idx;
          const label = item.title || item.name || item.text || '';
          const meta =
            item.status ||
            item.notes ||
            item.date ||
            (item.value !== undefined ? `${item.value}/10` : '') ||
            (item.target !== undefined ? `${item.current}/${item.target}` : '');

          return (
            <Card key={itemKey} className="flex items-start justify-between gap-3">
              <button
                type="button"
                onClick={() => onToggle && onToggle(item, idx)}
                className="flex-1 text-left"
              >
                <h3 className={`font-serif text-lg font-semibold ${item.done ? 'line-through opacity-60' : ''}`}>
                  {label}
                </h3>
                {meta && <p className="mt-1 text-xs opacity-70">{meta}</p>}
              </button>
              {onDelete && (
                <button
                  type="button"
                  onClick={() => onDelete(item, idx)}
                  className="rounded-lg p-1.5 text-[#B57B66] hover:bg-[#B57B66]/15"
                  title="Excluir item"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              )}
            </Card>
          );
        })}
        {items.length === 0 && (
          <Card className="md:col-span-2">
            <p className="text-sm opacity-65">Nenhum item cadastrado nesta seção.</p>
          </Card>
        )}
      </div>
    </div>
  );
}

function SettingsView({ data, updateData, onTriggerAvatar, onRemoveAvatar, onExport, onImport, onReset }) {
  return (
    <div className="space-y-6">
      <SectionTitle title="Configurações" subtitle="Personalize seu perfil, foto, tema e backups." />
      <Card className="space-y-6">
        <div className="flex flex-wrap items-center gap-4 border-b border-[#DECEBF]/60 pb-5 dark:border-white/10">
          <Avatar name={data.profile.name} src={data.profile.avatar} size="lg" onClick={onTriggerAvatar} />
          <div className="space-y-2">
            <div className="flex flex-wrap gap-2">
              <button type="button" onClick={onTriggerAvatar} className="inline-flex items-center gap-1.5 rounded-xl bg-[#68756D] px-3.5 py-2 text-xs font-medium text-white">
                <Camera className="h-3.5 w-3.5" />
                {data.profile.avatar ? 'Trocar foto' : 'Enviar foto'}
              </button>
              {data.profile.avatar && (
                <button type="button" onClick={onRemoveAvatar} className="rounded-xl border border-[#DECEBF] px-3.5 py-2 text-xs dark:border-white/10">
                  Remover foto
                </button>
              )}
            </div>
            <p className="text-[11px] opacity-65">A foto fica salva localmente no navegador.</p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <label className="block space-y-1 text-sm">
            <span className="opacity-70">Seu nome</span>
            <input
              value={data.profile.name || ''}
              onChange={(e) => updateData((prev) => ({ ...prev, profile: { ...prev.profile, name: e.target.value } }))}
              className="w-full rounded-xl border border-[#DECEBF] bg-[#F4F3F1]/70 px-3 py-2 dark:border-white/10 dark:bg-neutral-800"
            />
          </label>
          <label className="block space-y-1 text-sm">
            <span className="opacity-70">Concurso / Meta</span>
            <input
              value={data.examCountdown?.name || ''}
              onChange={(e) => updateData((prev) => ({ ...prev, examCountdown: { ...prev.examCountdown, name: e.target.value } }))}
              className="w-full rounded-xl border border-[#DECEBF] bg-[#F4F3F1]/70 px-3 py-2 dark:border-white/10 dark:bg-neutral-800"
            />
          </label>
          <label className="block space-y-1 text-sm">
            <span className="opacity-70">Data alvo</span>
            <input
              type="date"
              value={data.examCountdown?.date || ''}
              onChange={(e) => updateData((prev) => ({ ...prev, examCountdown: { ...prev.examCountdown, date: e.target.value } }))}
              className="w-full rounded-xl border border-[#DECEBF] bg-[#F4F3F1]/70 px-3 py-2 dark:border-white/10 dark:bg-neutral-800"
            />
          </label>
        </div>

        <div className="flex flex-wrap gap-2 pt-1">
          <button type="button" onClick={onExport} className="inline-flex items-center gap-1.5 rounded-xl border border-[#DECEBF] px-4 py-2 text-sm dark:border-white/10">
            <Download className="h-4 w-4" /> Exportar JSON
          </button>
          <button type="button" onClick={onImport} className="inline-flex items-center gap-1.5 rounded-xl border border-[#DECEBF] px-4 py-2 text-sm dark:border-white/10">
            <Upload className="h-4 w-4" /> Importar JSON
          </button>
          {onReset && (
            <button type="button" onClick={onReset} className="inline-flex items-center gap-1.5 rounded-xl border border-[#B57B66]/50 px-4 py-2 text-sm text-[#B57B66] hover:bg-[#B57B66]/10">
              <Trash2 className="h-4 w-4" /> Restaurar padrão
            </button>
          )}
        </div>
      </Card>
    </div>
  );
}

export default function App() {
  const [data, setData] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? sanitizeData(JSON.parse(saved)) : INITIAL_DATA;
    } catch {
      return INITIAL_DATA;
    }
  });
  const [activeTab, setActiveTab] = useState('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [toast, setToast] = useState('');
  const avatarInputRef = useRef(null);
  const importInputRef = useRef(null);

  const notify = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 2200);
  };

  const updateData = (updater) => {
    setData((prev) => (typeof updater === 'function' ? updater(prev) : updater));
  };

  const resetAllData = () => {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignora erro de armazenamento
    }
    setData(INITIAL_DATA);
    setActiveTab('dashboard');
    notify('Dados restaurados para o padrão.');
  };

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch {
      // ignora erro de armazenamento
    }
  }, [data]);

  useEffect(() => {
    const isDark = data.profile?.theme === 'dark';
    document.documentElement.classList.toggle('dark', isDark);
  }, [data.profile?.theme]);

  const toggleTheme = () => {
    updateData((prev) => ({
      ...prev,
      profile: { ...prev.profile, theme: prev.profile?.theme === 'dark' ? 'light' : 'dark' },
    }));
  };

  const handleAvatarUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const max = 240;
        let { width, height } = img;
        if (width > height && width > max) {
          height = (height * max) / width;
          width = max;
        } else if (height >= width && height > max) {
          width = (width * max) / height;
          height = max;
        }
        canvas.width = width;
        canvas.height = height;
        canvas.getContext('2d').drawImage(img, 0, 0, width, height);
        updateData((prev) => ({
          ...prev,
          profile: { ...prev.profile, avatar: canvas.toDataURL('image/jpeg', 0.85) },
        }));
        notify('Foto de perfil atualizada.');
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const removeAvatar = () => {
    updateData((prev) => ({ ...prev, profile: { ...prev.profile, avatar: '' } }));
    notify('Foto removida.');
  };

  const exportJson = () => {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `meu-planner-backup-${getTodayISO()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const importJson = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        setData(sanitizeData(JSON.parse(reader.result)));
        notify('Backup importado.');
      } catch {
        notify('Arquivo JSON inválido.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div className="flex min-h-screen bg-[#F4F3F1] text-[#3E3A37] dark:bg-neutral-950 dark:text-[#F4F3F1]">
      <input ref={avatarInputRef} type="file" accept="image/*" onChange={handleAvatarUpload} className="hidden" />
      <input ref={importInputRef} type="file" accept="application/json" onChange={importJson} className="hidden" />

      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col border-r border-[#DECEBF]/70 bg-white/80 p-4 backdrop-blur-sm dark:border-white/10 dark:bg-neutral-900/90 md:flex">
        <div className="flex items-center justify-between gap-2 border-b border-[#DECEBF]/60 pb-4 dark:border-white/10">
          <div className="flex min-w-0 items-center gap-2.5">
            <Avatar name={data.profile.name} src={data.profile.avatar} size="sm" onClick={() => avatarInputRef.current?.click()} />
            <div className="min-w-0">
              <div className="truncate font-serif text-base font-semibold">Meu Planner</div>
              <div className="truncate text-[11px] opacity-65">Organização & leveza</div>
            </div>
          </div>
          <button type="button" onClick={toggleTheme} className="rounded-xl border border-[#DECEBF] p-2 dark:border-white/10" title="Alternar tema">
            {data.profile.theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
        </div>

        <nav className="mt-4 flex-1 space-y-1 overflow-y-auto pr-1">
          {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
            const active = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setActiveTab(id)}
                className={`flex w-full items-center gap-2.5 rounded-2xl px-3 py-2 text-sm transition ${
                  active
                    ? 'bg-[#68756D] font-medium text-white'
                    : 'text-[#6E6760] hover:bg-[#DECEBF]/35 dark:text-neutral-300 dark:hover:bg-white/10'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span className="truncate">{label}</span>
              </button>
            );
          })}
        </nav>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-[#DECEBF]/70 bg-white/90 px-4 py-3 backdrop-blur dark:border-white/10 dark:bg-neutral-900/90 md:hidden">
          <div className="flex items-center gap-2.5">
            <button type="button" onClick={() => setMobileMenuOpen((v) => !v)} className="rounded-xl border border-[#DECEBF] p-2 dark:border-white/10">
              {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
            <Avatar name={data.profile.name} src={data.profile.avatar} size="sm" onClick={() => avatarInputRef.current?.click()} />
            <span className="font-serif text-base font-semibold">Meu Planner</span>
          </div>
          <button type="button" onClick={toggleTheme} className="rounded-xl border border-[#DECEBF] p-2 dark:border-white/10">
            {data.profile.theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
        </header>

        {mobileMenuOpen && (
          <div className="grid grid-cols-2 gap-1.5 border-b border-[#DECEBF]/70 bg-white p-3 dark:border-white/10 dark:bg-neutral-900 md:hidden">
            {NAV_ITEMS.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                type="button"
                onClick={() => { setActiveTab(id); setMobileMenuOpen(false); }}
                className={`flex items-center gap-2 rounded-xl px-3 py-2 text-xs ${
                  activeTab === id ? 'bg-[#68756D] text-white' : 'hover:bg-[#DECEBF]/30 dark:hover:bg-white/10'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span className="truncate">{label}</span>
              </button>
            ))}
          </div>
        )}

        <main className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-7">
          {activeTab === 'dashboard' && <DashboardView data={data} updateData={updateData} notify={notify} onNavigate={setActiveTab} />}
          {activeTab === 'agenda' && <AgendaView data={data} updateData={updateData} notify={notify} />}
          {activeTab === 'studies' && <StudiesView data={data} updateData={updateData} notify={notify} />}
          {activeTab === 'finance' && <FinanceView data={data} updateData={updateData} notify={notify} />}
          {activeTab === 'habits' && <HabitsView data={data} updateData={updateData} notify={notify} />}
          {activeTab === 'annual' && (
            <SimpleSectionView
              title="Planejamento anual"
              subtitle={data.annualPlan?.motto}
              items={data.annualPlan?.projects || []}
              placeholder="Novo projeto anual..."
              onAdd={(title) => {
                updateData((prev) => ({
                  ...prev,
                  annualPlan: {
                    ...prev.annualPlan,
                    projects: [...(prev.annualPlan?.projects || []), { id: uid('p'), title, status: 'Planejado', progress: 0 }],
                  },
                }));
                notify('Projeto adicionado.');
              }}
              onDelete={(item) => {
                updateData((prev) => ({
                  ...prev,
                  annualPlan: {
                    ...prev.annualPlan,
                    projects: (prev.annualPlan?.projects || []).filter((p) => p.id !== item.id),
                  },
                }));
                notify('Projeto excluído.');
              }}
            />
          )}
          {activeTab === 'health' && (
            <SimpleSectionView
              title="Saúde e treinos"
              subtitle={`Água: ${data.health?.waterMl || 0}ml / ${data.profile?.waterGoal || 2500}ml`}
              items={[{ id: 'workouts_summary', title: 'Treinos no ano', status: `${data.health?.workoutsDoneYear || 0}/${data.health?.workoutsGoalYear || 180}` }]}
              onDelete={() => {
                updateData((prev) => ({
                  ...prev,
                  health: { ...prev.health, workoutsDoneYear: 0, waterMl: 0 },
                }));
                notify('Registros de saúde zerados.');
              }}
            />
          )}
          {activeTab === 'house' && (
            <SimpleSectionView
              title="Casa e mercado"
              subtitle="Lista de compras e tarefas domésticas."
              items={data.house?.items || []}
              placeholder="Novo item de casa ou mercado..."
              onAdd={(title) => {
                updateData((prev) => ({
                  ...prev,
                  house: {
                    ...prev.house,
                    items: [...(prev.house?.items || []), { id: uid('h'), title, category: 'Mercado', done: false }],
                  },
                }));
                notify('Item adicionado.');
              }}
              onToggle={(item) => {
                updateData((prev) => ({
                  ...prev,
                  house: {
                    ...prev.house,
                    items: (prev.house?.items || []).map((h) => (h.id === item.id ? { ...h, done: !h.done } : h)),
                  },
                }));
              }}
              onDelete={(item) => {
                updateData((prev) => ({
                  ...prev,
                  house: {
                    ...prev.house,
                    items: (prev.house?.items || []).filter((h) => h.id !== item.id),
                  },
                }));
                notify('Item excluído.');
              }}
            />
          )}
          {activeTab === 'media' && (
            <SimpleSectionView
              title="Leituras & Filmes"
              subtitle="Livros e filmes salvos."
              items={data.media?.books || []}
              placeholder="Novo livro ou filme..."
              onAdd={(title) => {
                updateData((prev) => ({
                  ...prev,
                  media: {
                    ...prev.media,
                    books: [...(prev.media?.books || []), { id: uid('b'), title, type: 'Livro', status: 'Na fila' }],
                  },
                }));
                notify('Título adicionado.');
              }}
              onDelete={(item) => {
                updateData((prev) => ({
                  ...prev,
                  media: {
                    ...prev.media,
                    books: (prev.media?.books || []).filter((b) => b.id !== item.id),
                  },
                }));
                notify('Título excluído.');
              }}
            />
          )}
          {activeTab === 'wheel' && (
            <SimpleSectionView
              title="Roda da vida"
              subtitle="Avaliação das áreas."
              items={data.lifeWheel?.areas || []}
              placeholder="Nova área..."
              onAdd={(name) => {
                updateData((prev) => ({
                  ...prev,
                  lifeWheel: {
                    areas: [...(prev.lifeWheel?.areas || []), { name, value: 5 }],
                  },
                }));
                notify('Área adicionada.');
              }}
              onDelete={(item) => {
                updateData((prev) => ({
                  ...prev,
                  lifeWheel: {
                    areas: (prev.lifeWheel?.areas || []).filter((a) => a.name !== item.name),
                  },
                }));
                notify('Área excluída.');
              }}
            />
          )}
          {activeTab === 'goals' && (
            <SimpleSectionView
              title="Metas"
              subtitle="Acompanhamento anual."
              items={data.goals || []}
              placeholder="Nova meta..."
              onAdd={(title) => {
                updateData((prev) => ({
                  ...prev,
                  goals: [...(prev.goals || []), { id: uid('g'), title, current: 0, target: 100 }],
                }));
                notify('Meta adicionada.');
              }}
              onDelete={(item) => {
                updateData((prev) => ({
                  ...prev,
                  goals: (prev.goals || []).filter((g) => g.id !== item.id),
                }));
                notify('Meta excluída.');
              }}
            />
          )}
          {activeTab === 'evolution' && (
            <SimpleSectionView
              title="Minha evolução"
              subtitle="Vitórias e avanços."
              items={data.evolution?.victories || []}
              placeholder="Nova vitória ou avanço..."
              onAdd={(text) => {
                updateData((prev) => ({
                  ...prev,
                  evolution: {
                    victories: [{ id: uid('v'), date: getTodayISO(), text }, ...(prev.evolution?.victories || [])],
                  },
                }));
                notify('Vitória registrada.');
              }}
              onDelete={(item) => {
                updateData((prev) => ({
                  ...prev,
                  evolution: {
                    victories: (prev.evolution?.victories || []).filter((v) => v.id !== item.id),
                  },
                }));
                notify('Registro excluído.');
              }}
            />
          )}
          {activeTab === 'settings' && (
            <SettingsView
              data={data}
              updateData={updateData}
              onTriggerAvatar={() => avatarInputRef.current?.click()}
              onRemoveAvatar={removeAvatar}
              onExport={exportJson}
              onImport={() => importInputRef.current?.click()}
              onReset={resetAllData}
            />
          )}
        </main>
      </div>

      {toast && (
        <div className="fixed bottom-5 right-5 z-50 rounded-2xl bg-[#3E3A37] px-4 py-2.5 text-xs font-medium text-white shadow-lg dark:bg-[#68756D]">
          {toast}
        </div>
      )}
    </div>
  );
}
