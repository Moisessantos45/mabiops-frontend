<template>
  <Teleport to="body">
    <div
      v-if="open"
      class="bg-console-ink/35 backdrop-blur-[2px] fixed inset-0 z-50 flex items-center justify-center p-4 animate-fade-in"
    >
      <div
        class="bg-console-surface border border-console-border rounded-2xl p-6 w-full max-w-lg shadow-xl flex flex-col gap-5 animate-fade-in-scale text-left"
      >
        <div
          class="flex items-start justify-between gap-3 border-b border-console-border pb-4"
        >
          <div class="flex items-start gap-3">
            <div
              class="w-10 h-10 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-600 flex items-center justify-center shrink-0"
            >
              <KeyRound :size="18" />
            </div>
            <div>
              <p
                class="text-[11px] font-semibold uppercase tracking-[0.08em] text-emerald-700"
              >
                Proyecto creado
              </p>
              <h2
                class="text-base font-semibold text-console-ink tracking-tight mt-0.5"
              >
                Guarda tu Webhook Secret ahora
              </h2>
            </div>
          </div>

          <button
            type="button"
            @click="$emit('close')"
            class="w-8 h-8 flex items-center justify-center rounded-lg text-console-muted hover:text-console-ink hover:bg-console-subtle transition-colors"
            aria-label="Cerrar modal"
          >
            <X :size="16" />
          </button>
        </div>

        <div
          class="bg-amber-50 border border-amber-200 rounded-xl p-3.5 text-xs text-amber-900 leading-relaxed"
        >
          <strong class="font-semibold">Importante:</strong> por seguridad, el
          servidor solo devuelve este <code class="font-mono">webhook_secret</code>
          en esta pantalla. Cópialo y configúralo en los Webhooks de tu
          repositorio de GitHub antes de cerrar.
        </div>

        <div class="flex flex-col gap-4">
          <div class="flex flex-col gap-1.5">
            <span class="text-xs font-medium text-console-muted">
              Payload URL (GitHub Webhook)
            </span>
            <div class="flex items-center gap-2">
              <code
                class="flex-1 bg-console-bg border border-console-border rounded-lg px-3 py-2 text-xs font-mono text-console-ink truncate"
              >
                {{ webhookUrl }}
              </code>
              <button
                type="button"
                @click="copyText(webhookUrl, 'url')"
                class="h-9 px-3 rounded-lg border border-console-border bg-console-surface hover:bg-console-bg text-xs font-medium text-console-text inline-flex items-center gap-1.5 shrink-0 transition-colors"
              >
                <Check v-if="copiedField === 'url'" :size="14" class="text-emerald-600" />
                <Copy v-else :size="14" />
                <span>{{ copiedField === "url" ? "Copiado" : "Copiar" }}</span>
              </button>
            </div>
          </div>

          <div class="flex flex-col gap-1.5">
            <span class="text-xs font-medium text-console-muted">
              Webhook Secret (HMAC-SHA256)
            </span>
            <div class="flex items-center gap-2">
              <code
                class="flex-1 bg-console-primary-soft/60 border border-console-primary-mid rounded-lg px-3 py-2.5 text-xs font-mono font-semibold text-console-primary break-all"
              >
                {{ secret }}
              </code>
              <button
                type="button"
                @click="copyText(secret, 'secret')"
                class="h-9 px-3 rounded-lg bg-console-primary hover:bg-console-primary-hover text-white text-xs font-medium inline-flex items-center gap-1.5 shrink-0 transition-colors"
              >
                <Check v-if="copiedField === 'secret'" :size="14" />
                <Copy v-else :size="14" />
                <span>{{ copiedField === "secret" ? "Copiado" : "Copiar" }}</span>
              </button>
            </div>
          </div>

          <div
            class="bg-console-bg border border-console-border rounded-xl p-3.5 text-xs text-console-muted space-y-1.5"
          >
            <p class="font-semibold text-console-ink">
              Configuración recomendada en GitHub:
            </p>
            <ul class="list-disc pl-4 space-y-1">
              <li>
                <strong>Content type:</strong>
                <code class="font-mono text-console-ink">application/json</code>
              </li>
              <li>
                <strong>Eventos:</strong> selecciona únicamente
                <code class="font-mono text-console-ink">Just the push event</code>
              </li>
              <li>
                <strong>Repo &amp; rama:</strong>
                <span class="font-mono text-console-ink">
                  {{ repoFullName }} ({{ branch }})
                </span>
              </li>
            </ul>
          </div>
        </div>

        <div
          class="flex items-center justify-end gap-2.5 pt-4 border-t border-console-border"
        >
          <button
            type="button"
            @click="$emit('close')"
            class="h-9 px-4 rounded-lg bg-console-primary hover:bg-console-primary-hover text-white text-xs font-medium transition-colors shadow-2xs"
          >
            Entendido, ya lo guardé
          </button>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<script setup lang="ts">
import { ref, computed } from "vue";
import { KeyRound, X, Copy, Check } from "lucide-vue-next";

defineProps<{
  open: boolean;
  secret: string;
  repoFullName?: string;
  branch?: string;
}>();

defineEmits<{
  (e: "close"): void;
}>();

const copiedField = ref<"url" | "secret" | null>(null);

const webhookUrl = computed(() => {
  const base = (
    import.meta.env.VITE_API || "http://localhost:4100/api/v1"
  ).replace(/\/$/, "");
  return `${base}/github/webhook`;
});

const copyText = async (text: string, field: "url" | "secret") => {
  try {
    await navigator.clipboard.writeText(text);
    copiedField.value = field;
    setTimeout(() => {
      if (copiedField.value === field) copiedField.value = null;
    }, 2000);
  } catch {
  }
};
</script>
