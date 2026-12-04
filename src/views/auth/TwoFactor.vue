<template>
  <div
    class="min-h-screen flex flex-col bg-console-bg relative overflow-x-hidden font-inter text-console-text"
  >
    <Header />

    <main
      class="grow flex flex-col items-center justify-center px-4 py-12 sm:px-6 relative z-10"
    >
      <div
        class="w-full max-w-md bg-console-surface rounded-2xl border border-console-border shadow-[0_1px_3px_rgba(15,23,42,0.04)] p-6 sm:p-8 text-left animate-fade-in-scale"
      >
        <div
          class="w-11 h-11 rounded-xl bg-console-primary-soft border border-console-primary-mid flex items-center justify-center mb-4 text-console-primary"
        >
          <ShieldCheck class="w-5 h-5" />
        </div>

        <span
          class="text-[11px] font-semibold uppercase tracking-[0.08em] text-console-muted block mb-1"
        >
          AUTENTICACIÓN EN DOS PASOS
        </span>
        <h1
          class="font-bold text-2xl text-console-ink tracking-tight leading-tight"
        >
          Configurar 2FA
        </h1>
        <p class="text-sm text-console-muted mt-1.5 leading-relaxed">
          Activa TOTP para proteger el acceso a tu consola y autorizar cambios
          sensibles en tus proyectos.
        </p>

        <div
          v-if="totpData.secret"
          class="mt-5 p-4 rounded-xl bg-console-bg border border-console-border flex flex-col gap-3"
        >
          <div class="flex flex-col gap-1">
            <span class="text-[11px] font-semibold uppercase tracking-wider text-console-muted">
              Clave secreta (Secret)
            </span>
            <div class="flex items-center gap-2">
              <code
                class="flex-1 bg-console-surface border border-console-border rounded-lg px-3 py-2 text-xs font-mono font-semibold text-console-primary break-all"
              >
                {{ totpData.secret }}
              </code>
              <button
                type="button"
                @click="copyValue(totpData.secret)"
                class="h-9 px-3 rounded-lg border border-console-border bg-console-surface hover:bg-console-bg text-xs font-medium text-console-text inline-flex items-center gap-1"
              >
                <Check v-if="copied" :size="14" class="text-emerald-600" />
                <Copy v-else :size="14" />
              </button>
            </div>
          </div>

          <div class="flex flex-col gap-1">
            <span class="text-[11px] font-semibold uppercase tracking-wider text-console-muted">
              URI TOTP (otpauth)
            </span>
            <code
              class="bg-console-surface border border-console-border rounded-lg px-3 py-2 text-[11px] font-mono text-console-muted break-all"
            >
              {{ totpData.uri }}
            </code>
          </div>
        </div>

        <div class="mt-6 pt-5 border-t border-console-border flex flex-col gap-2.5">
          <button
            v-if="!isTwoFactorEnabled"
            type="button"
            :disabled="loading"
            @click="handleEnable"
            class="w-full h-10 px-4 rounded-lg bg-console-primary hover:bg-console-primary-hover text-white font-medium text-sm inline-flex items-center justify-center gap-2 transition-colors disabled:opacity-60"
          >
            <Loader2 v-if="loading" :size="16" class="animate-spin" />
            <span>Habilitar 2FA ahora</span>
          </button>

          <button
            @click="handleNext"
            type="button"
            class="w-full h-10 px-4 border border-console-border bg-console-surface hover:bg-console-bg text-console-ink font-medium text-xs rounded-lg transition-colors"
          >
            {{
              isTwoFactorEnabled
                ? "Continuar al panel"
                : "Configurar más tarde (Omitir por ahora)"
            }}
          </button>
        </div>
      </div>
    </main>
  </div>
</template>

<script lang="ts" setup>
import { ref, computed, onMounted } from "vue";
import { storeToRefs } from "pinia";
import { useRouter } from "vue-router";
import { useToast } from "vue-toastification";
import { ShieldCheck, Loader2, Copy, Check } from "lucide-vue-next";
import Header from "@/components/Header.vue";
import useAuthStore from "@/store/auth";

const router = useRouter();
const toast = useToast();
const authStore = useAuthStore();
const { authData, totpData, loading } = storeToRefs(authStore);

const copied = ref(false);
const isTwoFactorEnabled = computed(() => authData.value.twoFactorEnabled);

const handleEnable = async () => {
  const result = await authStore.enableTwoFactor();
  if (result.isSuccess) {
    toast.success("2FA habilitado. Guarda tu clave secreta en tu autenticador.");
  } else {
    toast.error(authStore.alertMessage.msg || "No se pudo habilitar 2FA.");
  }
};

const copyValue = async (text: string) => {
  try {
    await navigator.clipboard.writeText(text);
    copied.value = true;
    setTimeout(() => {
      copied.value = false;
    }, 2000);
  } catch {
  }
};

const handleNext = () => {
  router.push({
    name:
      authData.value.fullProfile === false
        ? "admin-profile"
        : "admin-dashboard",
  });
};

onMounted(() => {
  authStore.getSession();
});
</script>
