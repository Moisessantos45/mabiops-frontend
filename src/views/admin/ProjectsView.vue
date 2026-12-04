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
          PROYECTOS
        </span>
        <h1
          id="projects-title"
          class="text-2xl sm:text-[28px] font-bold text-console-ink tracking-tight leading-tight"
        >
          Mis Proyectos
        </h1>
        <p class="text-console-muted text-sm mt-1">
          Gestiona el catálogo, enlaces y estado de publicación de tus proyectos.
        </p>
      </div>

      <div class="flex flex-wrap items-center gap-2.5">
        <button
          type="button"
          @click="isImportModalOpen = true"
          class="h-9 px-3.5 rounded-lg border border-console-border bg-console-surface hover:bg-console-bg text-console-text hover:text-console-ink text-xs font-medium transition-colors inline-flex items-center justify-center gap-2 shadow-2xs cursor-pointer"
        >
          <Upload :size="14" />
          <span>Importar JSON</span>
        </button>

        <RouterLink
          to="/admin/form-projects"
          class="h-9 px-4 rounded-lg bg-console-primary hover:bg-console-primary-hover text-white text-xs font-medium transition-colors inline-flex items-center justify-center gap-1.5 shadow-2xs"
        >
          <Plus :size="15" />
          <span>Nuevo proyecto</span>
        </RouterLink>
      </div>
    </header>

    <!-- Quick summary bar -->
    <div
      class="grid grid-cols-1 sm:grid-cols-3 gap-4 animate-fade-in-scale"
    >
      <div
        class="bg-console-surface border border-console-border rounded-2xl p-4 flex items-center justify-between"
      >
        <div class="text-left">
          <span class="text-xs font-medium text-console-muted block">
            Total visibles
          </span>
          <span class="text-xl font-bold text-console-ink tracking-tight">
            {{ projectsBasic.length }}
          </span>
        </div>
        <span
          class="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-console-primary-soft text-console-primary"
        >
          Página {{ pagination.page }}
        </span>
      </div>

      <div
        class="bg-console-surface border border-console-border rounded-2xl p-4 flex items-center justify-between"
      >
        <div class="text-left">
          <span class="text-xs font-medium text-console-muted block">
            Registros totales
          </span>
          <span class="text-xl font-bold text-console-ink tracking-tight">
            {{ pagination.total || projectsBasic.length }}
          </span>
        </div>
        <span class="w-2 h-2 rounded-full bg-console-primary"></span>
      </div>

      <div
        class="bg-console-surface border border-console-border rounded-2xl p-4 flex items-center justify-between"
      >
        <div class="text-left">
          <span class="text-xs font-medium text-console-muted block">
            Páginas disponibles
          </span>
          <span class="text-xl font-bold text-console-ink tracking-tight">
            {{ pagination.totalPages || 1 }}
          </span>
        </div>
        <span class="w-2 h-2 rounded-full bg-console-primary-mid"></span>
      </div>
    </div>

    <!-- Empty state -->
    <div
      v-if="projectsBasic.length === 0"
      class="bg-console-surface border border-console-border rounded-2xl p-12 flex flex-col items-center justify-center text-center gap-3 animate-fade-in"
    >
      <div
        class="w-12 h-12 rounded-xl bg-console-primary-soft text-console-primary flex items-center justify-center"
      >
        <FolderKanban :size="22" />
      </div>
      <div class="max-w-sm">
        <h2 class="text-base font-semibold text-console-ink">
          Aún no hay proyectos registrados
        </h2>
        <p class="text-xs text-console-muted mt-1 leading-relaxed">
          Crea tu primer proyecto o importa un archivo JSON para poblar tu consola.
        </p>
      </div>
      <RouterLink
        to="/admin/form-projects"
        class="mt-2 h-9 px-4 rounded-lg bg-console-primary hover:bg-console-primary-hover text-white text-xs font-medium inline-flex items-center gap-1.5 transition-colors"
      >
        <Plus :size="15" />
        <span>Crear proyecto</span>
      </RouterLink>
    </div>

    <!-- Projects grid -->
    <div
      v-else
      class="w-full grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 animate-fade-in-scale"
    >
      <article
        v-for="project in projectsBasic"
        :key="project.id"
        class="group flex flex-col justify-between bg-console-surface border border-console-border hover:border-console-primary/40 rounded-2xl p-5 shadow-[0_1px_2px_rgba(15,23,42,0.02)] hover:shadow-sm transition-all duration-200"
      >
        <div class="flex flex-col gap-4">
          <div class="flex items-start justify-between gap-2">
            <div
              class="w-10 h-10 rounded-xl overflow-hidden bg-console-primary-soft border border-console-primary-mid shrink-0 flex items-center justify-center"
            >
              <img
                v-if="project.banner"
                :src="project.banner"
                :alt="project.title"
                class="w-full h-full object-cover"
                loading="lazy"
                decoding="async"
                fetchpriority="low"
              />
              <span
                v-else
                class="text-sm font-bold text-console-primary uppercase"
              >
                {{ project.title?.[0] || "P" }}
              </span>
            </div>

            <div class="flex items-center gap-1.5">
              <button
                type="button"
                @click="openFullView(project.slug)"
                :aria-label="`Compartir ${project.title}`"
                class="h-7 px-2.5 text-[11px] font-medium text-console-muted hover:text-console-ink hover:bg-console-bg border border-console-border rounded-lg transition-colors cursor-pointer inline-flex items-center gap-1"
                title="Compartir"
              >
                <ExternalLink :size="12" />
                <span>Ver</span>
              </button>
              <RouterLink
                :to="{
                  name: 'admin-form-projects',
                  query: { slug: project.slug },
                }"
                :aria-label="`Editar ${project.title}`"
                class="w-7 h-7 text-console-muted hover:text-console-primary hover:bg-console-primary-soft border border-console-border hover:border-console-primary-mid rounded-lg transition-colors flex items-center justify-center"
                title="Editar"
              >
                <FileEdit :size="13" />
              </RouterLink>
            </div>
          </div>

          <div class="flex flex-col gap-1 text-left">
            <h2
              class="text-sm font-semibold text-console-ink tracking-tight line-clamp-1 group-hover:text-console-primary transition-colors"
              :title="project.title"
            >
              {{ project.title }}
            </h2>
            <p class="text-xs text-console-muted leading-relaxed line-clamp-2">
              Proyecto {{ project.typeProject }} &middot; Creado el
              {{ project.createdAt }}
            </p>
          </div>
        </div>

        <div
          class="mt-5 pt-4 border-t border-console-border flex flex-col gap-3"
        >
          <div class="flex items-center justify-between gap-2 text-xs">
            <span
              class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-console-primary-soft text-console-primary text-[11px] font-medium"
            >
              <span
                class="w-1.5 h-1.5 rounded-full bg-console-primary shrink-0"
              ></span>
              {{ project.typeProject }}
            </span>
            <span class="text-console-faint font-mono text-[11px]">
              {{ project.createdAt }}
            </span>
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

    <ImportProjectsModal
      :open="isImportModalOpen"
      @close="isImportModalOpen = false"
      @success="getData"
    />
  </section>
