<template>
  <header
    class="h-16 px-5 md:px-8 flex items-center justify-between bg-console-surface/95 backdrop-blur-md border-b border-console-border sticky top-0 z-50"
  >
    <RouterLink to="/" class="flex items-center gap-3 group">
      <div
        class="w-8 h-8 rounded-lg bg-console-primary text-white font-bold text-sm flex items-center justify-center shadow-2xs group-hover:bg-console-primary-hover transition-colors"
      >
        M
      </div>
      <div class="flex flex-col text-left">
        <span
          class="text-sm font-semibold tracking-tight text-console-ink leading-tight select-none"
        >
          MabiOps Console
        </span>
        <span class="text-[11px] font-medium text-console-muted leading-tight">
          Developer
        </span>
      </div>
    </RouterLink>

    <div class="flex items-center gap-3">
      <RouterLink
        to="/"
        class="h-9 px-3.5 rounded-lg border border-console-border bg-console-surface hover:bg-console-bg text-xs font-medium text-console-text hover:text-console-ink inline-flex items-center transition-colors"
      >
        Iniciar sesión
      </RouterLink>
    </div>
  </header>
</template>
