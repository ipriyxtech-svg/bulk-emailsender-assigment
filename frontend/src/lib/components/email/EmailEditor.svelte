<script lang="ts">
  import { onMount, onDestroy } from 'svelte';
  import { Editor } from '@tiptap/core';
  import StarterKit from '@tiptap/starter-kit';
  import Placeholder from '@tiptap/extension-placeholder';
  import { Code, Eye, Tag, FileText, Upload, Bold, Italic, List, ListOrdered, Type } from '@lucide/svelte';
  import { toasts } from '$lib/stores/toast';

  export let subject: string = '';
  export let htmlContent: string = '';

  let mode: 'wysiwyg' | 'code' = 'wysiwyg';
  const availableTags = ['{{FirstName}}', '{{LastName}}', '{{Email}}', '{{Company}}'];

  let element: HTMLElement;
  let editor: Editor | undefined;

  onMount(() => {
    editor = new Editor({
      element: element,
      extensions: [
        StarterKit,
        Placeholder.configure({
          placeholder: 'Write your email content here...',
          emptyEditorClass: 'is-editor-empty',
        }),
      ],
      content: htmlContent,
      onUpdate: ({ editor }) => {
        htmlContent = editor.getHTML();
      },
      editorProps: {
        attributes: {
          class: 'prose prose-sm prose-invert max-w-none min-h-[300px] focus:outline-none focus:ring-0 p-4'
        }
      }
    });
  });

  onDestroy(() => {
    if (editor) {
      editor.destroy();
    }
  });

  // Watch for external htmlContent changes (e.g. from file upload)
  $: if (editor && htmlContent !== editor.getHTML() && mode === 'code') {
    editor.commands.setContent(htmlContent);
  }

  function insertTagIntoSubject(tag: string) {
    subject += (subject ? ' ' : '') + tag;
  }

  function insertTagIntoBody(tag: string) {
    if (mode === 'wysiwyg' && editor) {
      editor.chain().focus().insertContent(tag).run();
    } else {
      htmlContent += tag;
      if (editor) editor.commands.setContent(htmlContent);
    }
  }

  function handleHtmlFileUpload(event: Event) {
    const target = event.target as HTMLInputElement;
    if (target.files && target.files[0]) {
      const file = target.files[0];
      const reader = new FileReader();
      reader.onload = (e) => {
        if (e.target?.result) {
          htmlContent = e.target.result as string;
          if (editor) editor.commands.setContent(htmlContent);
          toasts.success(`Imported template from ${file.name}`);
        }
      };
      reader.readAsText(file);
    }
  }
</script>

<style>
  /* Base TipTap styles */
  :global(.ProseMirror) {
    outline: none !important;
  }
  :global(.ProseMirror p.is-editor-empty:first-child::before) {
    content: attr(data-placeholder);
    float: left;
    color: #64748b; /* slate-500 */
    pointer-events: none;
    height: 0;
  }
</style>

