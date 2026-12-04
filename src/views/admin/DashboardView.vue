<template>
  <div class="w-full max-w-7xl mx-auto flex flex-col gap-6 px-4 py-6 sm:px-6 lg:px-8 lg:py-8 select-none">
    <header class="flex flex-col lg:flex-row lg:items-end justify-between gap-4 animate-fade-in-scale">
      <div class="flex flex-col text-left">
        <span class="text-[11px] font-semibold uppercase tracking-[0.08em] text-console-muted mb-1">
          DEVELOPER &middot; {{ currentDate }}
        </span>
        <h1 class="text-console-ink font-bold text-2xl sm:text-[28px] tracking-tight leading-tight">
          Deployment Console
        </h1>
        <p class="text-sm text-console-muted mt-1.5 max-w-2xl leading-relaxed">
          Supervisa tus repositorios vinculados, estado de despliegues, commits
          recientes, tiempos de ejecución y logs en tiempo real.
        </p>
      </div>

      <div class="flex flex-wrap items-center gap-2.5 shrink-0">
        <button type="button" :disabled="isRefreshing" @click="refreshDashboard"
          class="h-9 px-3.5 rounded-lg border border-console-border bg-console-surface hover:bg-console-bg text-xs font-medium text-console-text inline-flex items-center gap-1.5 transition-colors disabled:opacity-60">
          <RefreshCw class="w-3.5 h-3.5 text-console-muted" :class="{ 'animate-spin': isRefreshing }" />
          <span>Actualizar</span>
        </button>

        <button type="button" @click="cycleRange"
          class="h-9 px-3.5 rounded-lg border border-console-border bg-console-surface hover:bg-console-bg text-xs font-medium text-console-text inline-flex items-center gap-1.5 transition-colors">
          <span>{{ selectedRangeLabel }}</span>
          <ChevronDown class="w-3.5 h-3.5 text-console-muted" />
        </button>

        <RouterLink to="/admin/profile"
          class="h-9 px-3 rounded-lg border border-console-border bg-console-surface hover:bg-console-bg inline-flex items-center gap-2 transition-colors">
          <span
            class="w-5 h-5 rounded-md bg-console-primary-soft text-console-primary text-[10px] font-bold flex items-center justify-center uppercase">
            {{ userInitials }}
          </span>
          <span class="text-xs font-medium text-console-ink">
            {{ userDisplayName }}
          </span>
        </RouterLink>
      </div>
    </header>

    <section class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 animate-fade-in-scale"
      aria-label="Métricas principales de despliegues">
      <article
        class="bg-console-surface border border-console-border rounded-2xl p-5 flex flex-col justify-between gap-4 shadow-[0_1px_2px_rgba(15,23,42,0.02)]">
        <div class="flex items-center justify-between gap-2">
          <span class="text-xs font-medium text-console-muted">
            Despliegues ({{ selectedRangeLabel }})
          </span>
          <span class="w-2 h-2 rounded-full bg-console-primary shrink-0"></span>
        </div>
        <div class="flex items-end justify-between gap-2">
          <span class="text-2xl font-bold text-console-ink tracking-tight leading-none">
            {{ filteredDeployments.length }}
          </span>
          <span
            class="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-console-primary-soft text-console-primary">
            {{ activeProjectsCount }}/{{ projects.length }} activos
          </span>
        </div>
      </article>

      <article
        class="bg-console-surface border border-console-border rounded-2xl p-5 flex flex-col justify-between gap-4 shadow-[0_1px_2px_rgba(15,23,42,0.02)]">
        <div class="flex items-center justify-between gap-2">
          <span class="text-xs font-medium text-console-muted">
            Tasa de éxito
          </span>
          <span class="w-2 h-2 rounded-full shrink-0"
            :class="successRate >= 80 ? 'bg-emerald-500' : 'bg-amber-400'"></span>
        </div>
        <div class="flex items-end justify-between gap-2">
          <span class="text-2xl font-bold text-console-ink tracking-tight leading-none">
            {{ successRate }}%
          </span>
          <span
            class="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-console-primary-soft text-console-primary">
            {{ successCount }} exitosos
          </span>
        </div>
      </article>

      <article
        class="bg-console-surface border border-console-border rounded-2xl p-5 flex flex-col justify-between gap-4 shadow-[0_1px_2px_rgba(15,23,42,0.02)]">
        <div class="flex items-center justify-between gap-2">
          <span class="text-xs font-medium text-console-muted">
            Duración promedio
          </span>
          <span class="w-2 h-2 rounded-full bg-console-primary-mid shrink-0"></span>
        </div>
        <div class="flex items-end justify-between gap-2">
          <span class="text-2xl font-bold text-console-ink tracking-tight leading-none">
            {{ averageDurationFormatted }}
          </span>
          <span
            class="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-console-primary-soft text-console-primary">
            {{ runningCount }} en curso
          </span>
        </div>
      </article>

      <article
        class="bg-console-surface border border-console-border rounded-2xl p-5 flex flex-col justify-between gap-4 shadow-[0_1px_2px_rgba(15,23,42,0.02)]">
        <div class="flex items-center justify-between gap-2">
          <span class="text-xs font-medium text-console-muted">
            Despliegues fallidos
          </span>
          <span class="w-2 h-2 rounded-full shrink-0"
            :class="failedCount > 0 ? 'bg-rose-500' : 'bg-console-primary-mid'"></span>
        </div>
        <div class="flex items-end justify-between gap-2">
          <span class="text-2xl font-bold text-console-ink tracking-tight leading-none">
            {{ failedCount }}
          </span>
          <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold" :class="failedCount > 0
            ? 'bg-rose-50 text-rose-700'
            : 'bg-emerald-50 text-emerald-700'
            ">
            {{ failedCount > 0 ? "Revisar logs" : "Sin errores" }}
          </span>
        </div>
      </article>
    </section>

    <section class="grid grid-cols-1 lg:grid-cols-12 gap-5 animate-fade-in-scale">
      <div
        class="lg:col-span-8 bg-console-surface border border-console-border rounded-2xl p-6 flex flex-col justify-between gap-6 shadow-[0_1px_2px_rgba(15,23,42,0.02)]">
        <div class="flex items-start justify-between gap-4">
          <div class="text-left">
            <h2 class="text-sm font-semibold text-console-ink tracking-tight">
              Tendencia de despliegues
            </h2>
            <p class="text-xs text-console-muted mt-0.5">
              Actividad diaria acumulada de los últimos {{ selectedDays }} días
            </p>
          </div>
          <span
            class="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-console-primary-soft text-console-primary shrink-0">
            {{ filteredDeployments.length > 0 ? "Datos en vivo" : "Sin despliegues aún" }}
          </span>
        </div>

        <div class="flex flex-col gap-3">
          <div class="h-52 sm:h-60 w-full flex items-end gap-1.5 sm:gap-2.5 pt-4" role="img"
            aria-label="Gráfico de tendencia de despliegues">
            <div v-for="(bar, index) in trendBars" :key="index" class="group relative flex-1 h-full flex items-end">
              <div class="w-full rounded-t-md transition-all duration-300 group-hover:opacity-90"
                :class="bar.count > 0 ? bar.toneClass : 'bg-console-subtle'" :style="{ height: `${bar.height}%` }">
              </div>
              <div
                class="pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity absolute -top-9 left-1/2 -translate-x-1/2 px-2 py-1 rounded-md bg-console-ink text-white text-[10px] font-mono whitespace-nowrap shadow-md z-10">
                {{ bar.label }} &middot; {{ bar.count }} deploy{{ bar.count === 1 ? "" : "s" }}
              </div>
            </div>
          </div>

          <div class="flex items-center justify-between text-[11px] font-medium text-console-muted pt-1">
            <span>{{ trendBars[0]?.label }}</span>
            <span>{{ trendBars[Math.floor(trendBars.length / 2)]?.label }}</span>
            <span>{{ trendBars[trendBars.length - 1]?.label }}</span>
          </div>
        </div>
      </div>

      <div
        class="lg:col-span-4 bg-console-surface border border-console-border rounded-2xl p-6 flex flex-col justify-between gap-6 shadow-[0_1px_2px_rgba(15,23,42,0.02)]">
        <div class="flex items-start justify-between gap-3">
          <div class="text-left">
            <h2 class="text-sm font-semibold text-console-ink tracking-tight">
              Desglose por proyecto
            </h2>
            <p class="text-xs text-console-muted mt-0.5">
              Tasa de éxito y actividad reciente
            </p>
          </div>
          <RouterLink to="/admin/projects"
            class="text-xs font-medium text-console-primary hover:text-console-primary-hover transition-colors shrink-0">
            Ver todos
          </RouterLink>
        </div>

        <div v-if="projectBreakdown.length === 0"
          class="flex-1 flex flex-col items-center justify-center text-center py-8 gap-2">
          <GitBranch class="w-6 h-6 text-console-faint" />
          <p class="text-xs text-console-muted">
            Vincula tu primer proyecto de GitHub para ver métricas de despliegue.
          </p>
          <RouterLink to="/admin/projects/new" class="mt-1 text-xs font-medium text-console-primary hover:underline">
            + Crear proyecto
          </RouterLink>
        </div>

        <div v-else class="flex flex-col gap-5 flex-1 justify-center">
          <RouterLink v-for="item in projectBreakdown" :key="item.projectId" :to="{
            name: 'admin-project-deployments',
            params: { id: item.projectId },
          }" class="group flex flex-col gap-2">
            <div class="flex items-center justify-between gap-2 text-xs">
              <span class="font-medium text-console-ink group-hover:text-console-primary transition-colors truncate">
                {{ item.name }}
                <span class="text-console-faint font-normal font-mono">
                  &middot; {{ item.branch }}
                </span>
              </span>
              <span class="font-semibold text-console-ink font-mono shrink-0">
                {{ item.rate }}%
              </span>
            </div>
            <div class="w-full h-2 rounded-full bg-console-subtle overflow-hidden">
              <div class="h-full rounded-full transition-all duration-500"
                :class="item.active ? 'bg-console-primary' : 'bg-slate-300'"
                :style="{ width: `${Math.max(item.rate, 6)}%` }"></div>
            </div>
          </RouterLink>
        </div>
      </div>
    </section>

    <section
      class="bg-console-surface border border-console-border rounded-2xl p-6 flex flex-col gap-5 shadow-[0_1px_2px_rgba(15,23,42,0.02)] animate-fade-in-scale">
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div class="text-left">
          <h2 class="text-sm font-semibold text-console-ink tracking-tight">
            Despliegues recientes ({{ filteredDeployments.length }})
          </h2>
          <p class="text-xs text-console-muted mt-0.5">
            Últimas ejecuciones disparadas por webhooks de GitHub en tus proyectos
          </p>
        </div>
        <RouterLink to="/admin/projects"
          class="h-9 px-3.5 rounded-lg border border-console-border bg-console-surface hover:bg-console-bg text-xs font-medium text-console-text hover:text-console-ink inline-flex items-center gap-1.5 transition-colors self-start sm:self-auto">
          <Terminal class="w-3.5 h-3.5 text-console-primary" />
          <span>Administrar proyectos</span>
        </RouterLink>
      </div>

      <div v-if="loadingOverview && filteredDeployments.length === 0"
        class="py-10 flex items-center justify-center gap-2 text-xs text-console-muted">
        <Loader2 class="w-4 h-4 animate-spin text-console-primary" />
        <span>Cargando despliegues recientes...</span>
      </div>

      <div v-else-if="filteredDeployments.length === 0"
        class="py-10 px-4 bg-console-bg/70 border border-dashed border-console-border rounded-xl text-center flex flex-col items-center gap-2">
        <Rocket class="w-6 h-6 text-console-faint" />
        <p class="text-xs font-medium text-console-ink">
          Todavía no hay despliegues registrados en este periodo
        </p>
        <p class="text-xs text-console-muted max-w-md">
          Cuando hagas <code class="font-mono">git push</code> a una rama vinculada,
          el webhook encolará automáticamente el script de despliegue y podrás
          ver los logs aquí.
        </p>
      </div>

      <div v-else class="divide-y divide-console-border border border-console-border rounded-xl overflow-hidden">
        <RouterLink v-for="deploy in filteredDeployments.slice(0, 8)" :key="`${deploy.projectId}-${deploy.id}`" :to="{
          name: 'admin-project-deployments',
          params: { id: deploy.projectId },
          query: { deploymentId: deploy.id },
        }"
          class="px-4 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-console-surface hover:bg-console-bg/70 transition-colors text-left">
          <div class="flex items-start gap-3 min-w-0">
            <span class="mt-1.5 w-2 h-2 rounded-full shrink-0" :class="statusDotClass(deploy.status)"></span>

            <div class="flex flex-col min-w-0">
              <div class="flex flex-wrap items-center gap-2">
                <span class="text-sm font-semibold text-console-ink truncate">
                  {{ projectNameById(deploy.projectId) }}
                </span>
                <code v-if="deploy.commitHash"
                  class="px-1.5 py-0.5 rounded bg-console-subtle text-[11px] font-mono text-console-text">
                  {{ deploy.commitHash.slice(0, 7) }}
                </code>
                <span class="text-xs text-console-muted truncate max-w-md">
                  {{ deploy.commitMessage || "Sin mensaje de commit" }}
                </span>
              </div>

              <div class="flex flex-wrap items-center gap-3 text-[11px] text-console-muted mt-1">
                <span v-if="deploy.pusher" class="inline-flex items-center gap-1">
                  <User class="w-3 h-3 text-console-faint" />
                  {{ deploy.pusher }}
                </span>
                <span class="inline-flex items-center gap-1 font-mono">
                  <Clock class="w-3 h-3 text-console-faint" />
                  {{ formatDurationMs(deploy.durationMs) }}
                </span>
                <span>{{ formatDateTime(deploy.startedAt) }}</span>
              </div>
            </div>
          </div>

          <div class="flex items-center gap-2.5 shrink-0 self-end sm:self-center">
            <span class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-medium border"
              :class="statusBadgeClass(deploy.status)">
              {{ statusLabel(deploy.status) }}
            </span>

            <span class="text-xs font-medium text-console-primary inline-flex items-center gap-1">
              Logs
              <ArrowUpRight class="w-3.5 h-3.5" />
            </span>
          </div>
        </RouterLink>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted } from "vue";
