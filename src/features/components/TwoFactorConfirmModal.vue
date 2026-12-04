<template>
  <Teleport to="body">
    <div
      v-if="open"
      class="bg-console-ink/35 backdrop-blur-[2px] fixed inset-0 z-50 flex items-center justify-center p-4 animate-fade-in"
      @mousedown.self="handleClose"
    >
      <div
        class="bg-console-surface border border-console-border rounded-2xl p-6 w-full max-w-md shadow-xl flex flex-col gap-5 animate-fade-in-scale text-left"
      >
        <div
          class="flex items-start justify-between gap-3 border-b border-console-border pb-4"
        >
          <div class="flex items-start gap-3">
            <div
              class="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border"
              :class="
                danger
                  ? 'bg-rose-50 text-rose-600 border-rose-200'
                  : 'bg-console-primary-soft text-console-primary border-console-primary-mid'
              "
            >
              <ShieldCheck :size="18" />
            </div>
            <div>
              <p
                class="text-[11px] font-semibold uppercase tracking-[0.08em] text-console-muted"
              >
                Verificación 2FA requerida
              </p>
              <h2
                class="text-base font-semibold text-console-ink tracking-tight mt-0.5"
              >
                {{ title }}
              </h2>
            </div>
          </div>

          <button
            type="button"
            @click="handleClose"
            class="w-8 h-8 flex items-center justify-center rounded-lg text-console-muted hover:text-console-ink hover:bg-console-subtle transition-colors"
            aria-label="Cerrar modal"
          >
            <X :size="16" />
          </button>
        </div>

        <p v-if="description" class="text-xs text-console-muted leading-relaxed">
          {{ description }}
        </p>

        <div
          v-if="!twoFactorEnabled"
          class="bg-amber-50 border border-amber-200 rounded-xl p-3.5 text-xs text-amber-900 flex flex-col gap-2"
        >
          <p class="font-semibold">2FA no está habilitado en tu cuenta</p>
          <p class="leading-relaxed text-amber-800">
            La API exige tener autenticación en dos pasos activa para realizar
            esta operación. Actívalo primero en Configuración.
          </p>
          <RouterLink
            to="/admin/profile"
            @click="handleClose"
            class="inline-flex items-center gap-1 font-semibold text-amber-900 underline underline-offset-2 w-fit"
          >
            Ir a activar 2FA en Mi Cuenta
          </RouterLink>
        </div>

        <form @submit.prevent="handleConfirm" class="flex flex-col gap-5">
          <div class="flex flex-col gap-2">
            <label
              for="totp-confirm-input"
              class="text-xs font-medium text-console-muted"
            >
              Código TOTP de 6 dígitos
            </label>
            <input
              id="totp-confirm-input"
              ref="inputRef"
              v-model="code"
              type="text"
              inputmode="numeric"
              autocomplete="one-time-code"
              maxlength="6"
              placeholder="000000"
              @input="sanitizeCode"
              class="w-full h-12 px-4 text-center font-mono text-xl tracking-[0.45em] font-semibold bg-console-surface border border-console-border hover:border-console-border-strong focus:border-console-primary focus:ring-2 focus:ring-console-primary/15 rounded-xl text-console-ink placeholder:text-console-faint/60 outline-none transition-all"
            />
            <span class="text-[11px] text-console-faint">
              Abre tu app autenticadora (Google Authenticator, Authy, 1Password)
              e ingresa el código actual.
            </span>
          </div>

          <div
            class="flex items-center justify-end gap-2.5 pt-4 border-t border-console-border"
          >
            <button
              type="button"
              @click="handleClose"
              class="h-9 px-4 rounded-lg border border-console-border bg-console-surface hover:bg-console-bg text-xs font-medium text-console-text transition-colors"
            >
              Cancelar
            </button>
            <button
              type="submit"
              :disabled="loading || code.length !== 6"
              class="h-9 px-4 rounded-lg text-white text-xs font-medium transition-colors shadow-2xs inline-flex items-center gap-1.5 disabled:opacity-50 disabled:cursor-not-allowed"
              :class="
                danger
                  ? 'bg-rose-600 hover:bg-rose-700'
                  : 'bg-console-primary hover:bg-console-primary-hover'
              "
            >
              <Loader2 v-if="loading" :size="14" class="animate-spin" />
              <span>{{ confirmLabel }}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  </Teleport>
</template>

<script setup lang="ts">
import { ref, watch, nextTick, computed } from "vue";
import { storeToRefs } from "pinia";
import { ShieldCheck, X, Loader2 } from "lucide-vue-next";
import useAuthStore from "@/store/auth";

const props = withDefaults(
  defineProps<{
    open: boolean;
    title?: string;
    description?: string;
    confirmLabel?: string;
    danger?: boolean;
    loading?: boolean;
  }>(),
  {
    title: "Confirmar acción protegida",
    description:
      "Ingresa el código de 6 dígitos de tu autenticador para autorizar esta operación.",
    confirmLabel: "Confirmar",
    danger: false,
    loading: false,
  },
);

const emit = defineEmits<{
  (e: "close"): void;
  (e: "confirm", code: string): void;
}>();

const authStore = useAuthStore();
const { authData } = storeToRefs(authStore);
const twoFactorEnabled = computed(() => authData.value.twoFactorEnabled);

const code = ref("");
const inputRef = ref<HTMLInputElement | null>(null);

const sanitizeCode = () => {
  code.value = code.value.replace(/\D/g, "").slice(0, 6);
};

const handleClose = () => {
  code.value = "";
  emit("close");
};

const handleConfirm = () => {
  if (code.value.length !== 6) return;
  emit("confirm", code.value);
};

watch(
  () => props.open,
  async (isOpen) => {
    if (isOpen) {
      code.value = "";
      await nextTick();
      inputRef.value?.focus();
    }
  },
);
</script>
