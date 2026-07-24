<script lang="ts">
  import { onMount, onDestroy } from 'svelte';
  import { api } from '$lib/api/client';
  import StatCard from '$lib/components/ui/StatCard.svelte';
  import BatchMonitor from '$lib/components/dashboard/BatchMonitor.svelte';
  import { Send, CheckCircle2, Settings, Calendar, RefreshCw, Zap, Clock, ShieldCheck } from '@lucide/svelte';

  let stats: any = {
    totalSent: 0,
    successRate: '100%',
    activeConfigs: 0,
    scheduledJobsCount: 0
  };

  let batchStatus: any = null;
  let scheduledJobs: any[] = [];
  let pollTimer: any = null;
  let isRefreshing = false;

  async function loadDashboardData() {
    isRefreshing = true;
    try {
      // 1. Fetch dashboard stats
      const statsRes: any = await api.get('/dashboard/stats').catch(() => ({}));
      if (statsRes && statsRes.success && statsRes.stats) {
        stats = statsRes.stats;
      }

      // 2. Fetch active batch status
      const sendStatusRes: any = await api.get('/send/status').catch(() => ({}));
      if (sendStatusRes && sendStatusRes.success) {
        batchStatus = sendStatusRes.status || sendStatusRes;
      }

      // 3. Fetch scheduled jobs
      const jobsRes: any = await api.get('/dashboard/scheduled-jobs').catch(() => ({}));
      if (jobsRes && jobsRes.success) {
        scheduledJobs = jobsRes.jobs || [];
        stats.scheduledJobsCount = scheduledJobs.filter((j: any) => j.status === 'scheduled').length;
      }
    } catch (e) {
      console.error('Error loading dashboard:', e);
    } finally {
      isRefreshing = false;
    }
  }

  function startSmartPolling() {
    stopPolling();
    pollTimer = setInterval(async () => {
      // Check if polling is needed
      try {
        const pollCheck = await api.get('/dashboard/poll-status').catch(() => ({ poll: false }));
        if (pollCheck.poll) {
          await loadDashboardData();
        }
      } catch (e) {
        // ignore polling errors
      }
    }, 3000);
  }

  function stopPolling() {
    if (pollTimer) {
      clearInterval(pollTimer);
      pollTimer = null;
    }
  }

  onMount(async () => {
    await loadDashboardData();
    startSmartPolling();
  });

  onDestroy(() => {
    stopPolling();
  });
</script>

