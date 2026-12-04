<template>
  <section
    class="w-full max-w-7xl mx-auto flex flex-col gap-6 px-4 py-6 sm:px-6 lg:px-8 lg:py-8"
    aria-labelledby="projects-title"
  >
    <header
      class="flex flex-col sm:flex-row items-start sm:items-end justify-between gap-4 animate-fade-in-scale"
    >
      <div class="flex flex-col text-left">
        <span
          class="text-[11px] font-semibold uppercase tracking-[0.08em] text-console-muted mb-1"
        >
          REPOSITORIOS &amp; WEBHOOKS
        </span>
        <h1
          id="projects-title"
          class="text-2xl sm:text-[28px] font-bold text-console-ink tracking-tight leading-tight"
        >
          Proyectos
        </h1>
        <p class="text-console-muted text-sm mt-1">
          Administra los repositorios de GitHub, ramas, scripts de despliegue y
          consulta sus logs.
        </p>
      </div>

      <div class="flex flex-wrap items-center gap-2.5">
        <button
          type="button"
          :disabled="loading"
          @click="getData"
          class="h-9 px-3.5 rounded-lg border border-console-border bg-console-surface hover:bg-console-bg text-console-text text-xs font-medium inline-flex items-center gap-1.5 transition-colors disabled:opacity-60"
        >
          <RefreshCw :size="14" :class="{ 'animate-spin': loading }" />
          <span>Recargar</span>
        </button>

        <RouterLink
          to="/admin/projects/new"
          class="h-9 px-4 rounded-lg bg-console-primary hover:bg-console-primary-hover text-white text-xs font-medium transition-colors inline-flex items-center justify-center gap-1.5 shadow-2xs"
        >
          <Plus :size="15" />
          <span>Nuevo proyecto</span>
        </RouterLink>
      </div>
    </header>

    <div class="grid grid-cols-1 sm:grid-cols-3 gap-4 animate-fade-in-scale">
      <div
        class="bg-console-surface border border-console-border rounded-2xl p-4 flex items-center justify-between"
      >
        <div class="text-left">
          <span class="text-xs font-medium text-console-muted block">
            Proyectos totales
          </span>
          <span class="text-xl font-bold text-console-ink tracking-tight">
            {{ pagination.total || projects.length }}
          </span>
        </div>
        <span
          class="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-console-primary-soft text-console-primary"
        >
          Página {{ pagination.page }} / {{ pagination.totalPages }}
        </span>
      </div>

      <div
        class="bg-console-surface border border-console-border rounded-2xl p-4 flex items-center justify-between"
      >
        <div class="text-left">
          <span class="text-xs font-medium text-console-muted block">
            Webhooks activos
          </span>
          <span class="text-xl font-bold text-console-ink tracking-tight">
            {{ activeCount }}
          </span>
        </div>
        <span class="w-2.5 h-2.5 rounded-full bg-emerald-500"></span>
      </div>

      <div
        class="bg-console-surface border border-console-border rounded-2xl p-4 flex items-center justify-between"
      >
        <div class="text-left">
          <span class="text-xs font-medium text-console-muted block">
            Pausados
          </span>
          <span class="text-xl font-bold text-console-ink tracking-tight">
            {{ inactiveCount }}
          </span>
        </div>
        <span class="w-2.5 h-2.5 rounded-full bg-slate-300"></span>
      </div>
    </div>

    <div
      class="bg-console-surface border border-console-border rounded-2xl p-4 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 animate-fade-in-scale"
    >
      <form
        @submit.prevent="applySearch"
        class="flex items-center gap-2 flex-1 max-w-md"
      >
        <div class="relative flex-1">
          <Search
            :size="15"
            class="text-console-faint absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
          />
          <input
            v-model="search"
            type="search"
            maxlength="100"
            placeholder="Filtrar por repo, rama o script..."
            class="w-full h-9 pl-9 pr-3 text-xs bg-console-bg/70 focus:bg-console-surface border border-console-border focus:border-console-primary focus:ring-2 focus:ring-console-primary/15 rounded-lg text-console-ink placeholder:text-console-faint outline-none transition-all"
          />
        </div>
        <button
          type="submit"
          class="h-9 px-3.5 rounded-lg border border-console-border bg-console-surface hover:bg-console-bg text-xs font-medium text-console-ink transition-colors shrink-0"
        >
          Buscar
        </button>
      </form>

      <div class="flex items-center gap-1.5 bg-console-bg p-1 rounded-xl border border-console-border self-start md:self-auto">
        <button
          v-for="tab in statusTabs"
          :key="tab.value"
          type="button"
          @click="statusFilter = tab.value"
          :class="[
            'px-3 py-1 rounded-lg text-xs font-medium transition-colors',
            statusFilter === tab.value
              ? 'bg-console-surface text-console-ink shadow-2xs'
              : 'text-console-muted hover:text-console-ink',
          ]"
        >
          {{ tab.label }}
        </button>
      </div>
    </div>

    <div
      v-if="loading && projects.length === 0"
      class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4"
    >
      <div
        v-for="n in 3"
        :key="n"
        class="bg-console-surface border border-console-border rounded-2xl p-5 h-52 animate-pulse flex flex-col justify-between"
      >
        <div class="space-y-3">
          <div class="h-4 w-24 bg-console-subtle rounded-full"></div>
          <div class="h-5 w-3/4 bg-console-subtle rounded"></div>
          <div class="h-4 w-1/2 bg-console-subtle rounded"></div>
        </div>
        <div class="h-9 w-full bg-console-subtle rounded-lg"></div>
      </div>
    </div>

    <div
      v-else-if="visibleProjects.length === 0"
      class="bg-console-surface border border-console-border rounded-2xl p-12 flex flex-col items-center justify-center text-center gap-3 animate-fade-in"
    >
      <div
        class="w-12 h-12 rounded-xl bg-console-primary-soft text-console-primary flex items-center justify-center"
      >
        <FolderGit2 :size="22" />
      </div>
      <div class="max-w-sm">
        <h2 class="text-base font-semibold text-console-ink">
          No se encontraron proyectos
        </h2>
        <p class="text-xs text-console-muted mt-1 leading-relaxed">
          {{
            search
              ? "Prueba con otro criterio de búsqueda o limpia el filtro."
              : "Vincula tu primer repositorio de GitHub para comenzar a desplegar automáticamente."
          }}
        </p>
      </div>
      <RouterLink
        to="/admin/projects/new"
        class="mt-2 h-9 px-4 rounded-lg bg-console-primary hover:bg-console-primary-hover text-white text-xs font-medium inline-flex items-center gap-1.5 transition-colors"
      >
        <Plus :size="15" />
        <span>Vincular repositorio</span>
      </RouterLink>
    </div>

    <div
      v-else
      class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 animate-fade-in-scale"
    >
      <article
        v-for="project in visibleProjects"
        :key="project.id"
        class="group flex flex-col justify-between bg-console-surface border border-console-border hover:border-console-primary/40 rounded-2xl p-5 shadow-[0_1px_2px_rgba(15,23,42,0.02)] hover:shadow-sm transition-all duration-200 text-left"
      >
        <div class="flex flex-col gap-4">
          <div class="flex items-start justify-between gap-2">
            <div class="flex flex-wrap items-center gap-1.5">
              <span
                class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-medium border"
                :class="
                  project.active
                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                    : 'bg-slate-100 text-slate-600 border-slate-200'
                "
              >
                <span
                  class="w-1.5 h-1.5 rounded-full"
                  :class="project.active ? 'bg-emerald-500' : 'bg-slate-400'"
                ></span>
                {{ project.active ? "Activo" : "Pausado" }}
              </span>

              <span
                v-if="activeDeploymentsByProject[project.id]"
                class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-console-primary-soft text-console-primary border border-console-primary-mid"
              >
                <Loader2 :size="11" class="animate-spin shrink-0" />
                <span>
                  {{
                    activeDeploymentsByProject[project.id]?.status === "running"
                      ? "Desplegando..."
                      : "En cola..."
                  }}
                </span>
              </span>
            </div>

            <span class="text-[11px] font-mono text-console-faint">
              Repo ID #{{ project.repoGithubId }}
            </span>
          </div>

          <div class="flex flex-col gap-1.5">
            <h2
              class="text-base font-semibold text-console-ink tracking-tight truncate group-hover:text-console-primary transition-colors"
              :title="project.repoFullName"
            >
              {{ project.repoFullName }}
            </h2>

            <div class="flex flex-wrap items-center gap-2 text-xs text-console-muted">
              <span
                class="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-console-primary-soft text-console-primary font-mono text-[11px] font-medium"
              >
                <GitBranch :size="12" />
                {{ project.branch }}
              </span>
              <span
                class="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-console-bg border border-console-border text-console-text font-mono text-[11px] truncate max-w-44"
                :title="project.deployCommand"
              >
                <Terminal :size="12" class="text-console-faint shrink-0" />
                {{ project.deployCommand }}
              </span>
            </div>
          </div>

          <div class="text-[11px] text-console-faint flex items-center justify-between">
            <span>Creado: {{ formatDateTime(project.createdAt) }}</span>
          </div>
        </div>

        <div class="mt-5 pt-4 border-t border-console-border flex flex-col gap-2.5">
          <RouterLink
            :to="
              activeDeploymentsByProject[project.id]
                ? {
                    name: 'admin-project-deployments',
                    params: { id: project.id },
                    query: {
                      deploymentId:
                        activeDeploymentsByProject[project.id]?.deploymentId,
                    },
                  }
                : {
                    name: 'admin-project-deployments',
                    params: { id: project.id },
                  }
            "
            class="w-full h-9 px-3 rounded-lg border text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors"
            :class="
              activeDeploymentsByProject[project.id]
                ? 'bg-console-primary hover:bg-console-primary-hover border-console-primary text-white'
                : 'bg-console-primary-soft hover:bg-console-primary-mid/70 border-console-primary-mid text-console-primary'
            "
          >
            <Loader2
              v-if="activeDeploymentsByProject[project.id]"
              :size="14"
              class="animate-spin"
            />
            <Rocket v-else :size="14" />
            <span>
              {{
                activeDeploymentsByProject[project.id]
                  ? `Ver despliegue #${activeDeploymentsByProject[project.id]?.deploymentId} en vivo`
                  : "Ver despliegues y logs"
              }}
            </span>
          </RouterLink>

          <div class="grid grid-cols-3 gap-2">
            <button
              type="button"
              @click="requestStatusToggle(project)"
              class="h-8 px-2 rounded-lg border border-console-border bg-console-surface hover:bg-console-bg text-console-text text-[11px] font-medium inline-flex items-center justify-center gap-1 transition-colors"
              :title="project.active ? 'Pausar webhook (2FA)' : 'Activar webhook (2FA)'"
            >
              <Power :size="12" />
              <span>{{ project.active ? "Pausar" : "Activar" }}</span>
            </button>

            <RouterLink
              :to="{
                name: 'admin-project-edit',
                params: { id: project.id },
              }"
              class="h-8 px-2 rounded-lg border border-console-border bg-console-surface hover:bg-console-bg text-console-text text-[11px] font-medium inline-flex items-center justify-center gap-1 transition-colors"
              title="Editar proyecto (requiere 2FA al guardar)"
            >
              <FileEdit :size="12" />
              <span>Editar</span>
            </RouterLink>

            <button
              type="button"
              @click="requestDelete(project)"
              class="h-8 px-2 rounded-lg border border-console-border bg-console-surface hover:bg-rose-50 hover:border-rose-200 hover:text-rose-600 text-console-muted text-[11px] font-medium inline-flex items-center justify-center gap-1 transition-colors"
              title="Eliminar proyecto (requiere 2FA)"
            >
              <Trash2 :size="12" />
              <span>Eliminar</span>
            </button>
          </div>
        </div>
      </article>
    </div>

    <PageNavigator
      v-if="pagination.totalPages > 1"
      :total="pagination.total"
      :page="pagination.page"
      :totalPages="pagination.totalPages"
      :changePage="changePage"
    />

    <TwoFactorConfirmModal
      :open="confirmModal.open"
      :title="confirmModal.title"
      :description="confirmModal.description"
      :confirm-label="confirmModal.confirmLabel"
      :danger="confirmModal.danger"
      :loading="loading"
      @close="closeConfirmModal"
      @confirm="executeProtectedAction"
    />
  </section>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from "vue";
