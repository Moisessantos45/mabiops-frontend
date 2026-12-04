<template>
  <div
    class="h-screen w-full bg-console-bg overflow-hidden font-inter text-console-text select-none"
  >
    <Loading v-if="loading && !authenticated" />

    <div v-else-if="authenticated" class="flex h-full w-full overflow-hidden">
      <div
        v-if="sidebarOpen"
        @click="sidebarOpen = false"
        class="md:hidden fixed inset-0 bg-console-ink/30 backdrop-blur-[2px] z-40"
      ></div>

      <AdminAside
        :class="[
          'transition-transform duration-300 ease-in-out z-50 shrink-0 h-full',
          sidebarOpen
            ? 'fixed inset-y-0 left-0 translate-x-0 shadow-2xl'
            : 'fixed inset-y-0 left-0 -translate-x-full md:static md:translate-x-0',
        ]"
        @logout="logout"
        @close="sidebarOpen = false"
      />

      <div class="flex-1 flex flex-col min-w-0 overflow-hidden h-full">
        <header
          class="h-16 px-4 sm:px-6 lg:px-8 bg-console-surface border-b border-console-border flex items-center justify-between gap-3 shrink-0 z-30"
        >
          <div class="flex items-center gap-3">
            <button
              type="button"
              @click="sidebarOpen = true"
              class="md:hidden w-9 h-9 rounded-lg border border-console-border bg-console-surface text-console-muted hover:text-console-ink hover:bg-console-subtle flex items-center justify-center transition-colors shrink-0"
              aria-label="Abrir menú de navegación"
            >
              <Menu class="w-4.5 h-4.5" />
            </button>
          </div>

          <div class="flex items-center gap-2.5 shrink-0">
            <span
              class="hidden md:inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border text-xs font-medium"
              :class="
                sseConnected
                  ? 'border-console-primary-mid bg-console-primary-soft text-console-primary'
                  : 'border-console-border bg-console-bg text-console-muted'
              "
              :title="
                sseConnected
                  ? 'Conectado a eventos de despliegue en tiempo real (SSE)'
                  : 'Reconectando a eventos en tiempo real...'
              "
            >
              <span
                class="w-1.5 h-1.5 rounded-full"
                :class="
                  sseConnected
                    ? 'bg-console-primary animate-pulse'
                    : 'bg-slate-400'
                "
              ></span>
              <span>{{ sseConnected ? "En vivo" : "Reconectando" }}</span>
            </span>

            <RouterLink
              to="/admin/profile"
              class="hidden sm:inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border text-xs font-medium transition-colors"
              :class="
                authData.twoFactorEnabled
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100/70'
                  : 'border-amber-200 bg-amber-50 text-amber-700 hover:bg-amber-100/70'
              "
              :title="
                authData.twoFactorEnabled
                  ? 'Autenticación en dos pasos activa'
                  : 'Activa 2FA para editar o eliminar proyectos'
              "
            >
              <ShieldCheck v-if="authData.twoFactorEnabled" class="w-3.5 h-3.5" />
              <ShieldAlert v-else class="w-3.5 h-3.5" />
              <span>{{ authData.twoFactorEnabled ? "2FA Activo" : "Activar 2FA" }}</span>
            </RouterLink>

            <RouterLink
              to="/admin/projects/new"
              class="h-9 px-3.5 sm:px-4 rounded-lg bg-console-primary hover:bg-console-primary-hover text-white text-sm font-medium inline-flex items-center gap-1.5 shadow-2xs transition-colors"
            >
              <Plus class="w-4 h-4" stroke-width="2.2" />
              <span class="hidden sm:inline">Nuevo proyecto</span>
              <span class="sm:hidden">Nuevo</span>
            </RouterLink>
          </div>
        </header>

        <main class="flex-1 overflow-y-auto bg-console-bg">
          <RouterView />
        </main>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, watch, onMounted, onBeforeUnmount } from "vue";
import { storeToRefs } from "pinia";
import { useRouter } from "vue-router";
import { useToast } from "vue-toastification";
import { Menu, Plus, ShieldCheck, ShieldAlert } from "lucide-vue-next";
import type { DeploymentEvent } from "@/entities/logs";
import AdminAside from "./AdminAside.vue";
import Loading from "@/components/molecules/Loading.vue";
import useAuthStore from "@/store/auth";
import useUserStore from "@/store/user";
import useLogsStore from "@/store/logs";

const router = useRouter();
const toast = useToast();
const authStore = useAuthStore();
const userStore = useUserStore();
const logsStore = useLogsStore();
const { authData, authenticated, loading } = storeToRefs(authStore);
const { sseConnected } = storeToRefs(logsStore);

const sidebarOpen = ref(false);

const handleDeploymentEvent = (event: DeploymentEvent) => {
  const target = `${event.repoFullName || `Proyecto #${event.projectId}`} (${event.branch || "main"})`;

  if (event.status === "pending") {
    toast.info(`Despliegue #${event.deploymentId} en cola: ${target}`);
  } else if (event.status === "running") {
    toast.info(`Desplegando #${event.deploymentId}: ${target}`);
  } else if (event.status === "success") {
    toast.success(`Despliegue #${event.deploymentId} completado: ${target}`);
  } else if (event.status === "failed") {
    toast.error(
      `Despliegue #${event.deploymentId} falló en ${target}${event.message ? ` — ${event.message}` : ""}`,
    );
  }
};

const startRealtime = () => {
  logsStore.connectEvents(handleDeploymentEvent);
};

const getData = async () => {
  if (!authenticated.value) {
    await authStore.getSession();
  }

  if (authenticated.value) {
    startRealtime();
    await userStore.getUser();
  }
};

const logout = async () => {
  logsStore.disconnectEvents();
  await authStore.logout();
  userStore.resetUserState();
  router.replace({ name: "login" });
};

onMounted(() => {
  getData();
});

onBeforeUnmount(() => {
  logsStore.disconnectEvents();
});

watch(authenticated, (isAuthenticated) => {
  if (isAuthenticated) {
    startRealtime();
    userStore.getUser();
  } else {
    logsStore.disconnectEvents();
  }
});
</script>
