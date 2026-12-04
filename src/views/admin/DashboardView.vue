<template>
  <div
    class="w-full max-w-7xl mx-auto flex flex-col gap-6 px-4 py-6 sm:px-6 lg:px-8 lg:py-8 select-none"
  >
    <!-- Header row matching Deployment Console template -->
    <header
      class="flex flex-col lg:flex-row lg:items-end justify-between gap-4 animate-fade-in-scale"
    >
      <div class="flex flex-col text-left">
        <span
          class="text-[11px] font-semibold uppercase tracking-[0.08em] text-console-muted mb-1"
        >
          DEVELOPER &middot; {{ currentDate || "Hoy" }}
        </span>
        <h1
          class="text-console-ink font-bold text-2xl sm:text-[28px] tracking-tight leading-tight"
        >
          MabiOps Console
        </h1>
        <p class="text-sm text-console-muted mt-1.5 max-w-2xl leading-relaxed">
          Supervisa el estado de tus proyectos, entregas recientes, progreso de
          actividades y tareas diarias desde una sola vista.
        </p>
      </div>

      <div class="flex flex-wrap items-center gap-2.5 shrink-0">
        <button
          type="button"
          @click="compareMode = !compareMode"
          :class="[
            'h-9 px-3.5 rounded-lg border text-xs font-medium transition-colors inline-flex items-center gap-2',
            compareMode
              ? 'border-console-primary-mid bg-console-primary-soft text-console-primary'
              : 'border-console-border bg-console-surface text-console-text hover:bg-console-bg',
          ]"
        >
          <span>Comparar</span>
        </button>

        <button
          type="button"
          @click="cycleRange"
          class="h-9 px-3.5 rounded-lg border border-console-border bg-console-surface hover:bg-console-bg text-xs font-medium text-console-text inline-flex items-center gap-1.5 transition-colors"
        >
          <span>{{ selectedRange }}</span>
          <ChevronDown class="w-3.5 h-3.5 text-console-muted" />
        </button>

        <RouterLink
          to="/admin/profile"
          class="h-9 px-3 rounded-lg border border-console-border bg-console-surface hover:bg-console-bg inline-flex items-center gap-2 transition-colors"
        >
          <span
            class="w-5 h-5 rounded-md bg-console-primary-soft text-console-primary text-[10px] font-bold flex items-center justify-center uppercase"
          >
            {{ (dataForm.name?.[0] || "M") + (dataForm.lastName?.[0] || "O") }}
          </span>
          <span class="text-xs font-medium text-console-ink">
            {{ dataForm.name || "Developer" }}
          </span>
        </RouterLink>
      </div>
    </header>

    <!-- 4 KPI Metric Cards -->
    <section
      class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 animate-fade-in-scale"
      aria-label="Métricas principales"
    >
      <article
        class="bg-console-surface border border-console-border rounded-2xl p-5 flex flex-col justify-between gap-4 shadow-[0_1px_2px_rgba(15,23,42,0.02)]"
      >
        <div class="flex items-center justify-between gap-2">
          <span class="text-xs font-medium text-console-muted">
            Horas registradas
          </span>
          <span class="w-2 h-2 rounded-full bg-console-primary shrink-0"></span>
        </div>
        <div class="flex items-end justify-between gap-2">
          <span
            class="text-2xl font-bold text-console-ink tracking-tight leading-none"
          >
            {{ userDashboardMetrics.totalPosts * 4 || 16 }}h
          </span>
          <span
            class="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-console-primary-soft text-console-primary"
          >
            +8h
          </span>
        </div>
      </article>

      <article
        class="bg-console-surface border border-console-border rounded-2xl p-5 flex flex-col justify-between gap-4 shadow-[0_1px_2px_rgba(15,23,42,0.02)]"
      >
        <div class="flex items-center justify-between gap-2">
          <span class="text-xs font-medium text-console-muted">
            Publicaciones
          </span>
          <span class="w-2 h-2 rounded-full bg-console-primary-mid shrink-0"></span>
        </div>
        <div class="flex items-end justify-between gap-2">
          <span
            class="text-2xl font-bold text-console-ink tracking-tight leading-none"
          >
            {{ userDashboardMetrics.totalPosts || 42 }}
          </span>
          <span
            class="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-console-primary-soft text-console-primary"
          >
            +1.2%
          </span>
        </div>
      </article>

      <article
        class="bg-console-surface border border-console-border rounded-2xl p-5 flex flex-col justify-between gap-4 shadow-[0_1px_2px_rgba(15,23,42,0.02)]"
      >
        <div class="flex items-center justify-between gap-2">
          <span class="text-xs font-medium text-console-muted">
            En progreso
          </span>
          <span class="w-2 h-2 rounded-full bg-console-primary-mid shrink-0"></span>
        </div>
        <div class="flex items-end justify-between gap-2">
          <span
            class="text-2xl font-bold text-console-ink tracking-tight leading-none"
          >
            {{ userDashboardMetrics.totalCollaborations || 2 }}
          </span>
          <span
            class="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-console-primary-soft text-console-primary"
          >
            Activo
          </span>
        </div>
      </article>

      <article
        class="bg-console-surface border border-console-border rounded-2xl p-5 flex flex-col justify-between gap-4 shadow-[0_1px_2px_rgba(15,23,42,0.02)]"
      >
        <div class="flex items-center justify-between gap-2">
          <span class="text-xs font-medium text-console-muted">
            Tareas completadas
          </span>
          <span class="w-2 h-2 rounded-full bg-console-primary-mid shrink-0"></span>
        </div>
        <div class="flex items-end justify-between gap-2">
          <span
            class="text-2xl font-bold text-console-ink tracking-tight leading-none"
          >
            {{ userDashboardMetrics.totalLikes || 14 }}
          </span>
          <span
            class="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-console-primary-soft text-console-primary"
          >
            +4
          </span>
        </div>
      </article>
    </section>

    <!-- Main 2-Column Analytics Section: Trend over time + Breakdown -->
    <section class="grid grid-cols-1 lg:grid-cols-12 gap-5 animate-fade-in-scale">
      <!-- Trend Card -->
      <div
        class="lg:col-span-8 bg-console-surface border border-console-border rounded-2xl p-6 flex flex-col justify-between gap-6 shadow-[0_1px_2px_rgba(15,23,42,0.02)]"
      >
        <div class="flex items-start justify-between gap-4">
          <div class="text-left">
            <h2 class="text-sm font-semibold text-console-ink tracking-tight">
              Tendencia de actividad
            </h2>
            <p class="text-xs text-console-muted mt-0.5">
              Resumen visual de entregas y despliegues en {{ selectedRange.toLowerCase() }}
            </p>
          </div>
          <span
            class="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-console-primary-soft text-console-primary shrink-0"
          >
            {{ compareMode ? "Comparativa activa" : "Vista general" }}
          </span>
        </div>

        <div class="flex flex-col gap-3">
          <div
            class="h-52 sm:h-60 w-full flex items-end gap-1.5 sm:gap-2.5 pt-4"
            role="img"
            aria-label="Gráfico de barras de tendencia de actividad"
          >
            <div
              v-for="(bar, index) in trendBars"
              :key="index"
              class="group relative flex-1 h-full flex items-end"
            >
              <div
                class="w-full rounded-t-md transition-all duration-300 group-hover:opacity-90"
                :class="bar.toneClass"
                :style="{ height: `${bar.height}%` }"
              ></div>
              <div
                class="pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity absolute -top-8 left-1/2 -translate-x-1/2 px-2 py-1 rounded-md bg-console-ink text-white text-[10px] font-mono whitespace-nowrap shadow-md z-10"
              >
                {{ bar.label }}: {{ bar.value }}
              </div>
            </div>
          </div>

          <div
            class="flex items-center justify-between text-[11px] font-medium text-console-muted pt-1"
          >
            <span>Inicio</span>
            <span>Mitad de periodo</span>
            <span>Actual</span>
          </div>
        </div>
      </div>

      <!-- Breakdown Card -->
      <div
        class="lg:col-span-4 bg-console-surface border border-console-border rounded-2xl p-6 flex flex-col justify-between gap-6 shadow-[0_1px_2px_rgba(15,23,42,0.02)]"
      >
        <div class="flex items-start justify-between gap-3">
          <div class="text-left">
            <h2 class="text-sm font-semibold text-console-ink tracking-tight">
              Desglose de proyectos
            </h2>
            <p class="text-xs text-console-muted mt-0.5">
              Avance de los proyectos recientes
            </p>
          </div>
          <RouterLink
            to="/admin/projects"
            class="text-xs font-medium text-console-primary hover:text-console-primary-hover transition-colors shrink-0"
          >
            Ver todos
          </RouterLink>
        </div>

        <div class="flex flex-col gap-5 flex-1 justify-center">
          <div
            v-for="item in breakdownItems"
            :key="item.name"
            class="flex flex-col gap-2"
          >
            <div class="flex items-center justify-between gap-2 text-xs">
              <span class="font-medium text-console-ink truncate">
                {{ item.name }}
                <span class="text-console-faint font-normal">
                  &middot; {{ item.meta }}
                </span>
              </span>
              <span class="font-semibold text-console-ink font-mono shrink-0">
                {{ item.percent }}%
              </span>
            </div>
            <div
              class="w-full h-2 rounded-full bg-console-subtle overflow-hidden"
            >
              <div
                class="h-full rounded-full bg-console-primary transition-all duration-500"
                :style="{ width: `${item.percent}%` }"
              ></div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Daily Tasks Section -->
    <section
      class="bg-console-surface border border-console-border rounded-2xl p-6 flex flex-col gap-5 shadow-[0_1px_2px_rgba(15,23,42,0.02)] animate-fade-in-scale"
    >
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div class="text-left">
          <h2 class="text-sm font-semibold text-console-ink tracking-tight">
            Tareas diarias ({{ tasks.length }})
          </h2>
          <p class="text-xs text-console-muted mt-0.5">
            Seguimiento rápido de pendientes y entregas en curso
          </p>
        </div>
        <button
          type="button"
          @click="addTask"
          class="h-9 px-3.5 rounded-lg border border-console-border bg-console-surface hover:bg-console-bg text-xs font-medium text-console-text hover:text-console-ink inline-flex items-center justify-center gap-1.5 transition-colors self-start sm:self-auto"
        >
          <Plus class="w-3.5 h-3.5 text-console-primary" stroke-width="2.2" />
          <span>Agregar tarea</span>
        </button>
      </div>

      <div
        class="divide-y divide-console-border border border-console-border rounded-xl overflow-hidden"
        role="group"
        aria-label="Lista de tareas diarias"
      >
        <div
          v-for="task in tasks"
          :key="task.id"
          @click="toggleTask(task)"
          @keydown.enter="toggleTask(task)"
          @keydown.space.prevent="toggleTask(task)"
          role="checkbox"
          :aria-checked="task.checked"
          tabindex="0"
          :class="[
            'px-4 py-3.5 flex items-center justify-between gap-4 transition-colors cursor-pointer focus-visible:ring-2 focus-visible:ring-console-primary/40 focus-visible:outline-none',
            task.checked
              ? 'bg-console-bg/70'
              : 'bg-console-surface hover:bg-console-bg/50',
          ]"
          :aria-label="`Tarea: ${task.title} del proyecto ${task.project}`"
        >
          <div class="flex items-start gap-3 min-w-0 text-left">
            <button
              type="button"
              tabindex="-1"
              class="mt-0.5 w-4.5 h-4.5 rounded-md flex items-center justify-center transition-colors cursor-pointer shrink-0 border"
              :class="
                task.checked
                  ? 'bg-console-primary border-console-primary text-white'
                  : 'border-console-border-strong bg-console-surface hover:border-console-primary'
              "
              :aria-label="task.checked ? 'Desmarcar tarea' : 'Marcar tarea'"
            >
              <Check
                v-if="task.checked"
                class="w-3 h-3 text-white"
                stroke-width="3"
              />
            </button>

            <div class="flex flex-col min-w-0">
              <div class="flex flex-wrap items-center gap-2">
                <h3
                  :class="[
                    'text-sm font-medium leading-snug truncate',
                    task.checked
                      ? 'line-through text-console-faint'
                      : 'text-console-ink',
                  ]"
                >
                  {{ task.title }}
                </h3>
                <span
                  v-if="task.timer"
                  class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-mono font-medium bg-emerald-50 text-emerald-700 border border-emerald-200/80"
                >
                  <span
                    class="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"
                  ></span>
                  {{ task.timer }}
                </span>
              </div>

              <div
                class="flex flex-wrap items-center gap-3 text-xs text-console-muted mt-1"
              >
                <span class="font-medium text-console-text">
                  {{ task.project }}
                </span>
                <span class="inline-flex items-center gap-1">
                  <Clock class="w-3.5 h-3.5 text-console-faint" />
                  {{ task.duration }}
                </span>
                <span class="inline-flex items-center gap-1">
                  <Paperclip class="w-3.5 h-3.5 text-console-faint" />
                  {{ task.attachments }} adjuntos
                </span>
              </div>
            </div>
          </div>

          <div class="flex items-center gap-2 shrink-0">
            <span
              v-if="task.status === 'New'"
              class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-amber-50 text-amber-700 border border-amber-200/70"
            >
              <span class="w-1.5 h-1.5 rounded-full bg-amber-500"></span>
              Nueva
            </span>
            <span
              v-else-if="task.status === 'In progress'"
              class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-console-primary-soft text-console-primary border border-console-primary-mid"
            >
              <span class="w-1.5 h-1.5 rounded-full bg-console-primary"></span>
              En progreso
            </span>
            <span
              v-else-if="task.status === 'Done'"
              class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-emerald-50 text-emerald-700 border border-emerald-200/70"
            >
              <span class="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
              Completada
            </span>
          </div>
        </div>
      </div>
    </section>

    <p class="text-[11px] text-console-faint text-left">
      MabiOps Console &middot; Vista general del espacio de trabajo
    </p>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, computed } from "vue";