import { storeToRefs } from "pinia";
import {
  ChevronDown,
  RefreshCw,
  GitBranch,
  Terminal,
  Rocket,
  Clock,
  User,
  ArrowUpRight,
  Loader2,
} from "lucide-vue-next";
import type { DeploymentStatus } from "@/entities/logs";
import useUserStore from "@/store/user";
import useProjectStore from "@/store/project";
import useLogsStore from "@/store/logs";
import { formatDateTime, formatDurationMs } from "@/helpers/mappers/formatters";

const userStore = useUserStore();
const projectStore = useProjectStore();
const logsStore = useLogsStore();

const { dataForm } = storeToRefs(userStore);
const { projects } = storeToRefs(projectStore);
const { recentDeployments, loadingOverview, lastDeploymentEvent } =
  storeToRefs(logsStore);

const isRefreshing = ref(false);
const rangeOptions = [
  { label: "7 días", days: 7 },
  { label: "14 días", days: 14 },
  { label: "30 días", days: 30 },
];
const rangeIndex = ref(1);

const selectedRangeLabel = computed(
  () => rangeOptions[rangeIndex.value]?.label ?? "14 días",
);
const selectedDays = computed(() => rangeOptions[rangeIndex.value]?.days ?? 14);

const cycleRange = () => {
  rangeIndex.value = (rangeIndex.value + 1) % rangeOptions.length;
};

