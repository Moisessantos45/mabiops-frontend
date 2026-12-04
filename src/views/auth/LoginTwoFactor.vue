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
        <div class="text-left mb-7">
          <div
            class="w-11 h-11 rounded-xl bg-console-primary-soft border border-console-primary-mid flex items-center justify-center mb-4 text-console-primary"
          >
            <ShieldCheck class="w-5 h-5" />
          </div>
          <span
            class="text-[11px] font-semibold uppercase tracking-[0.08em] text-console-muted block mb-1"
          >
            SEGURIDAD
          </span>
          <h1
            class="font-bold text-2xl text-console-ink tracking-tight leading-tight"
          >
            Verificación 2FA
          </h1>
          <p class="text-sm text-console-muted mt-1.5 leading-relaxed">
            Ingresa el código TOTP de 6 dígitos para completar tu inicio de
            sesión.
          </p>
        </div>

        <form @submit.prevent="handleSubmit" class="flex flex-col gap-5 text-left">
          <InputField
            label="Código de verificación"
            id="code"
            required
            type="text"
            inputmode="numeric"
            v-model="code"
            placeholder="123456"
          />

          <div class="pt-2 flex flex-col gap-2.5">
            <button
              type="submit"
              :disabled="loading"
              class="w-full h-10 px-4 rounded-lg text-sm font-medium transition-colors flex justify-center items-center gap-2 shadow-2xs bg-console-primary hover:bg-console-primary-hover text-white disabled:opacity-60 disabled:cursor-not-allowed"
            >
              <Loader2 v-if="loading" class="w-4 h-4 animate-spin" />
              <span>{{ loading ? "Verificando..." : "Verificar código" }}</span>
            </button>

            <RouterLink
              to="/"
              class="w-full h-10 px-4 border border-console-border rounded-lg text-xs font-medium text-console-text hover:text-console-ink bg-console-surface hover:bg-console-bg inline-flex items-center justify-center gap-1.5 transition-colors"
            >
              <ArrowLeft class="w-3.5 h-3.5" />
              <span>Volver a login</span>
            </RouterLink>
          </div>
        </form>
      </div>
    </main>
  </div>
</template>

<script setup lang="ts">
import { ref } from "vue";
import { storeToRefs } from "pinia";
import { RouterLink, useRouter } from "vue-router";
import { useToast } from "vue-toastification";
import { ShieldCheck, Loader2, ArrowLeft } from "lucide-vue-next";
import Header from "@/components/Header.vue";
import InputField from "@/components/molecules/InputField.vue";
import useAuthStore from "@/store/auth";

const toast = useToast();
const router = useRouter();
const authStore = useAuthStore();
const { alertMessage, loading } = storeToRefs(authStore);

const code = ref("");

const isExpiredPreAuthSessionMessage = (message: string) => {
  const normalizedMessage = message.toLowerCase();
  return (
    normalizedMessage.includes("pre-autenticación") ||
    normalizedMessage.includes("sesión expirada") ||
    normalizedMessage.includes("session expired") ||
    normalizedMessage.includes("invalid pre-auth") ||
    normalizedMessage.includes("pre_auth")
  );
};

const handleSubmit = async () => {
  const result = await authStore.verifyLoginTwoFactor(code.value.trim());

  if (!result.isSuccess) {
    const msg = alertMessage.value?.msg || "Error al verificar el código 2FA.";
    toast.error(msg);

    if (isExpiredPreAuthSessionMessage(msg)) {
      toast.info("Tu sesión temporal expiró. Inicia sesión nuevamente.");
      router.push({ name: "login" });
    }

    return;
  }

  await authStore.getSession();

  toast.success("¡Verificación 2FA completada! Redirigiendo...");

  if (authStore.authData.firstSession && !authStore.authData.twoFactorEnabled) {
    router.push({ name: "generate-two-factor" });
    return;
  }

  router.push({
    name: authStore.authData.fullProfile
      ? "dashboard-home"
      : "dashboard-profile",
  });
};
</script>