import { storeToRefs } from "pinia";
import { Plus, Clock, Paperclip, Check, ChevronDown } from "lucide-vue-next";
import useUserStore from "@/store/user";
import usePostStore from "@/store/post";

const userStore = useUserStore();
const postStore = usePostStore();
const { dataForm, userDashboardMetrics } = storeToRefs(userStore);
const { postInfoRecent } = storeToRefs(postStore);

const currentDate = ref("");
const compareMode = ref(false);
const ranges = ["7 días", "30 días", "90 días"];
const rangeIndex = ref(1);
const selectedRange = computed(() => ranges[rangeIndex.value]);

const cycleRange = () => {
  rangeIndex.value = (rangeIndex.value + 1) % ranges.length;
};

const trendBars = computed(() => {
  const baseValues = compareMode.value
    ? [62, 74, 58, 49, 44, 88, 79, 71, 66, 59, 53, 48]
    : [68, 62, 55, 48, 42, 84, 77, 70, 64, 57, 50, 44];

  const tones = [
    "bg-console-bar-1",
    "bg-console-bar-2",
    "bg-console-bar-3",
    "bg-console-bar-4",
  ];

  return baseValues.map((height, idx) => ({
    height,
    value: Math.round(height * 0.6),
    label: `Día ${idx + 1}`,
    toneClass: tones[idx % tones.length],
  }));
});