const currentDate = computed(() =>
  new Date().toLocaleDateString("es-ES", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }),
);

const userDisplayName = computed(() => {
  const full = `${dataForm.value.firstName} ${dataForm.value.lastName}`.trim();
  return full || dataForm.value.email || "Developer";
});

const userInitials = computed(() => {
  const first = dataForm.value.firstName?.[0] || dataForm.value.email?.[0] || "M";
  const second = dataForm.value.lastName?.[0] || "O";
  return `${first}${second}`.toUpperCase();
});

const activeProjectsCount = computed(
  () => projects.value.filter((p) => p.active).length,
);

const filteredDeployments = computed(() => {
  const cutoff = Date.now() - selectedDays.value * 24 * 60 * 60 * 1000;
  return recentDeployments.value.filter((d) => {
    if (!d.startedAt) return true;
    const ts = new Date(d.startedAt).getTime();
    return Number.isNaN(ts) || ts >= cutoff;
  });
});

const successCount = computed(
  () => filteredDeployments.value.filter((d) => d.status === "success").length,
);
const failedCount = computed(
  () => filteredDeployments.value.filter((d) => d.status === "failed").length,
);
const runningCount = computed(
  () =>
    filteredDeployments.value.filter(
      (d) => d.status === "running" || d.status === "pending",
    ).length,
);

