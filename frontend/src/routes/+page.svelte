<script lang="ts">
  import { auth } from '$lib/stores/auth';
  import { goto } from '$app/navigation';
  import { browser } from '$app/environment';

  $: if (browser && $auth.initialized) {
    if ($auth.user) {
      goto('/dashboard');
    } else {
      goto('/login');
    }
  }
</script>

<div class="min-h-screen flex items-center justify-center bg-[#0b0f19]">
  <div class="flex flex-col items-center space-y-3">
    <div class="w-10 h-10 border-4 border-indigo-500/30 border-t-indigo-500 rounded-full animate-spin"></div>
    <span class="text-xs font-semibold tracking-wider text-slate-400 uppercase">Loading Bulk Sender...</span>
  </div>
</div>
