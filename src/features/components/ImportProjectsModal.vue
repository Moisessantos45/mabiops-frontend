<template>
  <div
    v-if="open"
    class="bg-console-ink/30 backdrop-blur-[2px] w-full h-full focus:outline-none flex flex-col items-center justify-center fixed inset-0 z-50 animate-fade-in"
    @mousedown.self="handleClose"
  >
    <div
      class="bg-console-surface border border-console-border rounded-2xl p-6 flex flex-col gap-5 shadow-xl relative animate-fade-in-scale sm:max-w-md w-full mx-4"
    >
      <div class="flex items-center justify-between border-b border-console-border pb-4">
        <div>
          <p class="text-[11px] font-semibold uppercase tracking-[0.08em] text-console-muted">
            Importación
          </p>
          <h2 class="text-console-ink font-semibold text-base tracking-tight mt-0.5">
            Importar Proyectos (JSON)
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

      <form @submit.prevent="handleSubmit" class="flex flex-col gap-5">
        <div class="flex flex-col gap-2 text-left">
          <label class="text-xs text-console-muted font-medium">
            Seleccionar archivo JSON
          </label>
          <div
            class="border border-dashed border-console-border-strong hover:border-console-primary rounded-xl p-6 flex flex-col items-center justify-center gap-3 bg-console-bg/70 hover:bg-console-primary-soft/40 transition-colors cursor-pointer relative"
            @click="triggerFileInput"
            @dragover.prevent
            @drop.prevent="handleDrop"
          >
            <input
              ref="fileInput"
              type="file"
              accept=".json"
              class="hidden"
              @change="handleFileChange"
            />
            <div
              class="w-11 h-11 rounded-xl bg-console-primary-soft text-console-primary flex items-center justify-center"
            >
              <FileCode :size="22" />
            </div>
            <div class="text-center">
              <p class="text-sm font-medium text-console-ink">
                {{
                  selectedFile
                    ? selectedFile.name
                    : "Haz clic para seleccionar o arrastra un archivo"
                }}
              </p>
              <p class="text-xs text-console-muted mt-1">Solo archivos .json</p>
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
            :disabled="!selectedFile || isUploading"
            class="h-9 px-4 rounded-lg bg-console-primary hover:bg-console-primary-hover text-white text-xs font-medium transition-colors shadow-2xs focus-visible:ring-2 focus-visible:ring-console-primary focus-visible:outline-none cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed inline-flex items-center gap-1.5"
          >
            <Upload :size="14" />
            {{ isUploading ? "Importando..." : "Importar" }}
          </button>
        </div>
      </form>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from "vue";
import { X, FileCode, Upload } from "lucide-vue-next";
import useProjectStore from "@/store/project";
import { useToast } from "vue-toastification";

defineProps<{
  open: boolean;
}>();

const emit = defineEmits<{
  (e: "close"): void;
  (e: "success"): void;
}>();

const projectStore = useProjectStore();
const toast = useToast();

const fileInput = ref<HTMLInputElement | null>(null);
const selectedFile = ref<File | null>(null);
const isUploading = ref(false);

const handleClose = () => {
  selectedFile.value = null;
  emit("close");
};

const triggerFileInput = () => {
  fileInput.value?.click();
};

const handleFileChange = (event: Event) => {
  const target = event.target as HTMLInputElement;
  if (target.files && target.files.length > 0) {
    const file = target.files[0];
    if (file.type === "application/json" || file.name.endsWith(".json")) {
      selectedFile.value = file;
    } else {
      toast.error("Por favor, selecciona un archivo JSON válido.");
    }
  }
};

const handleDrop = (event: DragEvent) => {
  if (event.dataTransfer?.files && event.dataTransfer.files.length > 0) {
    const file = event.dataTransfer.files[0];
    if (file.type === "application/json" || file.name.endsWith(".json")) {
      selectedFile.value = file;
    } else {
      toast.error("Por favor, arrastra un archivo JSON válido.");
    }
  }
};

const handleSubmit = async () => {
  if (!selectedFile.value) return;
  isUploading.value = true;
  const result = await projectStore.addProjects(selectedFile.value);
  isUploading.value = false;
  if (result.isSuccess) {
    toast.success("Proyectos importados correctamente");
    emit("success");
    handleClose();
  } else {
    toast.error("Error al importar los proyectos");
  }
};
</script>
