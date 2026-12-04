<template>
  <div
    class="min-h-screen flex flex-col bg-console-bg relative text-console-text font-inter"
    itemscope
    itemtype="https://schema.org/WebPage"
  >
    <meta itemprop="name" content="Restablecer Contraseña - MabiOps Console" />
    <meta
      itemprop="description"
      content="Crea una nueva contraseña segura para tu cuenta de MabiOps Console."
    />
    <Header />

    <main
      class="flex-1 flex flex-col items-center justify-center px-4 py-12 sm:px-6 sm:py-16 relative z-10"
    >
      <div
        class="w-full max-w-md bg-console-surface rounded-2xl border border-console-border shadow-[0_1px_3px_rgba(15,23,42,0.04)] p-6 sm:p-8 animate-fade-in-scale"
      >
        <div class="text-left mb-7">
          <div
            class="w-11 h-11 rounded-xl bg-console-primary-soft border border-console-primary-mid flex items-center justify-center mb-4 text-console-primary"
          >
            <KeyRound class="w-5 h-5" />
          </div>
          <span
            class="text-[11px] font-semibold uppercase tracking-[0.08em] text-console-muted block mb-1"
          >
            SEGURIDAD
          </span>
          <h1
            class="font-bold text-2xl text-console-ink tracking-tight leading-tight"
          >
            Nueva contraseña
          </h1>
          <p class="text-sm text-console-muted mt-1.5 leading-relaxed">
            Ingresa tu nueva clave de acceso para asegurar y activar tu cuenta.
          </p>
        </div>

        <form @submit.prevent="handleSubmit" class="flex flex-col gap-4 text-left">
          <div>
            <label
              for="new-password"
              class="block text-xs font-medium text-console-muted font-inter mb-1.5"
            >
              Nueva contraseña
            </label>
            <div class="relative">
              <input
                id="new-password"
                :type="showNewPassword ? 'text' : 'password'"
                v-model="newPassword"
                required
                autocomplete="new-password"
                placeholder="••••••••"
                class="block w-full h-10 px-3.5 pr-10 border border-console-border hover:border-console-border-strong rounded-lg text-console-ink bg-console-surface focus:outline-none focus:ring-2 focus:ring-console-primary/15 focus:border-console-primary placeholder:text-console-faint text-sm font-inter transition-all duration-150 caret-console-primary"
              />
              <button
                type="button"
                @click="showNewPassword = !showNewPassword"
                class="absolute right-2.5 top-1/2 -translate-y-1/2 text-console-faint hover:text-console-ink transition-colors p-1"
                :title="
                  showNewPassword ? 'Ocultar contraseña' : 'Ver contraseña'
                "
                tabindex="-1"
              >
                <EyeOff v-if="showNewPassword" class="w-4 h-4" />
                <Eye v-else class="w-4 h-4" />
              </button>
            </div>
          </div>

          <div>
            <label
              for="confirm-password"
              class="block text-xs font-medium text-console-muted font-inter mb-1.5"
            >
              Confirmar contraseña
            </label>
            <div class="relative">
              <input
                id="confirm-password"
                :type="showConfirmPassword ? 'text' : 'password'"
                v-model="confirmPassword"
                required
                autocomplete="new-password"
                placeholder="••••••••"
                class="block w-full h-10 px-3.5 pr-10 border border-console-border hover:border-console-border-strong rounded-lg text-console-ink bg-console-surface focus:outline-none focus:ring-2 focus:ring-console-primary/15 focus:border-console-primary placeholder:text-console-faint text-sm font-inter transition-all duration-150 caret-console-primary"
              />
              <button
                type="button"
                @click="showConfirmPassword = !showConfirmPassword"
                class="absolute right-2.5 top-1/2 -translate-y-1/2 text-console-faint hover:text-console-ink transition-colors p-1"
                :title="
                  showConfirmPassword ? 'Ocultar contraseña' : 'Ver contraseña'
                "
                tabindex="-1"
              >
                <EyeOff v-if="showConfirmPassword" class="w-4 h-4" />
                <Eye v-else class="w-4 h-4" />
              </button>
            </div>
          </div>

          <div
            class="bg-console-bg rounded-xl border border-console-border p-3.5 space-y-2 mt-1"
          >
            <p
              class="text-[11px] font-semibold text-console-muted uppercase tracking-[0.08em]"
            >
              Requisitos de seguridad
            </p>
            <ul class="space-y-1.5">
              <li
                v-for="req in requirements"
                :key="req.label"
                class="flex items-center gap-2 text-xs transition-colors"
                :class="
                  req.met ? 'text-console-ink font-medium' : 'text-console-muted'
                "
              >
                <div
                  class="w-4 h-4 rounded-full flex items-center justify-center shrink-0 transition-colors"
                  :class="
                    req.met
                      ? 'bg-console-primary-soft text-console-primary'
                      : 'bg-console-subtle text-console-faint'
                  "
                >
                  <Check v-if="req.met" class="w-2.5 h-2.5 stroke-3" />
                  <span
                    v-else
                    class="w-1.5 h-1.5 rounded-full bg-current"
                  ></span>
                </div>
                <span>{{ req.label }}</span>
              </li>
            </ul>
          </div>

          <button
            type="submit"
            :disabled="loading"
            class="w-full h-10 mt-1 px-4 rounded-lg text-sm font-medium transition-colors flex justify-center items-center gap-2 shadow-2xs bg-console-primary hover:bg-console-primary-hover text-white disabled:opacity-60 disabled:cursor-not-allowed"
          >
            <Loader2 v-if="loading" class="w-4 h-4 animate-spin" />
            <span>{{
              loading ? "Actualizando contraseña..." : "Actualizar contraseña"
            }}</span>
            <ArrowRight v-if="!loading" class="w-4 h-4 opacity-85" />
          </button>
        </form>

        <div class="mt-6 pt-5 border-t border-console-border text-center">
          <RouterLink
            :to="{ name: 'login' }"
            class="inline-flex items-center gap-1.5 text-xs font-medium text-console-muted hover:text-console-ink transition-colors"
          >
            <ArrowLeft class="w-3.5 h-3.5" />
            Volver al inicio de sesión
          </RouterLink>
        </div>
      </div>
    </main>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from "vue";
