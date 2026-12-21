import React, { useState, useEffect, useMemo } from 'react';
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
  Award,
  Clock,
  Cloud,
  CloudOff,
  Download,
  Upload,
  Smile,
  Meh,
  Frown,
  Heart,
  Star,
  PieChart,
  ExternalLink,
  X,
} from 'lucide-react';

const STORAGE_KEY = 'meu_planner_de_vida_v2';
const CLOUD_SYNC_KEY = 'meu_planner_cloud_sync_v2';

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

const WEEK_DAYS = ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom'];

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
    name: 'Marina',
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
    affirmation: 'Eu honro meu tempo, cuido do meu corpo e avanço todos os dias.',
    objectives: [
      'Aprovação na 1ª fase do concurso alvo',
      'Consolidar reserva de emergência e investir todo mês',
      'Manter 180 treinos no ano com saúde menstrual monitorada',
      'Ler 12 livros completos com anotações',
      'Deixar os 5 ambientes da casa funcionais e acolhedores',
    ],
    projects: [
      { id: 'p1', title: 'Ciclo Completo de Edital', status: 'Em andamento', progress: 62 },
      { id: 'p2', title: 'Reorganização do Quarto & Escritório', status: 'Planejado', progress: 35 },
    ],
    reflection: 'Este ano foco em profundidade, menos dispersão e mais cuidado.',
  },
  studies: {
    subjects: [
      {
        id: 's1',
        name: 'Direito Constitucional',
        color: '#68756D',
        minutes: 420,
        topics: [
          { id: 'tp1', name: 'Controle de Constitucionalidade', questions: 60, correct: 48, minutes: 180 },
          { id: 'tp2', name: 'Direitos e Garantias Fundamentais', questions: 50, correct: 42, minutes: 140 },
        ],
      },
      {
        id: 's2',
        name: 'Direito Administrativo',
        color: '#B57B66',
        minutes: 310,
        topics: [
          { id: 'tp3', name: 'Atos Administrativos', questions: 40, correct: 29, minutes: 160 },
          { id: 'tp4', name: 'Licitações (Lei 14.133)', questions: 35, correct: 21, minutes: 150 },
        ],
      },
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
          { id: 'st3', title: 'Prova Discursiva', date: '2027-08-22', done: false },
        ],
      },
      {
        id: 'ex2',
        name: 'PGM Capital',
        board: 'FGV',
        date: '2027-09-12',
        stages: [
          { id: 'st4', title: 'Publicação do Edital', date: '2027-04-05', done: true },
          { id: 'st5', title: 'Prova Objetiva', date: '2027-09-12', done: false },
        ],
      },
    ],
    summaries: [
      {
        id: 'sum1',
        title: 'Cláusulas Pétreas e Limites ao Poder Reformador',
        subject: 'Direito Constitucional',
        content: 'Art. 60, § 4º: forma federativa, voto direto/secreto/universal/periódico, separação dos Poderes e direitos/garantias individuais.',
      },
    ],
    errors: [
      {
        id: 'err1',
        subject: 'Direito Administrativo',
        topic: 'Atos Administrativos',
        question: 'A autoexecutoriedade está presente em todos os atos administrativos?',
        reason: 'Não; exige previsão legal ou situação de urgência.',
        reviewed: false,
      },
    ],
    simulations: [
      { id: 'sim1', title: 'Simulado Geral #01', score: 78, total: 100, essayScore: 8.5, date: '2026-12-10' },
    ],
  },
  finance: {
    accounts: [
      { id: 'acc1', name: 'Conta Principal', type: 'Conta Corrente', balance: 4850 },
      { id: 'acc2', name: 'Cartão Rosé', type: 'Cartão de Crédito', balance: -1240, limit: 6000 },
    ],
    transactions: [
      { id: 'tr1', description: 'Salário / Honorários', category: 'Renda', type: 'income', amount: 7200, date: getTodayISO(), status: 'Recebido' },
      { id: 'tr2', description: 'Material de Estudo & Assinatura', category: 'Estudos', type: 'expense', amount: 420, date: getTodayISO(), status: 'Pago' },
      { id: 'tr3', description: 'Supermercado Semanal', category: 'Casa', type: 'expense', amount: 680, date: getTodayISO(), status: 'Pago' },
      { id: 'tr4', description: 'Academia & Pilates', category: 'Saúde', type: 'expense', amount: 290, date: getTodayISO(), status: 'Pendente' },
    ],
    debts: [
      { id: 'd1', title: 'Acordo Parcelamento Antigo', total: 2400, paid: 1200, installments: '6/12' },
    ],
    investments: [
      { id: 'inv1', name: 'Tesouro Selic 2029', category: 'Renda Fixa', amount: 14500, yieldPct: 10.8 },
      { id: 'inv2', name: 'ETF IVVB11', category: 'Exterior', amount: 5200, yieldPct: 14.2 },
    ],
  },
  health: {
    workoutsDoneYear: 112,
    workoutsGoalYear: 180,
    waterMl: 1750,
    sleepHours: 7.5,
    cycle: {
      lastPeriodStart: '2026-12-12',
      cycleLength: 28,
      periodLength: 5,
    },
    workouts: [
      {
        id: 'w1',
        title: 'Treino A — Inferiores & Glúteos',
        duration: '55 min',
        exercises: [
          { id: 'e1', name: 'Agachamento Livre', sets: '4x10', done: true },
          { id: 'e2', name: 'Stiff com Halteres', sets: '3x12', done: false },
        ],
      },
      {
        id: 'w2',
        title: 'Treino B — Superiores & Core',
        duration: '45 min',
        exercises: [
          { id: 'e3', name: 'Remada Curvada', sets: '4x12', done: false },
        ],
      },
      {
        id: 'w3',
        title: 'Mobilidade & Cardio Leve',
        duration: '30 min',
        exercises: [
          { id: 'e4', name: 'Caminhada Inclinação', sets: '25 min', done: false },
        ],
      },
      {
        id: 'w4',
        title: 'Pilates Solo',
        duration: '40 min',
        exercises: [
          { id: 'e5', name: 'Alongamento Cadeia Posterior', sets: '3x45s', done: false },
        ],
      },
      {
        id: 'w5',
        title: 'Full Body Express',
        duration: '35 min',
        exercises: [
          { id: 'e6', name: 'Agachamento + Desenvolvimento', sets: '3x12', done: false },
        ],
      },
    ],
  },
  house: {
    items: [
      { id: 'h1', title: 'Azeite extra virgem', category: 'Mercado', done: false },
      { id: 'h2', title: 'Café em grãos', category: 'Mercado', done: true },
      { id: 'h3', title: 'Trocar lençóis do quarto', category: 'Casa', done: false },
    ],
    rooms: [
      { id: 'rm1', name: 'Quarto', progress: 75, notes: 'Cortina de linho e abajur quente' },
      { id: 'rm2', name: 'Escritório', progress: 60, notes: 'Organizador de cabos e luminária' },
      { id: 'rm3', name: 'Cozinha', progress: 85, notes: 'Potes herméticos concluídos' },
      { id: 'rm4', name: 'Sala', progress: 50, notes: 'Almofadas terracota' },
      { id: 'rm5', name: 'Banheiro', progress: 70, notes: 'Tapete antiderrapante e difusor' },
    ],
    wishes: [
      { id: 'ws1', title: 'Luminária Articulada', price: 249, url: 'https://example.com', image: '' },
    ],
  },
  habits: {
    quote: 'Pequenos hábitos repetidos com carinho constroem uma vida leve.',
    list: [
      { id: 'hb1', name: 'Ler 15 páginas', area: 'Estudos', frequency: 'Diário', targetDays: 7, week: [true, true, true, false, false, false, false] },
      { id: 'hb2', name: '2L de água antes das 18h', area: 'Saúde', frequency: 'Diário', targetDays: 7, week: [true, true, false, false, false, false, false] },
      { id: 'hb3', name: 'Revisar gastos do dia', area: 'Finanças', frequency: 'Semanal', targetDays: 5, week: [true, false, true, false, false, false, false] },
    ],
    history: {
      [getTodayISO()]: ['hb1', 'hb2'],
    },
  },
  media: {
    booksGoalYear: 12,
    quotes: [
      'A disciplina é a ponte entre metas e realizações.',
      'Ler devagar também é avançar.',
    ],
    books: [
      {
        id: 'b1',
        title: 'Hábitos Atômicos',
        author: 'James Clear',
        genre: 'Desenvolvimento',
        status: 'Lendo',
        currentPage: 180,
        totalPages: 320,
        rating: 5,
        favorite: true,
        cover: '',
      },
      {
        id: 'b2',
        title: 'Essencialismo',
        author: 'Greg McKeown',
        genre: 'Produtividade',
        status: 'Lido',
        currentPage: 272,
        totalPages: 272,
        rating: 5,
        favorite: true,
        cover: '',
      },
    ],
    movies: [
      {
        id: 'm1',
        title: 'A Chegada',
        director: 'Denis Villeneuve',
        platform: 'Streaming',
        status: 'Assistidos',
        rating: 5,
        loved: true,
        poster: '',
      },
      {
        id: 'm2',
        title: 'Que Horas Eu Te Pego?',
        director: 'Comédia',
        platform: 'Cinema',
        status: 'Quero ver',
        rating: 4,
        loved: false,
        poster: '',
      },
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
      { name: 'Relacionamentos', value: 8 },
      { name: 'Propósito', value: 9 },
    ],
  },
  goals: [
    { id: 'g1', title: 'Questões resolvidas no ano', current: 1420, target: 3000, mode: 'up', habitId: 'hb1' },
    { id: 'g2', title: 'Parcelas restantes de acordo', current: 6, target: 0, mode: 'down', habitId: 'hb3' },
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
    annualPlan: {
      ...base.annualPlan,
      ...(raw.annualPlan || {}),
      objectives: Array.isArray(raw.annualPlan?.objectives) ? raw.annualPlan.objectives : base.annualPlan.objectives,
      projects: Array.isArray(raw.annualPlan?.projects) ? raw.annualPlan.projects : base.annualPlan.projects,
    },
    studies: {
      ...base.studies,
      ...(raw.studies || {}),
      subjects: Array.isArray(raw.studies?.subjects) ? raw.studies.subjects : base.studies.subjects,
      exams: Array.isArray(raw.studies?.exams) ? raw.studies.exams : base.studies.exams,
      summaries: Array.isArray(raw.studies?.summaries) ? raw.studies.summaries : base.studies.summaries,
      errors: Array.isArray(raw.studies?.errors) ? raw.studies.errors : base.studies.errors,
      simulations: Array.isArray(raw.studies?.simulations) ? raw.studies.simulations : base.studies.simulations,
    },
    finance: {
      ...base.finance,
      ...(raw.finance || {}),
      accounts: Array.isArray(raw.finance?.accounts) ? raw.finance.accounts : base.finance.accounts,
      transactions: Array.isArray(raw.finance?.transactions) ? raw.finance.transactions : base.finance.transactions,
      debts: Array.isArray(raw.finance?.debts) ? raw.finance.debts : base.finance.debts,
      investments: Array.isArray(raw.finance?.investments) ? raw.finance.investments : base.finance.investments,
    },
    health: {
      ...base.health,
      ...(raw.health || {}),
      cycle: { ...base.health.cycle, ...(raw.health?.cycle || {}) },
      workouts: Array.isArray(raw.health?.workouts) ? raw.health.workouts : base.health.workouts,
    },
    house: {
      ...base.house,
      ...(raw.house || {}),
      items: Array.isArray(raw.house?.items) ? raw.house.items : base.house.items,
      rooms: Array.isArray(raw.house?.rooms) ? raw.house.rooms : base.house.rooms,
      wishes: Array.isArray(raw.house?.wishes) ? raw.house.wishes : base.house.wishes,
    },
    habits: {
      ...base.habits,
      ...(raw.habits || {}),
      list: Array.isArray(raw.habits?.list) ? raw.habits.list : base.habits.list,
      history: raw.habits?.history && typeof raw.habits.history === 'object' ? raw.habits.history : base.habits.history,
    },
    media: {
      ...base.media,
      ...(raw.media || {}),
      quotes: Array.isArray(raw.media?.quotes) ? raw.media.quotes : base.media.quotes,
      books: Array.isArray(raw.media?.books) ? raw.media.books : base.media.books,
      movies: Array.isArray(raw.media?.movies) ? raw.media.movies : base.media.movies,
    },
    lifeWheel: {
      areas: Array.isArray(raw.lifeWheel?.areas) ? raw.lifeWheel.areas : base.lifeWheel.areas,
    },
    goals: Array.isArray(raw.goals) ? raw.goals : base.goals,
    evolution: {
      victories: Array.isArray(raw.evolution?.victories) ? raw.evolution.victories : base.evolution.victories,
    },
  };
}

class PageErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }
  static getDerivedStateFromError(error) {
    return { hasError: true, errorMessage: error?.message || 'Erro inesperado na seção.' };
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="rounded-3xl border border-[#B57B66]/40 bg-white/90 p-6 text-[#3E3A37] dark:bg-neutral-900 dark:text-[#F4F3F1]">
          <h3 className="font-serif text-xl font-semibold text-[#B57B66]">Não foi possível exibir esta seção</h3>
          <p className="mt-1 text-sm opacity-80">{this.state.errorMessage}</p>
          <button
            type="button"
            onClick={() => this.setState({ hasError: false, errorMessage: '' })}
            className="mt-4 rounded-xl bg-[#68756D] px-4 py-2 text-sm font-medium text-white"
          >
            Tentar novamente
          </button>
        </div>
      );
    }
    return this.props.children;
  }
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

function DashboardView({ data, updateData, notify, onNavigate }) {
  const today = getTodayISO();
  const daysLeft = getDaysUntil(data.examCountdown?.date);
  const currentMood = data.moodByDate?.[today] || 'bem';
  const todayHabitsDone = data.habits.history?.[today] || [];
  const [quickTask, setQuickTask] = useState('');

  const balance = useMemo(() => {
    const income = data.finance.transactions
      .filter((t) => t.type === 'income')
      .reduce((acc, t) => acc + Number(t.amount || 0), 0);
    const expense = data.finance.transactions
      .filter((t) => t.type === 'expense')
      .reduce((acc, t) => acc + Number(t.amount || 0), 0);
    return income - expense;
  }, [data.finance.transactions]);

  const toggleHabitToday = (habitId) => {
    updateData((prev) => {
      const current = prev.habits.history?.[today] || [];
      const exists = current.includes(habitId);
      const nextList = exists ? current.filter((id) => id !== habitId) : [...current, habitId];
      return {
        ...prev,
        habits: {
          ...prev.habits,
          history: {
            ...(prev.habits.history || {}),
            [today]: nextList,
          },
        },
      };
    });
    notify('Hábito de hoje atualizado.');
  };

  const setMoodToday = (moodId) => {
    updateData((prev) => ({
      ...prev,
      moodByDate: {
        ...(prev.moodByDate || {}),
        [today]: moodId,
      },
    }));
    notify('Humor do dia salvo.');
  };

  const toggleTask = (taskId) => {
    updateData((prev) => ({
      ...prev,
      tasks: prev.tasks.map((t) => (t.id === taskId ? { ...t, done: !t.done } : t)),
    }));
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

  const addWater = (ml) => {
    updateData((prev) => ({
      ...prev,
      health: {
        ...prev.health,
        waterMl: Math.max(0, (prev.health.waterMl || 0) + ml),
      },
    }));
    notify(`+${ml}ml de água registrados.`);
  };

  const waterPct = Math.min(100, Math.round(((data.health.waterMl || 0) / (data.profile.waterGoal || 2500)) * 100));
  const workoutPct = Math.min(100, Math.round(((data.health.workoutsDoneYear || 0) / (data.health.workoutsGoalYear || 180)) * 100));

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
            {data.tasks.slice(0, 5).map((task) => (
              <button
                key={task.id}
                type="button"
                onClick={() => toggleTask(task.id)}
                className="flex w-full items-center justify-between rounded-2xl border border-[#DECEBF]/70 bg-white/60 px-4 py-3 text-left text-sm dark:border-white/10 dark:bg-neutral-800/60"
              >
                <span className={task.done ? 'line-through opacity-60' : ''}>{task.title}</span>
                <span className="rounded-full bg-[#DECEBF]/50 px-2.5 py-0.5 text-xs text-[#3E3A37] dark:bg-white/10 dark:text-white">
                  {task.tag || 'Geral'}
                </span>
              </button>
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
            {(data.habits?.list || []).length === 0 && (
              <p className="text-xs opacity-65">Nenhum hábito cadastrado ainda.</p>
            )}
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
  const habitsDoneOnDay = data.habits?.history?.[selectedDate] || [];

  const examStagesOnDay = (data.studies?.exams || []).flatMap((ex) =>
    (ex.stages || [])
      .filter((st) => st.date === selectedDate)
      .map((st) => ({ id: `${ex.id}_${st.id}`, exam: ex.name, title: st.title, done: st.done }))
  );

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

  const toggleHabitOnDay = (habitId) => {
    updateData((prev) => {
      const current = prev.habits?.history?.[selectedDate] || [];
      const next = current.includes(habitId) ? current.filter((id) => id !== habitId) : [...current, habitId];
      return {
        ...prev,
        habits: {
          ...prev.habits,
          history: { ...(prev.habits?.history || {}), [selectedDate]: next },
        },
      };
    });
  };

  return (
    <div className="space-y-6">
      <SectionTitle
        title="Agenda"
        subtitle="Calendário mensal interativo integrado com tarefas, etapas de concursos e hábitos do dia."
      />

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <Card className="lg:col-span-5">
          <div className="mb-4 flex items-center justify-between">
            <button
              type="button"
              onClick={() => setMonthCursor(new Date(year, month - 1, 1))}
              className="rounded-xl border border-[#DECEBF] p-1.5 dark:border-white/10"
              aria-label="Mês anterior"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <h3 className="font-serif text-lg font-semibold capitalize">{monthLabel}</h3>
            <button
              type="button"
              onClick={() => setMonthCursor(new Date(year, month + 1, 1))}
              className="rounded-xl border border-[#DECEBF] p-1.5 dark:border-white/10"
              aria-label="Próximo mês"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>

          <div className="grid grid-cols-7 gap-1 text-center text-[11px] font-medium opacity-60">
            {['D', 'S', 'T', 'Q', 'Q', 'S', 'S'].map((d, i) => (
              <div key={i} className="py-1">{d}</div>
            ))}
          </div>

          <div className="mt-1 grid grid-cols-7 gap-1">
            {Array.from({ length: firstDayWeek }).map((_, i) => (
              <div key={`empty_${i}`} />
            ))}
            {Array.from({ length: daysInMonth }).map((_, idx) => {
              const day = idx + 1;
              const iso = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
              const isSelected = iso === selectedDate;
              const isToday = iso === getTodayISO();
              const hasTasks = (data.tasks || []).some((t) => t.date === iso);
              return (
                <button
                  key={iso}
                  type="button"
                  onClick={() => setSelectedDate(iso)}
                  className={`relative flex h-10 flex-col items-center justify-center rounded-xl text-sm font-medium transition ${
                    isSelected
                      ? 'bg-[#68756D] text-white'
                      : isToday
                        ? 'border border-[#B57B66] text-[#B57B66]'
                        : 'hover:bg-[#DECEBF]/40 dark:hover:bg-white/10'
                  }`}
                >
                  <span>{day}</span>
                  {hasTasks && (
                    <span
                      className={`h-1 w-1 rounded-full ${isSelected ? 'bg-white' : 'bg-[#B57B66]'}`}
                    />
                  )}
                </button>
              );
            })}
          </div>
        </Card>

        <div className="space-y-4 lg:col-span-7">
          <Card className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-serif text-lg font-semibold">Tarefas de {selectedDate}</h3>
              <span className="text-xs opacity-65">
                {dayTasks.filter((t) => t.done).length}/{dayTasks.length} concluídas
              </span>
            </div>

            <form onSubmit={addTask} className="flex flex-wrap gap-2">
              <input
                value={newTask}
                onChange={(e) => setNewTask(e.target.value)}
                placeholder="Adicionar tarefa nesta data..."
                className="flex-1 rounded-2xl border border-[#DECEBF] px-3.5 py-2 text-sm dark:border-white/10 dark:bg-neutral-800"
              />
              <select
                value={newTag}
                onChange={(e) => setNewTag(e.target.value)}
                className="rounded-2xl border border-[#DECEBF] px-3 py-2 text-sm dark:border-white/10 dark:bg-neutral-800"
              >
                <option>Estudos</option>
                <option>Finanças</option>
                <option>Casa</option>
                <option>Saúde</option>
                <option>Geral</option>
              </select>
              <button type="submit" className="rounded-2xl bg-[#68756D] px-4 py-2 text-sm font-medium text-white">
                Adicionar
              </button>
            </form>

            <div className="space-y-2">
              {dayTasks.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => toggleTask(t.id)}
                  className="flex w-full items-center justify-between rounded-2xl border border-[#DECEBF]/60 px-4 py-2.5 text-left text-sm dark:border-white/10"
                >
                  <span className={t.done ? 'line-through opacity-60' : ''}>{t.title}</span>
                  <span className="rounded-full bg-[#DECEBF]/50 px-2.5 py-0.5 text-xs">{t.tag || 'Geral'}</span>
                </button>
              ))}
              {dayTasks.length === 0 && (
                <p className="text-xs opacity-65">Nenhuma tarefa cadastrada para esta data.</p>
              )}
            </div>
          </Card>

          <Card className="space-y-3">
            <h3 className="font-serif text-lg font-semibold">Hábitos em {selectedDate}</h3>
            <div className="space-y-2">
              {(data.habits?.list || []).map((hb) => {
                const done = habitsDoneOnDay.includes(hb.id);
                return (
                  <button
                    key={hb.id}
                    type="button"
                    onClick={() => toggleHabitOnDay(hb.id)}
                    className={`flex w-full items-center justify-between rounded-2xl border px-4 py-2.5 text-sm transition ${
                      done
                        ? 'border-[#68756D] bg-[#68756D]/15 text-[#3E3A37] dark:text-white'
                        : 'border-[#DECEBF]/60 dark:border-white/10'
                    }`}
                  >
                    <span>{hb.name}</span>
                    {done && <Check className="h-4 w-4 text-[#68756D]" />}
                  </button>
                );
              })}
            </div>
          </Card>

          {examStagesOnDay.length > 0 && (
            <Card className="space-y-2">
              <h3 className="font-serif text-lg font-semibold">Etapas de concurso nesta data</h3>
              {examStagesOnDay.map((st) => (
                <div key={st.id} className="flex items-center justify-between rounded-2xl bg-[#B57B66]/10 px-4 py-2 text-sm">
                  <span>{st.exam} — {st.title}</span>
                  <span className="text-xs font-medium text-[#B57B66]">{st.done ? 'Concluída' : 'Agendada'}</span>
                </div>
              ))}
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}

function StudiesView({ data, updateData, notify }) {
  const [subTab, setSubTab] = useState('subjects');
  const [openSubjectId, setOpenSubjectId] = useState(null);
  const [newSubjectName, setNewSubjectName] = useState('');
  const [newTopicName, setNewTopicName] = useState('');

  const [pomoDuration, setPomoDuration] = useState(25);
  const [pomoSecondsLeft, setPomoSecondsLeft] = useState(25 * 60);
  const [pomoRunning, setPomoRunning] = useState(false);
  const [pomoSubjectId, setPomoSubjectId] = useState(() => data.studies?.subjects?.[0]?.id || '');

  const [newExamName, setNewExamName] = useState('');
  const [newExamBoard, setNewExamBoard] = useState('');
  const [newExamDate, setNewExamDate] = useState('');

  const [newSumTitle, setNewSumTitle] = useState('');
  const [newSumSubject, setNewSumSubject] = useState('');
  const [newSumContent, setNewSumContent] = useState('');
  const [editingSumId, setEditingSumId] = useState(null);

  const [newErrSubject, setNewErrSubject] = useState('');
  const [newErrTopic, setNewErrTopic] = useState('');
  const [newErrQuestion, setNewErrQuestion] = useState('');
  const [newErrReason, setNewErrReason] = useState('');

  const subjects = data.studies?.subjects || [];
  const exams = data.studies?.exams || [];
  const summaries = data.studies?.summaries || [];
  const errors = data.studies?.errors || [];

  const totalMinutesStudied = useMemo(
    () => subjects.reduce((acc, s) => acc + (Number(s.minutes) || 0), 0),
    [subjects]
  );
  const studiedHours = Math.floor(totalMinutesStudied / 60);
  const studiedMins = totalMinutesStudied % 60;

  useEffect(() => {
    if (!pomoRunning) return;
    const timer = window.setInterval(() => {
      setPomoSecondsLeft((prev) => {
        if (prev <= 1) {
          setPomoRunning(false);
          notify('Pomodoro concluído! Salve os minutos estudados.');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [pomoRunning, notify]);

  const setPomoPreset = (mins) => {
    setPomoRunning(false);
    setPomoDuration(mins);
    setPomoSecondsLeft(mins * 60);
  };

  const logStudyMinutes = (minutesToAdd) => {
    const targetId = pomoSubjectId || subjects[0]?.id;
    if (!targetId || minutesToAdd <= 0) return;
    updateData((prev) => ({
      ...prev,
      studies: {
        ...prev.studies,
        subjects: prev.studies.subjects.map((s) =>
          s.id === targetId ? { ...s, minutes: (Number(s.minutes) || 0) + minutesToAdd } : s
        ),
      },
    }));
    notify(`+${minutesToAdd} min registrados em tempo estudado.`);
  };

  const pomoDisplay = `${String(Math.floor(pomoSecondsLeft / 60)).padStart(2, '0')}:${String(pomoSecondsLeft % 60).padStart(2, '0')}`;

  const addSubject = (e) => {
    e.preventDefault();
    if (!newSubjectName.trim()) return;
    updateData((prev) => ({
      ...prev,
      studies: {
        ...prev.studies,
        subjects: [
          ...prev.studies.subjects,
          { id: uid('s'), name: newSubjectName.trim(), color: '#68756D', minutes: 0, topics: [] },
        ],
      },
    }));
    setNewSubjectName('');
    notify('Disciplina adicionada.');
  };

  const addTopic = (subjectId) => {
    if (!newTopicName.trim()) return;
    updateData((prev) => ({
      ...prev,
      studies: {
        ...prev.studies,
        subjects: prev.studies.subjects.map((s) =>
          s.id === subjectId
            ? {
                ...s,
                topics: [
                  ...(s.topics || []),
                  { id: uid('tp'), name: newTopicName.trim(), questions: 0, correct: 0, minutes: 0 },
                ],
              }
            : s
        ),
      },
    }));
    setNewTopicName('');
    notify('Tópico adicionado.');
  };

  const addExam = (e) => {
    e.preventDefault();
    if (!newExamName.trim()) return;
    updateData((prev) => ({
      ...prev,
      studies: {
        ...prev.studies,
        exams: [
          ...prev.studies.exams,
          {
            id: uid('ex'),
            name: newExamName.trim(),
            board: newExamBoard.trim() || 'Banca',
            date: newExamDate || getTodayISO(),
            stages: [],
          },
        ],
      },
    }));
    setNewExamName('');
    setNewExamBoard('');
    setNewExamDate('');
    notify('Concurso cadastrado.');
  };

  const saveSummary = (e) => {
    e.preventDefault();
    if (!newSumTitle.trim()) return;
    if (editingSumId) {
      updateData((prev) => ({
        ...prev,
        studies: {
          ...prev.studies,
          summaries: prev.studies.summaries.map((s) =>
            s.id === editingSumId
              ? { ...s, title: newSumTitle.trim(), subject: newSumSubject.trim() || 'Geral', content: newSumContent }
              : s
          ),
        },
      }));
      setEditingSumId(null);
      notify('Resumo atualizado.');
    } else {
      updateData((prev) => ({
        ...prev,
        studies: {
          ...prev.studies,
          summaries: [
            {
              id: uid('sum'),
              title: newSumTitle.trim(),
              subject: newSumSubject.trim() || 'Geral',
              content: newSumContent,
            },
            ...prev.studies.summaries,
          ],
        },
      }));
      notify('Resumo adicionado.');
    }
    setNewSumTitle('');
    setNewSumSubject('');
    setNewSumContent('');
  };

  const addError = (e) => {
    e.preventDefault();
    if (!newErrQuestion.trim()) return;
    updateData((prev) => ({
      ...prev,
      studies: {
        ...prev.studies,
        errors: [
          {
            id: uid('err'),
            subject: newErrSubject.trim() || 'Geral',
            topic: newErrTopic.trim() || 'Tópico',
            question: newErrQuestion.trim(),
            reason: newErrReason.trim(),
            reviewed: false,
          },
          ...prev.studies.errors,
        ],
      },
    }));
    setNewErrSubject('');
    setNewErrTopic('');
    setNewErrQuestion('');
    setNewErrReason('');
    notify('Questão errada cadastrada.');
  };

  return (
    <div className="space-y-6">
      <SectionTitle title="Estudos" subtitle="Disciplinas, concursos em cards, resumos editáveis e caderno de erros." />

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <Card className="flex flex-col justify-between border-none bg-gradient-to-br from-[#68756D] to-[#4E5A53] text-white">
          <div className="flex items-center justify-between">
            <p className="text-xs uppercase tracking-widest text-white/80">Tempo estudado</p>
            <Clock className="h-4 w-4 text-white/80" />
          </div>
          <p className="mt-2 text-4xl font-semibold">
            {studiedHours}h {String(studiedMins).padStart(2, '0')}min
          </p>
          <p className="mt-1 text-xs text-white/80">
            Total acumulado: {totalMinutesStudied} minutos em {subjects.length} disciplina(s).
          </p>
        </Card>

        <Card className="space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs uppercase tracking-widest text-[#8C7A6B]">Pomodoro</p>
              <p className="font-serif text-3xl font-semibold tabular-nums text-[#3E3A37] dark:text-white">
                {pomoDisplay}
              </p>
            </div>
            <div className="flex gap-1.5">
              {[25, 50].map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setPomoPreset(m)}
                  className={`rounded-xl px-2.5 py-1 text-xs font-medium ${
                    pomoDuration === m
                      ? 'bg-[#68756D] text-white'
                      : 'border border-[#DECEBF] dark:border-white/10'
                  }`}
                >
                  {m}m
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={pomoSubjectId || subjects[0]?.id || ''}
              onChange={(e) => setPomoSubjectId(e.target.value)}
              className="flex-1 rounded-xl border border-[#DECEBF] bg-[#F4F3F1]/70 px-3 py-1.5 text-xs dark:border-white/10 dark:bg-neutral-800"
            >
              {subjects.map((s) => (
                <option key={s.id} value={s.id}>{s.name}</option>
              ))}
            </select>
            <button
              type="button"
              onClick={() => setPomoRunning((r) => !r)}
              className="flex items-center gap-1 rounded-xl bg-[#68756D] px-3 py-1.5 text-xs font-medium text-white"
            >
              {pomoRunning ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
              {pomoRunning ? 'Pausar' : 'Iniciar'}
            </button>
            <button
              type="button"
              onClick={() => setPomoPreset(pomoDuration)}
              className="rounded-xl border border-[#DECEBF] p-1.5 dark:border-white/10"
              aria-label="Reiniciar Pomodoro"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => logStudyMinutes(pomoDuration)}
              className="rounded-xl bg-[#B57B66] px-3 py-1.5 text-xs font-medium text-white"
            >
              +{pomoDuration} min
            </button>
          </div>
        </Card>
      </div>

      <div className="flex flex-wrap gap-2">
        {[
          { id: 'subjects', label: 'Disciplinas' },
          { id: 'exams', label: 'Concursos' },
          { id: 'summaries', label: 'Resumos' },
          { id: 'errors', label: 'Caderno de erros' },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setSubTab(t.id)}
            className={`rounded-2xl px-4 py-2 text-sm font-medium transition ${
              subTab === t.id
                ? 'bg-[#68756D] text-white'
                : 'border border-[#DECEBF] bg-white/80 dark:border-white/10 dark:bg-neutral-900'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {subTab === 'subjects' && (
        <div className="space-y-4">
          <Card>
            <form onSubmit={addSubject} className="flex gap-2">
              <input
                value={newSubjectName}
                onChange={(e) => setNewSubjectName(e.target.value)}
                placeholder="Nova disciplina..."
                className="flex-1 rounded-2xl border border-[#DECEBF] px-3.5 py-2 text-sm dark:border-white/10 dark:bg-neutral-800"
              />
              <button type="submit" className="rounded-2xl bg-[#68756D] px-4 py-2 text-sm font-medium text-white">
                Adicionar
              </button>
            </form>
          </Card>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {subjects.map((sub) => {
              const totalQ = (sub.topics || []).reduce((acc, t) => acc + (Number(t.questions) || 0), 0);
              const totalC = (sub.topics || []).reduce((acc, t) => acc + (Number(t.correct) || 0), 0);
              const pct = totalQ > 0 ? Math.round((totalC / totalQ) * 100) : 0;
              const isOpen = openSubjectId === sub.id;

              return (
                <Card key={sub.id} className="space-y-3">
                  <div
                    role="button"
                    tabIndex={0}
                    onClick={() => setOpenSubjectId(isOpen ? null : sub.id)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') setOpenSubjectId(isOpen ? null : sub.id);
                    }}
                    className="cursor-pointer space-y-2"
                  >
                    <div className="flex items-center justify-between">
                      <h3 className="font-serif text-lg font-semibold">{sub.name}</h3>
                      <span className="text-xs font-semibold text-[#68756D]">{pct}%</span>
                    </div>
                    <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#DECEBF]/50">
                      <div className="h-full rounded-full bg-[#68756D]" style={{ width: `${pct}%` }} />
                    </div>
                    <p className="text-xs opacity-65">
                      {totalC}/{totalQ} acertos • {(sub.topics || []).length} tópicos ({isOpen ? 'ocultar' : 'clicar para abrir'})
                    </p>
                  </div>

                  {isOpen && (
                    <div className="space-y-2 border-t border-[#DECEBF]/60 pt-3 dark:border-white/10">
                      {(sub.topics || []).map((tp) => {
                        const tpPct = tp.questions > 0 ? Math.round((tp.correct / tp.questions) * 100) : 0;
                        return (
                          <div key={tp.id} className="space-y-1 rounded-2xl bg-[#F4F3F1]/70 p-3 text-xs dark:bg-neutral-800/70">
                            <div className="flex justify-between font-medium">
                              <span>{tp.name}</span>
                              <span>{tpPct}%</span>
                            </div>
                            <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#DECEBF]/50">
                              <div className="h-full rounded-full bg-[#B57B66]" style={{ width: `${tpPct}%` }} />
                            </div>
                          </div>
                        );
                      })}
                      <div className="flex gap-2 pt-1">
                        <input
                          value={newTopicName}
                          onChange={(e) => setNewTopicName(e.target.value)}
                          placeholder="Novo tópico..."
                          className="flex-1 rounded-xl border border-[#DECEBF] px-3 py-1.5 text-xs dark:border-white/10 dark:bg-neutral-800"
                        />
                        <button
                          type="button"
                          onClick={() => addTopic(sub.id)}
                          className="rounded-xl bg-[#68756D] px-3 py-1.5 text-xs font-medium text-white"
                        >
                          Adicionar
                        </button>
                      </div>
                    </div>
                  )}
                </Card>
              );
            })}
          </div>
        </div>
      )}

      {subTab === 'exams' && (
        <div className="space-y-4">
          <Card>
            <form onSubmit={addExam} className="grid grid-cols-1 gap-2 md:grid-cols-4">
              <input
                value={newExamName}
                onChange={(e) => setNewExamName(e.target.value)}
                placeholder="Nome do concurso"
                className="rounded-2xl border border-[#DECEBF] px-3.5 py-2 text-sm dark:border-white/10 dark:bg-neutral-800"
              />
              <input
                value={newExamBoard}
                onChange={(e) => setNewExamBoard(e.target.value)}
                placeholder="Banca (ex: FGV, FCC)"
                className="rounded-2xl border border-[#DECEBF] px-3.5 py-2 text-sm dark:border-white/10 dark:bg-neutral-800"
              />
              <input
                type="date"
                value={newExamDate}
                onChange={(e) => setNewExamDate(e.target.value)}
                className="rounded-2xl border border-[#DECEBF] px-3.5 py-2 text-sm dark:border-white/10 dark:bg-neutral-800"
              />
              <button type="submit" className="rounded-2xl bg-[#68756D] px-4 py-2 text-sm font-medium text-white">
                Cadastrar
              </button>
            </form>
          </Card>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
            {exams.map((ex) => {
              const days = getDaysUntil(ex.date);
              return (
                <Card key={ex.id} className="space-y-2">
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="font-serif text-lg font-semibold">{ex.name}</h3>
                      <p className="text-xs opacity-65">Banca: {ex.board} • {ex.date}</p>
                    </div>
                    <span className="rounded-full bg-[#B57B66]/15 px-2.5 py-1 text-xs font-semibold text-[#B57B66]">
                      {days === null ? '—' : days >= 0 ? `${days}d` : 'Feito'}
                    </span>
                  </div>
                  <div className="space-y-1 pt-2">
                    {(ex.stages || []).map((st) => (
                      <div key={st.id} className="flex items-center justify-between rounded-xl bg-[#F4F3F1]/70 px-3 py-1.5 text-xs dark:bg-neutral-800">
                        <span className={st.done ? 'line-through opacity-60' : ''}>{st.title}</span>
                        <span className="opacity-65">{st.date}</span>
                      </div>
                    ))}
                  </div>
                </Card>
              );
            })}
          </div>
        </div>
      )}

      {subTab === 'summaries' && (
        <div className="space-y-4">
          <Card>
            <form onSubmit={saveSummary} className="space-y-2">
              <div className="grid grid-cols-1 gap-2 md:grid-cols-2">
                <input
                  value={newSumTitle}
                  onChange={(e) => setNewSumTitle(e.target.value)}
                  placeholder="Título do resumo"
                  className="rounded-2xl border border-[#DECEBF] px-3.5 py-2 text-sm dark:border-white/10 dark:bg-neutral-800"
                />
                <input
                  value={newSumSubject}
                  onChange={(e) => setNewSumSubject(e.target.value)}
                  placeholder="Disciplina"
                  className="rounded-2xl border border-[#DECEBF] px-3.5 py-2 text-sm dark:border-white/10 dark:bg-neutral-800"
                />
              </div>
              <textarea
                rows={3}
                value={newSumContent}
                onChange={(e) => setNewSumContent(e.target.value)}
                placeholder="Conteúdo do resumo..."
                className="w-full rounded-2xl border border-[#DECEBF] px-3.5 py-2 text-sm dark:border-white/10 dark:bg-neutral-800"
              />
              <button type="submit" className="rounded-2xl bg-[#68756D] px-4 py-2 text-sm font-medium text-white">
                {editingSumId ? 'Salvar alterações' : 'Adicionar resumo'}
              </button>
            </form>
          </Card>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {summaries.map((s) => (
              <Card key={s.id} className="space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="font-serif text-lg font-semibold">{s.title}</h3>
                    <p className="text-xs text-[#68756D]">{s.subject}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setEditingSumId(s.id);
                      setNewSumTitle(s.title);
                      setNewSumSubject(s.subject);
                      setNewSumContent(s.content);
                    }}
                    className="rounded-xl border border-[#DECEBF] p-1.5"
                    aria-label="Editar resumo"
                  >
                    <Pencil className="h-4 w-4" />
                  </button>
                </div>
                <p className="text-sm opacity-80">{s.content}</p>
              </Card>
            ))}
          </div>
        </div>
      )}

      {subTab === 'errors' && (
        <div className="space-y-4">
          <Card>
            <form onSubmit={addError} className="space-y-2">
              <div className="grid grid-cols-1 gap-2 md:grid-cols-2">
                <input
                  value={newErrSubject}
                  onChange={(e) => setNewErrSubject(e.target.value)}
                  placeholder="Disciplina"
                  className="rounded-2xl border border-[#DECEBF] px-3.5 py-2 text-sm dark:border-white/10 dark:bg-neutral-800"
                />
                <input
                  value={newErrTopic}
                  onChange={(e) => setNewErrTopic(e.target.value)}
                  placeholder="Tópico"
                  className="rounded-2xl border border-[#DECEBF] px-3.5 py-2 text-sm dark:border-white/10 dark:bg-neutral-800"
                />
              </div>
              <input
                value={newErrQuestion}
                onChange={(e) => setNewErrQuestion(e.target.value)}
                placeholder="Questão errada / enunciado..."
                className="w-full rounded-2xl border border-[#DECEBF] px-3.5 py-2 text-sm dark:border-white/10 dark:bg-neutral-800"
              />
              <input
                value={newErrReason}
                onChange={(e) => setNewErrReason(e.target.value)}
                placeholder="Por que errei / observação..."
                className="w-full rounded-2xl border border-[#DECEBF] px-3.5 py-2 text-sm dark:border-white/10 dark:bg-neutral-800"
              />
              <button type="submit" className="rounded-2xl bg-[#68756D] px-4 py-2 text-sm font-medium text-white">
                Cadastrar questão errada
              </button>
            </form>
          </Card>

          <div className="space-y-2">
            {errors.map((err) => (
              <Card key={err.id} className="flex items-start justify-between gap-3">
                <div className="space-y-1">
                  <p className="text-xs font-semibold text-[#B57B66]">{err.subject} • {err.topic}</p>
                  <p className="text-sm font-medium">{err.question}</p>
                  {err.reason && <p className="text-xs opacity-75">{err.reason}</p>}
                </div>
                <button
                  type="button"
                  onClick={() =>
                    updateData((prev) => ({
                      ...prev,
                      studies: {
                        ...prev.studies,
                        errors: prev.studies.errors.map((item) =>
                          item.id === err.id ? { ...item, reviewed: !item.reviewed } : item
                        ),
                      },
                    }))
                  }
                  className={`rounded-xl px-3 py-1 text-xs font-medium ${
                    err.reviewed ? 'bg-[#68756D] text-white' : 'bg-[#DECEBF]/60 text-[#3E3A37]'
                  }`}
                >
                  {err.reviewed ? 'Revisada' : 'Revisar'}
                </button>
              </Card>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function FinanceView({ data, updateData, notify }) {
  const [desc, setDesc] = useState('');
  const [amount, setAmount] = useState('');
  const [type, setType] = useState('expense');
  const [category, setCategory] = useState('Casa');

  const accounts = data.finance?.accounts || [];
  const transactions = data.finance?.transactions || [];
  const debts = data.finance?.debts || [];
  const investments = data.finance?.investments || [];

  const totalIncome = transactions.filter((t) => t.type === 'income').reduce((a, t) => a + Number(t.amount || 0), 0);
  const totalExpense = transactions.filter((t) => t.type === 'expense').reduce((a, t) => a + Number(t.amount || 0), 0);
  const balance = totalIncome - totalExpense;

  const byCategory = useMemo(() => {
    const map = {};
    transactions
      .filter((t) => t.type === 'expense')
      .forEach((t) => {
        const cat = t.category || 'Outros';
        map[cat] = (map[cat] || 0) + Number(t.amount || 0);
      });
    return Object.entries(map);
  }, [transactions]);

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
            status: type === 'income' ? 'Recebido' : 'Pago',
          },
          ...prev.finance.transactions,
        ],
      },
    }));
    setDesc('');
    setAmount('');
    notify('Lançamento adicionado.');
  };

  return (
    <div className="space-y-6">
      <SectionTitle title="Finanças" subtitle="Saldo, gastos por categoria, contas/cartões, dívidas e investimentos." />

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <Card>
          <p className="text-xs uppercase tracking-wider text-[#8C7A6B]">Entradas</p>
          <p className="mt-1 text-2xl font-semibold text-[#68756D]">{formatBRL(totalIncome)}</p>
        </Card>
        <Card>
          <p className="text-xs uppercase tracking-wider text-[#8C7A6B]">Saídas</p>
          <p className="mt-1 text-2xl font-semibold text-[#B57B66]">{formatBRL(totalExpense)}</p>
        </Card>
        <Card>
          <p className="text-xs uppercase tracking-wider text-[#8C7A6B]">Saldo</p>
          <p className="mt-1 text-2xl font-semibold">{formatBRL(balance)}</p>
        </Card>
      </div>

      <Card>
        <form onSubmit={addTx} className="grid grid-cols-1 gap-2 md:grid-cols-5">
          <input
            value={desc}
            onChange={(e) => setDesc(e.target.value)}
            placeholder="Descrição"
            className="rounded-2xl border border-[#DECEBF] px-3 py-2 text-sm dark:border-white/10 dark:bg-neutral-800"
          />
          <input
            type="number"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="Valor"
            className="rounded-2xl border border-[#DECEBF] px-3 py-2 text-sm dark:border-white/10 dark:bg-neutral-800"
          />
          <select
            value={type}
            onChange={(e) => setType(e.target.value)}
            className="rounded-2xl border border-[#DECEBF] px-3 py-2 text-sm dark:border-white/10 dark:bg-neutral-800"
          >
            <option value="expense">Saída</option>
            <option value="income">Entrada</option>
          </select>
          <input
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            placeholder="Categoria"
            className="rounded-2xl border border-[#DECEBF] px-3 py-2 text-sm dark:border-white/10 dark:bg-neutral-800"
          />
          <button type="submit" className="rounded-2xl bg-[#68756D] px-4 py-2 text-sm font-medium text-white">
            Lançar
          </button>
        </form>
      </Card>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card className="space-y-3">
          <h3 className="font-serif text-lg font-semibold">Gastos por categoria</h3>
          {byCategory.map(([cat, val]) => {
            const pct = totalExpense > 0 ? Math.round((val / totalExpense) * 100) : 0;
            return (
              <div key={cat} className="space-y-1">
                <div className="flex justify-between text-xs font-medium">
                  <span>{cat}</span>
                  <span>{formatBRL(val)} ({pct}%)</span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-[#DECEBF]/50">
                  <div className="h-full rounded-full bg-[#B57B66]" style={{ width: `${pct}%` }} />
                </div>
              </div>
            );
          })}
        </Card>

        <Card className="space-y-3">
          <h3 className="font-serif text-lg font-semibold">Contas & Cartões</h3>
          {accounts.map((acc) => (
            <div key={acc.id} className="flex items-center justify-between rounded-2xl border border-[#DECEBF]/60 p-3 text-sm dark:border-white/10">
              <div>
                <p className="font-medium">{acc.name}</p>
                <p className="text-xs opacity-65">{acc.type}</p>
              </div>
              <span className="font-semibold">{formatBRL(acc.balance)}</span>
            </div>
          ))}
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card className="space-y-2">
          <h3 className="font-serif text-lg font-semibold">Dívidas & Acordos</h3>
          {debts.map((d) => (
            <div key={d.id} className="flex justify-between rounded-2xl bg-[#F4F3F1]/70 p-3 text-sm dark:bg-neutral-800">
              <span>{d.title} ({d.installments})</span>
              <span>{formatBRL(d.paid)} / {formatBRL(d.total)}</span>
            </div>
          ))}
        </Card>
        <Card className="space-y-2">
          <h3 className="font-serif text-lg font-semibold">Investimentos</h3>
          {investments.map((inv) => (
            <div key={inv.id} className="flex justify-between rounded-2xl bg-[#F4F3F1]/70 p-3 text-sm dark:bg-neutral-800">
              <span>{inv.name} ({inv.category})</span>
              <span className="font-semibold text-[#68756D]">{formatBRL(inv.amount)}</span>
            </div>
          ))}
        </Card>
      </div>
    </div>
  );
}

function HealthView({ data, updateData, notify }) {
  const [exerciseInputs, setExerciseInputs] = useState({});
  const workouts = data.health?.workouts || [];
  const pct = Math.min(100, Math.round(((data.health?.workoutsDoneYear || 0) / Math.max(1, data.health?.workoutsGoalYear || 180)) * 100));

  const addExercise = (workoutId) => {
    const text = (exerciseInputs[workoutId] || '').trim();
    if (!text) return;
    updateData((prev) => ({
      ...prev,
      health: {
        ...prev.health,
        workouts: prev.health.workouts.map((w) =>
          w.id === workoutId
            ? { ...w, exercises: [...(w.exercises || []), { id: uid('ex'), name: text, sets: '3x12', done: false }] }
            : w
        ),
      },
    }));
    setExerciseInputs((p) => ({ ...p, [workoutId]: '' }));
    notify('Exercício adicionado ao treino.');
  };

  return (
    <div className="space-y-6">
      <SectionTitle title="Saúde e treinos" subtitle="Progresso anual de treinos, ciclo menstrual e vários exercícios por treino." />

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <Card>
          <div className="flex justify-between text-sm font-medium">
            <span>Progresso anual de treinos</span>
            <span className="text-[#B57B66]">{pct}%</span>
          </div>
          <p className="mt-1 text-2xl font-semibold">
            {data.health?.workoutsDoneYear || 0} / {data.health?.workoutsGoalYear || 180}
          </p>
          <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-[#DECEBF]/50">
            <div className="h-full rounded-full bg-[#B57B66]" style={{ width: `${pct}%` }} />
          </div>
        </Card>

        <Card>
          <p className="text-xs uppercase tracking-wider text-[#8C7A6B]">Ciclo menstrual</p>
          <p className="mt-1 text-sm">
            Última menstruação: <strong>{data.health?.cycle?.lastPeriodStart}</strong>
          </p>
          <p className="text-xs opacity-70">
            Duração do ciclo: {data.health?.cycle?.cycleLength} dias • Menstruação: {data.health?.cycle?.periodLength} dias
          </p>
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {workouts.map((w) => (
          <Card key={w.id} className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-serif text-lg font-semibold">{w.title}</h3>
              <span className="text-xs opacity-65">{w.duration}</span>
            </div>
            <div className="space-y-1.5">
              {(w.exercises || []).map((ex) => (
                <button
                  key={ex.id}
                  type="button"
                  onClick={() =>
                    updateData((prev) => ({
                      ...prev,
                      health: {
                        ...prev.health,
                        workouts: prev.health.workouts.map((wk) =>
                          wk.id === w.id
                            ? {
                                ...wk,
                                exercises: wk.exercises.map((item) =>
                                  item.id === ex.id ? { ...item, done: !item.done } : item
                                ),
                              }
                            : wk
                        ),
                      },
                    }))
                  }
                  className="flex w-full items-center justify-between rounded-xl bg-[#F4F3F1]/70 px-3 py-2 text-xs dark:bg-neutral-800"
                >
                  <span className={ex.done ? 'line-through opacity-60' : ''}>{ex.name}</span>
                  <span>{ex.sets}</span>
                </button>
              ))}
            </div>
            <div className="flex gap-2">
              <input
                value={exerciseInputs[w.id] || ''}
                onChange={(e) => setExerciseInputs((p) => ({ ...p, [w.id]: e.target.value }))}
                placeholder="Novo exercício..."
                className="flex-1 rounded-xl border border-[#DECEBF] px-3 py-1.5 text-xs dark:border-white/10 dark:bg-neutral-800"
              />
              <button
                type="button"
                onClick={() => addExercise(w.id)}
                className="rounded-xl bg-[#68756D] px-3 py-1.5 text-xs font-medium text-white"
              >
                Adicionar
              </button>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}

function AnnualPlanView({ data, updateData, notify }) {
  const [newObj, setNewObj] = useState('');
  const plan = data.annualPlan || {};

  const addObjective = (e) => {
    e.preventDefault();
    if (!newObj.trim()) return;
    updateData((prev) => ({
      ...prev,
      annualPlan: {
        ...prev.annualPlan,
        objectives: [...(prev.annualPlan?.objectives || []), newObj.trim()],
      },
    }));
    setNewObj('');
    notify('Objetivo anual adicionado.');
  };

  return (
    <div className="space-y-6">
      <SectionTitle title="Planejamento anual" subtitle="Lema, afirmação, objetivos e projetos principais do ano." />

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <Card>
          <p className="text-xs uppercase tracking-widest text-[#8C7A6B]">Lema do ano</p>
          <textarea
            rows={2}
            value={plan.motto || ''}
            onChange={(e) =>
              updateData((prev) => ({ ...prev, annualPlan: { ...prev.annualPlan, motto: e.target.value } }))
            }
            className="mt-2 w-full rounded-2xl border border-[#DECEBF] bg-[#F4F3F1]/70 p-3 text-sm dark:border-white/10 dark:bg-neutral-800"
          />
        </Card>
        <Card>
          <p className="text-xs uppercase tracking-widest text-[#8C7A6B]">Afirmação diária</p>
          <textarea
            rows={2}
            value={plan.affirmation || ''}
            onChange={(e) =>
              updateData((prev) => ({ ...prev, annualPlan: { ...prev.annualPlan, affirmation: e.target.value } }))
            }
            className="mt-2 w-full rounded-2xl border border-[#DECEBF] bg-[#F4F3F1]/70 p-3 text-sm dark:border-white/10 dark:bg-neutral-800"
          />
        </Card>
      </div>

      <Card className="space-y-3">
        <h3 className="font-serif text-lg font-semibold">Objetivos do ano</h3>
        <form onSubmit={addObjective} className="flex gap-2">
          <input
            value={newObj}
            onChange={(e) => setNewObj(e.target.value)}
            placeholder="Novo objetivo anual..."
            className="flex-1 rounded-2xl border border-[#DECEBF] px-3.5 py-2 text-sm dark:border-white/10 dark:bg-neutral-800"
          />
          <button type="submit" className="rounded-2xl bg-[#68756D] px-4 py-2 text-sm font-medium text-white">
            Adicionar
          </button>
        </form>
        <div className="space-y-2">
          {(plan.objectives || []).map((obj, idx) => (
            <div
              key={idx}
              className="flex items-center justify-between rounded-2xl bg-[#F4F3F1]/70 px-4 py-2.5 text-sm dark:bg-neutral-800"
            >
              <span>{obj}</span>
              <button
                type="button"
                onClick={() =>
                  updateData((prev) => ({
                    ...prev,
                    annualPlan: {
                      ...prev.annualPlan,
                      objectives: prev.annualPlan.objectives.filter((_, i) => i !== idx),
                    },
                  }))
                }
                className="text-[#B57B66]"
                aria-label="Remover objetivo"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      </Card>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {(plan.projects || []).map((p) => (
          <Card key={p.id} className="space-y-2">
            <div className="flex items-center justify-between">
              <h3 className="font-serif text-lg font-semibold">{p.title}</h3>
              <span className="rounded-full bg-[#68756D]/15 px-2.5 py-0.5 text-xs font-medium text-[#68756D]">
                {p.status}
              </span>
            </div>
            <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#DECEBF]/50">
              <div className="h-full rounded-full bg-[#68756D]" style={{ width: `${p.progress || 0}%` }} />
            </div>
            <p className="text-xs opacity-65">{p.progress || 0}% concluído</p>
          </Card>
        ))}
      </div>
    </div>
  );
}

function HabitsView({ data, updateData, notify }) {
  const [selectedDate, setSelectedDate] = useState(getTodayISO());
  const [newHabitName, setNewHabitName] = useState('');
  const [newHabitArea, setNewHabitArea] = useState('Saúde');

  const habits = data.habits?.list || [];
  const history = data.habits?.history || {};
  const doneOnDate = history[selectedDate] || [];

  const monthPrefix = selectedDate.slice(0, 7);
  const yearPrefix = selectedDate.slice(0, 4);

  const monthDaysCount = Object.keys(history).filter((d) => d.startsWith(monthPrefix)).length;
  const yearDaysCount = Object.keys(history).filter((d) => d.startsWith(yearPrefix)).length;

  const toggleHabit = (habitId) => {
    updateData((prev) => {
      const curr = prev.habits?.history?.[selectedDate] || [];
      const next = curr.includes(habitId) ? curr.filter((id) => id !== habitId) : [...curr, habitId];
      return {
        ...prev,
        habits: {
          ...prev.habits,
          history: { ...(prev.habits?.history || {}), [selectedDate]: next },
        },
      };
    });
    notify('Hábito atualizado para a data selecionada.');
  };

  const addHabit = (e) => {
    e.preventDefault();
    if (!newHabitName.trim()) return;
    updateData((prev) => ({
      ...prev,
      habits: {
        ...prev.habits,
        list: [
          ...(prev.habits?.list || []),
          {
            id: uid('hb'),
            name: newHabitName.trim(),
            area: newHabitArea,
            frequency: 'Diário',
            targetDays: 7,
            week: [false, false, false, false, false, false, false],
          },
        ],
      },
    }));
    setNewHabitName('');
    notify('Novo hábito cadastrado.');
  };

  return (
    <div className="space-y-6">
      <SectionTitle
        title="Hábitos"
        subtitle={data.habits?.quote || 'Constância diária por data com progresso mensal e anual.'}
        right={
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="rounded-2xl border border-[#DECEBF] bg-white px-3 py-2 text-sm dark:border-white/10 dark:bg-neutral-800"
          />
        }
      />

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <Card>
          <p className="text-xs uppercase tracking-wider text-[#8C7A6B]">Concluídos em {selectedDate}</p>
          <p className="mt-1 text-2xl font-semibold text-[#68756D]">
            {doneOnDate.length} / {habits.length}
          </p>
        </Card>
        <Card>
          <p className="text-xs uppercase tracking-wider text-[#8C7A6B]">Dias registrados no mês</p>
          <p className="mt-1 text-2xl font-semibold">{monthDaysCount} dias</p>
        </Card>
        <Card>
          <p className="text-xs uppercase tracking-wider text-[#8C7A6B]">Dias registrados no ano</p>
          <p className="mt-1 text-2xl font-semibold text-[#B57B66]">{yearDaysCount} dias</p>
        </Card>
      </div>

      <Card>
        <form onSubmit={addHabit} className="flex flex-wrap gap-2">
          <input
            value={newHabitName}
            onChange={(e) => setNewHabitName(e.target.value)}
            placeholder="Novo hábito..."
            className="flex-1 rounded-2xl border border-[#DECEBF] px-3.5 py-2 text-sm dark:border-white/10 dark:bg-neutral-800"
          />
          <select
            value={newHabitArea}
            onChange={(e) => setNewHabitArea(e.target.value)}
            className="rounded-2xl border border-[#DECEBF] px-3 py-2 text-sm dark:border-white/10 dark:bg-neutral-800"
          >
            <option>Saúde</option>
            <option>Estudos</option>
            <option>Finanças</option>
            <option>Casa</option>
          </select>
          <button type="submit" className="rounded-2xl bg-[#68756D] px-4 py-2 text-sm font-medium text-white">
            Adicionar hábito
          </button>
        </form>
      </Card>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {habits.map((hb) => {
          const done = doneOnDate.includes(hb.id);
          return (
            <Card key={hb.id} className="flex items-center justify-between gap-3">
              <div>
                <h3 className="font-serif text-lg font-semibold">{hb.name}</h3>
                <p className="text-xs opacity-65">
                  {hb.area} • {hb.frequency}
                </p>
              </div>
              <button
                type="button"
                onClick={() => toggleHabit(hb.id)}
                className={`rounded-2xl px-4 py-2 text-xs font-medium transition ${
                  done ? 'bg-[#68756D] text-white' : 'border border-[#DECEBF] dark:border-white/10'
                }`}
              >
                {done ? 'Feito' : 'Marcar'}
              </button>
            </Card>
          );
        })}
      </div>
    </div>
  );
}

function MediaView({ data, updateData, notify }) {
  const [bookTitle, setBookTitle] = useState('');
  const [bookAuthor, setBookAuthor] = useState('');
  const [bookPages, setBookPages] = useState('250');
  const [bookCover, setBookCover] = useState('');

  const [movieTitle, setMovieTitle] = useState('');
  const [movieDirector, setMovieDirector] = useState('');
  const [moviePoster, setMoviePoster] = useState('');

  const books = data.media?.books || [];
  const movies = data.media?.movies || [];
  const booksRead = books.filter((b) => b.status === 'Lido').length;
  const goalPct = Math.min(100, Math.round((booksRead / Math.max(1, data.media?.booksGoalYear || 12)) * 100));

  const addBook = (e) => {
    e.preventDefault();
    if (!bookTitle.trim()) return;
    updateData((prev) => ({
      ...prev,
      media: {
        ...prev.media,
        books: [
          {
            id: uid('b'),
            title: bookTitle.trim(),
            author: bookAuthor.trim() || 'Autor',
            genre: 'Leitura',
            status: 'Lendo',
            currentPage: 0,
            totalPages: Math.max(1, Number(bookPages) || 200),
            rating: 5,
            favorite: false,
            cover: bookCover.trim(),
          },
          ...(prev.media?.books || []),
        ],
      },
    }));
    setBookTitle('');
    setBookAuthor('');
    setBookCover('');
    notify('Livro adicionado.');
  };

  const updateBookPage = (bookId, delta) => {
    updateData((prev) => ({
      ...prev,
      media: {
        ...prev.media,
        books: (prev.media?.books || []).map((b) => {
          if (b.id !== bookId) return b;
          const total = Math.max(1, Number(b.totalPages) || 1);
          const nextPage = Math.max(0, Math.min(total, (Number(b.currentPage) || 0) + delta));
          return {
            ...b,
            currentPage: nextPage,
            status: nextPage >= total ? 'Lido' : 'Lendo',
          };
        }),
      },
    }));
  };

  const addMovie = (e) => {
    e.preventDefault();
    if (!movieTitle.trim()) return;
    updateData((prev) => ({
      ...prev,
      media: {
        ...prev.media,
        movies: [
          {
            id: uid('m'),
            title: movieTitle.trim(),
            director: movieDirector.trim() || 'Direção',
            platform: 'Streaming',
            status: 'Quero ver',
            rating: 5,
            loved: false,
            poster: moviePoster.trim(),
          },
          ...(prev.media?.movies || []),
        ],
      },
    }));
    setMovieTitle('');
    setMovieDirector('');
    setMoviePoster('');
    notify('Filme adicionado.');
  };

  return (
    <div className="space-y-6">
      <SectionTitle title="Leituras & Filmes" subtitle="Progresso de leitura com barra, capas e meta anual." />

      <Card>
        <div className="flex items-center justify-between text-sm font-medium">
          <span>Meta anual de livros</span>
          <span className="text-[#68756D]">
            {booksRead} / {data.media?.booksGoalYear || 12} ({goalPct}%)
          </span>
        </div>
        <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-[#DECEBF]/50">
          <div className="h-full rounded-full bg-[#68756D]" style={{ width: `${goalPct}%` }} />
        </div>
      </Card>

      <div className="space-y-3">
        <h3 className="font-serif text-xl font-semibold">Livros</h3>
        <Card>
          <form onSubmit={addBook} className="grid grid-cols-1 gap-2 md:grid-cols-5">
            <input
              value={bookTitle}
              onChange={(e) => setBookTitle(e.target.value)}
              placeholder="Título do livro"
              className="rounded-2xl border border-[#DECEBF] px-3 py-2 text-sm dark:border-white/10 dark:bg-neutral-800"
            />
            <input
              value={bookAuthor}
              onChange={(e) => setBookAuthor(e.target.value)}
              placeholder="Autor(a)"
              className="rounded-2xl border border-[#DECEBF] px-3 py-2 text-sm dark:border-white/10 dark:bg-neutral-800"
            />
            <input
              type="number"
              value={bookPages}
              onChange={(e) => setBookPages(e.target.value)}
              placeholder="Páginas"
              className="rounded-2xl border border-[#DECEBF] px-3 py-2 text-sm dark:border-white/10 dark:bg-neutral-800"
            />
            <input
              value={bookCover}
              onChange={(e) => setBookCover(e.target.value)}
              placeholder="URL da capa (opcional)"
              className="rounded-2xl border border-[#DECEBF] px-3 py-2 text-sm dark:border-white/10 dark:bg-neutral-800"
            />
            <button type="submit" className="rounded-2xl bg-[#68756D] px-4 py-2 text-sm font-medium text-white">
              Adicionar
            </button>
          </form>
        </Card>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {books.map((b) => {
            const pct = Math.min(100, Math.round(((Number(b.currentPage) || 0) / Math.max(1, Number(b.totalPages) || 1)) * 100));
            return (
              <Card key={b.id} className="flex gap-4">
                <div className="h-28 w-20 shrink-0 overflow-hidden rounded-2xl bg-[#DECEBF]/40">
                  {b.cover ? (
                    <img src={b.cover} alt={b.title} className="h-full w-full object-cover" />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-[#68756D]">
                      <BookOpen className="h-6 w-6" />
                    </div>
                  )}
                </div>
                <div className="flex-1 space-y-2">
                  <div className="flex items-start justify-between">
                    <div>
                      <h4 className="font-serif text-lg font-semibold leading-tight">{b.title}</h4>
                      <p className="text-xs opacity-65">{b.author}</p>
                    </div>
                    <span className="rounded-full bg-[#68756D]/15 px-2.5 py-0.5 text-xs font-medium text-[#68756D]">
                      {b.status}
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-[#DECEBF]/50">
                    <div className="h-full rounded-full bg-[#B57B66]" style={{ width: `${pct}%` }} />
                  </div>
                  <div className="flex items-center justify-between text-xs">
                    <span>
                      Pág. {b.currentPage || 0}/{b.totalPages || 0} ({pct}%)
                    </span>
                    <div className="flex gap-1.5">
                      <button
                        type="button"
                        onClick={() => updateBookPage(b.id, 10)}
                        className="rounded-lg bg-[#68756D] px-2.5 py-1 text-white"
                      >
                        +10 pág.
                      </button>
                    </div>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      </div>

      <div className="space-y-3">
        <h3 className="font-serif text-xl font-semibold">Filmes & Séries</h3>
        <Card>
          <form onSubmit={addMovie} className="grid grid-cols-1 gap-2 md:grid-cols-4">
            <input
              value={movieTitle}
              onChange={(e) => setMovieTitle(e.target.value)}
              placeholder="Título do filme/série"
              className="rounded-2xl border border-[#DECEBF] px-3 py-2 text-sm dark:border-white/10 dark:bg-neutral-800"
            />
            <input
              value={movieDirector}
              onChange={(e) => setMovieDirector(e.target.value)}
              placeholder="Direção / Gênero"
              className="rounded-2xl border border-[#DECEBF] px-3 py-2 text-sm dark:border-white/10 dark:bg-neutral-800"
            />
            <input
              value={moviePoster}
              onChange={(e) => setMoviePoster(e.target.value)}
              placeholder="URL do pôster (opcional)"
              className="rounded-2xl border border-[#DECEBF] px-3 py-2 text-sm dark:border-white/10 dark:bg-neutral-800"
            />
            <button type="submit" className="rounded-2xl bg-[#B57B66] px-4 py-2 text-sm font-medium text-white">
              Adicionar
            </button>
          </form>
        </Card>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {movies.map((m) => (
            <Card key={m.id} className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="h-16 w-12 shrink-0 overflow-hidden rounded-xl bg-[#DECEBF]/40">
                  {m.poster ? (
                    <img src={m.poster} alt={m.title} className="h-full w-full object-cover" />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-[#B57B66]">
                      <Film className="h-5 w-5" />
                    </div>
                  )}
                </div>
                <div>
                  <h4 className="font-serif text-base font-semibold">{m.title}</h4>
                  <p className="text-xs opacity-65">
                    {m.director} • {m.status}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() =>
                  updateData((prev) => ({
                    ...prev,
                    media: {
                      ...prev.media,
                      movies: (prev.media?.movies || []).map((item) =>
                        item.id === m.id
                          ? { ...item, status: item.status === 'Assistidos' ? 'Quero ver' : 'Assistidos' }
                          : item
                      ),
                    },
                  }))
                }
                className="rounded-xl border border-[#DECEBF] px-2.5 py-1 text-xs"
              >
                {m.status === 'Assistidos' ? 'Rever' : 'Visto'}
              </button>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}

function LifeWheelView({ data, updateData }) {
  const areas = data.lifeWheel?.areas || [];
  const avg = areas.length
    ? (areas.reduce((acc, a) => acc + (Number(a.value) || 0), 0) / areas.length).toFixed(1)
    : '0.0';

  return (
    <div className="space-y-6">
      <SectionTitle title="Roda da vida" subtitle={`Média geral atual: ${avg} / 10`} />
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {areas.map((area, idx) => (
          <Card key={area.name} className="space-y-2">
            <div className="flex items-center justify-between text-sm font-medium">
              <span>{area.name}</span>
              <span className="font-semibold text-[#68756D]">{area.value} / 10</span>
            </div>
            <input
              type="range"
              min={0}
              max={10}
              value={area.value}
              onChange={(e) =>
                updateData((prev) => ({
                  ...prev,
                  lifeWheel: {
                    areas: prev.lifeWheel.areas.map((a, i) =>
                      i === idx ? { ...a, value: Number(e.target.value) } : a
                    ),
                  },
                }))
              }
              className="w-full accent-[#68756D]"
            />
          </Card>
        ))}
      </div>
    </div>
  );
}

function EvolutionView({ data, updateData, notify }) {
  const [newVictory, setNewVictory] = useState('');
  const victories = data.evolution?.victories || [];
  const areas = data.lifeWheel?.areas || [];

  const totalQ = (data.studies?.subjects || []).reduce(
    (acc, s) => acc + (s.topics || []).reduce((a, t) => a + (Number(t.questions) || 0), 0),
    0
  );
  const totalC = (data.studies?.subjects || []).reduce(
    (acc, s) => acc + (s.topics || []).reduce((a, t) => a + (Number(t.correct) || 0), 0),
    0
  );
  const studyPct = totalQ > 0 ? Math.round((totalC / totalQ) * 100) : 0;

  const addVictory = (e) => {
    e.preventDefault();
    if (!newVictory.trim()) return;
    updateData((prev) => ({
      ...prev,
      evolution: {
        victories: [{ id: uid('v'), date: getTodayISO(), text: newVictory.trim() }, ...(prev.evolution?.victories || [])],
      },
    }));
    setNewVictory('');
    notify('Vitória registrada.');
  };

  return (
    <div className="space-y-6">
      <SectionTitle title="Minha evolução" subtitle="Visão visual dos seus indicadores e registro de vitórias." />

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <Card className="border-none bg-gradient-to-br from-[#68756D] to-[#4E5A53] text-white">
          <p className="text-xs uppercase tracking-widest text-white/80">Aproveitamento em Estudos</p>
          <p className="mt-2 text-4xl font-semibold">{studyPct}%</p>
          <p className="mt-1 text-xs text-white/80">
            {totalC} acertos de {totalQ} questões
          </p>
        </Card>
        <Card>
          <p className="text-xs uppercase tracking-widest text-[#8C7A6B]">Treinos no ano</p>
          <p className="mt-2 text-4xl font-semibold text-[#B57B66]">{data.health?.workoutsDoneYear || 0}</p>
          <p className="mt-1 text-xs opacity-65">Meta: {data.health?.workoutsGoalYear || 180}</p>
        </Card>
        <Card>
          <p className="text-xs uppercase tracking-widest text-[#8C7A6B]">Livros lidos</p>
          <p className="mt-2 text-4xl font-semibold text-[#68756D]">
            {(data.media?.books || []).filter((b) => b.status === 'Lido').length}
          </p>
          <p className="mt-1 text-xs opacity-65">Meta: {data.media?.booksGoalYear || 12}</p>
        </Card>
      </div>

      <Card className="space-y-3">
        <h3 className="font-serif text-lg font-semibold">Equilíbrio por área</h3>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {areas.map((a) => (
            <div key={a.name} className="space-y-1">
              <div className="flex justify-between text-xs font-medium">
                <span>{a.name}</span>
                <span>{a.value * 10}%</span>
              </div>
              <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#DECEBF]/50">
                <div className="h-full rounded-full bg-[#68756D]" style={{ width: `${a.value * 10}%` }} />
              </div>
            </div>
          ))}
        </div>
      </Card>

      <Card className="space-y-3">
        <h3 className="font-serif text-lg font-semibold">Diário de vitórias</h3>
        <form onSubmit={addVictory} className="flex gap-2">
          <input
            value={newVictory}
            onChange={(e) => setNewVictory(e.target.value)}
            placeholder="Registre uma conquista de hoje..."
            className="flex-1 rounded-2xl border border-[#DECEBF] px-3.5 py-2 text-sm dark:border-white/10 dark:bg-neutral-800"
          />
          <button type="submit" className="rounded-2xl bg-[#68756D] px-4 py-2 text-sm font-medium text-white">
            Registrar
          </button>
        </form>
        <div className="space-y-2">
          {victories.map((v) => (
            <div key={v.id} className="rounded-2xl bg-[#F4F3F1]/70 px-4 py-2.5 text-sm dark:bg-neutral-800">
              <span className="mr-2 text-xs font-semibold text-[#B57B66]">{v.date}</span>
              <span>{v.text}</span>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}

function HouseView({ data, updateData, notify }) {
  const [newItem, setNewItem] = useState('');
  const [newCat, setNewCat] = useState('Mercado');
  const [filter, setFilter] = useState('Todos');
  const [wishTitle, setWishTitle] = useState('');
  const [wishPrice, setWishPrice] = useState('');

  const items = data.house?.items || [];
  const rooms = data.house?.rooms || [];
  const wishes = data.house?.wishes || [];

  const filteredItems = items.filter((item) => {
    if (filter === 'Todos') return true;
    if (filter === 'Pendentes') return !item.done;
    return item.category === filter;
  });

  const addItem = (e) => {
    e.preventDefault();
    if (!newItem.trim()) return;
    updateData((prev) => ({
      ...prev,
      house: {
        ...prev.house,
        items: [{ id: uid('h'), title: newItem.trim(), category: newCat, done: false }, ...(prev.house?.items || [])],
      },
    }));
    setNewItem('');
    notify('Item adicionado.');
  };

  const addWish = (e) => {
    e.preventDefault();
    if (!wishTitle.trim()) return;
    updateData((prev) => ({
      ...prev,
      house: {
        ...prev.house,
        wishes: [
          { id: uid('ws'), title: wishTitle.trim(), price: Number(wishPrice) || 0, url: '', image: '' },
          ...(prev.house?.wishes || []),
        ],
      },
    }));
    setWishTitle('');
    setWishPrice('');
    notify('Desejo de compra adicionado.');
  };

  return (
    <div className="space-y-6">
      <SectionTitle title="Casa e mercado" subtitle="Lista de compras, organização dos ambientes e desejos." />

      <Card className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-serif text-lg font-semibold">Lista inteligente</h3>
          <div className="flex flex-wrap gap-1.5">
            {['Todos', 'Mercado', 'Casa', 'Pendentes'].map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setFilter(f)}
                className={`rounded-xl px-3 py-1 text-xs font-medium ${
                  filter === f ? 'bg-[#68756D] text-white' : 'border border-[#DECEBF] dark:border-white/10'
                }`}
              >
                {f}
              </button>
            ))}
          </div>
        </div>
        <form onSubmit={addItem} className="flex flex-wrap gap-2">
          <input
            value={newItem}
            onChange={(e) => setNewItem(e.target.value)}
            placeholder="Adicionar item..."
            className="flex-1 rounded-2xl border border-[#DECEBF] px-3.5 py-2 text-sm dark:border-white/10 dark:bg-neutral-800"
          />
          <select
            value={newCat}
            onChange={(e) => setNewCat(e.target.value)}
            className="rounded-2xl border border-[#DECEBF] px-3 py-2 text-sm dark:border-white/10 dark:bg-neutral-800"
          >
            <option>Mercado</option>
            <option>Casa</option>
          </select>
          <button type="submit" className="rounded-2xl bg-[#68756D] px-4 py-2 text-sm font-medium text-white">
            Adicionar
          </button>
        </form>
        <div className="space-y-2">
          {filteredItems.map((item) => (
            <div
              key={item.id}
              className="flex items-center justify-between rounded-2xl bg-[#F4F3F1]/70 px-4 py-2.5 text-sm dark:bg-neutral-800"
            >
              <button
                type="button"
                onClick={() =>
                  updateData((prev) => ({
                    ...prev,
                    house: {
                      ...prev.house,
                      items: prev.house.items.map((it) => (it.id === item.id ? { ...it, done: !it.done } : it)),
                    },
                  }))
                }
                className={item.done ? 'text-left line-through opacity-60' : 'text-left'}
              >
                {item.title}
              </button>
              <span className="rounded-full bg-[#DECEBF]/50 px-2.5 py-0.5 text-xs">{item.category}</span>
            </div>
          ))}
        </div>
      </Card>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {rooms.map((rm) => (
          <Card key={rm.id} className="space-y-2">
            <div className="flex items-center justify-between">
              <h4 className="font-serif text-lg font-semibold">{rm.name}</h4>
              <span className="text-xs font-semibold text-[#68756D]">{rm.progress}%</span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-[#DECEBF]/50">
              <div className="h-full rounded-full bg-[#68756D]" style={{ width: `${rm.progress}%` }} />
            </div>
            <p className="text-xs opacity-75">{rm.notes}</p>
          </Card>
        ))}
      </div>

      <Card className="space-y-3">
        <h3 className="font-serif text-lg font-semibold">Desejos de compras</h3>
        <form onSubmit={addWish} className="grid grid-cols-1 gap-2 md:grid-cols-3">
          <input
            value={wishTitle}
            onChange={(e) => setWishTitle(e.target.value)}
            placeholder="Item desejado"
            className="rounded-2xl border border-[#DECEBF] px-3 py-2 text-sm dark:border-white/10 dark:bg-neutral-800"
          />
          <input
            type="number"
            value={wishPrice}
            onChange={(e) => setWishPrice(e.target.value)}
            placeholder="Preço estimado"
            className="rounded-2xl border border-[#DECEBF] px-3 py-2 text-sm dark:border-white/10 dark:bg-neutral-800"
          />
          <button type="submit" className="rounded-2xl bg-[#B57B66] px-4 py-2 text-sm font-medium text-white">
            Salvar desejo
          </button>
        </form>
        <div className="space-y-2">
          {wishes.map((w) => (
            <div key={w.id} className="flex items-center justify-between rounded-2xl bg-[#F4F3F1]/70 px-4 py-2.5 text-sm dark:bg-neutral-800">
              <span>{w.title}</span>
              <span className="font-semibold text-[#B57B66]">{formatBRL(w.price)}</span>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}

function GoalsView({ data, updateData, notify }) {
  const [title, setTitle] = useState('');
  const [target, setTarget] = useState('100');
  const [currentInit, setCurrentInit] = useState('0');
  const [mode, setMode] = useState('up');
  const [habitId, setHabitId] = useState('');
  const [filter, setFilter] = useState('Todas');
  const goals = data.goals || [];
  const habits = data.habits?.list || [];

  const getGoalPct = (g) => {
    const curr = Number(g.current) || 0;
    const tgt = Number(g.target) || 0;
    if (g.mode === 'up') {
      return Math.min(100, Math.round((curr / Math.max(1, tgt)) * 100));
    }
    const baseStart = Math.max(Number(g.startValue) || curr || 1, tgt + 1);
    if (curr <= tgt) return 100;
    return Math.max(0, Math.min(100, Math.round(((baseStart - curr) / Math.max(1, baseStart - tgt)) * 100)));
  };

  const completedCount = goals.filter((g) => getGoalPct(g) >= 100).length;
  const avgProgress = goals.length
    ? Math.round(goals.reduce((acc, g) => acc + getGoalPct(g), 0) / goals.length)
    : 0;

  const filteredGoals = goals.filter((g) => {
    const pct = getGoalPct(g);
    if (filter === 'Concluídas') return pct >= 100;
    if (filter === 'Em andamento') return pct < 100;
    return true;
  });

  const addGoal = (e) => {
    e.preventDefault();
    if (!title.trim()) return;
    const numTarget = Number(target) || 0;
    const numCurrent = Number(currentInit) || 0;
    updateData((prev) => ({
      ...prev,
      goals: [
        {
          id: uid('g'),
          title: title.trim(),
          current: mode === 'up' ? numCurrent : Math.max(numCurrent, numTarget),
          target: numTarget,
          startValue: mode === 'down' ? Math.max(numCurrent, numTarget + 1) : 0,
          mode,
          habitId: habitId || undefined,
        },
        ...(prev.goals || []),
      ],
    }));
    setTitle('');
    setCurrentInit('0');
    setHabitId('');
    notify('Meta adicionada.');
  };

  const adjustGoal = (goalId, delta) => {
    updateData((prev) => ({
      ...prev,
      goals: prev.goals.map((item) =>
        item.id === goalId
          ? { ...item, current: Math.max(0, (Number(item.current) || 0) + delta) }
          : item
      ),
    }));
  };

  const deleteGoal = (goalId) => {
    updateData((prev) => ({
      ...prev,
      goals: prev.goals.filter((item) => item.id !== goalId),
    }));
    notify('Meta removida.');
  };

  return (
    <div className="space-y-6">
      <SectionTitle
        title="Metas"
        subtitle="Acompanhamento inteligente de metas crescentes e decrescentes, com vínculo de hábitos."
      />

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <Card>
          <p className="text-xs uppercase tracking-wider text-[#8C7A6B]">Total de metas</p>
          <p className="mt-1 text-2xl font-semibold">{goals.length}</p>
        </Card>
        <Card>
          <p className="text-xs uppercase tracking-wider text-[#8C7A6B]">Concluídas</p>
          <p className="mt-1 text-2xl font-semibold text-[#68756D]">{completedCount}</p>
        </Card>
        <Card>
          <p className="text-xs uppercase tracking-wider text-[#8C7A6B]">Progresso médio</p>
          <p className="mt-1 text-2xl font-semibold text-[#B57B66]">{avgProgress}%</p>
        </Card>
      </div>

      <Card className="space-y-3">
        <h3 className="font-serif text-lg font-semibold">Nova meta</h3>
        <form onSubmit={addGoal} className="grid grid-cols-1 gap-2 md:grid-cols-6">
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Título da meta"
            className="rounded-2xl border border-[#DECEBF] px-3 py-2 text-sm md:col-span-2 dark:border-white/10 dark:bg-neutral-800"
          />
          <input
            type="number"
            value={currentInit}
            onChange={(e) => setCurrentInit(e.target.value)}
            placeholder="Atual"
            className="rounded-2xl border border-[#DECEBF] px-3 py-2 text-sm dark:border-white/10 dark:bg-neutral-800"
          />
          <input
            type="number"
            value={target}
            onChange={(e) => setTarget(e.target.value)}
            placeholder="Alvo"
            className="rounded-2xl border border-[#DECEBF] px-3 py-2 text-sm dark:border-white/10 dark:bg-neutral-800"
          />
          <select
            value={mode}
            onChange={(e) => setMode(e.target.value)}
            className="rounded-2xl border border-[#DECEBF] px-3 py-2 text-sm dark:border-white/10 dark:bg-neutral-800"
          >
            <option value="up">Crescente</option>
            <option value="down">Decrescente</option>
          </select>
          <button type="submit" className="rounded-2xl bg-[#68756D] px-4 py-2 text-sm font-medium text-white">
            Adicionar
          </button>
        </form>
        {habits.length > 0 && (
          <div className="flex items-center gap-2 text-xs">
            <span className="opacity-70">Vincular a um hábito (opcional):</span>
            <select
              value={habitId}
              onChange={(e) => setHabitId(e.target.value)}
              className="rounded-xl border border-[#DECEBF] bg-transparent px-2.5 py-1 dark:border-white/10"
            >
              <option value="">Nenhum</option>
              {habits.map((h) => (
                <option key={h.id} value={h.id}>{h.name}</option>
              ))}
            </select>
          </div>
        )}
      </Card>

      <div className="flex flex-wrap gap-2">
        {['Todas', 'Em andamento', 'Concluídas'].map((f) => (
          <button
            key={f}
            type="button"
            onClick={() => setFilter(f)}
            className={`rounded-2xl px-4 py-1.5 text-xs font-medium transition ${
              filter === f
                ? 'bg-[#68756D] text-white'
                : 'border border-[#DECEBF] bg-white/80 dark:border-white/10 dark:bg-neutral-900'
            }`}
          >
            {f}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {filteredGoals.map((g) => {
          const pct = getGoalPct(g);
          const linkedHabit = habits.find((h) => h.id === g.habitId);
          return (
            <Card key={g.id} className="space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="font-serif text-lg font-semibold">{g.title}</h3>
                  <p className="text-[11px] opacity-65">
                    {g.mode === 'up' ? 'Meta crescente' : 'Meta decrescente'}
                    {linkedHabit ? ` • Hábito: ${linkedHabit.name}` : ''}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                      pct >= 100
                        ? 'bg-[#68756D] text-white'
                        : 'bg-[#68756D]/15 text-[#68756D]'
                    }`}
                  >
                    {pct}%
                  </span>
                  <button
                    type="button"
                    onClick={() => deleteGoal(g.id)}
                    className="rounded-lg p-1 text-[#B57B66] hover:bg-[#B57B66]/10"
                    aria-label="Excluir meta"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#DECEBF]/50">
                <div
                  className={`h-full rounded-full transition-all ${
                    pct >= 100 ? 'bg-[#68756D]' : 'bg-[#B57B66]'
                  }`}
                  style={{ width: `${pct}%` }}
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span>
                  Atual: <strong>{g.current}</strong> • Alvo: <strong>{g.target}</strong>
                </span>
                <div className="flex gap-1.5">
                  <button
                    type="button"
                    onClick={() => adjustGoal(g.id, -1)}
                    className="rounded-lg border border-[#DECEBF] px-2.5 py-1 dark:border-white/10"
                  >
                    -1
                  </button>
                  <button
                    type="button"
                    onClick={() => adjustGoal(g.id, 1)}
                    className="rounded-lg bg-[#68756D] px-2.5 py-1 text-white"
                  >
                    +1
                  </button>
                  <button
                    type="button"
                    onClick={() => adjustGoal(g.id, g.mode === 'up' ? 5 : -5)}
                    className="rounded-lg bg-[#B57B66] px-2.5 py-1 text-white"
                  >
                    {g.mode === 'up' ? '+5' : '-5'}
                  </button>
                </div>
              </div>
            </Card>
          );
        })}
        {filteredGoals.length === 0 && (
          <Card className="md:col-span-2">
            <p className="text-sm opacity-70">Nenhuma meta encontrada neste filtro.</p>
          </Card>
        )}
      </div>
    </div>
  );
}

function SettingsView({ data, updateData, notify, onReset }) {
  const storageInfo = useMemo(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY) || '';
      const bytes = new Blob([raw]).size;
      const kb = (bytes / 1024).toFixed(1);
      const pct = Math.min(100, Math.round((bytes / (5 * 1024 * 1024)) * 100));
      return { kb, pct };
    } catch {
      return { kb: '0.0', pct: 0 };
    }
  }, [data]);

  const exportBackup = () => {
    try {
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `meu-planner-backup-${getTodayISO()}.json`;
      a.click();
      URL.revokeObjectURL(url);
      notify('Backup JSON exportado.');
    } catch {
      notify('Não foi possível exportar o backup.');
    }
  };

  const importBackup = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result || '{}'));
        const sanitized = sanitizeData(parsed);
        updateData(() => sanitized);
        notify('Backup JSON restaurado com sucesso.');
      } catch {
        notify('Arquivo JSON inválido.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div className="space-y-6">
      <SectionTitle title="Configurações" subtitle="Perfil, tema, backup em JSON e uso do armazenamento local." />

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <Card className="space-y-3">
          <h3 className="font-serif text-lg font-semibold">Perfil</h3>
          <div className="space-y-2 text-sm">
            <label className="block">
              <span className="text-xs opacity-70">Seu nome</span>
              <input
                value={data.profile?.name || ''}
                onChange={(e) =>
                  updateData((prev) => ({
                    ...prev,
                    profile: { ...prev.profile, name: e.target.value },
                  }))
                }
                className="mt-1 w-full rounded-2xl border border-[#DECEBF] px-3 py-2 dark:border-white/10 dark:bg-neutral-800"
              />
            </label>
            <label className="block">
              <span className="text-xs opacity-70">Meta diária de água (ml)</span>
              <input
                type="number"
                value={data.profile?.waterGoal || 2500}
                onChange={(e) =>
                  updateData((prev) => ({
                    ...prev,
                    profile: { ...prev.profile, waterGoal: Number(e.target.value) || 2500 },
                  }))
                }
                className="mt-1 w-full rounded-2xl border border-[#DECEBF] px-3 py-2 dark:border-white/10 dark:bg-neutral-800"
              />
            </label>
          </div>
        </Card>

        <Card className="space-y-3">
          <h3 className="font-serif text-lg font-semibold">Backup & Armazenamento</h3>
          <p className="text-xs opacity-75">
            Espaço usado no navegador: <strong>{storageInfo.kb} KB</strong> ({storageInfo.pct}% de ~5 MB).
          </p>
          <div className="h-2 w-full overflow-hidden rounded-full bg-[#DECEBF]/50">
            <div className="h-full rounded-full bg-[#68756D]" style={{ width: `${storageInfo.pct}%` }} />
          </div>
          <div className="flex flex-wrap gap-2 pt-2">
            <button
              type="button"
              onClick={exportBackup}
              className="flex items-center gap-1.5 rounded-2xl bg-[#68756D] px-4 py-2 text-xs font-medium text-white"
            >
              <Download className="h-4 w-4" /> Exportar JSON
            </button>
            <label className="flex cursor-pointer items-center gap-1.5 rounded-2xl border border-[#DECEBF] px-4 py-2 text-xs font-medium dark:border-white/10">
              <Upload className="h-4 w-4" /> Importar JSON
              <input type="file" accept="application/json" onChange={importBackup} className="hidden" />
            </label>
            <button
              type="button"
              onClick={onReset}
              className="rounded-2xl bg-[#B57B66]/15 px-4 py-2 text-xs font-medium text-[#B57B66]"
            >
              Restaurar padrão
            </button>
          </div>
          <p className="text-[11px] opacity-65">
            Dica: evite usar em aba anônima e salve um backup semanal no Google Drive ou iCloud.
          </p>
        </Card>
      </div>
    </div>
  );
}

export default function App() {
  const [data, setData] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) return sanitizeData(JSON.parse(saved));
    } catch {
      // ignora erro de leitura
    }
    return INITIAL_DATA;
  });
  const [activeTab, setActiveTab] = useState('dashboard');
  const [toast, setToast] = useState('');

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch {
      // ignora erro de escrita
    }
  }, [data]);

  const notify = (msg) => {
    setToast(msg);
    window.clearTimeout(window.__plannerToastTimer);
    window.__plannerToastTimer = window.setTimeout(() => setToast(''), 2600);
  };

  const updateData = (updater) => {
    setData((prev) => {
      const safePrev = prev || INITIAL_DATA;
      return typeof updater === 'function' ? updater(safePrev) : updater;
    });
  };

  const isDark = data.profile?.theme === 'dark';
  const toggleTheme = () => {
    updateData((prev) => ({
      ...prev,
      profile: { ...prev.profile, theme: prev.profile?.theme === 'dark' ? 'light' : 'dark' },
    }));
  };

  const handleReset = () => {
    setData(INITIAL_DATA);
    notify('Dados restaurados para o padrão.');
  };

  const renderPage = () => {
    switch (activeTab) {
      case 'dashboard':
        return <DashboardView data={data} updateData={updateData} notify={notify} onNavigate={setActiveTab} />;
      case 'agenda':
        return <AgendaView data={data} updateData={updateData} notify={notify} />;
      case 'annual':
        return <AnnualPlanView data={data} updateData={updateData} notify={notify} />;
      case 'studies':
        return <StudiesView data={data} updateData={updateData} notify={notify} />;
      case 'finance':
        return <FinanceView data={data} updateData={updateData} notify={notify} />;
      case 'health':
        return <HealthView data={data} updateData={updateData} notify={notify} />;
      case 'house':
        return <HouseView data={data} updateData={updateData} notify={notify} />;
      case 'habits':
        return <HabitsView data={data} updateData={updateData} notify={notify} />;
      case 'media':
        return <MediaView data={data} updateData={updateData} notify={notify} />;
      case 'wheel':
        return <LifeWheelView data={data} updateData={updateData} />;
      case 'goals':
        return <GoalsView data={data} updateData={updateData} notify={notify} />;
      case 'evolution':
        return <EvolutionView data={data} updateData={updateData} notify={notify} />;
      case 'settings':
        return <SettingsView data={data} updateData={updateData} notify={notify} onReset={handleReset} />;
      default:
        return <DashboardView data={data} updateData={updateData} notify={notify} onNavigate={setActiveTab} />;
    }
  };

  return (
    <div className={isDark ? 'dark' : ''}>
      <div className="min-h-screen w-full bg-[#F4F3F1] text-[#3E3A37] transition-colors dark:bg-[#171615] dark:text-[#F4F3F1]">
        <div className="flex min-h-screen w-full max-w-none">
          <aside className="hidden w-64 shrink-0 flex-col border-r border-[#DECEBF]/70 bg-white/80 p-4 backdrop-blur-sm lg:flex dark:border-white/10 dark:bg-neutral-900/70">
            <div className="mb-6 flex items-center justify-between px-2">
              <div>
                <h1 className="font-serif text-xl font-semibold text-[#68756D]">Meu Planner</h1>
                <p className="text-[11px] opacity-65">Organização & leveza</p>
              </div>
              <button
                type="button"
                onClick={toggleTheme}
                className="rounded-xl border border-[#DECEBF] p-2 dark:border-white/10"
                aria-label="Alternar tema"
              >
                {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
              </button>
            </div>
            <nav className="flex-1 space-y-1">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveTab(item.id)}
                    className={`flex w-full items-center gap-2.5 rounded-2xl px-3 py-2 text-sm font-medium transition ${
                      active
                        ? 'bg-[#68756D] text-white'
                        : 'text-[#3E3A37]/80 hover:bg-[#DECEBF]/40 dark:text-neutral-300 dark:hover:bg-white/10'
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>
          </aside>

          <div className="flex min-w-0 flex-1 flex-col">
            <header className="sticky top-0 z-20 border-b border-[#DECEBF]/70 bg-white/85 px-4 py-3 backdrop-blur-sm lg:hidden dark:border-white/10 dark:bg-neutral-900/85">
              <div className="flex items-center justify-between">
                <h1 className="font-serif text-lg font-semibold text-[#68756D]">Meu Planner</h1>
                <button
                  type="button"
                  onClick={toggleTheme}
                  className="rounded-xl border border-[#DECEBF] p-1.5 dark:border-white/10"
                  aria-label="Alternar tema"
                >
                  {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
                </button>
              </div>
              <div className="mt-2 flex gap-1.5 overflow-x-auto pb-1">
                {NAV_ITEMS.map((item) => {
                  const active = activeTab === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setActiveTab(item.id)}
                      className={`shrink-0 rounded-xl px-3 py-1.5 text-xs font-medium ${
                        active ? 'bg-[#68756D] text-white' : 'bg-[#F4F3F1] dark:bg-neutral-800'
                      }`}
                    >
                      {item.label}
                    </button>
                  );
                })}
              </div>
            </header>

            <main className="w-full max-w-none flex-1 p-4 md:p-6 lg:p-8">
              <PageErrorBoundary key={activeTab}>{renderPage()}</PageErrorBoundary>
            </main>
          </div>
        </div>

        {toast && (
          <div className="fixed bottom-4 right-4 z-50 rounded-2xl bg-[#3E3A37] px-4 py-2.5 text-xs font-medium text-white shadow-lg dark:bg-[#68756D]">
            {toast}
          </div>
        )}
      </div>
    </div>
  );
}
