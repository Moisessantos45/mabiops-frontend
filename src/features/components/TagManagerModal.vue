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
            Metadatos
          </p>
          <h2 class="text-console-ink font-semibold text-base tracking-tight mt-0.5">
            Administrar Etiquetas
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
            label="Nueva Etiqueta"
            id="tags"
            type="text"
            inputmode="text"
            v-model="tagInput"
            placeholder="Escribe la etiqueta y presiona Enter"
            @keydown.enter.prevent="addTag"
          />
        </div>

        <div class="flex flex-col gap-2 text-left">
          <div class="flex items-center justify-between">
            <span class="text-xs text-console-muted font-medium">
              Etiquetas Agregadas
            </span>
            <span
              class="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-console-primary-soft text-console-primary"
            >
              {{ tags?.length || 0 }}
            </span>
          </div>

          <div
            v-if="!tags || tags.length === 0"
            class="text-console-muted text-xs py-6 px-4 bg-console-bg rounded-xl border border-dashed border-console-border text-center"
          >
            No has añadido ninguna etiqueta todavía.
          </div>

          <div
            v-else
            class="flex flex-wrap gap-2 text-left max-h-60 overflow-y-auto w-full pr-1 justify-start"
          >
            <span
              v-for="(tag, i) in tags"
              :key="i"
              class="inline-flex items-center gap-1.5 bg-console-primary-soft text-console-primary text-xs font-medium px-3 py-1 rounded-full border border-console-primary-mid select-none"
            >
              {{ tag }}
              <button
                type="button"
                @click="removeTag(i)"
                class="text-console-primary/70 hover:text-rose-600 transition-colors leading-none focus:outline-none cursor-pointer flex items-center justify-center p-0.5 rounded-full hover:bg-rose-50"
                aria-label="Eliminar etiqueta"
              >
                <X :size="12" />
              </button>
            </span>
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
            Listo
          </button>
        </div>
      </article>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from "vue";
import { X } from "lucide-vue-next";
import InputField from "@/components/molecules/InputField.vue";

defineProps<{
  open: boolean;
  tags: string[];
}>();

const emit = defineEmits<{
  (e: "close"): void;
  (e: "success"): void;
  (e: "add", value: string): void;
  (e: "remove", index: number): void;
}>();

const tagInput = ref("");

const handleClose = () => {
  emit("close");
};

const handleSubmit = async () => {
  emit("close");
};

const addTag = () => {
  const value = tagInput.value.trim();
  if (value !== "") {
    emit("add", value);
    tagInput.value = "";
  }
};

const removeTag = (index: number) => {
  emit("remove", index);
};
</script>