import { storeToRefs } from "pinia";
import { useToast } from "vue-toastification";
import {
  FileEdit,
  Plus,
  RefreshCw,
  Search,
  GitBranch,
  Terminal,
  Rocket,
  Power,
  Trash2,
  FolderGit2,
  Loader2,
} from "lucide-vue-next";
import type { Project } from "@/entities/project";
import useProjectStore from "@/store/project";
import useLogsStore from "@/store/logs";
import PageNavigator from "@/components/molecules/PageNavigator.vue";
import TwoFactorConfirmModal from "@/features/components/TwoFactorConfirmModal.vue";
import { formatDateTime } from "@/helpers/mappers/formatters";

const toast = useToast();
const projectStore = useProjectStore();
const logsStore = useLogsStore();
const { projects, pagination, search, loading, alertMessage } =
  storeToRefs(projectStore);
const { activeDeploymentsByProject } = storeToRefs(logsStore);

type StatusFilter = "all" | "active" | "inactive";
const statusFilter = ref<StatusFilter>("all");
const statusTabs: { label: string; value: StatusFilter }[] = [
  { label: "Todos", value: "all" },
  { label: "Activos", value: "active" },
  { label: "Pausados", value: "inactive" },
];

const confirmModal = reactive<{
  open: boolean;
  action: "status" | "delete" | null;
  project: Project | null;
  title: string;
  description: string;
  confirmLabel: string;
  danger: boolean;
}>({
  open: false,
  action: null,
  project: null,
  title: "",
  description: "",
  confirmLabel: "Confirmar",
  danger: false,
});

