<template>
  <div
    class="min-h-screen flex flex-col bg-console-bg relative text-console-text font-inter"
    itemscope
    itemtype="https://schema.org/WebPage"
  >
    <meta itemprop="name" content="Recuperar Contraseña - MabiOps Console" />
    <meta
      itemprop="description"
      content="Recupera el acceso a tu cuenta de MabiOps Console mediante tu correo electrónico."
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
            <Mail class="w-5 h-5" />
          </div>
          <span
            class="text-[11px] font-semibold uppercase tracking-[0.08em] text-console-muted block mb-1"
          >
            RECUPERACIÓN
          </span>
          <h1
            class="font-bold text-2xl text-console-ink tracking-tight leading-tight"
          >
            Recuperar contraseña
          </h1>
          <p class="text-sm text-console-muted mt-1.5 leading-relaxed">
            Ingresa tu correo electrónico registrado y te enviaremos un enlace
            para restablecer tu acceso.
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

          <button
            type="submit"
            :disabled="loading"
            class="w-full h-10 px-4 rounded-lg text-sm font-medium transition-colors flex justify-center items-center gap-2 shadow-2xs bg-console-primary hover:bg-console-primary-hover text-white disabled:opacity-60 disabled:cursor-not-allowed"
          >
            <Loader2 v-if="loading" class="w-4 h-4 animate-spin" />
            <span>
              {{
                loading ? "Enviando enlace..." : "Enviar enlace de recuperación"
              }}
            </span>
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
import { ref } from "vue";
import { storeToRefs } from "pinia";
import { RouterLink } from "vue-router";
import { useToast } from "vue-toastification";
import { Mail, Loader2, ArrowRight, ArrowLeft } from "lucide-vue-next";
import Header from "@/components/Header.vue";
import InputField from "@/components/molecules/InputField.vue";
import useAuthStore from "@/store/auth";

const toast = useToast();
const authStore = useAuthStore();
const email = ref("");

const { alertMessage, loading } = storeToRefs(authStore);

const handleSubmit = async () => {
  const result = await authStore.forgotPassword(email.value);
  if (result.isSuccess) {
    toast.success(
      alertMessage.value?.msg || "Correo de recuperación enviado exitosamente.",
    );
  } else {
    toast.error(
      alertMessage.value?.msg || "Error al enviar el correo de recuperación.",
    );
  }
};
</script>
