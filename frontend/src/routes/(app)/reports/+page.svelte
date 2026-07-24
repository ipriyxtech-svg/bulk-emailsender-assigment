<script lang="ts">
  import { onMount } from 'svelte';
  import { api } from '$lib/api/client';
  import { toasts } from '$lib/stores/toast';
  import Modal from '$lib/components/ui/Modal.svelte';
  import { BarChart3, Search, Download, Trash2, CheckCircle2, AlertCircle, RefreshCw, FileText, Eye, Filter } from '@lucide/svelte';

  let logs: any[] = [];
  let stats: any = { total: 0, sent: 0, failed: 0, successRate: '100%' };
  let loading = true;
  let searchQuery = '';
  let statusFilter: 'all' | 'sent' | 'failed' = 'all';

  let selectedLogModal: any = null;

  async function fetchReports() {
    loading = true;
    try {
      const res = await api.get('/report');
      if (res.success) {
        logs = res.logs || res.data?.logs || [];
        stats = res.stats || res.data?.stats || {
          total: logs.length,
          sent: logs.filter((l) => l.status === 'Sent' || l.status === 'sent' || l.status === 'success').length,
          failed: logs.filter((l) => l.status === 'Failed' || l.status === 'failed' || l.status === 'error').length
        };
      }
    } catch (err: any) {
      console.error('Error fetching report logs:', err);
      toasts.error('Failed to load email reports');
    } finally {
      loading = false;
    }
  }

  async function handleClearLogs() {
    if (!confirm('Are you sure you want to clear all email activity logs? This action cannot be undone.')) return;
    try {
      await api.delete('/report/clear');
      toasts.info('All logs cleared successfully');
      fetchReports();
    } catch (err: any) {
      toasts.error(err.message || 'Failed to clear logs');
    }
  }

  function downloadExport(type: 'csv' | 'json') {
    const url = `http://localhost:3000/report/export/${type}`;
    window.open(url, '_blank');
  }

  onMount(() => {
    fetchReports();
  });

  $: filteredLogs = logs.filter((log) => {
    // Status filter
    const status = (log.status || '').toLowerCase();
    if (statusFilter === 'sent' && status !== 'sent' && status !== 'success') return false;
    if (statusFilter === 'failed' && status !== 'failed' && status !== 'error') return false;

    // Search query filter
    if (!searchQuery) return true;
    const q = searchQuery.toLowerCase();
    const email = (log.recipient || log.email || '').toLowerCase();
    const subj = (log.subject || '').toLowerCase();
    return email.includes(q) || subj.includes(q);
  });
</script>

