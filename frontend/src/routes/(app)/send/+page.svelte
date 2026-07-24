<script lang="ts">
  import { onMount } from 'svelte';
  import { api } from '$lib/api/client';
  import { toasts } from '$lib/stores/toast';
  import { goto } from '$app/navigation';
  import ContactUploader from '$lib/components/email/ContactUploader.svelte';
  import EmailEditor from '$lib/components/email/EmailEditor.svelte';
  import EmailPreview from '$lib/components/email/EmailPreview.svelte';
  import Modal from '$lib/components/ui/Modal.svelte';
  import { Send, Eye, Clock, Layers, Settings, Plus, Loader2, Sparkles, AlertTriangle } from '@lucide/svelte';

  let configs: any[] = [];
  let selectedConfigId: string = '';
  let contacts: any[] = [];
  let fileName: string = '';
  let subject: string = '';
  let htmlContent: string = '';

  // Sending Mode: 'immediate' | 'batch' | 'scheduled'
  let sendMode: 'immediate' | 'batch' | 'scheduled' = 'immediate';

  // Batch Settings
  let batchSize: number = 50;
  let emailDelay: number = 2; // seconds between emails
  let batchDelay: number = 5; // minutes between batches

  // Scheduled Settings
  let scheduledDateTime: string = '';
  let notifyEmail: string = '';

  let sending = false;
  let previewOpen = false;

  async function loadConfigs() {
    try {
      const res = await api.get('/config/smtp');
      if (res.success && res.configs) {
        configs = res.configs;
        const defaultConfig = configs.find((c: any) => c.is_default);
        if (defaultConfig) {
          selectedConfigId = defaultConfig.id;
        } else if (configs.length > 0) {
          selectedConfigId = configs[0].id;
        }
      }
    } catch (err: any) {
      console.error('Error loading SMTP configs:', err);
    }
  }

  onMount(() => {
    loadConfigs();
    // Default scheduled time to 1 hour from now formatted for datetime-local
    const now = new Date();
    now.setHours(now.getHours() + 1);
    scheduledDateTime = now.toISOString().slice(0, 16);
  });

  async function handleSend() {
    if (contacts.length === 0) {
      toasts.warning('Please upload a contact list (Excel/CSV) before sending.');
      return;
    }

    if (!subject.trim()) {
      toasts.warning('Please provide an email subject line.');
      return;
    }

    if (!htmlContent.trim()) {
      toasts.warning('Please enter email body content.');
      return;
    }

    if (!selectedConfigId && configs.length > 0) {
      toasts.warning('Please select an SMTP configuration account.');
      return;
    }

    if (sendMode === 'scheduled' && !scheduledDateTime) {
      toasts.warning('Please select a valid scheduled execution date and time.');
      return;
    }

    sending = true;

    try {
      const payload: any = {
        contacts,
        subject,
        htmlContent,
        configId: selectedConfigId,
        useBatch: sendMode === 'batch' || sendMode === 'scheduled',
        sendMode
      };

      if (sendMode === 'batch') {
        payload.batchConfig = {
          batchSize: Number(batchSize),
          emailDelay: Number(emailDelay),
          batchDelay: Number(batchDelay)
        };
      }

      if (sendMode === 'scheduled') {
        payload.isScheduled = true;
        payload.scheduledTime = new Date(scheduledDateTime).toISOString();
        payload.notifyEmail = notifyEmail || undefined;
        if (payload.useBatch) {
          payload.batchConfig = {
            batchSize: Number(batchSize),
            emailDelay: Number(emailDelay),
            batchDelay: Number(batchDelay)
          };
        }
      }

      const res = await api.post('/send', payload);

      if (res.success) {
        toasts.success(res.message || 'Email dispatch job initiated successfully!');
        goto('/dashboard');
      } else {
        toasts.error(res.message || 'Failed to initiate sending');
      }
    } catch (err: any) {
      toasts.error(err.message || 'Error executing email sending job');
    } finally {
      sending = false;
    }
  }
</script>

