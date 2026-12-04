<template>
  <div
    v-if="open"
    class="bg-console-ink/30 backdrop-blur-[2px] w-full h-full focus:outline-none flex flex-col items-center justify-center fixed inset-0 z-50 animate-fade-in"
    @mousedown.self="handleClose"
  >
    <div
      class="bg-console-surface border border-console-border rounded-2xl p-6 flex flex-col gap-5 shadow-xl relative animate-fade-in-scale sm:max-w-xl w-full mx-4"
    >
      <div class="flex items-center justify-between border-b border-console-border pb-4">
        <div>
          <p class="text-[11px] font-semibold uppercase tracking-[0.08em] text-console-muted">
            Recursos multimedia
          </p>
          <h2 class="text-console-ink font-semibold text-base tracking-tight mt-0.5">
            Actualizar Imágenes del Proyecto
          </h2>
        </div>
        <button
          type="button"
          class="w-8 h-8 flex items-center justify-center text-console-muted hover:text-console-ink hover:bg-console-subtle rounded-lg transition-colors outline-none focus-visible:ring-2 focus-visible:ring-console-primary cursor-pointer"
          aria-label="Cerrar modal"
          @click="handleClose"
        >
          <X :size="16" />
        </button>
      </div>

      <article class="flex flex-col gap-5">
        <div class="flex flex-col gap-2 text-left">
          <InputField
            label="URL de la Imagen (presiona Enter para añadir)"
            id="imageUrl"
            type="url"
            inputmode="url"
            v-model="tagInput"
            placeholder="https://ejemplo.com/imagen.jpg"
            @keydown.enter.prevent="addTag"
          />
        </div>

        <div class="flex flex-col gap-2 text-left">
          <div class="flex items-center justify-between">
            <span class="text-xs text-console-muted font-medium">
              Galería de Imágenes
            </span>
            <span
              class="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-console-primary-soft text-console-primary"
            >
              {{ formProject.images?.length || 0 }}
            </span>
          </div>

          <div
            v-if="!formProject.images || formProject.images.length === 0"
            class="text-console-muted text-xs py-6 px-4 bg-console-bg rounded-xl border border-dashed border-console-border text-center"
          >
            No has añadido ninguna imagen todavía.
          </div>

          <div
            v-else
            class="grid grid-cols-2 sm:grid-cols-3 gap-3 max-h-72 overflow-y-auto w-full pr-1"
          >
            <div
              v-for="(imgUrl, i) in formProject.images"
              :key="i"
              class="relative group aspect-video rounded-xl overflow-hidden border border-console-border bg-console-bg"
            >
              <img
                :src="imgUrl"
                class="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
              />
              <button
                type="button"
                @click="removeTag(i)"
                class="absolute top-1.5 right-1.5 p-1.5 bg-console-surface/95 hover:bg-rose-50 hover:text-rose-600 rounded-lg text-console-muted shadow-xs transition-colors cursor-pointer flex items-center justify-center"
                aria-label="Eliminar imagen"
              >
                <X :size="12" />
              </button>
            </div>
          </div>
        </div>

        <div
          class="flex items-center justify-end gap-2.5 pt-4 border-t border-console-border"
        >
          <button
            type="button"
            class="h-9 px-4 rounded-lg border border-console-border bg-console-surface text-xs font-medium text-console-text hover:bg-console-bg transition-colors focus-visible:ring-2 focus-visible:ring-console-primary focus-visible:outline-none cursor-pointer"
            @click="handleClose"
          >
            Cancelar
          </button>
          <button
            type="submit"
            @click="handleSubmit"
            class="h-9 px-4 rounded-lg bg-console-primary hover:bg-console-primary-hover text-white text-xs font-medium transition-colors shadow-2xs focus-visible:ring-2 focus-visible:ring-console-primary focus-visible:outline-none cursor-pointer"
          >
            Guardar Cambios
          </button>
        </div>
      </article>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from "vue";
import { storeToRefs } from "pinia";
import { X } from "lucide-vue-next";
import useProjectStore from "@/store/project";
import InputField from "@/components/molecules/InputField.vue";

defineProps<{
  open: boolean;
}>();

const emit = defineEmits<{
  (e: "close"): void;
  (e: "success"): void;
}>();

const projectStore = useProjectStore();
const { formProject } = storeToRefs(projectStore);

const tagInput = ref("");

const handleClose = () => {
  emit("close");
};

const handleSubmit = async () => {
  emit("success");
  emit("close");
};

const addTag = () => {
  const value = tagInput.value.trim();
  if (value !== "") {
    formProject.value.images.push(value);
  }
  tagInput.value = "";
};

const removeTag = (index: number) => {
  formProject.value.images.splice(index, 1);
};
</script>