<div class="space-y-8">
  <!-- Page Header -->
  <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
    <div>
      <h1 class="text-2xl lg:text-3xl font-extrabold text-white tracking-tight flex items-center gap-2">
        Campaign Dashboard
      </h1>
      <p class="text-xs text-slate-400 mt-1">Real-time overview of bulk email delivery, SMTP nodes, and batch schedules.</p>
    </div>

    <div class="flex items-center gap-3">
      <button
        on:click={loadDashboardData}
        disabled={isRefreshing}
        class="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-white/10 flex items-center gap-2 transition-all"
      >
        <RefreshCw class="w-3.5 h-3.5 {isRefreshing ? 'animate-spin text-indigo-400' : ''}" />
        Refresh Data
      </button>

      <a
        href="/send"
        class="gradient-btn px-5 py-2 rounded-xl text-xs font-semibold text-white flex items-center gap-2"
      >
        <Send class="w-4 h-4" /> New Email Campaign
      </a>
    </div>
  </div>

  <!-- Metric Stat Cards Grid -->
  <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
    <StatCard
      title="Total Emails Sent"
      value={stats.totalSent || stats.sent || 0}
      subtitle="Lifetime successful dispatches"
      icon={Send}
      color="indigo"
    />
    <StatCard
      title="Delivery Success Rate"
      value={stats.successRate || '100%'}
      subtitle="SMTP delivery efficiency"
      icon={CheckCircle2}
      color="emerald"
    />
    <StatCard
      title="SMTP Configurations"
      value={stats.activeConfigs || stats.configsCount || 0}
      subtitle="Active mail server nodes"
      icon={Settings}
      color="cyan"
    />
    <StatCard
      title="Scheduled Campaigns"
      value={stats.scheduledJobsCount || 0}
      subtitle="Queued automated tasks"
      icon={Calendar}
      color="amber"
    />
  </div>

  <!-- Active Batch Monitor Component -->
  <BatchMonitor status={batchStatus} onRefresh={loadDashboardData} />

  <!-- Grid Section: Scheduled Jobs & Recent System Activity -->
  <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
    <!-- Scheduled Jobs Preview -->
    <div class="glass-panel p-6 rounded-2xl border border-white/10">
      <div class="flex items-center justify-between pb-4 mb-4 border-b border-white/10">
        <div class="flex items-center gap-2">
          <Calendar class="w-5 h-5 text-amber-400" />
          <h3 class="font-bold text-slate-100 text-base">Upcoming Scheduled Jobs</h3>
        </div>
        <a href="/scheduled" class="text-xs text-indigo-400 hover:text-indigo-300 font-semibold">View All →</a>
      </div>

      {#if scheduledJobs.length > 0}
        <div class="space-y-3">
          {#each scheduledJobs.slice(0, 3) as job}
            <div class="p-3.5 rounded-xl bg-slate-800/60 border border-white/5 flex items-center justify-between">
              <div>
                <span class="text-xs font-bold text-slate-200 block">{job.subject || 'Scheduled Campaign'}</span>
                <span class="text-[11px] text-slate-400 flex items-center gap-1 mt-1">
                  <Clock class="w-3 h-3 text-amber-400" />
                  {new Date(job.scheduled_time || job.scheduledTime).toLocaleString()}
                </span>
              </div>
              <div class="text-right">
                <span class="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                  {job.contact_count || job.contactCount || 0} Contacts
                </span>
              </div>
            </div>
          {/each}
        </div>
      {:else}
        <div class="py-8 text-center text-xs text-slate-400">
          No upcoming scheduled email jobs. Create a scheduled dispatch in Send Emails.
        </div>
      {/if}
    </div>

    <!-- System Status & Quick Tips -->
    <div class="glass-panel p-6 rounded-2xl border border-white/10 flex flex-col justify-between">
      <div>
        <div class="flex items-center gap-2 pb-4 mb-4 border-b border-white/10">
          <ShieldCheck class="w-5 h-5 text-emerald-400" />
          <h3 class="font-bold text-slate-100 text-base">Node.js High-Performance Architecture</h3>
        </div>

        <ul class="space-y-3 text-xs text-slate-300">
          <li class="flex items-start gap-2">
            <span class="w-1.5 h-1.5 rounded-full bg-indigo-400 mt-1.5 shrink-0"></span>
            <span><strong>Batching & Delays:</strong> Configure email delay (sec) and batch delays (min) to stay within SMTP provider rate limits.</span>
          </li>
          <li class="flex items-start gap-2">
            <span class="w-1.5 h-1.5 rounded-full bg-purple-400 mt-1.5 shrink-0"></span>
            <span><strong>Dynamic Placeholders:</strong> Use <code>{"{{FirstName}}"}</code> and <code>{"{{Company}}"}</code> for personalized bulk outreach.</span>
          </li>
          <li class="flex items-start gap-2">
            <span class="w-1.5 h-1.5 rounded-full bg-emerald-400 mt-1.5 shrink-0"></span>
            <span><strong>Real-time Polling:</strong> Live status automatically updates progress, sent counts, and failures without page reloads.</span>
          </li>
        </ul>
      </div>

      <div class="pt-4 mt-4 border-t border-white/5 flex items-center justify-between text-[11px] text-slate-400">
        <span>Backend Status: Online</span>
        <span class="font-mono text-indigo-400">Hono + SvelteKit 2.0</span>
      </div>
    </div>
  </div>
</div>
