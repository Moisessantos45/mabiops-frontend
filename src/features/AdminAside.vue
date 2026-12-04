<template>
  <aside
    class="flex flex-col h-full shrink-0 w-60 bg-console-surface border-r border-console-border select-none"
  >
    <div class="h-16 px-4 flex items-center justify-between gap-2 shrink-0">
      <RouterLink
        to="/admin"
        @click="$emit('close')"
        class="flex items-center gap-3 min-w-0 group"
      >
        <div
          class="w-9 h-9 rounded-xl bg-console-primary text-white font-bold text-sm flex items-center justify-center shrink-0 shadow-xs group-hover:bg-console-primary-hover transition-colors"
        >
          M
        </div>
        <div class="flex flex-col min-w-0 text-left">
          <span
            class="text-sm font-semibold text-console-ink tracking-tight leading-tight truncate"
          >
            MabiOps Console
          </span>
          <span class="text-[11px] font-medium text-console-muted leading-tight">
            Deployment Ops
          </span>
        </div>
      </RouterLink>

      <button
        type="button"
        @click="$emit('close')"
        class="md:hidden p-1.5 rounded-lg text-console-muted hover:text-console-ink hover:bg-console-subtle transition-colors"
        aria-label="Cerrar menú"
      >
        <X class="w-4 h-4" />
      </button>
    </div>

    <nav class="flex flex-col gap-1 flex-1 px-3 py-3 overflow-y-auto">
      <RouterLink
        to="/admin"
        v-slot="{ isExactActive }"
        custom
      >
        <a
          href="/admin"
          @click.prevent="navigate('/admin')"
          :class="[
            'flex items-center gap-3 w-full px-3 py-2.5 rounded-xl text-sm transition-colors duration-150',
            isExactActive
              ? 'bg-console-primary-soft text-console-ink font-semibold'
              : 'text-console-muted hover:text-console-ink hover:bg-console-bg font-medium',
          ]"
        >
          <span
            class="w-1.5 h-1.5 rounded-full shrink-0 transition-colors"
            :class="isExactActive ? 'bg-console-primary' : 'bg-slate-300'"
          ></span>
          <span class="whitespace-nowrap truncate">Dashboard</span>
        </a>
      </RouterLink>

      <RouterLink
        to="/admin/projects"
        v-slot="{ isActive }"
        custom
      >
        <a
          href="/admin/projects"
          @click.prevent="navigate('/admin/projects')"
          :class="[
            'flex items-center gap-3 w-full px-3 py-2.5 rounded-xl text-sm transition-colors duration-150',
            isActive
              ? 'bg-console-primary-soft text-console-ink font-semibold'
              : 'text-console-muted hover:text-console-ink hover:bg-console-bg font-medium',
          ]"
        >
          <span
            class="w-1.5 h-1.5 rounded-full shrink-0 transition-colors"
            :class="isActive ? 'bg-console-primary' : 'bg-slate-300'"
          ></span>
          <span class="whitespace-nowrap truncate">Proyectos &amp; Deploys</span>
        </a>
      </RouterLink>

      <RouterLink
        to="/admin/projects/new"
        v-slot="{ isExactActive }"
        custom
      >
        <a
          href="/admin/projects/new"
          @click.prevent="navigate('/admin/projects/new')"
          :class="[
            'flex items-center gap-3 w-full px-3 py-2.5 rounded-xl text-sm transition-colors duration-150',
            isExactActive
              ? 'bg-console-primary-soft text-console-ink font-semibold'
              : 'text-console-muted hover:text-console-ink hover:bg-console-bg font-medium',
          ]"
        >
          <span
            class="w-1.5 h-1.5 rounded-full shrink-0 transition-colors"
            :class="isExactActive ? 'bg-console-primary' : 'bg-slate-300'"
          ></span>
          <span class="whitespace-nowrap truncate">Vincular Repositorio</span>
        </a>
      </RouterLink>

      <RouterLink
        to="/admin/profile"
        v-slot="{ isActive }"
        custom
      >
        <a
          href="/admin/profile"
          @click.prevent="navigate('/admin/profile')"
          :class="[
            'flex items-center gap-3 w-full px-3 py-2.5 rounded-xl text-sm transition-colors duration-150',
            isActive
              ? 'bg-console-primary-soft text-console-ink font-semibold'
              : 'text-console-muted hover:text-console-ink hover:bg-console-bg font-medium',
          ]"
        >
          <span
            class="w-1.5 h-1.5 rounded-full shrink-0 transition-colors"
            :class="isActive ? 'bg-console-primary' : 'bg-slate-300'"
          ></span>
          <span class="whitespace-nowrap truncate">Seguridad &amp; Perfil</span>
        </a>
      </RouterLink>
    </nav>

    <div
      class="mt-auto px-3 py-3 border-t border-console-border flex flex-col gap-1"
    >
      <RouterLink
        to="/admin/profile"
        @click="$emit('close')"
        class="flex items-center gap-2.5 w-full px-3 py-2 rounded-xl text-sm font-medium text-console-muted hover:text-console-ink hover:bg-console-bg transition-colors"
        active-class="bg-console-primary-soft! text-console-primary! font-semibold!"
      >
        <Settings class="w-4 h-4 shrink-0" stroke-width="1.8" />
        <span class="whitespace-nowrap">Configuración</span>
      </RouterLink>

      <button
        type="button"
        @click="$emit('logout')"
        class="flex items-center gap-2.5 w-full px-3 py-2 rounded-xl text-sm font-medium text-console-muted hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
      >
        <LogOut class="w-4 h-4 shrink-0" stroke-width="1.8" />
        <span class="whitespace-nowrap">Cerrar sesión</span>
      </button>

      <div
        class="flex items-center gap-2.5 w-full px-3 py-2 rounded-xl text-xs font-medium text-console-faint"
      >
        <HelpCircle class="w-4 h-4 shrink-0" stroke-width="1.8" />
        <span class="whitespace-nowrap">Webhook API v1</span>
      </div>
    </div>
  </aside>
</template>

<script setup lang="ts">
import { useRouter } from "vue-router";
import { Settings, LogOut, HelpCircle, X } from "lucide-vue-next";

const router = useRouter();

const emit = defineEmits<{
  (e: "logout"): void;
  (e: "close"): void;
}>();

const navigate = (path: string) => {
  router.push(path);
  emit("close");
};
</script>
