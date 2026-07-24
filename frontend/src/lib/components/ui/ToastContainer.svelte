<script lang="ts">
  import { toasts } from '$lib/stores/toast';
  import { CheckCircle2, AlertCircle, Info, AlertTriangle, X } from '@lucide/svelte';
</script>

<div class="fixed bottom-5 right-5 z-50 flex flex-col gap-2 max-w-md w-full px-4 pointer-events-none">
  {#each $toasts as toast (toast.id)}
    <div
      class="pointer-events-auto flex items-center justify-between gap-3 p-4 rounded-xl shadow-2xl backdrop-blur-md border transition-all duration-300 animate-slide-in
        {toast.type === 'success' ? 'bg-emerald-950/80 border-emerald-500/40 text-emerald-100' : ''}
        {toast.type === 'error' ? 'bg-rose-950/80 border-rose-500/40 text-rose-100' : ''}
        {toast.type === 'warning' ? 'bg-amber-950/80 border-amber-500/40 text-amber-100' : ''}
        {toast.type === 'info' ? 'bg-indigo-950/80 border-indigo-500/40 text-indigo-100' : ''}"
    >
      <div class="flex items-center gap-3">
        {#if toast.type === 'success'}
          <CheckCircle2 class="w-5 h-5 text-emerald-400 shrink-0" />
        {:else if toast.type === 'error'}
          <AlertCircle class="w-5 h-5 text-rose-400 shrink-0" />
        {:else if toast.type === 'warning'}
          <AlertTriangle class="w-5 h-5 text-amber-400 shrink-0" />
        {:else}
          <Info class="w-5 h-5 text-indigo-400 shrink-0" />
        {/if}
        <span class="text-sm font-medium leading-relaxed">{toast.message}</span>
      </div>

      <button
        on:click={() => toasts.remove(toast.id)}
        class="p-1 hover:bg-white/10 rounded-lg transition-colors text-slate-300 hover:text-white"
        aria-label="Close"
      >
        <X class="w-4 h-4" />
      </button>
    </div>
  {/each}
</div>

<style>
  @keyframes slideIn {
    from {
      opacity: 0;
      transform: translateY(12px) scale(0.95);
    }
    to {
      opacity: 1;
      transform: translateY(0) scale(1);
    }
  }
  .animate-slide-in {
    animation: slideIn 0.25s cubic-bezier(0.16, 1, 0.3, 1) forwards;
  }
</style>
