<template>
  <section
    class="w-full max-w-7xl mx-auto flex flex-col gap-6 px-4 py-6 sm:px-6 lg:px-8 lg:py-8"
    aria-labelledby="profile-title"
  >
    <header class="flex flex-col text-left animate-fade-in-scale">
      <span
        class="text-[11px] font-semibold uppercase tracking-[0.08em] text-console-muted mb-1"
      >
        CONFIGURACIÓN
      </span>
      <h1
        id="profile-title"
        class="text-2xl sm:text-[28px] font-bold text-console-ink tracking-tight leading-tight"
      >
        Mi Cuenta
      </h1>
      <p class="text-console-muted text-sm mt-1">
        Gestiona tu identidad, enlaces de contacto y seguridad de acceso.
      </p>
    </header>

    <div
      class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start animate-fade-in-scale"
    >
      <!-- Profile Summary Card -->
      <div class="flex flex-col gap-6 lg:col-span-4">
        <div
          class="bg-console-surface border border-console-border rounded-2xl p-6 flex flex-col items-center text-center gap-5 shadow-[0_1px_2px_rgba(15,23,42,0.02)]"
        >
          <div
            class="w-20 h-20 rounded-2xl bg-console-primary-soft border border-console-primary-mid flex items-center justify-center"
          >
            <span
              class="text-2xl font-bold text-console-primary tracking-wider uppercase"
            >
              {{ dataForm.name?.[0] || "J" }}{{ dataForm.lastName?.[0] || "D" }}
            </span>
          </div>

          <div class="flex flex-col gap-1.5">
            <h2 class="text-base font-semibold text-console-ink">
              {{ dataForm.name || "John" }} {{ dataForm.lastName || "Doe" }}
            </h2>
            <span
              class="mx-auto w-fit px-3 py-0.5 bg-console-primary-soft text-console-primary rounded-full text-[11px] font-semibold"
            >
              Organizador Principal
            </span>
          </div>

          <div class="w-full h-px bg-console-border"></div>

          <div class="flex flex-col gap-3 w-full">
            <span
              class="text-[11px] text-console-muted uppercase tracking-[0.08em] font-semibold"
            >
              Enlaces Directos
            </span>
            <div class="flex gap-2.5 justify-center">
              <a
                v-if="dataForm.cvLink"
                :href="dataForm.cvLink"
                target="_blank"
                rel="noopener noreferrer"
                class="w-9 h-9 bg-console-surface hover:bg-console-primary-soft border border-console-border hover:border-console-primary-mid rounded-lg text-console-muted hover:text-console-primary flex items-center justify-center transition-colors"
                title="Ver CV / Portafolio"
              >
                <FileText :size="16" />
              </a>
              <a
                v-if="dataForm.linkedinLink"
                :href="dataForm.linkedinLink"
                target="_blank"
                rel="noopener noreferrer"
                class="w-9 h-9 bg-console-surface hover:bg-console-primary-soft border border-console-border hover:border-console-primary-mid rounded-lg text-console-muted hover:text-console-primary flex items-center justify-center transition-colors"
                title="Perfil de LinkedIn"
              >
                <Linkedin :size="16" />
              </a>
              <a
                v-if="dataForm.githubLink"
                :href="dataForm.githubLink"
                target="_blank"
                rel="noopener noreferrer"
                class="w-9 h-9 bg-console-surface hover:bg-console-primary-soft border border-console-border hover:border-console-primary-mid rounded-lg text-console-muted hover:text-console-primary flex items-center justify-center transition-colors"
                title="Perfil de GitHub"
              >
                <Github :size="16" />
              </a>
              <span
                v-if="
                  !dataForm.cvLink &&
                  !dataForm.linkedinLink &&
                  !dataForm.githubLink
                "
                class="text-xs text-console-faint"
              >
                Sin enlaces configurados
              </span>
            </div>
          </div>

          <p
            v-if="dataForm.description"
            class="text-xs text-console-muted leading-relaxed line-clamp-4 bg-console-bg/70 border border-console-border rounded-xl p-3.5 w-full text-left"
            :title="dataForm.description"
          >
            "{{ dataForm.description }}"
          </p>
        </div>
      </div>

      <!-- Right Stacked Forms -->
      <div class="flex flex-col gap-6 lg:col-span-8">
        <!-- Personal Info -->
        <div
          class="bg-console-surface border border-console-border rounded-2xl p-6 flex flex-col gap-5 shadow-[0_1px_2px_rgba(15,23,42,0.02)]"
        >
          <div
            class="flex items-center gap-2.5 border-b border-console-border pb-3.5 text-left"
          >
            <div
              class="w-8 h-8 rounded-lg bg-console-primary-soft text-console-primary flex items-center justify-center shrink-0"
            >
              <User :size="16" />
            </div>
            <div>
              <h2 class="text-sm font-semibold text-console-ink">
                Información Personal
              </h2>
              <p class="text-xs text-console-muted">
                Datos visibles en tu perfil público y proyectos.
              </p>
            </div>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 text-left">
            <InputField
              label="Nombre"
              id="name"
              required
              type="text"
              inputmode="text"
              v-model="dataForm.name"
              placeholder="John"
            />
            <InputField
              label="Apellido"
              id="lastName"
              required
              type="text"
              inputmode="text"
              v-model="dataForm.lastName"
              placeholder="Doe"
            />
            <InputField
              label="Link al CV"
              id="cvLink"
              required
              type="url"
              inputmode="url"
              v-model="dataForm.cvLink"
              placeholder="https://example.com/cv"
              className="sm:col-span-2"
            />
            <InputField
              label="Link de LinkedIn"
              id="linkedinLink"
              required
              type="url"
              inputmode="url"
              v-model="dataForm.linkedinLink"
              placeholder="https://linkedin.com/in/johndoe"
            />
            <InputField
              label="Link de GitHub"
              id="githubLink"
              required
              type="url"
              inputmode="url"
              v-model="dataForm.githubLink"
              placeholder="https://github.com/johndoe"
            />

            <div class="sm:col-span-2 flex flex-col gap-1.5">
              <label
                for="description"
                class="text-xs font-medium text-console-muted"
              >
                Biografía / Descripción
              </label>
              <textarea
                id="description"
                v-model="dataForm.description"
                placeholder="Cuéntanos brevemente sobre tu experiencia..."
                class="bg-console-surface border border-console-border hover:border-console-border-strong rounded-lg px-3.5 py-2.5 text-console-ink text-sm outline-none transition-all duration-150 focus:border-console-primary focus:ring-2 focus:ring-console-primary/15 min-h-28 max-h-36 resize-none placeholder:text-console-faint caret-console-primary font-inter leading-relaxed"
              ></textarea>
            </div>
          </div>

          <div class="flex justify-end border-t border-console-border pt-4">
            <button
              type="button"
              @click="handleClick"
              :disabled="loading"
              class="h-9 px-4 rounded-lg bg-console-primary hover:bg-console-primary-hover text-white text-xs font-medium transition-colors shadow-2xs w-full sm:w-auto inline-flex items-center justify-center gap-1.5 disabled:opacity-60 disabled:cursor-not-allowed"
            >
              <Loader2 v-if="loading" :size="14" class="animate-spin" />
              <Save v-else :size="14" />
              <span>
                {{ dataForm.id != -1 ? "Guardar Cambios" : "Crear Perfil" }}
              </span>
            </button>
          </div>
        </div>

        <!-- Social Links -->
        <div
          class="bg-console-surface border border-console-border rounded-2xl p-6 flex flex-col gap-5 shadow-[0_1px_2px_rgba(15,23,42,0.02)]"
        >
          <div
            class="flex items-center gap-2.5 border-b border-console-border pb-3.5 text-left"
          >
            <div
              class="w-8 h-8 rounded-lg bg-console-primary-soft text-console-primary flex items-center justify-center shrink-0"
            >
              <Globe :size="16" />
            </div>
            <div>
              <h2 class="text-sm font-semibold text-console-ink">
                Redes Sociales & Enlaces
              </h2>
              <p class="text-xs text-console-muted">
                Añade plataformas adicionales de contacto.
              </p>
            </div>
          </div>

          <div class="flex flex-col gap-5 text-left">
            <div class="flex flex-col gap-2">
              <span class="text-xs font-medium text-console-muted">
                Enlaces Agregados
              </span>
              <div
                v-if="
                  !dataForm.socialLinks || dataForm.socialLinks.length === 0
                "
                class="text-console-faint text-xs py-4 px-4 bg-console-bg/70 rounded-xl border border-dashed border-console-border text-center"
              >
                No has agregado ningún enlace de red social todavía.
              </div>
              <TransitionGroup
                v-else
                name="list"
                tag="ul"
                class="w-full flex flex-col gap-2"
              >
                <li
                  v-for="item in dataForm.socialLinks"
                  :key="item.url"
                  class="flex items-center justify-between bg-console-bg/50 hover:bg-console-bg border border-console-border rounded-xl p-3 text-xs transition-colors w-full min-w-0"
                >
                  <div class="flex items-center gap-3 min-w-0 flex-1">
                    <div
                      class="w-8 h-8 bg-console-surface border border-console-border rounded-lg shrink-0 flex items-center justify-center text-console-primary"
                    >
                      <component :is="getSocialIcon(item.type)" :size="14" />
                    </div>
                    <div class="flex flex-col min-w-0 flex-1">
                      <span
                        class="text-console-ink font-semibold text-xs leading-tight"
                      >
                        {{ item.type }}
                      </span>
                      <span
                        class="text-console-muted truncate text-xs font-mono mt-0.5"
                        :title="item.url"
                      >
                        {{ getCleanUrl(item.url) }}
                      </span>
                    </div>
                  </div>
                  <button
                    type="button"
                    @click="removeSocialLink(item.url)"
                    :aria-label="`Quitar ${item.type}: ${item.url}`"
                    class="w-8 h-8 text-console-muted hover:text-rose-600 hover:bg-rose-50 transition-colors rounded-lg shrink-0 cursor-pointer ml-3 flex items-center justify-center"
                  >
                    <Trash2 :size="14" />
                  </button>
                </li>
              </TransitionGroup>
            </div>

            <div class="flex flex-col gap-4 pt-4 border-t border-console-border">
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <InputField
                  label="Agregar Link Social"
                  id="socialLink"
                  required
                  type="url"
                  inputmode="url"
                  v-model="tag"
                  placeholder="https://example.com/social"
                />
                <InputField
                  label="Tipo de Link"
                  id="socialLinkType"
                  required
                  type="text"
                  inputmode="text"
                  v-model="tagType"
                  placeholder="Ej: Twitter, Instagram, etc."
                />
              </div>
              <div class="flex justify-end">
                <button
                  type="button"
                  @click="addSocialLink"
                  class="h-9 px-4 rounded-lg bg-console-primary hover:bg-console-primary-hover text-white text-xs font-medium transition-colors shadow-2xs inline-flex items-center justify-center gap-1.5 w-full sm:w-auto cursor-pointer"
                >
                  <Plus :size="14" />
                  <span>Agregar enlace</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        <!-- Security -->
        <div
          class="bg-console-surface border border-console-border rounded-2xl p-6 flex flex-col gap-5 shadow-[0_1px_2px_rgba(15,23,42,0.02)]"
        >
          <div
            class="flex items-center gap-2.5 border-b border-console-border pb-3.5 text-left"
          >
            <div
              class="w-8 h-8 rounded-lg bg-console-primary-soft text-console-primary flex items-center justify-center shrink-0"
            >
              <Key :size="16" />
            </div>
            <div>
              <h2 class="text-sm font-semibold text-console-ink">
                Seguridad & Credenciales
              </h2>
              <p class="text-xs text-console-muted">
                Actualiza periódicamente tu contraseña de acceso.
              </p>
            </div>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 text-left">
            <div class="flex flex-col gap-1.5">
              <label
                for="currentPassword"
                class="text-xs font-medium text-console-muted"
              >
                Contraseña Actual
              </label>
              <div class="relative flex items-center">
                <input
                  :type="showCurrentPassword ? 'text' : 'password'"
                  id="currentPassword"
                  autocomplete="current-password"
                  v-model="currentPassword"
                  placeholder="••••••••"
                  class="block w-full h-10 pl-3.5 pr-10 border border-console-border hover:border-console-border-strong rounded-lg text-console-ink bg-console-surface focus:outline-none focus:ring-2 focus:ring-console-primary/15 focus:border-console-primary placeholder:text-console-faint text-sm font-inter transition-all caret-console-primary"
                />
                <button
                  type="button"
                  @click="showCurrentPassword = !showCurrentPassword"
                  class="absolute right-3 text-console-faint hover:text-console-ink transition-colors cursor-pointer"
                  :aria-label="
                    showCurrentPassword
                      ? 'Ocultar contraseña'
                      : 'Mostrar contraseña'
                  "
                >
                  <component
                    :is="showCurrentPassword ? EyeOff : Eye"
                    :size="15"
                  />
                </button>
              </div>
            </div>

            <div class="flex flex-col gap-1.5">
              <label
                for="newPassword"
                class="text-xs font-medium text-console-muted"
              >
                Nueva Contraseña
              </label>
              <div class="relative flex items-center">
                <input
                  :type="showNewPassword ? 'text' : 'password'"
                  id="newPassword"
                  autocomplete="new-password"
                  v-model="newPassword"
                  placeholder="••••••••"
                  class="block w-full h-10 pl-3.5 pr-10 border border-console-border hover:border-console-border-strong rounded-lg text-console-ink bg-console-surface focus:outline-none focus:ring-2 focus:ring-console-primary/15 focus:border-console-primary placeholder:text-console-faint text-sm font-inter transition-all caret-console-primary"
                />
                <button
                  type="button"
                  @click="showNewPassword = !showNewPassword"
                  class="absolute right-3 text-console-faint hover:text-console-ink transition-colors cursor-pointer"
                  :aria-label="
                    showNewPassword
                      ? 'Ocultar contraseña'
                      : 'Mostrar contraseña'
                  "
                >
                  <component :is="showNewPassword ? EyeOff : Eye" :size="15" />
                </button>
              </div>
            </div>
          </div>

          <div class="flex justify-end border-t border-console-border pt-4">
            <button
              type="button"
              :disabled="passwordLoading"
              @click="handleUpdatePassword"
              class="h-9 px-4 rounded-lg border border-console-border bg-console-surface hover:bg-console-bg text-console-ink text-xs font-medium transition-colors inline-flex items-center justify-center gap-1.5 disabled:opacity-60 disabled:cursor-not-allowed"
            >
              <Loader2 v-if="passwordLoading" :size="14" class="animate-spin" />
              <span>Actualizar Contraseña</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { ref } from "vue";
