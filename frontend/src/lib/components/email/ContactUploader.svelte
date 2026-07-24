<script lang="ts">
  import { read, utils } from 'xlsx';
  import { FileSpreadsheet, Upload, Check, Trash2, Search, UserCheck } from '@lucide/svelte';
  import { toasts } from '$lib/stores/toast';

  export let contacts: any[] = [];
  export let fileName: string = '';

  let isDragging = false;
  let searchQuery = '';

  function handleFileSelect(event: Event) {
    const target = event.target as HTMLInputElement;
    if (target.files && target.files[0]) {
      processFile(target.files[0]);
    }
  }

  function handleDrop(event: DragEvent) {
    event.preventDefault();
    isDragging = false;
    if (event.dataTransfer?.files && event.dataTransfer.files[0]) {
      processFile(event.dataTransfer.files[0]);
    }
  }

  async function processFile(file: File) {
    if (!file.name.match(/\.(xlsx|xls|csv)$/i)) {
      toasts.error('Please upload a valid Excel (.xlsx, .xls) or CSV file');
      return;
    }

    try {
      fileName = file.name;
      const data = await file.arrayBuffer();
      const workbook = read(data);
      const firstSheetName = workbook.SheetNames[0];
      const worksheet = workbook.Sheets[firstSheetName];
      const jsonData: any[] = utils.sheet_to_json(worksheet);

      if (jsonData.length === 0) {
        toasts.warning('The uploaded file contains no data rows');
        contacts = [];
        return;
      }

      // Map rows, detecting Email column case-insensitively
      const parsedContacts = jsonData.map((row) => {
        const normalizedRow: any = {};
        Object.keys(row).forEach((key) => {
          const lowerKey = key.trim().toLowerCase();
          if (lowerKey === 'email' || lowerKey === 'e-mail' || lowerKey === 'email address') {
            normalizedRow['Email'] = row[key];
          } else if (lowerKey === 'firstname' || lowerKey === 'first name') {
            normalizedRow['FirstName'] = row[key];
          } else if (lowerKey === 'lastname' || lowerKey === 'last name') {
            normalizedRow['LastName'] = row[key];
          } else if (lowerKey === 'company' || lowerKey === 'company name') {
            normalizedRow['Company'] = row[key];
          } else {
            normalizedRow[key] = row[key];
          }
        });
        return normalizedRow;
      }).filter((c) => c.Email && typeof c.Email === 'string' && c.Email.includes('@'));

      contacts = parsedContacts;
      toasts.success(`Successfully loaded ${contacts.length} contacts from ${file.name}`);
    } catch (error: any) {
      console.error('File parsing error:', error);
      toasts.error('Failed to parse Excel file. Please ensure valid file format.');
    }
  }

  function clearContacts() {
    contacts = [];
    fileName = '';
  }

  $: filteredContacts = contacts.filter((c) => {
    if (!searchQuery) return true;
    const q = searchQuery.toLowerCase();
    return (
      (c.Email && c.Email.toLowerCase().includes(q)) ||
      (c.FirstName && c.FirstName.toLowerCase().includes(q)) ||
      (c.Company && c.Company.toLowerCase().includes(q))
    );
  });
</script>

<div class="space-y-4">
  {#if contacts.length === 0}
    <!-- Dropzone -->
    <div
      class="glass-panel border-2 border-dashed rounded-2xl p-8 text-center transition-all cursor-pointer relative overflow-hidden group
        {isDragging ? 'border-indigo-500 bg-indigo-500/10' : 'border-white/15 hover:border-indigo-500/50 hover:bg-white/5'}"
      on:dragover|preventDefault={() => (isDragging = true)}
      on:dragleave={() => (isDragging = false)}
      on:drop={handleDrop}
    >
      <input
        type="file"
        accept=".xlsx, .xls, .csv"
        on:change={handleFileSelect}
        class="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
      />
      <div class="flex flex-col items-center justify-center space-y-3">
        <div class="w-14 h-14 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 flex items-center justify-center group-hover:scale-110 transition-transform">
          <Upload class="w-7 h-7" />
        </div>
        <div>
          <h4 class="text-base font-semibold text-slate-100">Upload Contact List (Excel / CSV)</h4>
          <p class="text-xs text-slate-400 mt-1">Drag & drop your file here or click to browse</p>
        </div>
        <div class="flex items-center gap-2 text-[11px] text-slate-400 pt-2">
          <span class="px-2 py-0.5 rounded bg-slate-800 border border-white/5 font-mono">.xlsx</span>
          <span class="px-2 py-0.5 rounded bg-slate-800 border border-white/5 font-mono">.xls</span>
          <span class="px-2 py-0.5 rounded bg-slate-800 border border-white/5 font-mono">.csv</span>
        </div>
      </div>
    </div>
  {:else}
    <!-- File Details Header & Controls -->
    <div class="glass-panel p-4 rounded-xl flex flex-col sm:flex-row items-center justify-between gap-3">
      <div class="flex items-center gap-3 w-full sm:w-auto">
        <div class="p-2.5 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400">
          <FileSpreadsheet class="w-5 h-5" />
        </div>
        <div>
          <div class="flex items-center gap-2">
            <span class="font-semibold text-sm text-slate-100">{fileName}</span>
            <span class="px-2 py-0.5 rounded-full text-xs font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
              {contacts.length} Recipients
            </span>
          </div>
          <p class="text-xs text-slate-400">Contacts ready for email merge</p>
        </div>
      </div>

      <div class="flex items-center gap-3 w-full sm:w-auto justify-end">
        <div class="relative w-full sm:w-48">
          <Search class="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            bind:value={searchQuery}
            placeholder="Search contacts..."
            class="w-full glass-input text-xs pl-9 pr-3 py-1.5 rounded-lg"
          />
        </div>

        <button
          on:click={clearContacts}
          class="p-2 text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 rounded-lg transition-colors shrink-0"
          title="Remove file"
        >
          <Trash2 class="w-4 h-4" />
        </button>
      </div>
    </div>

    <!-- Contacts Table Preview -->
    <div class="glass-panel rounded-xl overflow-hidden max-h-60 overflow-y-auto border border-white/10">
      <table class="w-full text-left text-xs">
        <thead class="bg-slate-800/80 sticky top-0 text-slate-400 border-b border-white/10 uppercase tracking-wider font-semibold">
          <tr>
            <th class="p-3">#</th>
            <th class="p-3">Email</th>
            <th class="p-3">First Name</th>
            <th class="p-3">Company</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-white/5">
          {#each filteredContacts.slice(0, 50) as contact, idx}
            <tr class="hover:bg-white/5 transition-colors">
              <td class="p-3 font-mono text-slate-500">{idx + 1}</td>
              <td class="p-3 font-medium text-indigo-300">{contact.Email}</td>
              <td class="p-3 text-slate-200">{contact.FirstName || '-'}</td>
              <td class="p-3 text-slate-400">{contact.Company || '-'}</td>
            </tr>
          {/each}
        </tbody>
      </table>
      {#if filteredContacts.length > 50}
        <div class="p-2 text-center text-xs text-slate-400 bg-slate-900/50 border-t border-white/5 font-medium">
          Showing 50 of {filteredContacts.length} contacts
        </div>
      {/if}
    </div>
  {/if}
</div>
