<template>
  <section class="w-full max-w-7xl mx-auto flex flex-col gap-6 px-4 py-6 sm:px-6 lg:px-8 lg:py-8"
    aria-labelledby="profile-title">
    <header class="flex flex-col text-left animate-fade-in-scale">
      <span class="text-[11px] font-semibold uppercase tracking-[0.08em] text-console-muted mb-1">
        CONFIGURACIÓN &amp; SEGURIDAD
      </span>
      <h1 id="profile-title" class="text-2xl sm:text-[28px] font-bold text-console-ink tracking-tight leading-tight">
        Mi Cuenta
      </h1>
      <p class="text-console-muted text-sm mt-1">
        Administra tus datos personales, autenticación en dos pasos (2FA) y
        contraseña de acceso.
      </p>
    </header>

    <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start animate-fade-in-scale">
      <div class="flex flex-col gap-6 lg:col-span-4">
        <div
          class="bg-console-surface border border-console-border rounded-2xl p-6 flex flex-col items-center text-center gap-5 shadow-[0_1px_2px_rgba(15,23,42,0.02)]">
          <div
            class="w-20 h-20 rounded-2xl bg-console-primary-soft border border-console-primary-mid flex items-center justify-center">
            <span class="text-2xl font-bold text-console-primary tracking-wider uppercase">
              {{ initials }}
            </span>
          </div>

          <div class="flex flex-col gap-1">
            <h2 class="text-base font-semibold text-console-ink">
              {{ fullName }}
            </h2>
            <p class="text-xs text-console-muted font-mono">
              {{ dataForm.email || authData.email || "—" }}
            </p>
          </div>

          <div class="w-full h-px bg-console-border"></div>

          <div class="w-full flex flex-col gap-2.5 text-xs text-left">
            <div class="flex items-center justify-between">
              <span class="text-console-muted">Estado de cuenta</span>
              <span class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-medium" :class="authData.active
                ? 'bg-emerald-50 text-emerald-700'
                : 'bg-rose-50 text-rose-700'
                ">
                <span class="w-1.5 h-1.5 rounded-full"
                  :class="authData.active ? 'bg-emerald-500' : 'bg-rose-500'"></span>
                {{ authData.active ? "Activa" : "Inactiva" }}
              </span>
            </div>

            <div class="flex items-center justify-between">
              <span class="text-console-muted">Correo verificado</span>
              <span class="font-medium" :class="authData.emailConfirmed
                ? 'text-emerald-700'
                : 'text-amber-700'
                ">
                {{ authData.emailConfirmed ? "Verificado" : "Pendiente" }}
              </span>
            </div>

            <div class="flex items-center justify-between">
              <span class="text-console-muted">Protección 2FA (TOTP)</span>
              <span class="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold" :class="authData.twoFactorEnabled
                ? 'bg-console-primary-soft text-console-primary'
                : 'bg-amber-50 text-amber-700'
                ">
                {{ authData.twoFactorEnabled ? "Habilitado" : "Deshabilitado" }}
              </span>
            </div>
          </div>
        </div>
      </div>

      <div class="flex flex-col gap-6 lg:col-span-8">
        <form @submit.prevent="handleUpdateProfile"
          class="bg-console-surface border border-console-border rounded-2xl p-6 flex flex-col gap-5 shadow-[0_1px_2px_rgba(15,23,42,0.02)]">
          <div class="flex items-center gap-2.5 border-b border-console-border pb-3.5 text-left">
            <div
              class="w-8 h-8 rounded-lg bg-console-primary-soft text-console-primary flex items-center justify-center shrink-0">
              <User :size="16" />
            </div>
            <div>
              <h2 class="text-sm font-semibold text-console-ink">
                Información Personal
              </h2>
              <p class="text-xs text-console-muted">
                Actualiza tu nombre y apellido (<code class="font-mono">PUT /users/me</code>).
              </p>
            </div>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 text-left">
            <InputField label="Nombre (first_name)" id="firstName" required minlength="2" maxlength="100" type="text"
              inputmode="text" v-model="dataForm.firstName" placeholder="Moises" />
            <InputField label="Apellido (last_name)" id="lastName" required minlength="2" maxlength="100" type="text"
              inputmode="text" v-model="dataForm.lastName" placeholder="Santos" />
            <InputField label="Correo electrónico" id="email" disabled type="email"
              :model-value="dataForm.email || authData.email" placeholder="usuario@ejemplo.com" />
            <InputField label="Teléfono (opcional)" id="phone" minlength="7" maxlength="20" type="tel" inputmode="tel"
              v-model="dataForm.phone" placeholder="+52 55 1234 5678" />
          </div>

          <div class="flex justify-end border-t border-console-border pt-4">
            <button type="submit" :disabled="loading"
              class="h-9 px-4 rounded-lg bg-console-primary hover:bg-console-primary-hover text-white text-xs font-medium transition-colors shadow-2xs w-full sm:w-auto inline-flex items-center justify-center gap-1.5 disabled:opacity-60 disabled:cursor-not-allowed">
              <Loader2 v-if="loading" :size="14" class="animate-spin" />
              <Save v-else :size="14" />
              <span>Guardar Cambios</span>
            </button>
          </div>
        </form>

        <div
          class="bg-console-surface border border-console-border rounded-2xl p-6 flex flex-col gap-5 shadow-[0_1px_2px_rgba(15,23,42,0.02)] text-left">
          <div class="flex items-center justify-between gap-3 border-b border-console-border pb-3.5">
            <div class="flex items-center gap-2.5">
              <div
                class="w-8 h-8 rounded-lg bg-console-primary-soft text-console-primary flex items-center justify-center shrink-0">
                <ShieldCheck :size="16" />
              </div>
              <div>
                <h2 class="text-sm font-semibold text-console-ink">
                  Autenticación en Dos Pasos (2FA / TOTP)
                </h2>
                <p class="text-xs text-console-muted">
                  Obligatorio para editar, pausar o eliminar proyectos en la API.
                </p>
              </div>
            </div>

            <span
              class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold border shrink-0"
              :class="authData.twoFactorEnabled
                ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                : 'bg-amber-50 text-amber-700 border-amber-200'
                ">
              <span class="w-1.5 h-1.5 rounded-full"
                :class="authData.twoFactorEnabled ? 'bg-emerald-500' : 'bg-amber-500'"></span>
              {{ authData.twoFactorEnabled ? "Activo" : "Inactivo" }}
            </span>
          </div>

          <p class="text-xs text-console-muted leading-relaxed">
            {{
              authData.twoFactorEnabled
                ? "Tu cuenta está protegida con verificación TOTP. Al iniciar sesión se te solicitará un código de 6 dígitos y podrás autorizar cambios críticos en tus proyectos."
            : "Activa 2FA para generar tu clave secreta TOTP y vincularla con Google Authenticator, Authy o 1Password."
            }}
          </p>

          <div v-if="totpData.secret"
            class="p-4 rounded-xl bg-console-bg border border-console-primary-mid flex flex-col gap-3">
            <p class="text-xs font-semibold text-console-ink">
              Configura tu app autenticadora con esta clave secreta:
            </p>

            <div class="flex flex-col gap-1">
              <span class="text-[11px] font-medium text-console-muted">
                Secret TOTP
              </span>
              <div class="flex items-center gap-2">
                <code
                  class="flex-1 bg-console-surface border border-console-border rounded-lg px-3 py-2 text-xs font-mono font-semibold text-console-primary break-all">
                  {{ totpData.secret }}
                </code>
                <button type="button" @click="copyTotp(totpData.secret, 'secret')"
                  class="h-9 px-3 rounded-lg border border-console-border bg-console-surface hover:bg-console-bg text-xs font-medium text-console-text inline-flex items-center gap-1.5 shrink-0">
                  <Check v-if="copiedTotp === 'secret'" :size="14" class="text-emerald-600" />
                  <Copy v-else :size="14" />
                  <span>{{ copiedTotp === "secret" ? "Copiado" : "Copiar" }}</span>
                </button>
              </div>
            </div>

            <div class="flex flex-col gap-1">
              <span class="text-[11px] font-medium text-console-muted">
                URI otpauth://
              </span>
              <div class="flex items-center gap-2">
                <code
                  class="flex-1 bg-console-surface border border-console-border rounded-lg px-3 py-2 text-[11px] font-mono text-console-muted truncate">
                  {{ totpData.uri }}
                </code>
                <button type="button" @click="copyTotp(totpData.uri, 'uri')"
                  class="h-9 px-3 rounded-lg border border-console-border bg-console-surface hover:bg-console-bg text-xs font-medium text-console-text inline-flex items-center gap-1.5 shrink-0">
                  <Check v-if="copiedTotp === 'uri'" :size="14" class="text-emerald-600" />
                  <Copy v-else :size="14" />
                  <span>{{ copiedTotp === "uri" ? "Copiado" : "Copiar" }}</span>
                </button>
              </div>
            </div>
          </div>

          <div class="flex justify-end border-t border-console-border pt-4">
            <button v-if="!authData.twoFactorEnabled" type="button" :disabled="twoFactorLoading"
              @click="handleEnableTwoFactor"
              class="h-9 px-4 rounded-lg bg-console-primary hover:bg-console-primary-hover text-white text-xs font-medium transition-colors shadow-2xs inline-flex items-center gap-1.5 disabled:opacity-60">
              <Loader2 v-if="twoFactorLoading" :size="14" class="animate-spin" />
              <ShieldCheck v-else :size="14" />
              <span>Habilitar 2FA</span>
            </button>

            <button v-else type="button" :disabled="twoFactorLoading" @click="handleDisableTwoFactor"
              class="h-9 px-4 rounded-lg border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-medium transition-colors inline-flex items-center gap-1.5 disabled:opacity-60">
              <Loader2 v-if="twoFactorLoading" :size="14" class="animate-spin" />
              <ShieldOff v-else :size="14" />
              <span>Deshabilitar 2FA</span>
            </button>
          </div>
        </div>

        <form @submit.prevent="handleUpdatePassword"
          class="bg-console-surface border border-console-border rounded-2xl p-6 flex flex-col gap-5 shadow-[0_1px_2px_rgba(15,23,42,0.02)]">
          <div class="flex items-center gap-2.5 border-b border-console-border pb-3.5 text-left">
            <div
              class="w-8 h-8 rounded-lg bg-console-primary-soft text-console-primary flex items-center justify-center shrink-0">
              <Key :size="16" />
            </div>
            <div>
              <h2 class="text-sm font-semibold text-console-ink">
                Seguridad &amp; Contraseña
              </h2>
              <p class="text-xs text-console-muted">
                Actualiza tu contraseña actual (mínimo 6 caracteres).
              </p>
            </div>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 text-left">
            <div class="flex flex-col gap-1.5">
              <label for="currentPassword" class="text-xs font-medium text-console-muted">
                Contraseña Actual
              </label>
              <div class="relative flex items-center">
                <input :type="showCurrentPassword ? 'text' : 'password'" id="currentPassword"
                  autocomplete="current-password" v-model="currentPassword" placeholder="••••••••"
                  class="block w-full h-10 pl-3.5 pr-10 border border-console-border hover:border-console-border-strong rounded-lg text-console-ink bg-console-surface focus:outline-none focus:ring-2 focus:ring-console-primary/15 focus:border-console-primary placeholder:text-console-faint text-sm font-inter transition-all caret-console-primary" />
                <button type="button" @click="showCurrentPassword = !showCurrentPassword"
                  class="absolute right-3 text-console-faint hover:text-console-ink transition-colors cursor-pointer"
                  :aria-label="showCurrentPassword
                    ? 'Ocultar contraseña'
                    : 'Mostrar contraseña'
                    ">
                  <component :is="showCurrentPassword ? EyeOff : Eye" :size="15" />
                </button>
              </div>
            </div>

            <div class="flex flex-col gap-1.5">
              <label for="newPassword" class="text-xs font-medium text-console-muted">
                Nueva Contraseña
              </label>
              <div class="relative flex items-center">
                <input :type="showNewPassword ? 'text' : 'password'" id="newPassword" autocomplete="new-password"
                  v-model="newPassword" placeholder="••••••••"
                  class="block w-full h-10 pl-3.5 pr-10 border border-console-border hover:border-console-border-strong rounded-lg text-console-ink bg-console-surface focus:outline-none focus:ring-2 focus:ring-console-primary/15 focus:border-console-primary placeholder:text-console-faint text-sm font-inter transition-all caret-console-primary" />
                <button type="button" @click="showNewPassword = !showNewPassword"
                  class="absolute right-3 text-console-faint hover:text-console-ink transition-colors cursor-pointer"
                  :aria-label="showNewPassword
                    ? 'Ocultar contraseña'
                    : 'Mostrar contraseña'
                    ">
                  <component :is="showNewPassword ? EyeOff : Eye" :size="15" />
                </button>
              </div>
            </div>
          </div>

          <div class="flex justify-end border-t border-console-border pt-4">
            <button type="submit" :disabled="passwordLoading"
              class="h-9 px-4 rounded-lg border border-console-border bg-console-surface hover:bg-console-bg text-console-ink text-xs font-medium transition-colors inline-flex items-center justify-center gap-1.5 disabled:opacity-60 disabled:cursor-not-allowed">
              <Loader2 v-if="passwordLoading" :size="14" class="animate-spin" />
              <span>Actualizar Contraseña</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from "vue";
