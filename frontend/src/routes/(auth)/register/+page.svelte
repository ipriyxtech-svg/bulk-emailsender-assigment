<script lang="ts">
  import { auth } from '$lib/stores/auth';
  import { toasts } from '$lib/stores/toast';
  import { goto } from '$app/navigation';
  import { Mail, Lock, User, ArrowRight, Loader2, UserPlus } from '@lucide/svelte';

  import { browser } from '$app/environment';

  let name = '';
  let email = '';
  let password = '';
  let loading = false;

  async function handleRegister() {
    if (!name || !email || !password) {
      toasts.warning('Please complete all required fields.');
      return;
    }

    if (password.length < 6) {
      toasts.warning('Password must be at least 6 characters.');
      return;
    }

    loading = true;
    try {
      await auth.register(email, name, password);
      toasts.success('Account created successfully!');
      goto('/dashboard');
    } catch (err: any) {
      toasts.error(err.message || 'Registration failed');
    } finally {
      loading = false;
    }
  }

  $: if (browser && $auth.initialized && $auth.user) {
    goto('/dashboard');
  }
</script>

<div class="min-h-screen flex items-center justify-center p-4 relative overflow-hidden bg-[#0b0f19]">
  <!-- Ambient Glows -->
  <div class="absolute top-1/4 left-1/2 -translate-x-1/2 w-[500px] h-[500px] bg-purple-600/15 rounded-full blur-3xl pointer-events-none"></div>

  <div class="w-full max-w-md relative z-10">
    <!-- Brand Header -->
    <div class="text-center mb-8">
      <div class="inline-flex p-3.5 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 shadow-xl shadow-indigo-500/30 mb-4">
        <UserPlus class="w-8 h-8 text-white" />
      </div>
      <h1 class="text-3xl font-extrabold text-white tracking-tight">Create Account</h1>
      <p class="text-xs text-slate-400 mt-2 font-medium">Get started with modern bulk email campaigns</p>
    </div>

    <!-- Card -->
    <div class="glass-panel p-8 rounded-2xl border border-white/10 shadow-2xl backdrop-blur-xl">
      <form on:submit|preventDefault={handleRegister} class="space-y-5">
        <div>
          <label for="name" class="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">Full Name</label>
          <div class="relative">
            <User class="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
            <input id="name" type="text" bind:value={name} placeholder="John Doe" class="w-full glass-input text-sm pl-10 pr-4 py-3 rounded-xl" required />
          </div>
        </div>

        <div>
          <label for="reg-email" class="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">Email Address</label>
          <div class="relative">
            <Mail class="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
            <input id="reg-email" type="email" bind:value={email} placeholder="name@company.com" class="w-full glass-input text-sm pl-10 pr-4 py-3 rounded-xl" required />
          </div>
        </div>

        <div>
          <label for="reg-password" class="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">Password</label>
          <div class="relative">
            <Lock class="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
            <input id="reg-password" type="password" bind:value={password} placeholder="Minimum 6 characters" class="w-full glass-input text-sm pl-10 pr-4 py-3 rounded-xl" required />
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          class="w-full gradient-btn py-3.5 rounded-xl font-bold text-sm text-white flex items-center justify-center gap-2 group transition-all"
        >
          {#if loading}
            <Loader2 class="w-5 h-5 animate-spin text-white" /> Creating Account...
          {:else}
            Register Now <ArrowRight class="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          {/if}
        </button>
      </form>

      <div class="mt-6 pt-6 border-t border-white/10 text-center">
        <p class="text-xs text-slate-400">
          Already have an account?
          <a href="/login" class="font-semibold text-indigo-400 hover:text-indigo-300 ml-1 transition-colors">
            Sign in
          </a>
        </p>
      </div>
    </div>
  </div>
</div>
