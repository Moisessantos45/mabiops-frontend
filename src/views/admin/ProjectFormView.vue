<template>
  <div class="w-full max-w-7xl mx-auto flex flex-col gap-6 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
    <header class="flex flex-col sm:flex-row sm:items-end justify-between gap-4 animate-fade-in-scale">
      <div class="flex items-start gap-3">
        <button type="button"
          class="mt-1 w-9 h-9 flex items-center justify-center text-console-muted hover:text-console-ink bg-console-surface hover:bg-console-bg border border-console-border rounded-lg transition-colors outline-none focus-visible:ring-2 focus-visible:ring-console-primary shrink-0"
          aria-label="Volver a proyectos" @click="goBack">
          <ArrowLeft :size="16" />
        </button>

        <div class="flex flex-col text-left">
          <span class="text-[11px] font-semibold uppercase tracking-[0.08em] text-console-muted mb-1">
            PROYECTOS / {{ isEditMode ? "EDICIÓN" : "NUEVO REPOSITORIO" }}
          </span>
          <h1 class="text-console-ink font-bold text-2xl sm:text-[28px] tracking-tight leading-tight">
            {{ isEditMode ? "Editar Proyecto" : "Vincular Repositorio" }}
          </h1>
          <p class="text-sm text-console-muted mt-1">
            {{
              isEditMode
                ? "Actualiza el nombre del repositorio, la rama o el script de despliegue (requiere código 2FA)."
                : "Registra un repositorio de GitHub para recibir webhooks push y generar su webhook secret."
            }}
          </p>
        </div>
      </div>

      <div class="flex items-center gap-2.5">
        <button type="button" @click="goBack"
          class="h-9 px-4 rounded-lg border border-console-border bg-console-surface hover:bg-console-bg text-xs font-medium text-console-text transition-colors">
          Cancelar
        </button>
        <button type="button" :disabled="loading"
          class="h-9 px-4 rounded-lg bg-console-primary hover:bg-console-primary-hover text-white text-xs font-medium transition-colors inline-flex items-center justify-center gap-1.5 shadow-2xs focus-visible:ring-2 focus-visible:ring-console-primary focus-visible:outline-none disabled:opacity-50 disabled:pointer-events-none"
          @click="handleSubmitClick">
          <Loader2 v-if="loading" :size="14" class="animate-spin" />
          <Save v-else :size="14" />
          <span>{{
            isEditMode ? "Guardar con 2FA" : "Crear y generar secret"
          }}</span>
        </button>
      </div>
    </header>

    <form @submit.prevent="handleSubmitClick" class="grid grid-cols-1 lg:grid-cols-12 gap-6 animate-fade-in-scale">
      <div class="lg:col-span-8 flex flex-col gap-6">
        <div
          class="bg-console-surface border border-console-border rounded-2xl p-6 flex flex-col gap-5 shadow-[0_1px_2px_rgba(15,23,42,0.02)] text-left">
          <div class="border-b border-console-border pb-3">
            <h2 class="text-sm font-semibold text-console-ink tracking-tight">
              Configuración del Repositorio GitHub
            </h2>
            <p class="text-xs text-console-muted mt-0.5">
              La combinación de <code class="font-mono">repo_github_id</code> y
              <code class="font-mono">branch</code> debe ser única.
            </p>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <InputField label="ID de Repositorio en GitHub (repo_github_id)" id="repo-github-id"
                :required="!isEditMode" :disabled="isEditMode" type="number" inputmode="numeric" min="1"
                v-model="formProject.repoGithubId" placeholder="Ej. 123456789" />
              <p class="text-[11px] text-console-faint mt-1">
                {{
                  isEditMode
                    ? "El ID numérico de GitHub no es modificable al editar."
                    : "ID numérico único del repositorio en la API de GitHub."
                }}
              </p>
            </div>

            <div>
              <InputField label="Nombre completo del repositorio (repo_full_name)" id="repo-full-name" required
                type="text" inputmode="text" v-model="formProject.repoFullName" placeholder="usuario/mi-backend" />
              <p class="text-[11px] text-console-faint mt-1">
                Formato estándar <code class="font-mono">owner/repository</code>.
              </p>
            </div>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <InputField label="Rama objetivo (branch)" id="branch" required type="text" inputmode="text"
                v-model="formProject.branch" placeholder="main" />
              <p class="text-[11px] text-console-faint mt-1">
                Solo eventos <code class="font-mono">refs/heads/{{ formProject.branch || "main" }}</code>
                dispararán un despliegue.
              </p>
            </div>

            <div>
              <InputField label="Script de despliegue (deploy_command)" id="deploy-command" required type="text"
                inputmode="text" v-model="formProject.deployCommand" placeholder="zelko-api.sh" />
              <p class="text-[11px] text-console-faint mt-1">
                Solo el nombre del archivo dentro de <code class="font-mono">scripts/</code>,
                sin rutas ni barras.
              </p>
            </div>
          </div>

          <div v-if="!isEditMode"
            class="flex items-center justify-between gap-4 p-4 rounded-xl bg-console-bg/70 border border-console-border">
            <div>
              <p class="text-xs font-semibold text-console-ink">
                Activar webhook inmediatamente
              </p>
              <p class="text-xs text-console-muted mt-0.5">
                Si está activo, el proyecto comenzará a aceptar despliegues en
                cuanto configures el webhook en GitHub.
              </p>
            </div>

            <button type="button" role="switch" :aria-checked="formProject.active"
              @click="formProject.active = !formProject.active" :class="[
                'relative inline-flex h-6 w-11 shrink-0 rounded-full border-2 border-transparent transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-console-primary/30',
                formProject.active ? 'bg-console-primary' : 'bg-slate-300',
              ]">
              <span :class="[
                'pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-xs transition duration-200',
                formProject.active ? 'translate-x-5' : 'translate-x-0',
              ]"></span>
            </button>
          </div>
        </div>
      </div>

      <div class="lg:col-span-4 flex flex-col gap-6">
        <div
          class="bg-console-surface border border-console-border rounded-2xl p-6 flex flex-col gap-4 shadow-[0_1px_2px_rgba(15,23,42,0.02)] text-left">
          <div class="border-b border-console-border pb-3">
            <h2 class="text-sm font-semibold text-console-ink tracking-tight">
              Resumen de Despliegue
            </h2>
            <p class="text-xs text-console-muted mt-0.5">
              Vista previa de cómo Mabi Ops procesará los webhooks.
            </p>
          </div>

          <div class="flex flex-col gap-3 text-xs">
            <div class="flex items-center justify-between gap-2">
              <span class="text-console-muted">Repositorio</span>
              <span class="font-mono font-medium text-console-ink truncate max-w-44">
                {{ formProject.repoFullName || "usuario/repo" }}
              </span>
            </div>
            <div class="flex items-center justify-between gap-2">
              <span class="text-console-muted">Ref GitHub</span>
              <span class="font-mono text-console-primary">
                refs/heads/{{ formProject.branch || "main" }}
              </span>
            </div>
            <div class="flex items-center justify-between gap-2">
              <span class="text-console-muted">Script</span>
              <span class="font-mono text-console-ink">
                scripts/{{ formProject.deployCommand || "deploy.sh" }}
              </span>
            </div>
            <div class="flex items-center justify-between gap-2">
              <span class="text-console-muted">Estado</span>
              <span class="px-2 py-0.5 rounded-full text-[11px] font-medium" :class="formProject.active
                ? 'bg-emerald-50 text-emerald-700'
                : 'bg-slate-100 text-slate-600'
                ">
                {{ formProject.active ? "Activo" : "Pausado" }}
              </span>
            </div>
          </div>

          <div class="mt-2 pt-4 border-t border-console-border text-xs text-console-muted leading-relaxed">
            <div class="flex items-start gap-2">
              <ShieldCheck :size="15" class="text-console-primary shrink-0 mt-0.5" />
              <span v-if="isEditMode">
                Al guardar cambios se solicitará tu código TOTP de 6 dígitos
                (<code class="font-mono">PATCH /projects/:id</code>).
              </span>
              <span v-else>
                Al crear el proyecto se generará un
                <code class="font-mono">webhook_secret</code> HMAC-SHA256 que se
                mostrará una sola vez.
              </span>
            </div>
          </div>
        </div>
      </div>
    </form>

    <TwoFactorConfirmModal :open="showTwoFactorModal" title="Confirmar actualización de proyecto"
      description="Ingresa tu código TOTP de 6 dígitos para guardar los cambios en este proyecto."
      confirm-label="Guardar cambios" :loading="loading" @close="showTwoFactorModal = false"
      @confirm="confirmEditProject" />

    <WebhookSecretModal :open="showSecretModal" :secret="lastWebhookSecret" :repo-full-name="createdMeta.repoFullName"
      :branch="createdMeta.branch" @close="finishCreationFlow" />
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted, onBeforeUnmount } from "vue";
import { useRoute, useRouter } from "vue-router";
import { storeToRefs } from "pinia";
import { useToast } from "vue-toastification";
import { ArrowLeft, Save, Loader2, ShieldCheck } from "lucide-vue-next";
import useProjectStore from "@/store/project";
import InputField from "@/components/molecules/InputField.vue";
import TwoFactorConfirmModal from "@/features/components/TwoFactorConfirmModal.vue";
import WebhookSecretModal from "@/features/components/WebhookSecretModal.vue";

