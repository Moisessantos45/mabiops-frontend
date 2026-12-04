<template>
  <div
    class="min-h-screen flex flex-col bg-console-bg relative overflow-x-hidden font-inter text-console-text"
  >
    <Header />

    <main
      class="grow flex flex-col items-center justify-center px-4 py-12 sm:px-6 relative z-10"
    >
      <div
        class="w-full max-w-md bg-console-surface rounded-2xl border border-console-border shadow-[0_1px_3px_rgba(15,23,42,0.04)] p-6 sm:p-8 animate-fade-in-scale"
      >
        <div class="text-left mb-6">
          <div class="flex items-center justify-between gap-3 mb-4">
            <div
              class="w-11 h-11 rounded-xl bg-console-primary-soft border border-console-primary-mid flex items-center justify-center text-console-primary"
            >
              <ShieldCheck class="w-5 h-5" />
            </div>

            <span
              class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-mono font-medium border"
              :class="
                remainingSeconds > 60
                  ? 'bg-console-primary-soft text-console-primary border-console-primary-mid'
                  : 'bg-amber-50 text-amber-700 border-amber-200'
              "
            >
              <Clock class="w-3 h-3" />
              {{ formattedTimer }}
            </span>
          </div>

          <span
            class="text-[11px] font-semibold uppercase tracking-[0.08em] text-console-muted block mb-1"
          >
            AUTENTICACIÓN EN DOS PASOS
          </span>
          <h1
            class="font-bold text-2xl text-console-ink tracking-tight leading-tight"
          >
            Verificación 2FA
          </h1>
          <p class="text-sm text-console-muted mt-1.5 leading-relaxed">
            Tu cuenta tiene protección TOTP activa. Ingresa el código de 6
            dígitos de tu app autenticadora para acceder al panel.
          </p>
        </div>

        <form @submit.prevent="handleSubmit" class="flex flex-col gap-6 text-left">
          <div class="flex flex-col gap-2">
            <label class="text-xs font-medium text-console-muted">
              Código de verificación (6 dígitos)
            </label>

            <div
              class="grid grid-cols-6 gap-2 sm:gap-2.5"
              @paste.prevent="handlePaste"
            >
              <input
                v-for="(_, index) in digits"
                :key="index"
                :ref="(el) => setInputRef(el, index)"
                :value="digits[index]"
                type="text"
                inputmode="numeric"
                maxlength="1"
                :autocomplete="index === 0 ? 'one-time-code' : 'off'"
                :aria-label="`Dígito ${index + 1} del código 2FA`"
                @input="handleDigitInput($event, index)"
                @keydown="handleKeyDown($event, index)"
                class="w-full h-12 sm:h-13 text-center font-mono text-lg sm:text-xl font-bold bg-console-surface border border-console-border hover:border-console-border-strong focus:border-console-primary focus:ring-2 focus:ring-console-primary/15 rounded-xl text-console-ink outline-none transition-all"
              />
            </div>

            <div class="flex items-center justify-between mt-1">
              <span class="text-[11px] text-console-faint">
                Puedes pegar los 6 dígitos directamente.
              </span>
              <button
                v-if="code.length > 0"
                type="button"
                @click="clearDigits"
                class="text-[11px] font-medium text-console-muted hover:text-console-ink transition-colors"
              >
                Limpiar
              </button>
            </div>
          </div>

          <div
            v-if="remainingSeconds === 0"
            class="bg-rose-50 border border-rose-200 rounded-xl p-3 text-xs text-rose-700"
          >
            La sesión temporal de pre-autenticación expiró (5 min). Vuelve a
            iniciar sesión para generar una nueva.
          </div>

          <div class="flex flex-col gap-2.5 pt-1">
            <button
              type="submit"
              :disabled="loading || code.length !== 6 || remainingSeconds === 0"
              class="w-full h-10 px-4 rounded-lg text-sm font-medium transition-colors flex justify-center items-center gap-2 shadow-2xs bg-console-primary hover:bg-console-primary-hover text-white disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Loader2 v-if="loading" class="w-4 h-4 animate-spin" />
              <span>{{
                loading ? "Verificando código..." : "Verificar y entrar al panel"
              }}</span>
            </button>

            <button
              type="button"
              @click="cancelAndBackToLogin"
              class="w-full h-10 px-4 border border-console-border rounded-lg text-xs font-medium text-console-text hover:text-console-ink bg-console-surface hover:bg-console-bg inline-flex items-center justify-center gap-1.5 transition-colors"
            >
              <ArrowLeft class="w-3.5 h-3.5" />
              <span>Cancelar y volver al login</span>
            </button>
          </div>
        </form>
      </div>
    </main>
  </div>
</template>