const successRate = computed(() => {
  const completed = successCount.value + failedCount.value;
  if (completed === 0) return 100;
  return Math.round((successCount.value / completed) * 1000) / 10;
});

const averageDurationFormatted = computed(() => {
  const withDuration = filteredDeployments.value.filter((d) => d.durationMs > 0);
  if (withDuration.length === 0) return "—";
  const avg =
    withDuration.reduce((sum, item) => sum + item.durationMs, 0) /
    withDuration.length;
  return formatDurationMs(Math.round(avg));
});

const trendBars = computed(() => {
  const buckets = 12;
  const now = new Date();
  const msPerBucket = (selectedDays.value * 24 * 60 * 60 * 1000) / buckets;
  const tones = [
    "bg-console-bar-1",
    "bg-console-bar-2",
    "bg-console-bar-3",
    "bg-console-bar-4",
  ];

  const counts: { label: string; count: number }[] = [];
  for (let i = buckets - 1; i >= 0; i--) {
    const end = now.getTime() - i * msPerBucket;
    const start = end - msPerBucket;
    const bucketDate = new Date(end);
    const label = bucketDate.toLocaleDateString("es-ES", {
      day: "numeric",
      month: "short",
    });

    const count = filteredDeployments.value.filter((d) => {
      if (!d.startedAt) return false;
      const ts = new Date(d.startedAt).getTime();
      return ts >= start && ts <= end;
    }).length;

    counts.push({ label, count });
  }

  const maxCount = Math.max(1, ...counts.map((c) => c.count));

  return counts.map((item, idx) => ({
    label: item.label,
    count: item.count,
    height: item.count === 0 ? 8 : Math.max(18, Math.round((item.count / maxCount) * 95)),
    toneClass: tones[idx % tones.length],
  }));
});

