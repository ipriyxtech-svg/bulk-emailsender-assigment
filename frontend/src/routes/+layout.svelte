<script lang="ts">
  import '../app.css';
  import ToastContainer from '$lib/components/ui/ToastContainer.svelte';
  import { onMount } from 'svelte';
  import { auth } from '$lib/stores/auth';

  onMount(() => {
    auth.checkAuth();
  });
</script>

<ToastContainer />

<div class="min-h-screen flex flex-col bg-[#0b0f19] text-slate-100 font-sans">
  <slot />
</div>
