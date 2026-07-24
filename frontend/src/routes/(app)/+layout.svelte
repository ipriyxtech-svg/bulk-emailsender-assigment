<script lang="ts">
  import Sidebar from '$lib/components/ui/Sidebar.svelte';
  import Navbar from '$lib/components/ui/Navbar.svelte';
  import { auth } from '$lib/stores/auth';
  import { goto } from '$app/navigation';
  import { browser } from '$app/environment';

  let mobileOpen = false;

  $: if (browser && $auth.initialized && !$auth.user) {
    goto('/login');
  }
</script>

{#if $auth.user}
  <div class="min-h-screen flex bg-[#0b0f19] text-slate-100">
    <!-- Sidebar -->
    <Sidebar bind:mobileOpen />

    <!-- Main Content Area -->
    <div class="flex-1 flex flex-col min-w-0">
      <Navbar onMenuClick={() => (mobileOpen = !mobileOpen)} />

      <main class="flex-1 p-4 lg:p-8 max-w-7xl w-full mx-auto space-y-6">
        <slot />
      </main>
    </div>
  </div>
{:else if !$auth.initialized}
  <!-- Briefly shows while checking saved token - should be near instant -->
  <div class="min-h-screen flex items-center justify-center bg-[#0b0f19]">
    <div class="flex flex-col items-center space-y-3">
      <div class="w-8 h-8 border-3 border-indigo-500/30 border-t-indigo-500 rounded-full animate-spin"></div>
      <span class="text-[11px] font-semibold tracking-wider text-slate-500 uppercase">Loading...</span>
    </div>
  </div>
{/if}
