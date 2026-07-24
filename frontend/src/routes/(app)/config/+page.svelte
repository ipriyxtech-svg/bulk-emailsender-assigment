<script lang="ts">
  import { onMount } from 'svelte';
  import { api } from '$lib/api/client';
  import { toasts } from '$lib/stores/toast';
  import Modal from '$lib/components/ui/Modal.svelte';
  import SMTPConfigForm from '$lib/components/config/SMTPConfigForm.svelte';
  import { Settings, Plus, Star, Trash2, Edit, Send, CheckCircle2, ShieldCheck, Mail, HelpCircle } from '@lucide/svelte';

  let configs: any[] = [];
  let loading = true;
  let formModalOpen = false;
  let editingConfig: any = null;

  async function fetchConfigs() {
    loading = true;
    try {
      const res = await api.get('/config/smtp');
      if (res.success && res.configs) {
        configs = res.configs;
      }
    } catch (err: any) {
      toasts.error('Failed to load SMTP configurations');
    } finally {
      loading = false;
    }
  }

  function openAddModal() {
    editingConfig = null;
    formModalOpen = true;
  }

  function openEditModal(cfg: any) {
    editingConfig = cfg;
    formModalOpen = true;
  }

  async function handleSetDefault(id: string) {
    try {
      await api.post(`/config/smtp/${id}/set-default`);
      toasts.success('Default SMTP config updated');
      fetchConfigs();
    } catch (err: any) {
      toasts.error(err.message || 'Failed to set default config');
    }
  }

  async function handleDelete(id: string, name: string) {
    if (!confirm(`Are you sure you want to delete "${name}"?`)) return;
    try {
      await api.delete(`/config/smtp/${id}`);
      toasts.info('SMTP configuration deleted');
      fetchConfigs();
    } catch (err: any) {
      toasts.error(err.message || 'Failed to delete SMTP config');
    }
  }

  onMount(() => {
    fetchConfigs();
  });
</script>