import { storeToRefs } from "pinia";
import { useToast } from "vue-toastification";
import {
  User,
  Key,
  Github,
  Linkedin,
  Twitter,
  Globe,
  Instagram,
  Trash2,
  Plus,
  Loader2,
  Save,
  FileText,
  Eye,
  EyeOff,
} from "lucide-vue-next";
import InputField from "@/components/molecules/InputField.vue";
import useUserStore from "@/store/user";
import useAuthStore from "@/store/auth";

const toast = useToast();
const userStore = useUserStore();
const authStore = useAuthStore();
const { dataForm, loading } = storeToRefs(userStore);

const tag = ref<string>("");
const tagType = ref<string>("");
const currentPassword = ref("");
const newPassword = ref("");
const passwordLoading = ref(false);

const showCurrentPassword = ref(false);
const showNewPassword = ref(false);

const getSocialIcon = (type: string) => {
  const t = type.toLowerCase();
  if (t.includes("github")) return Github;
  if (t.includes("linkedin")) return Linkedin;
  if (t.includes("twitter") || t.includes("x")) return Twitter;
  if (t.includes("instagram")) return Instagram;
  return Globe;
};

const getCleanUrl = (url: string) => {
  try {
    const withoutProtocol = url.replace(/^(https?:\/\/)?(www\.)?/, "");
    return withoutProtocol.endsWith("/")
      ? withoutProtocol.slice(0, -1)
      : withoutProtocol;
  } catch {
    return url;
  }
};