<div class="space-y-8">
  <!-- Page Title & Actions -->
  <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
    <div>
      <h1 class="text-2xl lg:text-3xl font-extrabold text-white tracking-tight flex items-center gap-2">
        Email Activity Reports & Logs
      </h1>
      <p class="text-xs text-slate-400 mt-1">Audit log history, inspect delivery statuses, and export analytical records.</p>
    </div>

    <div class="flex items-center gap-3 flex-wrap">
      <button
        on:click={() => downloadExport('csv')}
        class="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-white/10 flex items-center gap-2 transition-all"
      >
        <Download class="w-3.5 h-3.5 text-indigo-400" /> Export CSV
      </button>

      <button
        on:click={() => downloadExport('json')}
        class="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-white/10 flex items-center gap-2 transition-all"
      >
        <Download class="w-3.5 h-3.5 text-purple-400" /> Export JSON
      </button>

      <button
        on:click={handleClearLogs}
        class="px-4 py-2 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-300 text-xs font-semibold border border-rose-500/20 flex items-center gap-2 transition-all"
      >
        <Trash2 class="w-3.5 h-3.5 text-rose-400" /> Clear Logs
      </button>
    </div>
  </div>

  <!-- Summary Metric Pills -->
  <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
    <div class="glass-panel p-5 rounded-2xl flex items-center justify-between">
      <div>
        <span class="text-xs font-semibold text-slate-400 uppercase">Total Logged Emails</span>
        <h3 class="text-2xl font-extrabold text-white mt-1">{stats.total || logs.length}</h3>
      </div>
      <div class="p-3 rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-400">
        <BarChart3 class="w-6 h-6" />
      </div>
    </div>

    <div class="glass-panel p-5 rounded-2xl flex items-center justify-between">
      <div>
        <span class="text-xs font-semibold text-slate-400 uppercase">Successful Deliveries</span>
        <h3 class="text-2xl font-extrabold text-emerald-400 mt-1">{stats.sent || 0}</h3>
      </div>
      <div class="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400">
        <CheckCircle2 class="w-6 h-6" />
      </div>
    </div>

    <div class="glass-panel p-5 rounded-2xl flex items-center justify-between">
      <div>
        <span class="text-xs font-semibold text-slate-400 uppercase">Failed / Bounced</span>
        <h3 class="text-2xl font-extrabold text-rose-400 mt-1">{stats.failed || 0}</h3>
      </div>
      <div class="p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400">
        <AlertCircle class="w-6 h-6" />
      </div>
    </div>
  </div>

  <!-- Logs Table Controls -->
  <div class="glass-panel p-4 rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-4">
    <!-- Search Bar -->
    <div class="relative w-full sm:w-80">
      <Search class="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
      <input
        type="text"
        bind:value={searchQuery}
        placeholder="Search by recipient or subject..."
        class="w-full glass-input text-xs pl-10 pr-4 py-2.5 rounded-xl"
      />
    </div>

    <!-- Status Filters -->
    <div class="flex items-center gap-2 w-full sm:w-auto justify-end">
      <span class="text-xs text-slate-400 font-medium hidden sm:inline">Filter:</span>
      <button
        on:click={() => (statusFilter = 'all')}
        class="px-3 py-1.5 rounded-lg text-xs font-semibold transition-all
          {statusFilter === 'all' ? 'bg-indigo-600 text-white' : 'bg-slate-800 text-slate-400 hover:text-white'}"
      >
        All
      </button>
      <button
        on:click={() => (statusFilter = 'sent')}
        class="px-3 py-1.5 rounded-lg text-xs font-semibold transition-all
          {statusFilter === 'sent' ? 'bg-emerald-600 text-white' : 'bg-slate-800 text-slate-400 hover:text-white'}"
      >
        Sent
      </button>
      <button
        on:click={() => (statusFilter = 'failed')}
        class="px-3 py-1.5 rounded-lg text-xs font-semibold transition-all
          {statusFilter === 'failed' ? 'bg-rose-600 text-white' : 'bg-slate-800 text-slate-400 hover:text-white'}"
      >
        Failed
      </button>
    </div>
  </div>

  <!-- Logs Table -->
  <div class="glass-panel rounded-2xl overflow-hidden border border-white/10">
    {#if loading}
      <div class="py-16 text-center text-xs text-slate-400">Loading email reports...</div>
    {:else if filteredLogs.length === 0}
      <div class="py-16 text-center text-xs text-slate-400 flex flex-col items-center">
        <FileText class="w-10 h-10 text-slate-600 mb-2" />
        <span>No email activity logs match your filter.</span>
      </div>
    {:else}
      <div class="overflow-x-auto">
        <table class="w-full text-left text-xs">
          <thead class="bg-slate-800/80 text-slate-400 border-b border-white/10 uppercase tracking-wider font-semibold">
            <tr>
              <th class="p-4">Timestamp</th>
              <th class="p-4">Recipient</th>
              <th class="p-4">Subject</th>
              <th class="p-4">Status</th>
              <th class="p-4 text-right">Details</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-white/5">
            {#each filteredLogs as log}
              {@const isSuccess = (log.status || '').toLowerCase() === 'sent' || (log.status || '').toLowerCase() === 'success'}
              <tr class="hover:bg-white/5 transition-colors">
                <td class="p-4 font-mono text-slate-400 whitespace-nowrap">
                  {log.timestamp ? new Date(log.timestamp).toLocaleString() : 'Just now'}
                </td>
                <td class="p-4 font-medium text-indigo-300">
                  {log.recipient || log.email || 'N/A'}
                </td>
                <td class="p-4 text-slate-200 font-medium max-w-xs truncate">
                  {log.subject || '(No Subject)'}
                </td>
                <td class="p-4 whitespace-nowrap">
                  <span class="px-2.5 py-1 rounded-full text-[11px] font-bold border
                    {isSuccess 
                      ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30' 
                      : 'bg-rose-500/20 text-rose-300 border-rose-500/30'}">
                    {log.status || 'Sent'}
                  </span>
                </td>
                <td class="p-4 text-right">
                  <button
                    on:click={() => (selectedLogModal = log)}
                    class="p-1.5 text-slate-400 hover:text-white hover:bg-white/10 rounded-lg transition-colors"
                    title="View details"
                  >
                    <Eye class="w-4 h-4" />
                  </button>
                </td>
              </tr>
            {/each}
          </tbody>
        </table>
      </div>
    {/if}
  </div>
</div>

<!-- Detailed Log Modal -->
<Modal open={!!selectedLogModal} title="Email Log Details" size="md" on:close={() => (selectedLogModal = null)}>
  {#if selectedLogModal}
    <div class="space-y-4 text-xs">
      <div>
        <span class="text-slate-400 block font-medium">Recipient</span>
        <span class="text-indigo-300 font-bold text-sm">{selectedLogModal.recipient || selectedLogModal.email}</span>
      </div>
      <div>
        <span class="text-slate-400 block font-medium">Subject</span>
        <span class="text-slate-100 font-semibold">{selectedLogModal.subject}</span>
      </div>
      <div>
        <span class="text-slate-400 block font-medium">Timestamp</span>
        <span class="text-slate-300 font-mono">{new Date(selectedLogModal.timestamp).toLocaleString()}</span>
      </div>
      <div>
        <span class="text-slate-400 block font-medium">Status</span>
        <span class="font-bold text-emerald-400 uppercase">{selectedLogModal.status}</span>
      </div>
      {#if selectedLogModal.error}
        <div class="p-3 rounded-lg bg-rose-950/60 border border-rose-500/30 text-rose-200 font-mono text-[11px]">
          <strong>Error Trace:</strong> {selectedLogModal.error}
        </div>
      {/if}
    </div>
  {/if}
</Modal>
