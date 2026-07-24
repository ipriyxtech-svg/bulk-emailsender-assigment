import adapter from '@sveltejs/adapter-auto';
import { vitePreprocess } from '@sveltejs/vite-plugin-svelte';

/** @type {import('@sveltejs/kit').Config} */
const config = {
	preprocess: vitePreprocess(),
	kit: {
		adapter: adapter(),
		alias: {
			$lib: './src/lib'
		},
		// Disable SSR app-wide — run as SPA (Client-Side Rendered)
		// This prevents @lucide/svelte SSR crash: "Cannot access 'props' before initialization"
		prerender: {
			handleMissingId: 'ignore'
		}
	}
};

export default config;
