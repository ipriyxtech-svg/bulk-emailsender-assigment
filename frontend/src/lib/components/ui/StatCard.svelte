<script lang="ts">
  export let title: string;
  export let value: string | number;
  export let subtitle: string = '';
  export let icon: any;
  export let color: 'indigo' | 'emerald' | 'rose' | 'amber' | 'cyan' = 'indigo';

  const colorClasses = {
    indigo: {
      bg: 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20',
      gradient: 'from-indigo-500 to-purple-500'
    },
    emerald: {
      bg: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
      gradient: 'from-emerald-500 to-teal-500'
    },
    rose: {
      bg: 'bg-rose-500/10 text-rose-400 border-rose-500/20',
      gradient: 'from-rose-500 to-pink-500'
    },
    amber: {
      bg: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
      gradient: 'from-amber-500 to-orange-500'
    },
    cyan: {
      bg: 'bg-cyan-500/10 text-cyan-400 border-cyan-500/20',
      gradient: 'from-cyan-500 to-blue-500'
    }
  };
</script>

<div class="glass-panel p-6 rounded-2xl relative overflow-hidden group hover:border-white/20 transition-all duration-300">
  <div class="absolute -right-6 -bottom-6 w-24 h-24 rounded-full bg-gradient-to-br {colorClasses[color].gradient} opacity-10 blur-xl group-hover:opacity-20 transition-opacity"></div>
  
  <div class="flex items-start justify-between">
    <div>
      <p class="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">{title}</p>
      <h3 class="text-2xl lg:text-3xl font-extrabold text-white tracking-tight">{value}</h3>
      {#if subtitle}
        <p class="text-xs text-slate-400 mt-1.5 font-medium">{subtitle}</p>
      {/if}
    </div>

    <div class="p-3 rounded-xl border {colorClasses[color].bg}">
      <svelte:component this={icon} class="w-6 h-6" />
    </div>
  </div>
</div>
