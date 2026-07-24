<script lang="ts">
  import { X } from '@lucide/svelte';
  import { createEventDispatcher } from 'svelte';

  export let open = false;
  export let title = '';
  export let size: 'sm' | 'md' | 'lg' | 'xl' = 'md';

  const dispatch = createEventDispatcher();

  function close() {
    open = false;
    dispatch('close');
  }

  const sizes = {
    sm: 'max-w-md',
    md: 'max-w-lg',
    lg: 'max-w-2xl',
    xl: 'max-w-4xl'
  };
</script>

{#if open}
  <div class="fixed inset-0 z-50 flex items-center justify-center p-4">
    <!-- Backdrop -->
    <div 
      class="fixed inset-0 bg-black/75 backdrop-blur-sm transition-opacity"
      on:click={close}
    ></div>

    <!-- Modal Box -->
    <div class="relative w-full {sizes[size]} glass-panel rounded-2xl border border-white/10 bg-[#0f172a]/95 shadow-2xl overflow-hidden z-10 animate-scale-up">
      <div class="px-6 py-4 border-b border-white/10 flex items-center justify-between">
        <h3 class="text-lg font-bold text-slate-100">{title}</h3>
        <button 
          on:click={close}
          class="p-1 text-slate-400 hover:text-white rounded-lg hover:bg-white/10 transition-colors"
        >
          <X class="w-5 h-5" />
        </button>
      </div>

      <div class="p-6 max-h-[80vh] overflow-y-auto">
        <slot />
      </div>
    </div>
  </div>
{/if}

<style>
  @keyframes scaleUp {
    from {
      opacity: 0;
      transform: scale(0.95);
    }
    to {
      opacity: 1;
      transform: scale(1);
    }
  }
  .animate-scale-up {
    animation: scaleUp 0.2s cubic-bezier(0.16, 1, 0.3, 1) forwards;
  }
</style>