<div class="space-y-5">
  <!-- Subject Input & Tag Selector -->
  <div>
    <label class="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
      Email Subject Line
    </label>
    <div class="space-y-2">
      <input
        type="text"
        bind:value={subject}
        placeholder={"e.g., Special Announcement for {{FirstName}}!"}
        class="w-full glass-input px-4 py-3 rounded-xl text-sm font-medium"
      />

      <div class="flex items-center gap-2 flex-wrap text-xs">
        <span class="text-slate-400 font-medium flex items-center gap-1">
          <Tag class="w-3.5 h-3.5 text-indigo-400" /> Insert Placeholders:
        </span>
        {#each availableTags as tag}
          <button
            type="button"
            on:click={() => insertTagIntoSubject(tag)}
            class="px-2.5 py-1 rounded-lg bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 text-xs font-mono font-medium transition-all"
          >
            {tag}
          </button>
        {/each}
      </div>
    </div>
  </div>

  <!-- HTML Body Editor Header & Mode Switcher -->
  <div>
    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-2">
      <label class="text-xs font-semibold text-slate-300 uppercase tracking-wider">
        Email Body (HTML Supported)
      </label>

      <div class="flex items-center gap-2">
        <div class="relative">
          <input
            type="file"
            accept=".html, .htm"
            on:change={handleHtmlFileUpload}
            class="absolute inset-0 opacity-0 w-full h-full cursor-pointer"
          />
          <button
            type="button"
            class="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-medium border border-white/10 transition-colors"
          >
            <Upload class="w-3.5 h-3.5" /> Import HTML File
          </button>
        </div>

        <div class="flex items-center p-1 rounded-lg bg-slate-900 border border-white/10 text-xs font-medium">
          <button
            type="button"
            on:click={() => { mode = 'wysiwyg'; if (editor) editor.commands.setContent(htmlContent); }}
            class="flex items-center gap-1 px-3 py-1 rounded-md transition-all
              {mode === 'wysiwyg' ? 'bg-indigo-600 text-white shadow' : 'text-slate-400 hover:text-white'}"
          >
            <Type class="w-3.5 h-3.5" /> WYSIWYG
          </button>
          <button
            type="button"
            on:click={() => (mode = 'code')}
            class="flex items-center gap-1 px-3 py-1 rounded-md transition-all
              {mode === 'code' ? 'bg-indigo-600 text-white shadow' : 'text-slate-400 hover:text-white'}"
          >
            <Code class="w-3.5 h-3.5" /> HTML Code
          </button>
        </div>
      </div>
    </div>

    <!-- Available Body Tags -->
    <div class="flex items-center gap-2 flex-wrap text-xs mb-3">
      <span class="text-slate-400 font-medium">Insert tag into body:</span>
      {#each availableTags as tag}
        <button
          type="button"
          on:click={() => insertTagIntoBody(tag)}
          class="px-2 py-0.5 rounded bg-slate-800 hover:bg-slate-700 text-indigo-300 border border-white/5 font-mono text-[11px] transition-colors"
        >
          {tag}
        </button>
      {/each}
    </div>

    <!-- Editor Area -->
    <div class="glass-panel rounded-xl overflow-hidden border border-white/10 bg-white/5 flex flex-col">
      <!-- TipTap Toolbar -->
      {#if mode === 'wysiwyg' && editor}
        <div class="flex flex-wrap items-center gap-1 p-2 border-b border-white/10 bg-slate-900/50">
          <button
            on:click={() => editor.chain().focus().toggleBold().run()}
            class="p-1.5 rounded text-slate-300 hover:bg-white/10 hover:text-white transition-colors {editor.isActive('bold') ? 'bg-white/10 text-white' : ''}"
            title="Bold"
          >
            <Bold class="w-4 h-4" />
          </button>
          <button
            on:click={() => editor.chain().focus().toggleItalic().run()}
            class="p-1.5 rounded text-slate-300 hover:bg-white/10 hover:text-white transition-colors {editor.isActive('italic') ? 'bg-white/10 text-white' : ''}"
            title="Italic"
          >
            <Italic class="w-4 h-4" />
          </button>
          <div class="w-px h-4 bg-white/10 mx-1"></div>
          <button
            on:click={() => editor.chain().focus().toggleBulletList().run()}
            class="p-1.5 rounded text-slate-300 hover:bg-white/10 hover:text-white transition-colors {editor.isActive('bulletList') ? 'bg-white/10 text-white' : ''}"
            title="Bullet List"
          >
            <List class="w-4 h-4" />
          </button>
          <button
            on:click={() => editor.chain().focus().toggleOrderedList().run()}
            class="p-1.5 rounded text-slate-300 hover:bg-white/10 hover:text-white transition-colors {editor.isActive('orderedList') ? 'bg-white/10 text-white' : ''}"
            title="Ordered List"
          >
            <ListOrdered class="w-4 h-4" />
          </button>
        </div>
      {/if}

      <!-- TipTap Content Area (Hidden if Code Mode) -->
      <div 
        bind:this={element} 
        class="{mode === 'wysiwyg' ? 'block' : 'hidden'} text-slate-100 flex-grow"
      ></div>

      <!-- HTML Code Editor -->
      {#if mode === 'code'}
        <textarea
          bind:value={htmlContent}
          rows="12"
          placeholder={"<h2>Hello {{FirstName}},</h2><p>Write your email content here...</p>"}
          class="w-full bg-transparent p-4 font-mono text-xs text-slate-300 leading-relaxed focus:ring-0 focus:outline-none min-h-[300px]"
        ></textarea>
      {/if}
    </div>
  </div>
</div>
