<template>
  <div
    class="min-h-screen flex flex-col bg-console-bg relative overflow-x-hidden font-inter text-console-text"
  >
    <Header />

    <main
      class="grow flex flex-col items-center justify-center px-4 py-12 sm:px-6 relative z-10"
    >
      <div
        v-if="!isTwoFactorEnabled"
        class="w-full max-w-md bg-console-surface rounded-2xl border border-console-border shadow-[0_1px_3px_rgba(15,23,42,0.04)] p-6 sm:p-8 text-left animate-fade-in-scale"
      >
        <div
          class="w-11 h-11 rounded-xl bg-console-primary-soft border border-console-primary-mid flex items-center justify-center mb-4 text-console-primary"
        >
          <ShieldAlert class="w-5 h-5" />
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
          Protege tu consola con verificación en dos pasos. Si prefieres hacerlo
          después, puedes omitir este paso y activarlo desde tu perfil.
        </p>

        <div class="mt-6 pt-5 border-t border-console-border flex flex-col gap-3">
          <button
            @click="handleNext"
            type="button"
            class="w-full h-10 px-4 border border-console-border bg-console-surface hover:bg-console-bg text-console-ink font-medium text-sm rounded-lg transition-colors"
          >
            Configurar más tarde (Omitir por ahora)
          </button>
          <p class="text-xs text-console-muted text-center">
            Podrás activarlo en cualquier momento desde
            <strong class="font-medium text-console-ink">Configuración</strong>.
          </p>
        </div>
      </div>
    </main>
  </div>
</template>

<script lang="ts" setup>
import { computed, onMounted } from "vue";
import { storeToRefs } from "pinia";
import { useRouter } from "vue-router";
import { ShieldAlert } from "lucide-vue-next";
import Header from "@/components/Header.vue";
import useAuthStore from "@/store/auth";

const router = useRouter();
const useAuth = useAuthStore();
const { authData } = storeToRefs(useAuth);

const isTwoFactorEnabled = computed(() => authData.value.twoFactorEnabled);

const handleNext = () => {
  router.push({
    name: authData.value.fullProfile ? "dashboard-home" : "dashboard-profile",
  });
};

onMounted(() => {
  useAuth.getSession();
});
</script>
