<script lang="ts">
  import { Eye, Mail, Tag } from '@lucide/svelte';

  export let subject: string = '';
  export let htmlContent: string = '';
  export let sampleContact: any = {
    Email: 'alex.smith@example.com',
    FirstName: 'Alex',
    LastName: 'Smith',
    Company: 'Acme Corp'
  };

  function replacePlaceholders(text: string): string {
    if (!text) return '';
    return text
      .replace(/\{\{FirstName\}\}/g, sampleContact.FirstName || 'Alex')
      .replace(/\{\{LastName\}\}/g, sampleContact.LastName || 'Smith')
      .replace(/\{\{Email\}\}/g, sampleContact.Email || 'alex.smith@example.com')
      .replace(/\{\{Company\}\}/g, sampleContact.Company || 'Acme Corp');
  }

  $: renderedSubject = replacePlaceholders(subject);
  $: renderedBody = replacePlaceholders(htmlContent);
</script>

<div class="space-y-4">
  <div class="p-3 rounded-xl bg-slate-900 border border-white/10 text-xs flex items-center justify-between">
    <span class="text-slate-400 font-medium flex items-center gap-1.5">
      <Tag class="w-4 h-4 text-indigo-400" /> Preview values applied for sample recipient:
    </span>
    <span class="font-bold text-indigo-300 font-mono">{sampleContact.FirstName} ({sampleContact.Email})</span>
  </div>

  <div class="glass-panel rounded-xl overflow-hidden border border-white/15 bg-white text-slate-900 shadow-2xl">
    <!-- Email Client Top Header Bar -->
    <div class="bg-slate-100 px-4 py-3 border-b border-slate-200 text-xs font-sans text-slate-700 space-y-1">
      <div><strong class="text-slate-900">Subject:</strong> {renderedSubject || '(No Subject)'}</div>
      <div><strong class="text-slate-900">To:</strong> {sampleContact.FirstName} &lt;{sampleContact.Email}&gt;</div>
    </div>

    <!-- Email Rendered HTML Body -->
    <div class="p-6 text-sm text-slate-800 leading-relaxed font-sans min-h-[250px] prose max-w-none">
      {#if renderedBody}
        {@html renderedBody}
      {:else}
        <span class="text-slate-400 italic">Empty message body</span>
      {/if}
    </div>
  </div>
</div>