const route = useRoute();
const router = useRouter();
const toast = useToast();

const projectStore = useProjectStore();
const { formProject, loading, alertMessage, lastWebhookSecret } =
  storeToRefs(projectStore);

const showTwoFactorModal = ref(false);
const showSecretModal = ref(false);
const createdMeta = reactive({
  repoFullName: "",
  branch: "",
});

const routeProjectId = computed(() => {
  const raw = route.params.id ?? route.query.id;
  const parsed = Number(raw);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : null;
});

const isEditMode = computed(() => routeProjectId.value !== null);

const goBack = () => {
  router.push({ name: "admin-projects" });
};

const validateForm = (): boolean => {
  if (!isEditMode.value) {
    const githubId = Number(formProject.value.repoGithubId);
    if (!Number.isInteger(githubId) || githubId <= 0) {
      toast.error("Ingresa un repo_github_id numérico válido.");
      return false;
    }
  }

  if (!formProject.value.repoFullName.trim()) {
    toast.error("El nombre completo del repositorio es obligatorio.");
    return false;
  }

  if (!formProject.value.branch.trim()) {
    toast.error("La rama objetivo (branch) es obligatoria.");
    return false;
  }

  const cmd = formProject.value.deployCommand.trim();
  if (!cmd) {
    toast.error("El nombre del script de despliegue es obligatorio.");
    return false;
  }

  if (cmd.includes("/") || cmd.includes("\\") || cmd.includes("..")) {
    toast.error(
      "deploy_command debe ser solo el nombre del script en scripts/ (sin rutas ni barras).",
    );
    return false;
  }

  return true;
};

