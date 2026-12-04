<template>
  <section class="w-full max-w-7xl mx-auto flex flex-col gap-6 px-4 py-6 sm:px-6 lg:px-8 lg:py-8"
    aria-labelledby="deployments-title">
    <header class="flex flex-col lg:flex-row lg:items-end justify-between gap-4 animate-fade-in-scale">
      <div class="flex items-start gap-3">
        <RouterLink to="/admin/projects"
          class="mt-1 w-9 h-9 flex items-center justify-center text-console-muted hover:text-console-ink bg-console-surface hover:bg-console-bg border border-console-border rounded-lg transition-colors shrink-0"
          aria-label="Volver a proyectos">
          <ArrowLeft :size="16" />
        </RouterLink>

        <div class="flex flex-col text-left">
          <span class="text-[11px] font-semibold uppercase tracking-[0.08em] text-console-muted mb-1">
            DESPLIEGUES &amp; LOGS
          </span>
          <div class="flex flex-wrap items-center gap-2.5">
            <h1 id="deployments-title"
              class="text-console-ink font-bold text-2xl sm:text-[28px] tracking-tight leading-tight">
              {{ currentProject?.repoFullName || `Proyecto #${projectId}` }}
            </h1>
            <span v-if="currentProject"
              class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-medium border" :class="currentProject.active
                ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                : 'bg-slate-100 text-slate-600 border-slate-200'
                ">
              <span class="w-1.5 h-1.5 rounded-full"
                :class="currentProject.active ? 'bg-emerald-500' : 'bg-slate-400'"></span>
              {{ currentProject.active ? "Webhook activo" : "Pausado" }}
            </span>
          </div>

          <div v-if="currentProject" class="flex flex-wrap items-center gap-3 text-xs text-console-muted mt-1.5">
            <span class="inline-flex items-center gap-1 font-mono text-console-primary">
              <GitBranch :size="13" />
              {{ currentProject.branch }}
            </span>
            <span class="inline-flex items-center gap-1 font-mono">
              <Terminal :size="13" class="text-console-faint" />
              {{ currentProject.deployCommand }}
            </span>
            <span class="font-mono text-console-faint">
              Repo ID #{{ currentProject.repoGithubId }}
            </span>
          </div>
        </div>
      </div>

      <div class="flex flex-wrap items-center gap-2.5">
        <button type="button" :disabled="loading" @click="refreshAll"
          class="h-9 px-3.5 rounded-lg border border-console-border bg-console-surface hover:bg-console-bg text-xs font-medium text-console-text inline-flex items-center gap-1.5 transition-colors disabled:opacity-60">
          <RefreshCw :size="14" :class="{ 'animate-spin': loading }" />
          <span>Actualizar</span>
        </button>

        <RouterLink v-if="currentProject" :to="{ name: 'admin-project-edit', params: { id: currentProject.id } }"
          class="h-9 px-3.5 rounded-lg border border-console-border bg-console-surface hover:bg-console-bg text-xs font-medium text-console-text inline-flex items-center gap-1.5 transition-colors">
          <FileEdit :size="14" />
          <span>Editar proyecto</span>
        </RouterLink>
      </div>
    </header>

    <div class="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start animate-fade-in-scale">
      <div
        class="lg:col-span-4 bg-console-surface border border-console-border rounded-2xl overflow-hidden flex flex-col shadow-[0_1px_2px_rgba(15,23,42,0.02)]">
        <div class="px-5 py-4 border-b border-console-border flex items-center justify-between gap-2">
          <div class="text-left">
            <h2 class="text-sm font-semibold text-console-ink">
              Historial de despliegues
            </h2>
            <p class="text-xs text-console-muted mt-0.5">
              {{ pagination.total }} ejecuciones registradas
            </p>
          </div>
          <span
            class="px-2 py-0.5 rounded-full text-[11px] font-mono font-medium bg-console-primary-soft text-console-primary">
            Pág. {{ pagination.page }}
          </span>
        </div>

        <div v-if="loading && deployments.length === 0" class="p-6 flex flex-col gap-3">
          <div v-for="n in 4" :key="n" class="h-16 rounded-xl bg-console-subtle animate-pulse"></div>
        </div>

        <div v-else-if="deployments.length === 0" class="p-8 text-center flex flex-col items-center gap-2">
          <Rocket :size="22" class="text-console-faint" />
          <p class="text-xs font-medium text-console-ink">
            Sin despliegues todavía
          </p>
          <p class="text-xs text-console-muted leading-relaxed">
            Realiza un push a la rama configurada para ver la trazabilidad aquí.
          </p>
        </div>

        <div v-else class="divide-y divide-console-border max-h-152 overflow-y-auto">
          <button v-for="item in deployments" :key="item.id" type="button" @click="selectDeployment(item.id)"
            class="w-full px-4 py-3.5 text-left transition-colors flex flex-col gap-2" :class="currentDeployment?.id === item.id
              ? 'bg-console-primary-soft/75 border-l-2 border-l-console-primary'
              : 'bg-console-surface hover:bg-console-bg/70'
              ">
            <div class="flex items-center justify-between gap-2">
              <div class="flex items-center gap-2 min-w-0">
                <span class="w-2 h-2 rounded-full shrink-0" :class="statusDotClass(item.status)"></span>
                <span class="text-xs font-semibold text-console-ink font-mono">
                  #{{ item.id }}
                </span>
                <code v-if="item.commitHash"
                  class="px-1.5 py-0.5 rounded bg-console-subtle text-[10px] font-mono text-console-text">
                  {{ item.commitHash.slice(0, 7) }}
                </code>
              </div>

              <span class="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-medium border shrink-0"
                :class="statusBadgeClass(item.status)">
                {{ statusLabel(item.status) }}
              </span>
            </div>

            <p class="text-xs text-console-text line-clamp-1">
              {{ item.commitMessage || "Sin mensaje de commit" }}
            </p>

            <div class="flex items-center justify-between text-[11px] text-console-faint">
              <span class="truncate">{{ item.pusher || "webhook" }}</span>
              <span class="font-mono shrink-0">
                {{ formatDurationMs(item.durationMs) }}
              </span>
            </div>
          </button>
        </div>

        <div v-if="pagination.totalPages > 1"
          class="px-4 py-3 border-t border-console-border bg-console-bg/50 flex items-center justify-between gap-2">
          <button type="button" :disabled="pagination.page <= 1" @click="changePage(pagination.page - 1)"
            class="h-8 px-2.5 rounded-lg border border-console-border bg-console-surface text-xs font-medium text-console-text hover:bg-console-bg disabled:opacity-40">
            Anterior
          </button>
          <span class="text-xs font-mono text-console-muted">
            {{ pagination.page }} / {{ pagination.totalPages }}
          </span>
          <button type="button" :disabled="pagination.page >= pagination.totalPages"
            @click="changePage(pagination.page + 1)"
            class="h-8 px-2.5 rounded-lg border border-console-border bg-console-surface text-xs font-medium text-console-text hover:bg-console-bg disabled:opacity-40">
            Siguiente
          </button>
        </div>
      </div>

      <div
        class="lg:col-span-8 bg-console-surface border border-console-border rounded-2xl overflow-hidden flex flex-col shadow-[0_1px_2px_rgba(15,23,42,0.02)]">
        <div v-if="!currentDeployment" class="p-14 flex flex-col items-center justify-center text-center gap-3">
          <div
            class="w-12 h-12 rounded-xl bg-console-primary-soft text-console-primary flex items-center justify-center">
            <Terminal :size="22" />
          </div>
          <h2 class="text-sm font-semibold text-console-ink">
            Selecciona un despliegue
          </h2>
          <p class="text-xs text-console-muted max-w-sm">
            Elige una ejecución del historial para inspeccionar su metadata,
            código de salida y logs línea por línea.
          </p>
        </div>

        <template v-else>
          <div class="p-5 border-b border-console-border flex flex-col gap-4 text-left">
            <div class="flex flex-wrap items-start justify-between gap-3">
              <div class="flex flex-col gap-1 min-w-0">
                <div class="flex flex-wrap items-center gap-2">
                  <span class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold border"
                    :class="statusBadgeClass(currentDeployment.status)">
                    <span class="w-1.5 h-1.5 rounded-full" :class="statusDotClass(currentDeployment.status)"></span>
                    {{ statusLabel(currentDeployment.status) }}
                  </span>

                  <span class="text-sm font-bold text-console-ink font-mono">
                    Despliegue #{{ currentDeployment.id }}
                  </span>

                  <span v-if="isLivePolling"
                    class="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[11px] font-medium bg-console-primary-soft text-console-primary">
                    <span class="w-1.5 h-1.5 rounded-full bg-console-primary animate-ping"></span>
                    Polling en vivo (3s)
                  </span>
                </div>

                <p class="text-sm font-medium text-console-ink mt-1">
                  {{ currentDeployment.commitMessage || "Sin mensaje de commit" }}
                </p>
              </div>

              <div class="flex items-center gap-2 shrink-0">
                <button type="button" @click="refreshSelectedLogs" :disabled="loadingLogs"
                  class="h-8 px-3 rounded-lg border border-console-border bg-console-surface hover:bg-console-bg text-xs font-medium text-console-text inline-flex items-center gap-1.5 transition-colors disabled:opacity-60">
                  <RefreshCw :size="13" :class="{ 'animate-spin': loadingLogs }" />
                  <span>Recargar logs</span>
                </button>

                <button type="button" @click="copyAllLogs" :disabled="filteredLogs.length === 0"
                  class="h-8 px-3 rounded-lg border border-console-border bg-console-surface hover:bg-console-bg text-xs font-medium text-console-text inline-flex items-center gap-1.5 transition-colors disabled:opacity-40">
                  <Check v-if="copiedLogs" :size="13" class="text-emerald-600" />
                  <Copy v-else :size="13" />
                  <span>{{ copiedLogs ? "Copiado" : "Copiar" }}</span>
                </button>
              </div>
            </div>

            <div class="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-3 border-t border-console-border text-xs">
              <div class="flex flex-col gap-0.5">
                <span class="text-[11px] text-console-faint">Commit</span>
                <code class="font-mono font-semibold text-console-ink">
                  {{ currentDeployment.commitHash?.slice(0, 12) || "—" }}
                </code>
              </div>

              <div class="flex flex-col gap-0.5">
                <span class="text-[11px] text-console-faint">Pusher</span>
                <span class="font-medium text-console-ink truncate">
                  {{ currentDeployment.pusher || "—" }}
                </span>
              </div>

              <div class="flex flex-col gap-0.5">
                <span class="text-[11px] text-console-faint">Duración / Exit</span>
                <span class="font-mono font-medium text-console-ink">
                  {{ formatDurationMs(currentDeployment.durationMs) }}
                  <span v-if="currentDeployment.exitCode !== null" class="ml-1" :class="currentDeployment.exitCode === 0
                    ? 'text-emerald-600'
                    : 'text-rose-600'
                    ">
                    (exit {{ currentDeployment.exitCode }})
                  </span>
                </span>
              </div>

              <div class="flex flex-col gap-0.5">
                <span class="text-[11px] text-console-faint">Inicio</span>
                <span class="font-medium text-console-ink">
                  {{ formatDateTime(currentDeployment.startedAt) }}
                </span>
              </div>
            </div>
          </div>

          <div
            class="px-5 py-2.5 bg-console-bg/70 border-b border-console-border flex flex-wrap items-center justify-between gap-2">
            <div class="flex items-center gap-1.5">
              <button v-for="tab in streamTabs" :key="tab.value" type="button" @click="streamFilter = tab.value" :class="[
                'px-2.5 py-1 rounded-lg text-[11px] font-medium transition-colors inline-flex items-center gap-1.5',
                streamFilter === tab.value
                  ? 'bg-console-surface text-console-ink border border-console-border shadow-2xs'
                  : 'text-console-muted hover:text-console-ink',
              ]">
                <span>{{ tab.label }}</span>
                <span class="font-mono text-[10px] text-console-faint">
                  {{ countByStream(tab.value) }}
                </span>
              </button>
            </div>

            <span class="text-[11px] font-mono text-console-faint">
              {{ filteredLogs.length }} líneas
            </span>
          </div>

          <div ref="terminalRef"
            class="bg-[#0f172a] text-slate-200 font-mono text-xs leading-relaxed p-4 sm:p-5 min-h-96 max-h-140 overflow-y-auto text-left select-text">
            <div v-if="loadingLogs && logs.length === 0"
              class="h-64 flex items-center justify-center gap-2 text-slate-400">
              <Loader2 :size="16" class="animate-spin text-blue-400" />
              <span>Cargando salida del despliegue...</span>
            </div>

            <div v-else-if="filteredLogs.length === 0"
              class="h-64 flex flex-col items-center justify-center text-slate-400 gap-1.5">
              <Terminal :size="20" class="text-slate-500" />
              <span>No hay líneas de log para este filtro.</span>
            </div>

            <div v-else class="flex flex-col gap-0.5">
              <div v-for="line in filteredLogs" :key="line.id || line.lineNumber"
                class="flex items-start gap-3 px-2 py-0.5 rounded" :class="logRowClass(line.stream)">
                <span class="text-slate-500 select-none w-8 text-right shrink-0">
                  {{ line.lineNumber }}
                </span>
                <span class="text-[10px] uppercase font-semibold px-1.5 py-0.5 rounded shrink-0 leading-none mt-0.5"
                  :class="logTagClass(line.stream)">
                  {{ line.stream }}
                </span>
                <span class="whitespace-pre-wrap break-words flex-1">
                  {{ line.message }}
                </span>
              </div>
            </div>
          </div>
        </template>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted, onBeforeUnmount, nextTick } from "vue";