const addSocialLink = () => {
  if (tag.value.trim()) {
    const itemUnique = new Set(
      dataForm.value.socialLinks.map((item) => item.url),
    );
    if (!itemUnique.has(tag.value.trim()) && tagType.value.trim()) {
      dataForm.value.socialLinks.push({
        url: tag.value.trim(),
        type: tagType.value.trim() || "Otro",
      });
      tag.value = "";
      tagType.value = "";
    } else {
      toast.error("Este link social ya ha sido agregado.");
    }
  }
};

const removeSocialLink = (url: string) => {
  dataForm.value.socialLinks = dataForm.value.socialLinks.filter(
    (link) => link.url !== url,
  );
};

const handleClick = async () => {
  const result = await (dataForm.value?.id
    ? userStore.updateUser()
    : userStore.addUser());
  if (result.isSuccess) {
    toast.success("Información del usuario actualizada correctamente.");
  } else {
    toast.error("Error al actualizar la información del organizador.");
  }
};

const handleUpdatePassword = async () => {
  if (!currentPassword.value.trim() || !newPassword.value.trim()) {
    toast.error("Debes completar la contraseña actual y la nueva contraseña.");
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
</script>

<style scoped>
.list-enter-active,
.list-leave-active {
  transition: all 0.25s ease;
}

.list-enter-from,
.list-leave-to {
  opacity: 0;
  transform: translateY(6px) scale(0.98);
}
</style>
