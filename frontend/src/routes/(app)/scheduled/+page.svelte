<script lang="ts">
  import { onMount } from 'svelte';
  import { api } from '$lib/api/client';
  import { toasts } from '$lib/stores/toast';
  import Modal from '$lib/components/ui/Modal.svelte';
  import { Calendar, Clock, XCircle, Eye, CheckCircle2, AlertCircle, RefreshCw, Mail } from '@lucide/svelte';

  let jobs: any[] = [];
  let loading = true;
  let selectedJobModal: any = null;

  async function fetchScheduledJobs() {
    loading = true;
    try {
      const res = await api.get('/schedule/jobs');
      if (res.success && res.jobs) {
        jobs = res.jobs;
      }
    } catch (err: any) {
      console.error('Error loading scheduled jobs:', err);
      toasts.error('Failed to load scheduled jobs');
    } finally {
      loading = false;
    }
  }

  async function handleCancelJob(id: string) {
    if (!confirm('Are you sure you want to cancel this scheduled email job?')) return;
    try {
      await api.delete(`/schedule/jobs/${id}`);
      toasts.info('Scheduled job cancelled');
      fetchScheduledJobs();
    } catch (err: any) {
      toasts.error(err.message || 'Failed to cancel scheduled job');
    }
  }

  onMount(() => {
    fetchScheduledJobs();
  });
</script>

<div class="space-y-8">
  <!-- Page Header -->
  <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
    <div>
      <h1 class="text-2xl lg:text-3xl font-extrabold text-white tracking-tight flex items-center gap-2">
        Scheduled Campaign Manager
      </h1>
      <p class="text-xs text-slate-400 mt-1">Review upcoming automated email dispatches, inspect target sizes, or cancel schedules.</p>
    </div>

    <div class="flex items-center gap-3">
      <button
        on:click={fetchScheduledJobs}
        class="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-white/10 flex items-center gap-2 transition-all"
      >
        <RefreshCw class="w-3.5 h-3.5 text-indigo-400" /> Refresh List
      </button>

      <a
        href="/send"
        class="gradient-btn px-5 py-2.5 rounded-xl text-xs font-bold text-white flex items-center gap-2"
      >
        <Calendar class="w-4 h-4" /> Schedule New Campaign
      </a>
    </div>
  </div>

  <!-- Scheduled Jobs List -->
  {#if loading}
    <div class="py-16 text-center text-xs text-slate-400">Loading scheduled jobs...</div>
  {:else if jobs.length === 0}
    <div class="glass-panel p-12 rounded-2xl text-center flex flex-col items-center justify-center border border-white/10">
      <div class="w-14 h-14 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-amber-400 flex items-center justify-center mb-4">
        <Calendar class="w-7 h-7" />
      </div>
      <h3 class="text-base font-bold text-slate-200">No Scheduled Email Campaigns</h3>
      <p class="text-xs text-slate-400 max-w-md mt-1 mb-6">
        Schedule automated bulk email dispatches for specific dates and times from the Send Emails tab.
      </p>
      <a
        href="/send"
        class="gradient-btn px-6 py-2.5 rounded-xl text-xs font-bold text-white flex items-center gap-2"
      >
        <Calendar class="w-4 h-4" /> Schedule A Campaign
      </a>
    </div>
  {:else}
    <div class="space-y-4">
      {#each jobs as job (job.id)}
        <div class="glass-panel p-6 rounded-2xl border border-white/10 flex flex-col md:flex-row md:items-center justify-between gap-4 group hover:border-amber-500/30 transition-all">
          <div class="space-y-1">
            <div class="flex items-center gap-3">
              <span class="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider
                {job.status === 'scheduled' ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30' : ''}
                {job.status === 'running' ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30' : ''}
                {job.status === 'completed' ? 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/30' : ''}
                {job.status === 'cancelled' ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30' : ''}">
                {job.status || 'scheduled'}
              </span>

              <h3 class="font-bold text-base text-slate-100">{job.subject || 'Scheduled Campaign'}</h3>
            </div>

            <div class="flex items-center gap-4 text-xs text-slate-400 pt-1">
              <span class="flex items-center gap-1 text-amber-300 font-medium">
                <Clock class="w-3.5 h-3.5 text-amber-400" />
                Execution: {new Date(job.scheduled_time || job.scheduledTime).toLocaleString()}
              </span>
              <span>Audience: <strong>{job.contact_count || job.contactCount || 0} Contacts</strong></span>
              {#if job.config_name}
                <span>SMTP: <strong class="text-slate-300">{job.config_name}</strong></span>
              {/if}
            </div>
          </div>

          <div class="flex items-center gap-2 justify-end">
            <button
              on:click={() => (selectedJobModal = job)}
              class="p-2 text-slate-400 hover:text-white hover:bg-white/10 rounded-lg transition-colors"
              title="Inspect details"
            >
              <Eye class="w-4 h-4" />
            </button>

            {#if job.status === 'scheduled'}
              <button
                on:click={() => handleCancelJob(job.id)}
                class="px-3.5 py-2 rounded-xl bg-rose-500/20 hover:bg-rose-500/30 text-rose-200 border border-rose-500/30 text-xs font-semibold flex items-center gap-1.5 transition-all"
              >
                <XCircle class="w-4 h-4" /> Cancel Job
              </button>
            {/if}
          </div>
        </div>
      {/each}
    </div>
  {/if}
</div>

<!-- Scheduled Job Details Modal -->
<Modal open={!!selectedJobModal} title="Scheduled Job Details" size="md" on:close={() => (selectedJobModal = null)}>
  {#if selectedJobModal}
    <div class="space-y-4 text-xs">
      <div>
        <span class="text-slate-400 block font-medium">Job ID</span>
        <span class="font-mono text-indigo-300">{selectedJobModal.id}</span>
      </div>
      <div>
        <span class="text-slate-400 block font-medium">Subject</span>
        <span class="text-slate-100 font-bold text-sm">{selectedJobModal.subject}</span>
      </div>
      <div>
        <span class="text-slate-400 block font-medium">Target Contact Count</span>
        <span class="text-slate-200 font-semibold">{selectedJobModal.contact_count || selectedJobModal.contactCount} Recipient Contacts</span>
      </div>
      <div>
        <span class="text-slate-400 block font-medium">Scheduled Execution Time</span>
        <span class="text-amber-300 font-mono font-semibold">{new Date(selectedJobModal.scheduled_time || selectedJobModal.scheduledTime).toLocaleString()}</span>
      </div>
      <div>
        <span class="text-slate-400 block font-medium">Notification Email</span>
        <span class="text-slate-300">{selectedJobModal.notify_email || 'None'}</span>
      </div>
    </div>
  {/if}
</Modal>
