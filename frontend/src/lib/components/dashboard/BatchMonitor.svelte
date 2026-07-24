<script lang="ts">
  import { api } from '$lib/api/client';
  import { toasts } from '$lib/stores/toast';
  import { Pause, Play, XCircle, RefreshCw, Activity, CheckCircle2, Clock } from '@lucide/svelte';

  export let status: any = null;
  export let onRefresh: () => void = () => {};

  let loading = false;

  async function handlePause() {
    loading = true;
    try {
      await api.post('/send/pause');
      toasts.warning('Batch job paused');
      onRefresh();
    } catch (err: any) {
      toasts.error(err.message || 'Failed to pause job');
    } finally {
      loading = false;
    }
  }

  async function handleResume() {
    loading = true;
    try {
      await api.post('/send/resume');
      toasts.success('Batch job resumed');
      onRefresh();
    } catch (err: any) {
      toasts.error(err.message || 'Failed to resume job');
    } finally {
      loading = false;
    }
  }

  async function handleCancel() {
    if (!confirm('Are you sure you want to cancel the active email sending batch?')) return;
    loading = true;
    try {
      await api.post('/send/cancel');
      toasts.info('Batch job cancelled');
      onRefresh();
    } catch (err: any) {
      toasts.error(err.message || 'Failed to cancel job');
    } finally {
      loading = false;
    }
  }
</script>

<div class="glass-panel p-6 rounded-2xl border border-indigo-500/30 bg-gradient-to-b from-indigo-950/20 to-slate-900/60 shadow-xl">
  <div class="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-white/10">
    <div class="flex items-center gap-3">
      <div class="p-3 rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-400">
        <Activity class="w-6 h-6 animate-pulse" />
      </div>
      <div>
        <div class="flex items-center gap-2">
          <h3 class="text-lg font-bold text-slate-100">Live Batch Monitor</h3>
          {#if status}
            <span class="px-2.5 py-0.5 rounded-full text-xs font-semibold uppercase tracking-wider
              {status.status === 'running' ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30' : ''}
              {status.status === 'paused' ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30' : ''}
              {status.status === 'completed' ? 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/30' : ''}
              {status.status === 'idle' ? 'bg-slate-500/20 text-slate-400 border border-slate-500/30' : ''}">
              {status.status || 'Idle'}
            </span>
          {/if}
        </div>
        <p class="text-xs text-slate-400 mt-1">Real-time status of ongoing bulk email dispatch</p>
      </div>
    </div>

    <!-- Action Controls -->
    {#if status && (status.status === 'running' || status.status === 'paused')}
      <div class="flex items-center gap-2">
        {#if status.status === 'running'}
          <button
            on:click={handlePause}
            disabled={loading}
            class="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 text-amber-200 border border-amber-500/30 text-xs font-semibold transition-all"
          >
            <Pause class="w-4 h-4" /> Pause
          </button>
        {:else if status.status === 'paused'}
          <button
            on:click={handleResume}
            disabled={loading}
            class="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-200 border border-emerald-500/30 text-xs font-semibold transition-all"
          >
            <Play class="w-4 h-4" /> Resume
          </button>
        {/if}

        <button
          on:click={handleCancel}
          disabled={loading}
          class="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-rose-500/20 hover:bg-rose-500/30 text-rose-200 border border-rose-500/30 text-xs font-semibold transition-all"
        >
          <XCircle class="w-4 h-4" /> Cancel Job
        </button>
      </div>
    {/if}
  </div>

  {#if status && (status.totalContacts || status.totalEmails)}
    {@const total = status.totalContacts || status.totalEmails || 0}
    {@const sent = status.sentCount || status.sent || 0}
    {@const failed = status.failedCount || status.failed || 0}
    {@const progress = total > 0 ? Math.round(((sent + failed) / total) * 100) : 0}

    <div class="mt-6 space-y-5">
      <!-- Progress Bar -->
      <div>
        <div class="flex justify-between items-center text-xs font-semibold mb-2">
          <span class="text-slate-300">Overall Progress</span>
          <span class="text-indigo-300 font-bold">{progress}% ({sent + failed} / {total})</span>
        </div>
        <div class="h-3 w-full bg-slate-800 rounded-full overflow-hidden p-0.5 border border-white/5">
          <div 
            class="h-full bg-gradient-to-r from-indigo-500 via-purple-500 to-emerald-400 rounded-full transition-all duration-500"
            style="width: {progress}%"
          ></div>
        </div>
      </div>

      <!-- Quick Metrics Grid -->
      <div class="grid grid-cols-2 md:grid-cols-4 gap-4 pt-2">
        <div class="p-3 rounded-xl bg-slate-800/50 border border-white/5">
          <span class="text-[11px] font-semibold text-slate-400 uppercase">Successful</span>
          <p class="text-xl font-extrabold text-emerald-400 mt-1">{sent}</p>
        </div>
        <div class="p-3 rounded-xl bg-slate-800/50 border border-white/5">
          <span class="text-[11px] font-semibold text-slate-400 uppercase">Failed</span>
          <p class="text-xl font-extrabold text-rose-400 mt-1">{failed}</p>
        </div>
        <div class="p-3 rounded-xl bg-slate-800/50 border border-white/5">
          <span class="text-[11px] font-semibold text-slate-400 uppercase">Current Batch</span>
          <p class="text-xl font-extrabold text-indigo-300 mt-1">{status.currentBatch || 1}</p>
        </div>
        <div class="p-3 rounded-xl bg-slate-800/50 border border-white/5">
          <span class="text-[11px] font-semibold text-slate-400 uppercase">Next Delay</span>
          <p class="text-xl font-extrabold text-amber-300 mt-1">
            {status.nextBatchCountdown ? `${status.nextBatchCountdown}s` : 'Active'}
          </p>
        </div>
      </div>
    </div>
  {:else}
    <div class="py-10 text-center flex flex-col items-center justify-center">
      <CheckCircle2 class="w-12 h-12 text-slate-600 mb-3" />
      <h4 class="text-sm font-semibold text-slate-300">No active batch jobs currently running</h4>
      <p class="text-xs text-slate-500 mt-1 max-w-sm">
        Start sending emails from the Send Emails tab to see real-time progress, batch countdowns, and performance metrics here.
      </p>
    </div>
  {/if}
</div>
