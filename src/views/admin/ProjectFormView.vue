<template>
  <div
    class="w-full max-w-7xl mx-auto flex flex-col gap-6 px-4 py-6 sm:px-6 lg:px-8 lg:py-8"
  >
    <header
      class="flex flex-col sm:flex-row sm:items-end justify-between gap-4 animate-fade-in-scale"
    >
      <div class="flex items-start gap-3">
        <button
          type="button"
          class="mt-1 w-9 h-9 flex items-center justify-center text-console-muted hover:text-console-ink bg-console-surface hover:bg-console-bg border border-console-border rounded-lg transition-colors outline-none focus-visible:ring-2 focus-visible:ring-console-primary shrink-0"
          aria-label="Volver a proyectos"
          @click="goBack"
        >
          <ArrowLeft :size="16" />
        </button>

        <div class="flex flex-col text-left">
          <span
            class="text-[11px] font-semibold uppercase tracking-[0.08em] text-console-muted mb-1"
          >
            PROYECTOS / {{ isEditMode ? "EDICIÓN" : "CREACIÓN" }}
          </span>
          <h1
            class="text-console-ink font-bold text-2xl sm:text-[28px] tracking-tight leading-tight"
          >
            {{ isEditMode ? "Editar Proyecto" : "Nuevo Proyecto" }}
          </h1>
          <p class="text-sm text-console-muted mt-1">
            {{
              isEditMode
                ? "Actualiza la información, recursos y repositorios del proyecto."
                : "Configura los metadatos y publica un nuevo proyecto en tu consola."
            }}
          </p>
        </div>
      </div>

      <div class="flex items-center gap-2.5">
        <button
          type="button"
          @click="goBack"
          class="h-9 px-4 rounded-lg border border-console-border bg-console-surface hover:bg-console-bg text-xs font-medium text-console-text transition-colors"
        >
          Cancelar
        </button>
        <button
          type="button"
          :disabled="loading"
          class="h-9 px-4 rounded-lg bg-console-primary hover:bg-console-primary-hover text-white text-xs font-medium transition-colors inline-flex items-center justify-center gap-1.5 shadow-2xs focus-visible:ring-2 focus-visible:ring-console-primary focus-visible:outline-none disabled:opacity-50 disabled:pointer-events-none"
          @click="saveProject"
        >
          <Save :size="14" />
          <span>{{ isEditMode ? "Guardar Cambios" : "Crear Proyecto" }}</span>
        </button>
      </div>
    </header>

    <form
      @submit.prevent="saveProject"
      class="grid grid-cols-1 lg:grid-cols-12 gap-6 animate-fade-in-scale"
    >
      <div class="lg:col-span-8 flex flex-col gap-6">
        <!-- Main Info -->
        <div
          class="bg-console-surface border border-console-border rounded-2xl p-6 flex flex-col gap-5 shadow-[0_1px_2px_rgba(15,23,42,0.02)]"
        >
          <div class="border-b border-console-border pb-3 text-left">
            <h2 class="text-sm font-semibold text-console-ink tracking-tight">
              Información Principal
            </h2>
            <p class="text-xs text-console-muted mt-0.5">
              Nombre, descripción general y enlaces principales del proyecto.
            </p>
          </div>

          <div class="flex flex-col gap-1.5 text-left">
            <InputField
              label="Título del proyecto"
              id="title"
              required
              type="text"
              inputmode="text"
              v-model="formProject.title"
              placeholder="Escribe el título del proyecto"
            />
          </div>

          <div class="flex flex-col gap-1.5 text-left">
            <label
              for="project-description"
              class="text-xs font-medium text-console-muted"
            >
              Descripción
            </label>
            <textarea
              id="project-description"
              v-model="formProject.description"
              rows="5"
              required
              class="w-full bg-console-surface border border-console-border hover:border-console-border-strong rounded-lg py-2.5 px-3.5 text-sm text-console-ink placeholder:text-console-faint focus:border-console-primary focus:ring-2 focus:ring-console-primary/15 outline-none transition-all resize-none leading-relaxed"
              placeholder="Describe el proyecto, su propósito y objetivo principal..."
            ></textarea>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div class="flex flex-col gap-1.5 text-left">
              <InputField
                label="Enlace en producción (URL)"
                id="project-link"
                required
                type="url"
                inputmode="url"
                v-model="formProject.link"
                placeholder="https://..."
              />
            </div>

            <div class="flex flex-col gap-1.5 text-left">
              <InputField
                label="Banner principal (URL)"
                id="project-banner"
                required
                type="url"
                inputmode="url"
                v-model="formProject.banner"
                placeholder="https://..."
              />
            </div>
          </div>
        </div>

        <!-- Dynamic Lists -->
        <div
          class="bg-console-surface border border-console-border rounded-2xl p-6 flex flex-col gap-5 shadow-[0_1px_2px_rgba(15,23,42,0.02)]"
        >
          <div class="border-b border-console-border pb-3 text-left">
            <h2 class="text-sm font-semibold text-console-ink tracking-tight">
              Listas Dinámicas y Recursos
            </h2>
            <p class="text-xs text-console-muted mt-0.5">
              Etiquetas de tecnologías, características, aprendizajes y galería.
            </p>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div class="flex flex-col gap-2 text-left">
              <label class="text-xs font-medium text-console-muted">
                Tecnologías
              </label>
              <div
                class="flex flex-wrap items-center gap-1.5 p-2.5 border border-console-border rounded-xl min-h-12 bg-console-bg/50"
              >
                <span
                  v-for="(tech, idx) in formProject.technologies.slice(0, 3)"
                  :key="idx"
                  class="px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-console-surface border border-console-border text-console-text"
                >
                  {{ tech }}
                </span>
                <button
                  type="button"
                  @click="openTech = true"
                  class="inline-flex items-center gap-1.5 text-console-primary hover:bg-console-primary-soft text-xs font-medium px-2.5 py-1 rounded-lg transition-colors select-none"
                >
                  <PlusCircle :size="14" />
                  Gestionar ({{ formProject.technologies.length }})
                </button>
              </div>
            </div>

            <div class="flex flex-col gap-2 text-left">
              <label class="text-xs font-medium text-console-muted">
                Características
              </label>
              <div
                class="flex flex-wrap items-center gap-1.5 p-2.5 border border-console-border rounded-xl min-h-12 bg-console-bg/50"
              >
                <span
                  v-for="(item, idx) in formProject.characteristics.slice(0, 2)"
                  :key="idx"
                  class="px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-console-surface border border-console-border text-console-text truncate max-w-36"
                >
                  {{ item }}
                </span>
                <button
                  type="button"
                  @click="openChar = true"
                  class="inline-flex items-center gap-1.5 text-console-primary hover:bg-console-primary-soft text-xs font-medium px-2.5 py-1 rounded-lg transition-colors select-none"
                >
                  <PlusCircle :size="14" />
                  Gestionar ({{ formProject.characteristics.length }})
                </button>
              </div>
            </div>

            <div class="flex flex-col gap-2 text-left">
              <label class="text-xs font-medium text-console-muted">
                Aprendizajes
              </label>
              <div
                class="flex flex-wrap items-center gap-1.5 p-2.5 border border-console-border rounded-xl min-h-12 bg-console-bg/50"
              >
                <span
                  v-for="(item, idx) in formProject.learning.slice(0, 2)"
                  :key="idx"
                  class="px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-console-surface border border-console-border text-console-text truncate max-w-36"
                >
                  {{ item }}
                </span>
                <button
                  type="button"
                  @click="openLearn = true"
                  class="inline-flex items-center gap-1.5 text-console-primary hover:bg-console-primary-soft text-xs font-medium px-2.5 py-1 rounded-lg transition-colors select-none"
                >
                  <PlusCircle :size="14" />
                  Gestionar ({{ formProject.learning.length }})
                </button>
              </div>
            </div>

            <div class="flex flex-col gap-2 text-left">
              <label class="text-xs font-medium text-console-muted">
                Imágenes (URLs)
              </label>
              <div
                class="flex flex-wrap items-center gap-1.5 p-2.5 border border-console-border rounded-xl min-h-12 bg-console-bg/50"
              >
                <button
                  type="button"
                  @click="open = true"
                  class="inline-flex items-center gap-1.5 text-console-primary hover:bg-console-primary-soft text-xs font-medium px-2.5 py-1 rounded-lg transition-colors select-none"
                >
                  <PlusCircle :size="14" />
                  Administrar galería ({{ formProject.images.length }})
                </button>
              </div>
            </div>
          </div>
        </div>

        <!-- Repositories -->
        <div
          class="bg-console-surface border border-console-border rounded-2xl p-6 flex flex-col gap-5 shadow-[0_1px_2px_rgba(15,23,42,0.02)]"
        >
          <div class="border-b border-console-border pb-3 text-left">
            <h2 class="text-sm font-semibold text-console-ink tracking-tight">
              Enlaces de Repositorios
            </h2>
            <p class="text-xs text-console-muted mt-0.5">
              URLs de repositorios fuente para frontend y backend.
            </p>
          </div>

          <div class="flex flex-col gap-3">
            <div class="flex items-center justify-between gap-2">
              <span class="text-xs font-medium text-console-muted">
                Frontend
              </span>
              <button
                type="button"
                class="inline-flex items-center gap-1.5 text-xs font-medium text-console-primary hover:text-console-primary-hover transition-colors"
                @click="formProject.linkFrontend.push('')"
              >
                <PlusCircle :size="14" />
                Agregar enlace
              </button>
            </div>

            <div
              v-if="formProject.linkFrontend.length === 0"
              class="text-xs text-console-faint bg-console-bg/70 border border-dashed border-console-border rounded-lg px-3.5 py-2.5 text-left"
            >
              Sin repositorios frontend añadidos.
            </div>

            <div
              v-for="(url, i) in formProject.linkFrontend"
              :key="i"
              class="flex items-center gap-2"
            >
              <div class="relative flex items-center flex-1">
                <Code2
                  :size="14"
                  class="absolute left-3 text-console-faint shrink-0"
                />
                <input
                  :value="url"
                  type="url"
                  class="w-full h-9 bg-console-surface border border-console-border hover:border-console-border-strong rounded-lg pl-9 pr-3.5 text-xs text-console-ink placeholder:text-console-faint focus:border-console-primary focus:ring-2 focus:ring-console-primary/15 outline-none transition-all"
                  placeholder="https://github.com/..."
                  @input="
                    formProject.linkFrontend[i] = (
                      $event.target as HTMLInputElement
                    ).value
                  "
                />
              </div>
              <button
                type="button"
                class="w-9 h-9 flex items-center justify-center text-console-muted hover:text-rose-600 hover:bg-rose-50 border border-console-border rounded-lg transition-colors"
                :aria-label="`Eliminar enlace frontend ${i + 1}`"
                @click="removeItem(i, 'frontend')"
              >
                <Trash2 :size="14" />
              </button>
            </div>
          </div>

          <div class="flex flex-col gap-3 pt-2 border-t border-console-border">
            <div class="flex items-center justify-between gap-2">
              <span class="text-xs font-medium text-console-muted">
                Backend
              </span>
              <button
                type="button"
                class="inline-flex items-center gap-1.5 text-xs font-medium text-console-primary hover:text-console-primary-hover transition-colors"
                @click="formProject.linkBackend.push('')"
              >
                <PlusCircle :size="14" />
                Agregar enlace
              </button>
            </div>

            <div
              v-if="formProject.linkBackend.length === 0"
              class="text-xs text-console-faint bg-console-bg/70 border border-dashed border-console-border rounded-lg px-3.5 py-2.5 text-left"
            >
              Sin repositorios backend añadidos.
            </div>

            <div
              v-for="(url, i) in formProject.linkBackend"
              :key="i"
              class="flex items-center gap-2"
            >
              <div class="relative flex items-center flex-1">
                <Server
                  :size="14"
                  class="absolute left-3 text-console-faint shrink-0"
                />
                <input
                  :value="url"
                  type="url"
                  class="w-full h-9 bg-console-surface border border-console-border hover:border-console-border-strong rounded-lg pl-9 pr-3.5 text-xs text-console-ink placeholder:text-console-faint focus:border-console-primary focus:ring-2 focus:ring-console-primary/15 outline-none transition-all"
                  placeholder="https://github.com/..."
                  @input="
                    formProject.linkBackend[i] = (
                      $event.target as HTMLInputElement
                    ).value
                  "
                />
              </div>
              <button
                type="button"
                class="w-9 h-9 flex items-center justify-center text-console-muted hover:text-rose-600 hover:bg-rose-50 border border-console-border rounded-lg transition-colors"
                :aria-label="`Eliminar enlace backend ${i + 1}`"
                @click="removeItem(i, 'backend')"
              >
                <Trash2 :size="14" />
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- Right Sidebar Column -->
      <div class="lg:col-span-4 flex flex-col gap-6">
        <div
          class="bg-console-surface border border-console-border rounded-2xl p-6 flex flex-col gap-5 shadow-[0_1px_2px_rgba(15,23,42,0.02)]"
        >
          <div class="border-b border-console-border pb-3 text-left">
            <h2 class="text-sm font-semibold text-console-ink tracking-tight">
              Configuración
            </h2>
            <p class="text-xs text-console-muted mt-0.5">
              Clasificación, estado y fecha de creación.
            </p>
          </div>

          <div class="flex flex-col gap-1.5 text-left">
            <InputField
              label="Tipo de proyecto"
              id="project-type"
              required
              type="text"
              inputmode="text"
              v-model="formProject.typeProject"
              placeholder="Ej. Web, Mobile, CLI..."
            />
          </div>

          <div class="flex flex-col gap-1.5 text-left w-full">
            <span class="text-xs font-medium text-console-muted">
              Estado de publicación
            </span>
            <DynamicDropdown
              :model-value="formProject.stateId"
              :options="postStatusOptions"
              rounded-class="rounded-lg"
              @change="(s) => changeStatus(s)"
            />
          </div>

          <div class="flex flex-col gap-1.5 text-left">
            <InputField
              label="Fecha de creación"
              id="project-created"
              required
              type="date"
              inputmode="date"
              v-model="formProject.createdAt"
            />
          </div>

          <div
            class="flex items-center justify-between pt-4 border-t border-console-border text-xs"
          >
            <span class="font-medium text-console-muted">Interacciones</span>
            <span
              class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-console-primary-soft text-console-primary font-semibold font-mono"
            >
              &#10084; {{ formProject.counterLikes }}
            </span>
          </div>
        </div>
      </div>
    </form>
  </div>

  <TagManagerModal
    @close="openTech = false"
    :open="openTech"
    :tags="formProject.technologies"
    @add="(value) => addItem(value, 'tech')"
    @remove="(index) => removeItem(index, 'tech')"
  />
  <TagManagerModal
    @close="openChar = false"
    :open="openChar"
    :tags="formProject.characteristics"
    @add="(value) => addItem(value, 'char')"
    @remove="(index) => removeItem(index, 'char')"
  />
  <TagManagerModal
    @close="openLearn = false"
    :open="openLearn"
    :tags="formProject.learning"
    @add="(value) => addItem(value, 'learn')"
    @remove="(index) => removeItem(index, 'learn')"
  />
  <ProjectImagesModal @close="open = false" :open="open" />
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onBeforeUnmount } from "vue";
import { useRoute, useRouter } from "vue-router";
import { storeToRefs } from "pinia";
import { useToast } from "vue-toastification";
import {
  ArrowLeft,
  Save,
  PlusCircle,
  Trash2,
  Code2,
  Server,
} from "lucide-vue-next";
import useProjectStore from "@/store/project";
import usePostStore from "@/store/post";
import DynamicDropdown from "@/components/atoms/DynamicDropdown.vue";
import InputField from "@/components/molecules/InputField.vue";
import ProjectImagesModal from "@/features/components/ProjectImagesModal.vue";
import TagManagerModal from "@/features/components/TagManagerModal.vue";

