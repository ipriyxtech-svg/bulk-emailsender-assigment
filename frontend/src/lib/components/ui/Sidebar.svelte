<script lang="ts">
  import { page } from '$app/stores';
  import { LayoutDashboard, Send, Settings, BarChart3, Calendar, Mail, Zap } from '@lucide/svelte';

  export let mobileOpen = false;

  const navItems = [
    { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { href: '/send', label: 'Send Emails', icon: Send },
    { href: '/config', label: 'SMTP Config', icon: Settings },
    { href: '/reports', label: 'Reports & Logs', icon: BarChart3 },
    { href: '/scheduled', label: 'Scheduled Jobs', icon: Calendar },
  ];

  $: currentPath = $page.url.pathname;
</script>

<!-- Mobile Overlay -->
{#if mobileOpen}
  <div 
    class="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 lg:hidden"
    on:click={() => mobileOpen = false}
  ></div>
{/if}

<aside 
  class="fixed lg:static top-0 left-0 bottom-0 w-64 bg-[#0f172a]/95 backdrop-blur-xl border-r border-white/10 z-40 flex flex-col transition-transform duration-300
    {mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}"
>
  <!-- Brand Header -->
  <div class="h-16 px-6 flex items-center gap-3 border-b border-white/10">
    <div class="w-9 h-9 rounded-xl bg-gradient-to-tr from-indigo-600 via-indigo-500 to-purple-500 flex items-center justify-center shadow-lg shadow-indigo-500/30">
      <Mail class="w-5 h-5 text-white" />
    </div>
    <div class="flex flex-col">
      <span class="font-bold text-base tracking-wide bg-gradient-to-r from-white via-slate-200 to-indigo-200 bg-clip-text text-transparent">
        BulkSender
      </span>
      <span class="text-[10px] uppercase font-semibold tracking-wider text-indigo-400">
        Pro Enterprise
      </span>
    </div>
  </div>

  <!-- Navigation Links -->
  <nav class="flex-1 p-4 space-y-1.5 overflow-y-auto">
    <div class="px-3 pb-2 text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
      Main Menu
    </div>
    
    {#each navItems as item}
      {@const active = currentPath === item.href}
      <a
        href={item.href}
        on:click={() => mobileOpen = false}
        class="flex items-center gap-3 px-3.5 py-2.5 rounded-xl font-medium text-sm transition-all duration-200 group
          {active 
            ? 'bg-gradient-to-r from-indigo-600/90 to-indigo-500/80 text-white shadow-lg shadow-indigo-500/25 font-semibold' 
            : 'text-slate-400 hover:text-slate-100 hover:bg-white/5'}"
      >
        <svelte:component 
          this={item.icon} 
          class="w-5 h-5 transition-transform duration-200 group-hover:scale-110 {active ? 'text-white' : 'text-slate-400 group-hover:text-indigo-400'}" 
        />
        <span>{item.label}</span>
      </a>
    {/each}
  </nav>

  <!-- System Health Status Pill -->
  <div class="p-4 m-4 rounded-xl glass-panel border border-indigo-500/20 bg-indigo-950/20">
    <div class="flex items-center gap-2 mb-1.5">
      <div class="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></div>
      <span class="text-xs font-semibold text-emerald-300">System Ready</span>
    </div>
    <p class="text-[11px] text-slate-400 leading-relaxed">
      Node.js Backend & SMTP services active.
    </p>
  </div>
</aside>