</template>

<script setup lang="ts">
import { ref, onMounted } from "vue";
import { storeToRefs } from "pinia";
import { useRouter } from "vue-router";
import { useToast } from "vue-toastification";
import {
  FileEdit,
  Plus,
  Upload,
  ExternalLink,
  FolderKanban,
} from "lucide-vue-next";
import useProjectStore from "@/store/project";
import PageNavigator from "@/components/molecules/PageNavigator.vue";
import ImportProjectsModal from "@/features/components/ImportProjectsModal.vue";

const router = useRouter();
const toast = useToast();
const projectStore = useProjectStore();
const { projectsBasic, pagination } = storeToRefs(projectStore);

const isImportModalOpen = ref(false);

const getData = async () => {
  await projectStore.getProjects();
};

const changePage = (page: number) => {
  if (page < 1 || page > pagination.value.totalPages) return;
  pagination.value.page = page;
  getData();
  window.scrollTo({ top: 0, behavior: "smooth" });
};

const openFullView = (slug: string) => {
  const routeData = router.resolve({
    name: "full-post",
    params: { slug },
  });
  window.open(routeData.href, "_blank", "noopener,noreferrer");
};

const changeStatus = async (id: number, newStatus: number) => {
  const result = await projectStore.updateProjectState(id, newStatus);
  if (result.isSuccess) {
    toast.success("Estado actualizado correctamente");
  } else {
    toast.error("Error al actualizar el estado");
  }
};

onMounted(() => {
  getData();
});
</script>