const route = useRoute();
const router = useRouter();
const toast = useToast();

const projectStore = useProjectStore();
const postStore = usePostStore();
const { postStatusOptions } = storeToRefs(postStore);
const { formProject, loading } = storeToRefs(projectStore);

const querySlug = route.query.slug || "";
const slug = typeof querySlug === "string" ? querySlug : "";
const open = ref(false);
const openTech = ref(false);
const openChar = ref(false);
const openLearn = ref(false);

const isEditMode = computed(() => {
  return route.query.slug || formProject.value.id !== -1;
});

const getData = () => {
  const slug = route.query.slug;
  if (slug && typeof slug === "string") {
    projectStore.getProjectBySlug(slug);
  }
};

const clearData = () => {
  projectStore.clearForm();
  router.push({
    query: {
      ...route.query,
      slug: undefined,
    },
  });
};

const addItem = (value: string, type: string) => {
  if (type === "tech") {
    formProject.value.technologies.push(value);
  } else if (type === "char") {
    formProject.value.characteristics.push(value);
  } else if (type === "learn") {
    formProject.value.learning.push(value);
  }
};

const removeItem = (index: number, type: string) => {
  if (type === "tech") {
    formProject.value.technologies.splice(index, 1);
  } else if (type === "char") {
    formProject.value.characteristics.splice(index, 1);
  } else if (type === "learn") {
    formProject.value.learning.splice(index, 1);
  } else if (type === "backend") {
    formProject.value.linkBackend.splice(index, 1);
  } else if (type === "frontend") {
    formProject.value.linkFrontend.splice(index, 1);
  }
};

const goBack = () => {
  router.push("/admin/projects");
};

const saveProject = async () => {
  if (!formProject.value.title || !formProject.value.description) {
    toast.error("Título y descripción son obligatorios");
    return;
  }

  const result = isEditMode.value
    ? await projectStore.updateProject(slug)
    : await projectStore.addProject();

  if (result.isSuccess) {
    toast.success(
      isEditMode.value
        ? "Proyecto actualizado"
        : "Proyecto creado exitosamente",
    );
    router.push("/admin/projects");
  } else {
    toast.error("Error al guardar el proyecto");
  }
};

const changeStatus = async (newStatus: string | number) => {
  formProject.value.stateId =
    typeof newStatus === "string" ? Number(newStatus) : newStatus;
};

onMounted(() => {
  getData();
});

onBeforeUnmount(() => {
  clearData();
});
</script>