<div class="space-y-8 max-w-5xl mx-auto pb-12">
  <!-- Page Title & Header -->
  <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
    <div>
      <h1 class="text-2xl lg:text-3xl font-extrabold text-white tracking-tight flex items-center gap-2">
        Send Bulk Email Campaign
      </h1>
      <p class="text-xs text-slate-400 mt-1">Configure contact audience, email templates, and batch scheduling settings.</p>
    </div>

    <div class="flex items-center gap-3">
      <button
        type="button"
        on:click={() => (previewOpen = true)}
        disabled={!subject && !htmlContent}
        class="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-white/10 flex items-center gap-2 transition-all disabled:opacity-50"
      >
        <Eye class="w-4 h-4 text-indigo-400" /> Preview Email
      </button>

      <button
        type="button"
        on:click={handleSend}
        disabled={sending || contacts.length === 0}
        class="gradient-btn px-6 py-2.5 rounded-xl text-xs font-bold text-white flex items-center gap-2 disabled:opacity-50 shadow-lg shadow-indigo-500/25"
      >
        {#if sending}
          <Loader2 class="w-4 h-4 animate-spin text-white" /> Dispatching...
        {:else}
          <Send class="w-4 h-4" /> Start Dispatch
        {/if}
      </button>
    </div>
  </div>

  <!-- 1. SMTP Account Selector Card -->
  <div class="glass-panel p-6 rounded-2xl border border-white/10">
    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
      <label class="text-xs font-semibold text-slate-300 uppercase tracking-wider flex items-center gap-2">
        <Settings class="w-4 h-4 text-indigo-400" /> Select SMTP Sending Profile
      </label>
      <a href="/config" class="text-xs text-indigo-400 hover:text-indigo-300 font-semibold flex items-center gap-1">
        <Plus class="w-3.5 h-3.5" /> Add New SMTP Profile
      </a>
    </div>

    {#if configs.length > 0}
      <select
        bind:value={selectedConfigId}
        class="w-full glass-input px-4 py-3 rounded-xl text-sm font-medium bg-[#0f172a]"
      >
        {#each configs as cfg}
          <option value={cfg.id}>
            {cfg.name} ({cfg.from_email}) {cfg.is_default ? '⭐ [DEFAULT]' : ''}
          </option>
        {/each}
      </select>
    {:else}
      <div class="p-4 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-200 text-xs flex items-center justify-between">
        <span class="flex items-center gap-2">
          <AlertTriangle class="w-4 h-4 text-amber-400 shrink-0" /> No SMTP configuration accounts found.
        </span>
        <a href="/config" class="px-3 py-1.5 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 text-amber-100 font-bold">
          Configure SMTP
        </a>
      </div>
    {/if}
  </div>

  <!-- 2. Contact Audience Upload Card -->
  <div class="glass-panel p-6 rounded-2xl border border-white/10">
    <h3 class="text-xs font-semibold text-slate-300 uppercase tracking-wider mb-4">1. Recipient Contacts</h3>
    <ContactUploader bind:contacts bind:fileName />
  </div>

  <!-- 3. Email Subject & Body Composition Card -->
  <div class="glass-panel p-6 rounded-2xl border border-white/10">
    <h3 class="text-xs font-semibold text-slate-300 uppercase tracking-wider mb-4">2. Message Composition</h3>
    <EmailEditor bind:subject bind:htmlContent />
  </div>

  <!-- 4. Dispatch Mode & Batch Settings Card -->
  <div class="glass-panel p-6 rounded-2xl border border-white/10 space-y-6">
    <h3 class="text-xs font-semibold text-slate-300 uppercase tracking-wider">3. Dispatch Strategy & Rate Control</h3>

    <!-- Send Mode Selector Tabs -->
    <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
      <button
        type="button"
        on:click={() => (sendMode = 'immediate')}
        class="p-4 rounded-xl border text-left transition-all flex items-start gap-3
          {sendMode === 'immediate' 
            ? 'bg-indigo-600/20 border-indigo-500 text-white shadow-lg shadow-indigo-500/10' 
            : 'bg-slate-900/60 border-white/10 text-slate-400 hover:bg-white/5'}"
      >
        <Send class="w-5 h-5 text-indigo-400 shrink-0 mt-0.5" />
        <div>
          <span class="font-bold text-sm block">Immediate Send</span>
          <span class="text-xs text-slate-400 mt-0.5 block">Send all emails immediately at max rate</span>
        </div>
      </button>

      <button
        type="button"
        on:click={() => (sendMode = 'batch')}
        class="p-4 rounded-xl border text-left transition-all flex items-start gap-3
          {sendMode === 'batch' 
            ? 'bg-indigo-600/20 border-indigo-500 text-white shadow-lg shadow-indigo-500/10' 
            : 'bg-slate-900/60 border-white/10 text-slate-400 hover:bg-white/5'}"
      >
        <Layers class="w-5 h-5 text-purple-400 shrink-0 mt-0.5" />
        <div>
          <span class="font-bold text-sm block">Batch Send</span>
          <span class="text-xs text-slate-400 mt-0.5 block">Send in groups with delay intervals</span>
        </div>
      </button>

      <button
        type="button"
        on:click={() => (sendMode = 'scheduled')}
        class="p-4 rounded-xl border text-left transition-all flex items-start gap-3
          {sendMode === 'scheduled' 
            ? 'bg-indigo-600/20 border-indigo-500 text-white shadow-lg shadow-indigo-500/10' 
            : 'bg-slate-900/60 border-white/10 text-slate-400 hover:bg-white/5'}"
      >
        <Clock class="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
        <div>
          <span class="font-bold text-sm block">Scheduled Send</span>
          <span class="text-xs text-slate-400 mt-0.5 block">Schedule dispatch for a future date & time</span>
        </div>
      </button>
    </div>

    <!-- Batch Settings Sub-form -->
    {#if sendMode === 'batch' || sendMode === 'scheduled'}
      <div class="p-5 rounded-xl bg-slate-900/80 border border-white/10 space-y-4">
        <h4 class="text-xs font-bold text-indigo-300 uppercase tracking-wider">Batch Rate Configuration</h4>
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label class="block text-xs text-slate-300 mb-1 font-medium">Batch Size (emails/batch)</label>
            <input type="number" min="1" bind:value={batchSize} class="w-full glass-input px-3 py-2 rounded-lg text-sm" />
          </div>
          <div>
            <label class="block text-xs text-slate-300 mb-1 font-medium">Email Delay (seconds)</label>
            <input type="number" min="0" bind:value={emailDelay} class="w-full glass-input px-3 py-2 rounded-lg text-sm" />
          </div>
          <div>
            <label class="block text-xs text-slate-300 mb-1 font-medium">Batch Delay (minutes)</label>
            <input type="number" min="0" bind:value={batchDelay} class="w-full glass-input px-3 py-2 rounded-lg text-sm" />
          </div>
        </div>
      </div>
    {/if}

    <!-- Schedule Settings Sub-form -->
    {#if sendMode === 'scheduled'}
      <div class="p-5 rounded-xl bg-slate-900/80 border border-amber-500/20 space-y-4">
        <h4 class="text-xs font-bold text-amber-300 uppercase tracking-wider">Schedule Datetime & Notification</h4>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label class="block text-xs text-slate-300 mb-1 font-medium">Scheduled Execution Time *</label>
            <input type="datetime-local" bind:value={scheduledDateTime} class="w-full glass-input px-3 py-2 rounded-lg text-sm" />
          </div>
          <div>
            <label class="block text-xs text-slate-300 mb-1 font-medium">Notification Email (Optional)</label>
            <input type="email" bind:value={notifyEmail} placeholder="alert@company.com" class="w-full glass-input px-3 py-2 rounded-lg text-sm" />
          </div>
        </div>
      </div>
    {/if}
  </div>
</div>

<!-- Email Preview Modal -->
<Modal open={previewOpen} title="Live Email Preview" size="xl" on:close={() => (previewOpen = false)}>
  <EmailPreview {subject} {htmlContent} />
</Modal>