const activeCount = computed(
  () => projects.value.filter((p) => p.active).length,
);
const inactiveCount = computed(
  () => projects.value.filter((p) => !p.active).length,
);

const visibleProjects = computed(() => {
  if (statusFilter.value === "active") {
    return projects.value.filter((p) => p.active);
  }
  if (statusFilter.value === "inactive") {
    return projects.value.filter((p) => !p.active);
  }
  return projects.value;
});

const getData = async () => {
  await projectStore.getProjects();
};

const applySearch = () => {
  pagination.value.page = 1;
  getData();
};

const changePage = (page: number) => {
  if (page < 1 || page > pagination.value.totalPages) return;
  pagination.value.page = page;
  getData();
  window.scrollTo({ top: 0, behavior: "smooth" });
};

const requestStatusToggle = (project: Project) => {
  confirmModal.open = true;
  confirmModal.action = "status";
  confirmModal.project = project;
  confirmModal.title = project.active
    ? `Pausar ${project.repoFullName}`
    : `Activar ${project.repoFullName}`;
  confirmModal.description = project.active
    ? "Al pausar el proyecto, los webhooks push de GitHub serán ignorados hasta reactivarlo."
    : "Al activar el proyecto, los webhooks push a esta rama volverán a disparar despliegues.";
  confirmModal.confirmLabel = project.active
    ? "Confirmar pausa"
    : "Confirmar activación";
  confirmModal.danger = false;
};