const projectBreakdown = computed(() => {
  return projects.value.slice(0, 4).map((project) => {
    const projDeploys = filteredDeployments.value.filter(
      (d) => d.projectId === project.id,
    );
    const ok = projDeploys.filter((d) => d.status === "success").length;
    const fail = projDeploys.filter((d) => d.status === "failed").length;
    const completed = ok + fail;
    const rate = completed > 0 ? Math.round((ok / completed) * 100) : project.active ? 100 : 0;

    return {
      projectId: project.id,
      name: project.repoFullName,
      branch: project.branch,
      active: project.active,
      rate,
    };
  });
});

const projectNameById = (projectId: number) => {
  const match = projects.value.find((p) => p.id === projectId);
  return match ? match.repoFullName : `Proyecto #${projectId}`;
};

const statusLabel = (status: DeploymentStatus) => {
  switch (status) {
    case "success":
      return "Exitoso";
    case "failed":
      return "Fallido";
    case "running":
      return "Ejecutando";
    default:
      return "En cola";
  }
};

const statusBadgeClass = (status: DeploymentStatus) => {
  switch (status) {
    case "success":
      return "bg-emerald-50 text-emerald-700 border-emerald-200";
    case "failed":
      return "bg-rose-50 text-rose-700 border-rose-200";
    case "running":
      return "bg-console-primary-soft text-console-primary border-console-primary-mid";
    default:
      return "bg-amber-50 text-amber-700 border-amber-200";
  }
};

const statusDotClass = (status: DeploymentStatus) => {
  switch (status) {
    case "success":
      return "bg-emerald-500";
    case "failed":
      return "bg-rose-500";
    case "running":
      return "bg-console-primary animate-pulse";
    default:
      return "bg-amber-400";
  }
};

const refreshDashboard = async () => {
  isRefreshing.value = true;
  try {
    await projectStore.getProjects({ page: 1, pageSize: 20, search: "" });
    const ids = projects.value.map((p) => p.id);
    await logsStore.getRecentDeploymentsOverview(ids);
  } finally {
    isRefreshing.value = false;
  }
};

watch(lastDeploymentEvent, (event) => {
  if (!event) return;
  const ids = projects.value.map((p) => p.id);
  if (ids.length > 0) {
    logsStore.getRecentDeploymentsOverview(ids);
  }
});

onMounted(() => {
  refreshDashboard();
});
</script>