import { storeToRefs } from "pinia";
import { useToast } from "vue-toastification";
import {
  User,
  Key,
  ShieldCheck,
  ShieldOff,
  Loader2,
  Save,
  Eye,
  EyeOff,
  Copy,
  Check,
} from "lucide-vue-next";
import InputField from "@/components/molecules/InputField.vue";
import useUserStore from "@/store/user";
import useAuthStore from "@/store/auth";

const toast = useToast();
const userStore = useUserStore();
const authStore = useAuthStore();
const { dataForm, loading, alertMessage: userAlert } = storeToRefs(userStore);
const { authData, totpData } = storeToRefs(authStore);

const currentPassword = ref("");
const newPassword = ref("");
const passwordLoading = ref(false);
const twoFactorLoading = ref(false);
const showCurrentPassword = ref(false);
const showNewPassword = ref(false);
const copiedTotp = ref<"secret" | "uri" | null>(null);

const fullName = computed(() => {
  const combined = `${dataForm.value.firstName} ${dataForm.value.lastName}`.trim();
  return combined || "Usuario MabiOps";
});

const initials = computed(() => {
  const first = dataForm.value.firstName?.[0] || authData.value.email?.[0] || "M";
  const last = dataForm.value.lastName?.[0] || "O";
  return `${first}${last}`.toUpperCase();
});