const handleSubmitClick = async () => {
  if (!validateForm()) return;

  if (isEditMode.value) {
    showTwoFactorModal.value = true;
    return;
  }

  createdMeta.repoFullName = formProject.value.repoFullName.trim();
  createdMeta.branch = formProject.value.branch.trim();

  const result = await projectStore.addProject();
  if (result.isSuccess) {
    toast.success("Proyecto creado exitosamente.");
    if (lastWebhookSecret.value) {
      showSecretModal.value = true;
    } else {
      router.push({ name: "admin-projects" });
    }
  } else {
    toast.error(alertMessage.value.msg || "Error al crear el proyecto.");
  }
};

const confirmEditProject = async (code: string) => {
  if (!routeProjectId.value) return;

  const result = await projectStore.updateProject(routeProjectId.value, code);
  if (result.isSuccess) {
    showTwoFactorModal.value = false;
    toast.success("Proyecto actualizado exitosamente.");
    router.push({ name: "admin-projects" });
  } else {
    toast.error(
      alertMessage.value.msg || "No se pudo actualizar el proyecto.",
    );
  }
};

const finishCreationFlow = () => {
  showSecretModal.value = false;
  projectStore.clearWebhookSecret();
  router.push({ name: "admin-projects" });
};

onMounted(async () => {
  projectStore.clearForm();
  if (routeProjectId.value) {
    const result = await projectStore.getProjectById(routeProjectId.value);
    if (!result.isSuccess) {
      toast.error(alertMessage.value.msg || "Proyecto no encontrado.");
      router.push({ name: "admin-projects" });
    }
  }
});

onBeforeUnmount(() => {
  projectStore.clearForm();
});
</script>