const tasks = ref([
  {
    id: 1,
    project: "Coin Calc",
    title: "UI design_moodboard creation",
    duration: "2 hrs",
    attachments: 2,
    status: "New",
    checked: false,
  },
  {
    id: 2,
    project: "Fractal",
    title: "UI design_design layouts & assets",
    duration: "6 hrs",
    attachments: 8,
    timer: "01:22:45",
    status: "In progress",
    checked: false,
  },
  {
    id: 3,
    project: "Coin Calc",
    title: "UI design_presentation",
    duration: "1 hr",
    attachments: 2,
    status: "Done",
    checked: true,
  },
]);

const recentPost1Title = computed(() => {
  if (postInfoRecent.value && postInfoRecent.value.length > 0) {
    return postInfoRecent.value[0].title;
  }
  return "Coin Calc";
});

const recentPost2Title = computed(() => {
  if (postInfoRecent.value && postInfoRecent.value.length > 1) {
    return postInfoRecent.value[1].title;
  }
  return "Fractal";
});

const breakdownItems = computed(() => [
  { name: recentPost1Title.value, meta: "v1.4.2", percent: 58 },
  { name: recentPost2Title.value, meta: "v2.0-rc1", percent: 85 },
  { name: "MabiOps Core", meta: "Producción", percent: 68 },
  { name: "Preview Docs", meta: "Staging", percent: 47 },
]);