<div class="space-y-8">
  <!-- Page Header -->
  <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
    <div>
      <h1 class="text-2xl lg:text-3xl font-extrabold text-white tracking-tight flex items-center gap-2">
        SMTP Server Configurations
      </h1>
      <p class="text-xs text-slate-400 mt-1">Manage multiple SMTP mail servers, credentials, sender profiles, and defaults.</p>
    </div>

    <button
      on:click={openAddModal}
      class="gradient-btn px-5 py-2.5 rounded-xl text-xs font-bold text-white flex items-center gap-2"
    >
      <Plus class="w-4 h-4" /> Add SMTP Profile
    </button>
  </div>

  <!-- SMTP Cards Grid -->
  {#if loading}
    <div class="py-16 text-center text-xs text-slate-400">
      Loading SMTP configurations...
    </div>
  {:else if configs.length === 0}
    <div class="glass-panel p-12 rounded-2xl text-center flex flex-col items-center justify-center border border-white/10">
      <div class="w-14 h-14 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 flex items-center justify-center mb-4">
        <Mail class="w-7 h-7" />
      </div>
      <h3 class="text-base font-bold text-slate-200">No SMTP Profiles Configured</h3>
      <p class="text-xs text-slate-400 max-w-md mt-1 mb-6">
        Add your Gmail, Outlook, or custom company SMTP mail server credentials to enable bulk email campaigns.
      </p>
      <button
        on:click={openAddModal}
        class="gradient-btn px-6 py-2.5 rounded-xl text-xs font-bold text-white flex items-center gap-2"
      >
        <Plus class="w-4 h-4" /> Add Your First SMTP Config
      </button>
    </div>
  {:else}
    <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
      {#each configs as cfg (cfg.id)}
        <div class="glass-panel p-6 rounded-2xl border border-white/10 flex flex-col justify-between group hover:border-indigo-500/30 transition-all">
          <div>
            <div class="flex items-start justify-between gap-3 mb-3">
              <div>
                <div class="flex items-center gap-2">
                  <h3 class="font-bold text-lg text-slate-100">{cfg.name}</h3>
                  {#if cfg.is_default}
                    <span class="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30 flex items-center gap-1">
                      <Star class="w-3 h-3 fill-amber-300" /> Default
                    </span>
                  {/if}
                </div>
                <span class="text-xs text-indigo-300 font-mono mt-0.5 block">{cfg.from_email}</span>
              </div>

              <div class="flex items-center gap-1">
                <button
                  on:click={() => openEditModal(cfg)}
                  class="p-2 text-slate-400 hover:text-white hover:bg-white/10 rounded-lg transition-colors"
                  title="Edit config"
                >
                  <Edit class="w-4 h-4" />
                </button>

                <button
                  on:click={() => handleDelete(cfg.id, cfg.name)}
                  class="p-2 text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 rounded-lg transition-colors"
                  title="Delete config"
                >
                  <Trash2 class="w-4 h-4" />
                </button>
              </div>
            </div>

            <!-- Specs Grid -->
            <div class="grid grid-cols-2 gap-2 text-xs bg-slate-900/60 p-3 rounded-xl border border-white/5 my-4">
              <div>
                <span class="text-slate-400 block text-[11px]">Host</span>
                <span class="font-medium text-slate-200">{cfg.host}</span>
              </div>
              <div>
                <span class="text-slate-400 block text-[11px]">Port / SSL</span>
                <span class="font-medium text-slate-200">{cfg.port} ({cfg.secure ? 'SSL' : 'TLS/STARTTLS'})</span>
              </div>
              <div class="col-span-2">
                <span class="text-slate-400 block text-[11px]">Username</span>
                <span class="font-medium text-slate-200 font-mono">{cfg.user}</span>
              </div>
            </div>
          </div>

          <div class="pt-3 border-t border-white/10 flex items-center justify-between">
            {#if !cfg.is_default}
              <button
                on:click={() => handleSetDefault(cfg.id)}
                class="text-xs text-indigo-400 hover:text-indigo-300 font-semibold flex items-center gap-1"
              >
                <Star class="w-3.5 h-3.5" /> Make Default
              </button>
            {:else}
              <span class="text-xs text-emerald-400 font-medium flex items-center gap-1">
                <CheckCircle2 class="w-3.5 h-3.5" /> Default Sending Node
              </span>
            {/if}
          </div>
        </div>
      {/each}
    </div>
  {/if}

  <!-- Setup Guides Box -->
  <div class="glass-panel p-6 rounded-2xl border border-white/10">
    <div class="flex items-center gap-2 mb-3">
      <HelpCircle class="w-5 h-5 text-indigo-400" />
      <h3 class="font-bold text-slate-100 text-base">Quick SMTP Configuration Guide</h3>
    </div>
    <div class="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs text-slate-300">
      <div class="p-4 rounded-xl bg-slate-900/60 border border-white/5 space-y-1">
        <h4 class="font-bold text-indigo-300">Gmail App Password Setup:</h4>
        <p>1. Enable 2-Step Verification on your Google Account.</p>
        <p>2. Generate an <strong>App Password</strong> under Security settings.</p>
        <p>3. Use <code>smtp.gmail.com</code>, Port <code>587</code>, and your 16-character App Password.</p>
      </div>

      <div class="p-4 rounded-xl bg-slate-900/60 border border-white/5 space-y-1">
        <h4 class="font-bold text-purple-300">Microsoft Outlook / 365 Setup:</h4>
        <p>1. Host: <code>smtp.office365.com</code>, Port <code>587</code>.</p>
        <p>2. Use your full Outlook email address and password.</p>
        <p>3. Ensure SMTP AUTH is enabled for your Microsoft account.</p>
      </div>
    </div>
  </div>
</div>

<!-- Add/Edit Form Modal -->
<Modal
  open={formModalOpen}
  title={editingConfig ? 'Edit SMTP Configuration' : 'Add New SMTP Configuration'}
  size="lg"
  on:close={() => (formModalOpen = false)}
>
  <SMTPConfigForm
    config={editingConfig}
    onSave={() => {
      formModalOpen = false;
      fetchConfigs();
    }}
  />
</Modal>