import { useRoute } from "vue-router";
import { storeToRefs } from "pinia";
import { useToast } from "vue-toastification";
import {
  ArrowLeft,
  GitBranch,
  Terminal,
  RefreshCw,
  FileEdit,
  Rocket,
  Copy,
  Check,
  Loader2,
} from "lucide-vue-next";
import type { DeploymentStatus, LogStream } from "@/entities/logs";
import useProjectStore from "@/store/project";
import useLogsStore from "@/store/logs";
import { formatDateTime, formatDurationMs } from "@/helpers/mappers/formatters";

const route = useRoute();
const toast = useToast();
const projectStore = useProjectStore();
const logsStore = useLogsStore();

const { currentProject } = storeToRefs(projectStore);
const {
  deployments,
  currentDeployment,
  logs,
  pagination,
  loading,
  loadingLogs,
  lastDeploymentEvent,
} = storeToRefs(logsStore);

const projectId = computed(() => Number(route.params.id));

type StreamFilter = "all" | LogStream;
const streamFilter = ref<StreamFilter>("all");
const streamTabs: { label: string; value: StreamFilter }[] = [
  { label: "Todos", value: "all" },
  { label: "stdout", value: "stdout" },
  { label: "stderr", value: "stderr" },
  { label: "system", value: "system" },
];