<script setup lang="ts">
import {
  ref,
  computed,
  onMounted,
  onBeforeUnmount,
  nextTick,
  type ComponentPublicInstance,
} from "vue";
import { storeToRefs } from "pinia";
import { useRouter } from "vue-router";
import { useToast } from "vue-toastification";
import { ShieldCheck, Loader2, ArrowLeft, Clock } from "lucide-vue-next";
import Header from "@/components/Header.vue";
import useAuthStore from "@/store/auth";

const toast = useToast();
const router = useRouter();
const authStore = useAuthStore();
const { alertMessage, loading } = storeToRefs(authStore);

const digits = ref<string[]>(["", "", "", "", "", ""]);
const inputRefs = ref<(HTMLInputElement | null)[]>([]);
const remainingSeconds = ref(300);
let countdownInterval: ReturnType<typeof setInterval> | null = null;

const code = computed(() => digits.value.join(""));

const formattedTimer = computed(() => {
  const mins = Math.floor(remainingSeconds.value / 60);
  const secs = remainingSeconds.value % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
});

const setInputRef = (
  el: Element | ComponentPublicInstance | null,
  index: number,
) => {
  inputRefs.value[index] = el instanceof HTMLInputElement ? el : null;
};

const clearDigits = () => {
  digits.value = ["", "", "", "", "", ""];
  inputRefs.value[0]?.focus();
};

const handleDigitInput = (event: Event, index: number) => {
  const target = event.target as HTMLInputElement;
  const cleaned = target.value.replace(/\D/g, "");

  if (!cleaned) {
    digits.value[index] = "";
    target.value = "";
    return;
  }

  if (cleaned.length > 1) {
    fillFromString(cleaned, index);
    return;
  }

  digits.value[index] = cleaned;
  target.value = cleaned;

  if (index < 5) {
    inputRefs.value[index + 1]?.focus();
  }
};

const handleKeyDown = (event: KeyboardEvent, index: number) => {
  if (event.key === "Backspace") {
    if (digits.value[index]) {
      digits.value[index] = "";
    } else if (index > 0) {
      digits.value[index - 1] = "";
      inputRefs.value[index - 1]?.focus();
    }
  } else if (event.key === "ArrowLeft" && index > 0) {
    inputRefs.value[index - 1]?.focus();
  } else if (event.key === "ArrowRight" && index < 5) {
    inputRefs.value[index + 1]?.focus();
  }
};

const fillFromString = (raw: string, startIndex = 0) => {
  const onlyDigits = raw.replace(/\D/g, "").slice(0, 6);
  for (let i = 0; i < onlyDigits.length && startIndex + i < 6; i++) {
    digits.value[startIndex + i] = onlyDigits[i] ?? "";
  }
  const nextFocus = Math.min(5, startIndex + onlyDigits.length);
  inputRefs.value[nextFocus]?.focus();
};

const handlePaste = (event: ClipboardEvent) => {
  const pasted = event.clipboardData?.getData("text") ?? "";
  if (pasted) {
    fillFromString(pasted, 0);
  }
};

const isExpiredPreAuthSessionMessage = (message: string) => {
  const normalized = message.toLowerCase();
  return (
    normalized.includes("pre-autenticación") ||
    normalized.includes("sesión expirada") ||
    normalized.includes("session expired") ||
    normalized.includes("invalid pre-auth") ||
    normalized.includes("pre_auth")
  );
};

const cancelAndBackToLogin = () => {
  authStore.clearAuthData(false);
  router.replace({ name: "login" });
};

const handleSubmit = async () => {
  if (code.value.length !== 6) {
    toast.error("Ingresa los 6 dígitos del código 2FA.");
    return;
  }

  const result = await authStore.verifyLoginTwoFactor(code.value);

  if (!result.isSuccess) {
    const msg = alertMessage.value?.msg || "Código 2FA inválido.";
    toast.error(msg);

    if (isExpiredPreAuthSessionMessage(msg)) {
      toast.info("Tu sesión temporal expiró. Inicia sesión nuevamente.");
      cancelAndBackToLogin();
      return;
    }

    clearDigits();
    return;
  }

  await authStore.getSession();
  toast.success("¡Verificación 2FA completada!");

  router.replace({
    name:
      authStore.authData.fullProfile === false
        ? "admin-profile"
        : "admin-dashboard",
  });
};

onMounted(async () => {
  document.title = "Verificación 2FA — MabiOps Console";
  await nextTick();
  inputRefs.value[0]?.focus();

  countdownInterval = setInterval(() => {
    if (remainingSeconds.value > 0) {
      remainingSeconds.value -= 1;
    } else if (countdownInterval) {
      clearInterval(countdownInterval);
    }
  }, 1000);
});

onBeforeUnmount(() => {
  if (countdownInterval) {
    clearInterval(countdownInterval);
  }
});
</script>