const requestDelete = (project: Project) => {
  confirmModal.open = true;
  confirmModal.action = "delete";
  confirmModal.project = project;
  confirmModal.title = `Eliminar ${project.repoFullName}`;
  confirmModal.description =
    "Esta acción eliminará el proyecto y su configuración de webhook de forma permanente.";
  confirmModal.confirmLabel = "Eliminar proyecto";
  confirmModal.danger = true;
};

const closeConfirmModal = () => {
  confirmModal.open = false;
  confirmModal.action = null;
  confirmModal.project = null;
};

const executeProtectedAction = async (code: string) => {
  if (!confirmModal.project || !confirmModal.action) return;

  const targetId = confirmModal.project.id;

  if (confirmModal.action === "status") {
    const result = await projectStore.toggleProjectStatus(targetId, code);
    if (result.isSuccess) {
      toast.success("Estado del proyecto actualizado correctamente.");
      closeConfirmModal();
    } else {
      toast.error(
        alertMessage.value.msg || "No se pudo actualizar el estado del proyecto.",
      );
    }
    return;
  }

  if (confirmModal.action === "delete") {
    const result = await projectStore.deleteProject(targetId, code);
    if (result.isSuccess) {
      toast.success("Proyecto eliminado correctamente.");
      closeConfirmModal();
    } else {
      toast.error(
        alertMessage.value.msg || "No se pudo eliminar el proyecto.",
      );
    }
  }
};

onMounted(() => {
  getData();
});
</script>