const copiedLogs = ref(false);
const terminalRef = ref<HTMLElement | null>(null);
let pollingTimer: ReturnType<typeof setInterval> | null = null;

const isLivePolling = computed(() => {
  const status = currentDeployment.value?.status;
  return status === "running" || status === "pending";
});

const filteredLogs = computed(() => {
  if (streamFilter.value === "all") return logs.value;
  return logs.value.filter((l) => l.stream === streamFilter.value);
});

const countByStream = (filter: StreamFilter) => {
  if (filter === "all") return logs.value.length;
  return logs.value.filter((l) => l.stream === filter).length;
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

const logRowClass = (stream: LogStream) => {
  if (stream === "stderr") return "bg-rose-500/10 text-rose-300";
  if (stream === "system") return "bg-sky-500/10 text-sky-300";
  return "text-slate-200 hover:bg-slate-800/70";
};

const logTagClass = (stream: LogStream) => {
  if (stream === "stderr") return "bg-rose-500/20 text-rose-300";
  if (stream === "system") return "bg-sky-500/20 text-sky-300";
  return "bg-slate-800 text-slate-400";
};

const scrollTerminalToBottom = async () => {
  await nextTick();
  if (terminalRef.value) {
    terminalRef.value.scrollTop = terminalRef.value.scrollHeight;
  }
};

const stopPolling = () => {
  if (pollingTimer) {
    clearInterval(pollingTimer);
    pollingTimer = null;
  }
};

const startPollingIfActive = () => {
  stopPolling();
  if (!isLivePolling.value || !currentDeployment.value) return;

  const targetDeployId = currentDeployment.value.id;
  pollingTimer = setInterval(async () => {
    await logsStore.getDeploymentDetail(projectId.value, targetDeployId, true);
    await scrollTerminalToBottom();
    if (!isLivePolling.value) {
      stopPolling();
    }
  }, 3000);
};

const selectDeployment = async (deploymentId: number) => {
  stopPolling();
  await logsStore.getDeploymentDetail(projectId.value, deploymentId);
  await scrollTerminalToBottom();
  startPollingIfActive();
};

const refreshSelectedLogs = async () => {
  if (!currentDeployment.value) return;
  await logsStore.getDeploymentDetail(
    projectId.value,
    currentDeployment.value.id,
  );
  await scrollTerminalToBottom();
  startPollingIfActive();
};

const copyAllLogs = async () => {
  if (filteredLogs.value.length === 0) return;
  const content = filteredLogs.value
    .map((l) => `[${l.lineNumber}] [${l.stream}] ${l.message}`)
    .join("\n");
  try {
    await navigator.clipboard.writeText(content);
    copiedLogs.value = true;
    toast.success("Logs copiados al portapapeles.");
    setTimeout(() => {
      copiedLogs.value = false;
    }, 2000);
  } catch {
    toast.error("No se pudieron copiar los logs.");
  }
};

const changePage = async (page: number) => {
  if (page < 1 || page > pagination.value.totalPages) return;
  pagination.value.page = page;
  await logsStore.getDeployments(projectId.value);
};

const refreshAll = async () => {
  if (!Number.isFinite(projectId.value) || projectId.value <= 0) return;
  await Promise.allSettled([
    projectStore.getProjectById(projectId.value),
    logsStore.getDeployments(projectId.value),
  ]);

  const queryDeploymentId = Number(route.query.deploymentId);
  if (Number.isFinite(queryDeploymentId) && queryDeploymentId > 0) {
    await selectDeployment(queryDeploymentId);
  } else if (deployments.value.length > 0 && !currentDeployment.value) {
    const first = deployments.value[0];
    if (first) {
      await selectDeployment(first.id);
    }
  } else if (currentDeployment.value) {
    await refreshSelectedLogs();
  }
};

watch(lastDeploymentEvent, async (event) => {
  if (!event || event.projectId !== projectId.value) return;

  await logsStore.getDeployments(projectId.value);

  if (
    !currentDeployment.value ||
    currentDeployment.value.id === event.deploymentId
  ) {
    await logsStore.getDeploymentDetail(
      projectId.value,
      event.deploymentId,
      true,
    );
    await scrollTerminalToBottom();
    if (event.status === "running" || event.status === "pending") {
      startPollingIfActive();
    } else {
      stopPolling();
    }
  }
});

watch(projectId, () => {
  logsStore.clearDeployments();
  refreshAll();
});

onMounted(() => {
  logsStore.clearDeployments();
  refreshAll();
});

onBeforeUnmount(() => {
  stopPolling();
  logsStore.clearDeploymentDetail();
});
</script>
