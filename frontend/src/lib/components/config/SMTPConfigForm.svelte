<script lang="ts">
  import { api } from '$lib/api/client';
  import { toasts } from '$lib/stores/toast';
  import { Send, CheckCircle2, AlertCircle, Loader2 } from '@lucide/svelte';

  export let config: any = null; // null for add, object for edit
  export let onSave: () => void = () => {};

  let name = config?.name || '';
  let host = config?.host || '';
  let port = config?.port || 587;
  let secure = config?.secure ?? false;
  let user = config?.user || '';
  let pass = config?.pass || '';
  let from_email = config?.from_email || '';
  let from_name = config?.from_name || '';
  let is_default = config?.is_default ?? false;

  let saving = false;
  let testing = false;
  let testResult: { success: boolean; message: string } | null = null;

  function applyPreset(provider: string) {
    if (provider === 'gmail') {
      name = 'Gmail Account';
      host = 'smtp.gmail.com';
      port = 587;
      secure = false;
    } else if (provider === 'outlook') {
      name = 'Outlook Account';
      host = 'smtp.office365.com';
      port = 587;
      secure = false;
    } else if (provider === 'sendgrid') {
      name = 'SendGrid Account';
      host = 'smtp.sendgrid.net';
      port = 587;
      user = 'apikey';
      secure = false;
    }
  }

  async function handleTestConnection() {
    if (!host || !port || !user || !pass || !from_email) {
      toasts.warning('Please fill in host, port, username, password, and sender email before testing.');
      return;
    }

    testing = true;
    testResult = null;

    try {
      // If config has an ID, test via saved config test endpoint or post test
      const res = await api.post('/config/smtp/test', {
        host,
        port: Number(port),
        secure,
        user,
        pass,
        from_email
      });

      if (res.success) {
        testResult = { success: true, message: res.message || 'SMTP Connection Successful!' };
        toasts.success('SMTP Connection Successful!');
      } else {
        testResult = { success: false, message: res.message || 'SMTP Connection Failed' };
        toasts.error(res.message || 'SMTP Connection Failed');
      }
    } catch (err: any) {
      testResult = { success: false, message: err.message || 'SMTP Connection Error' };
      toasts.error(err.message || 'SMTP Connection Error');
    } finally {
      testing = false;
    }
  }

  async function handleSubmit() {
    if (!name || !host || !port || !user || !pass || !from_email) {
      toasts.warning('Please complete all required fields.');
      return;
    }

    saving = true;
    try {
      const payload = {
        name,
        host,
        port: Number(port),
        secure: secure ? 1 : 0,
        user,
        pass,
        from_email,
        from_name,
        is_default: is_default ? 1 : 0
      };

      if (config && config.id) {
        await api.put(`/config/smtp/${config.id}`, payload);
        toasts.success('SMTP configuration updated');
      } else {
        await api.post('/config/smtp', payload);
        toasts.success('New SMTP configuration created');
      }
      onSave();
    } catch (err: any) {
      toasts.error(err.message || 'Failed to save SMTP config');
    } finally {
      saving = false;
    }
  }
</script>

