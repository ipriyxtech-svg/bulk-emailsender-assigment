<script lang="ts">
  import { auth } from '$lib/stores/auth';
  import { toasts } from '$lib/stores/toast';
  import { goto } from '$app/navigation';
  import { Menu, LogOut, User as UserIcon, Shield, Sparkles } from '@lucide/svelte';

  export let onMenuClick: () => void = () => {};

  async function handleLogout() {
    try {
      await auth.logout();
      toasts.info('Logged out successfully');
      goto('/login');
    } catch (e: any) {
      toasts.error('Error logging out');
    }
  }
</script>

<header class="h-16 border-b border-white/10 bg-[#0f172a]/80 backdrop-blur-md sticky top-0 z-30 px-4 lg:px-8 flex items-center justify-between">
  <!-- Left Side: Mobile Menu Button & Search/Title -->
  <div class="flex items-center gap-4">
    <button 
      on:click={onMenuClick}
      class="p-2 text-slate-400 hover:text-white rounded-lg hover:bg-white/5 lg:hidden"
      aria-label="Toggle navigation"
    >
      <Menu class="w-6 h-6" />
    </button>

    <div class="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-300 text-xs font-medium">
      <Sparkles class="w-3.5 h-3.5" />
      <span>SvelteKit 2.0 Engine Active</span>
    </div>
  </div>

  <!-- Right Side: User Profile & Actions -->
  <div class="flex items-center gap-4">
    {#if $auth.user}
      <div class="flex items-center gap-3 pl-3 border-l border-white/10">
        <div class="w-9 h-9 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 p-[1px] shadow-md">
          <div class="w-full h-full rounded-full bg-slate-900 flex items-center justify-center text-indigo-300 font-bold text-xs">
            {$auth.user.name ? $auth.user.name.substring(0, 2).toUpperCase() : 'US'}
          </div>
        </div>

        <div class="hidden md:flex flex-col">
          <span class="text-xs font-semibold text-slate-100">{$auth.user.name}</span>
          <span class="text-[11px] text-slate-400">{$auth.user.email}</span>
        </div>

        <button
          on:click={handleLogout}
          class="ml-2 p-2 text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 rounded-xl transition-all"
          title="Logout"
        >
          <LogOut class="w-4 h-4" />
        </button>
      </div>
    {/if}
  </div>
</header>
