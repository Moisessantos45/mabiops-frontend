<template>
  <div
    class="min-h-screen flex flex-col bg-console-bg relative text-console-text font-inter"
    itemscope
    itemtype="https://schema.org/WebPage"
  >
    <meta itemprop="name" content="Iniciar Sesión - MabiOps Console" />
    <meta
      itemprop="description"
      content="Inicia sesión en MabiOps Console para gestionar proyectos, webhooks de GitHub, despliegues y logs."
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
            <Lock class="w-5 h-5" />
          </div>
          <span
            class="text-[11px] font-semibold uppercase tracking-[0.08em] text-console-muted block mb-1"
          >
            MABI OPS · DEVELOPER CONSOLE
          </span>
          <h1
            class="font-bold text-2xl text-console-ink tracking-tight leading-tight"
          >
            Iniciar sesión
          </h1>
          <p class="text-sm text-console-muted mt-1.5 leading-relaxed">
            Ingresa tus credenciales para administrar despliegues, repositorios
            y logs en tiempo real.
          </p>
        </div>

        <form @submit.prevent="handleSubmit" class="flex flex-col gap-5 text-left">
          <InputField
            label="Correo electrónico"
            id="email"
            required
            type="email"
            inputmode="email"
            autocomplete="email"
            v-model="email"
            placeholder="tu@correo.com"
          />

          <div>
            <div class="flex items-center justify-between mb-1.5">
              <label
                for="password"
                class="block text-xs font-medium text-console-muted font-inter"
              >
                Contraseña
              </label>
              <RouterLink
                to="/forgot-password"
                class="text-xs font-medium text-console-primary hover:text-console-primary-hover transition-colors"
              >
                ¿Olvidaste tu contraseña?
              </RouterLink>
            </div>
            <div class="relative">
              <input
                id="password"
                :type="showPassword ? 'text' : 'password'"
                v-model="password"
                required
                autocomplete="current-password"
                placeholder="••••••••"
                class="block w-full h-10 px-3.5 pr-10 border border-console-border hover:border-console-border-strong rounded-lg text-console-ink bg-console-surface focus:outline-none focus:ring-2 focus:ring-console-primary/15 focus:border-console-primary placeholder:text-console-faint text-sm font-inter transition-all duration-150 caret-console-primary [&:-webkit-autofill]:[-webkit-box-shadow:0_0_0_30px_#ffffff_inset] [&:-webkit-autofill]:[-webkit-text-fill-color:#0f172a]"
              />
              <button
                type="button"
                @click="showPassword = !showPassword"
                class="absolute right-2.5 top-1/2 -translate-y-1/2 text-console-faint hover:text-console-ink transition-colors p-1"
                :title="showPassword ? 'Ocultar contraseña' : 'Ver contraseña'"
                tabindex="-1"
              >
                <EyeOff v-if="showPassword" class="w-4 h-4" />
                <Eye v-else class="w-4 h-4" />
              </button>
            </div>
          </div>

          <div
            v-if="accountNotVerified"
            class="bg-amber-50 border border-amber-200 rounded-xl p-3.5 text-xs text-amber-900 space-y-2.5"
          >
            <p class="font-medium">Tu correo electrónico aún no ha sido verificado.</p>
            <button
              type="button"
              :disabled="loading"
              @click="resendVerification"
              class="w-full h-9 px-3 bg-white hover:bg-amber-50 border border-amber-300 text-amber-900 text-xs font-medium rounded-lg transition-colors disabled:opacity-60"
            >
              Reenviar correo de verificación
            </button>
          </div>

          <button
            type="submit"
            :disabled="loading"
            class="w-full h-10 mt-1 px-4 rounded-lg text-sm font-medium transition-colors flex justify-center items-center gap-2 shadow-2xs bg-console-primary hover:bg-console-primary-hover text-white disabled:opacity-60 disabled:cursor-not-allowed"
          >
            <Loader2 v-if="loading" class="w-4 h-4 animate-spin" />
            <span>{{
              loading ? "Verificando credenciales..." : "Iniciar sesión"
            }}</span>
            <ArrowRight v-if="!loading" class="w-4 h-4 opacity-85" />
          </button>
        </form>
      </div>
    </main>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from "vue";
import { storeToRefs } from "pinia";
import { useRouter, RouterLink } from "vue-router";
import { useToast } from "vue-toastification";
import { Eye, EyeOff, Loader2, ArrowRight, Lock } from "lucide-vue-next";
import Header from "@/components/Header.vue";
import InputField from "@/components/molecules/InputField.vue";
import useAuthStore from "@/store/auth";

const toast = useToast();
const router = useRouter();
const authStore = useAuthStore();
const { alertMessage, accountNotVerified, requiresTwoFactor, loading } =
  storeToRefs(authStore);

const email = ref("");
const password = ref("");
const showPassword = ref(false);

const handleSubmit = async () => {
  const result = await authStore.login(email.value.trim(), password.value);

  if (!result.isSuccess) {
    toast.error(
      alertMessage.value?.msg ||
        "Error al iniciar sesión. Verifica tus credenciales.",
    );
    return;
  }

  if (requiresTwoFactor.value) {
    toast.info("Ingresa tu código 2FA para completar el inicio de sesión.");
    router.push({ name: "auth-two-factor-login" });
    return;
  }

  await authStore.getSession();
  toast.success("¡Inicio de sesión exitoso!");

  router.push({
    name:
      authStore.authData.fullProfile === false
        ? "admin-profile"
        : "admin-dashboard",
  });
};

const resendVerification = async () => {
  if (!email.value.trim()) {
    toast.error("Ingresa tu correo electrónico primero.");
    return;
  }
  const result = await authStore.forwardEmailVerification(email.value.trim());
  if (result.isSuccess) {
    toast.success(
      alertMessage.value?.msg || "Correo de verificación reenviado.",
    );
  } else {
    toast.error(
      alertMessage.value?.msg || "No se pudo reenviar el correo de verificación.",
    );
  }
};

onMounted(() => {
  document.title = "Iniciar Sesión — MabiOps Console";
});
</script>