<form on:submit|preventDefault={handleSubmit} class="space-y-4">
  <!-- Presets Bar -->
  <div class="flex items-center gap-2 pb-3 border-b border-white/10">
    <span class="text-xs font-medium text-slate-400">Quick Presets:</span>
    <button
      type="button"
      on:click={() => applyPreset('gmail')}
      class="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-xs font-medium text-slate-200 border border-white/5"
    >
      Gmail
    </button>
    <button
      type="button"
      on:click={() => applyPreset('outlook')}
      class="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-xs font-medium text-slate-200 border border-white/5"
    >
      Outlook
    </button>
    <button
      type="button"
      on:click={() => applyPreset('sendgrid')}
      class="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-xs font-medium text-slate-200 border border-white/5"
    >
      SendGrid
    </button>
  </div>

  <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
    <div>
      <label class="block text-xs font-semibold text-slate-300 uppercase mb-1">Config Name *</label>
      <input type="text" bind:value={name} placeholder="e.g. Work Gmail" class="w-full glass-input px-3 py-2 rounded-lg text-sm" required />
    </div>

    <div>
      <label class="block text-xs font-semibold text-slate-300 uppercase mb-1">From Name</label>
      <input type="text" bind:value={from_name} placeholder="e.g. John Marketing" class="w-full glass-input px-3 py-2 rounded-lg text-sm" />
    </div>

    <div>
      <label class="block text-xs font-semibold text-slate-300 uppercase mb-1">SMTP Host *</label>
      <input type="text" bind:value={host} placeholder="smtp.gmail.com" class="w-full glass-input px-3 py-2 rounded-lg text-sm" required />
    </div>

    <div>
      <label class="block text-xs font-semibold text-slate-300 uppercase mb-1">SMTP Port *</label>
      <input type="number" bind:value={port} placeholder="587" class="w-full glass-input px-3 py-2 rounded-lg text-sm" required />
    </div>

    <div>
      <label class="block text-xs font-semibold text-slate-300 uppercase mb-1">Username / Email *</label>
      <input type="text" bind:value={user} placeholder="your-email@gmail.com" class="w-full glass-input px-3 py-2 rounded-lg text-sm" required />
    </div>

    <div>
      <label class="block text-xs font-semibold text-slate-300 uppercase mb-1">Password / App Password *</label>
      <input type="password" bind:value={pass} placeholder="••••••••••••" class="w-full glass-input px-3 py-2 rounded-lg text-sm" required />
    </div>

    <div class="sm:col-span-2">
      <label class="block text-xs font-semibold text-slate-300 uppercase mb-1">From Email Address *</label>
      <input type="email" bind:value={from_email} placeholder="your-email@gmail.com" class="w-full glass-input px-3 py-2 rounded-lg text-sm" required />
    </div>
  </div>

  <div class="flex items-center gap-6 pt-2">
    <label class="flex items-center gap-2 cursor-pointer text-xs font-medium text-slate-300">
      <input type="checkbox" bind:checked={secure} class="rounded border-white/20 text-indigo-600 focus:ring-0" />
      Use SSL/TLS (Secure Connection)
    </label>

    <label class="flex items-center gap-2 cursor-pointer text-xs font-medium text-slate-300">
      <input type="checkbox" bind:checked={is_default} class="rounded border-white/20 text-indigo-600 focus:ring-0" />
      Set as Default SMTP Config
    </label>
  </div>

  {#if testResult}
    <div class="p-3 rounded-lg text-xs font-medium flex items-center gap-2
      {testResult.success ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30' : 'bg-rose-500/20 text-rose-300 border border-rose-500/30'}">
      {#if testResult.success}
        <CheckCircle2 class="w-4 h-4 text-emerald-400 shrink-0" />
      {:else}
        <AlertCircle class="w-4 h-4 text-rose-400 shrink-0" />
      {/if}
      <span>{testResult.message}</span>
    </div>
  {/if}

  <div class="flex items-center justify-between pt-4 border-t border-white/10">
    <button
      type="button"
      on:click={handleTestConnection}
      disabled={testing}
      class="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-white/10 flex items-center gap-2 transition-colors"
    >
      {#if testing}
        <Loader2 class="w-4 h-4 animate-spin text-indigo-400" /> Testing...
      {:else}
        <Send class="w-4 h-4" /> Test Connection
      {/if}
    </button>

    <button
      type="submit"
      disabled={saving}
      class="gradient-btn px-6 py-2 rounded-xl text-xs font-semibold text-white flex items-center gap-2"
    >
      {#if saving}
        <Loader2 class="w-4 h-4 animate-spin text-white" /> Saving...
      {:else}
        Save Configuration
      {/if}
    </button>
  </div>
</form>