const handleUpdateProfile = async () => {
  if (!dataForm.value.firstName.trim() && !dataForm.value.lastName.trim()) {
    toast.error("Ingresa al menos tu nombre o apellido para actualizar.");
    return;
  }

  const result = await userStore.updateUser();
  if (result.isSuccess) {
    toast.success("Perfil actualizado correctamente.");
  } else {
    toast.error(userAlert.value.msg || "No se pudo actualizar el perfil.");
  }
};

const handleEnableTwoFactor = async () => {
  twoFactorLoading.value = true;
  const result = await authStore.enableTwoFactor();
  twoFactorLoading.value = false;

  if (result.isSuccess) {
    toast.success("2FA habilitado. Guarda la clave secreta en tu autenticador.");
  } else {
    toast.error(authStore.alertMessage.msg || "No se pudo habilitar 2FA.");
  }
};

const handleDisableTwoFactor = async () => {
  twoFactorLoading.value = true;
  const result = await authStore.disableTwoFactor();
  twoFactorLoading.value = false;

  if (result.isSuccess) {
    toast.success("2FA deshabilitado correctamente.");
  } else {
    toast.error(authStore.alertMessage.msg || "No se pudo deshabilitar 2FA.");
  }
};

const copyTotp = async (value: string, field: "secret" | "uri") => {
  try {
    await navigator.clipboard.writeText(value);
    copiedTotp.value = field;
    toast.success("Copiado al portapapeles.");
    setTimeout(() => {
      if (copiedTotp.value === field) copiedTotp.value = null;
    }, 2000);
  } catch {
    toast.error("No se pudo copiar.");
  }
};

const handleUpdatePassword = async () => {
  if (!currentPassword.value.trim() || !newPassword.value.trim()) {
    toast.error("Debes completar la contraseña actual y la nueva contraseña.");
    return;
  }
  if (newPassword.value.trim().length < 6) {
    toast.error("La nueva contraseña debe tener al menos 6 caracteres.");
    return;
  }

  passwordLoading.value = true;
  const result = await authStore.updatePassword(
    currentPassword.value,
    newPassword.value,
  );
  passwordLoading.value = false;

  if (result.isSuccess) {
    toast.success("Contraseña actualizada correctamente.");
    currentPassword.value = "";
    newPassword.value = "";
  } else {
    toast.error(
      authStore.alertMessage.msg || "No se pudo actualizar la contraseña.",
    );
  }
};

onMounted(() => {
  userStore.getUser();
});
</script>