const updateDate = () => {
  const date = new Date();
  const months = [
    "Enero",
    "Febrero",
    "Marzo",
    "Abril",
    "Mayo",
    "Junio",
    "Julio",
    "Agosto",
    "Septiembre",
    "Octubre",
    "Noviembre",
    "Diciembre",
  ];
  currentDate.value = `${date.getDate()} ${months[date.getMonth()]}`;
};

const toggleTask = (task: any) => {
  task.checked = !task.checked;
  task.status = task.checked ? "Done" : "New";
};

const addTask = () => {
  const titles = [
    "Review blog post metrics & comments",
    "Write new SEO optimized descriptions",
    "Optimize dashboard page layout design",
    "Update user profile details",
    "Collaborate on draft validation & feedback",
  ];
  const randomTitle = titles[Math.floor(Math.random() * titles.length)];
  const randomProject = Math.random() > 0.5 ? "Coin Calc" : "Fractal";
  tasks.value.push({
    id: Date.now(),
    project: randomProject,
    title: randomTitle,
    duration: "1 hr",
    attachments: Math.floor(Math.random() * 5) + 1,
    status: "New",
    checked: false,
    timer: undefined,
  });
};

const getData = async () => {
  await Promise.allSettled([
    userStore.getUserDashboardMetrics(),
    postStore.getPostInfoRecent(),
  ]);
};

onMounted(() => {
  updateDate();
  getData();
});
</script>