import { useRoute, RouterLink } from "vue-router";
import { storeToRefs } from "pinia";
import { useToast } from "vue-toastification";
import {
  KeyRound,
  Eye,
  EyeOff,
  Check,
  Loader2,
  ArrowRight,
  ArrowLeft,
} from "lucide-vue-next";
import Header from "@/components/Header.vue";
import useAuthStore from "@/store/auth";

const toast = useToast();
const route = useRoute();
const newPassword = ref("");
const confirmPassword = ref("");
const showNewPassword = ref(false);
const showConfirmPassword = ref(false);

const authStore = useAuthStore();
const { alertMessage, loading } = storeToRefs(authStore);

const setToast = (message: string, isError = false) => {
  if (isError) {
    toast.error(message);
  } else {
    toast.success(message);
  }
};

const requirements = computed(() => [
  { label: "Mínimo 8 caracteres", met: newPassword.value.length >= 8 },
  { label: "Al menos un número", met: /\d/.test(newPassword.value) },
  { label: "Una letra mayúscula", met: /[A-Z]/.test(newPassword.value) },
  {
    label: "Un carácter especial (@, #, $)",
    met: /[@#$%^&*!]/.test(newPassword.value),
  },
]);

const handleSubmit = async () => {
  if (newPassword.value !== confirmPassword.value) {
    setToast("Las contraseñas no coinciden.", true);
    return;
  }

  const token = route.params.token ?? "";
  if (token.toString().length === 0 || !token || typeof token !== "string") {
    setToast("Token de recuperación no válido.", true);
    return;
  }

  const result = await authStore.resetPassword(token, newPassword.value);
  if (result.isSuccess) {
    setToast(alertMessage.value?.msg || "Contraseña actualizada exitosamente.");
  } else {
    setToast(
      alertMessage.value?.msg || "Error al actualizar la contraseña.",
      true,
    );
  }
};
</script>
