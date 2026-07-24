<script lang="ts">
  import { auth } from '$lib/stores/auth';
  import { toasts } from '$lib/stores/toast';
  import { goto } from '$app/navigation';
  import { Mail, Lock, ArrowRight, Loader2, Sparkles, ShieldCheck } from '@lucide/svelte';

  import { browser } from '$app/environment';

  let email = '';
  let password = '';
  let loading = false;

  async function handleLogin() {
    if (!email || !password) {
      toasts.warning('Please enter both email and password.');
      return;
    }

    loading = true;
    try {
      await auth.login(email, password);
      toasts.success('Welcome back!');
      goto('/dashboard');
    } catch (err: any) {
      toasts.error(err.message || 'Login failed');
    } finally {
      loading = false;
    }
  }

  $: if (browser && $auth.initialized && $auth.user) {
    goto('/dashboard');
  }
</script>

<div class="min-h-screen flex items-center justify-center p-4 relative overflow-hidden bg-[#0b0f19]">
  <!-- Gradient Ambient Glows -->
  <div class="absolute top-1/4 left-1/2 -translate-x-1/2 w-[500px] h-[500px] bg-indigo-600/15 rounded-full blur-3xl pointer-events-none"></div>
  <div class="absolute bottom-10 right-10 w-[300px] h-[300px] bg-purple-600/10 rounded-full blur-3xl pointer-events-none"></div>

  <div class="w-full max-w-md relative z-10">
    <!-- Brand Header -->
    <div class="text-center mb-8">
      <div class="inline-flex p-3.5 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 shadow-xl shadow-indigo-500/30 mb-4">
        <Mail class="w-8 h-8 text-white" />
      </div>
      <h1 class="text-3xl font-extrabold text-white tracking-tight">Welcome Back</h1>
      <p class="text-xs text-slate-400 mt-2 font-medium">Log in to manage bulk email campaigns & SMTP profiles</p>
    </div>

    <!-- Card -->
    <div class="glass-panel p-8 rounded-2xl border border-white/10 shadow-2xl backdrop-blur-xl">
      <form on:submit|preventDefault={handleLogin} class="space-y-5">
        <div>
          <label for="email" class="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">Email Address</label>
          <div class="relative">
            <Mail class="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
            <input
              id="email"
              type="email"
              bind:value={email}
              placeholder="name@company.com"
              class="w-full glass-input text-sm pl-10 pr-4 py-3 rounded-xl"
              required
            />
          </div>
        </div>

        <div>
          <label for="password" class="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">Password</label>
          <div class="relative">
            <Lock class="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
            <input
              id="password"
              type="password"
              bind:value={password}
              placeholder="••••••••••••"
              class="w-full glass-input text-sm pl-10 pr-4 py-3 rounded-xl"
              required
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          class="w-full gradient-btn py-3.5 rounded-xl font-bold text-sm text-white flex items-center justify-center gap-2 group transition-all"
        >
          {#if loading}
            <Loader2 class="w-5 h-5 animate-spin text-white" /> Authenticating...
          {:else}
            Sign In <ArrowRight class="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          {/if}
        </button>
      </form>

      <div class="mt-6 pt-6 border-t border-white/10 text-center">
        <p class="text-xs text-slate-400">
          Don't have an account?
          <a href="/register" class="font-semibold text-indigo-400 hover:text-indigo-300 ml-1 transition-colors">
            Create an account
          </a>
        </p>
      </div>
    </div>
  </div>
</div>
