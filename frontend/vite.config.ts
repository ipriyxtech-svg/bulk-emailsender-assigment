import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig } from 'vite';

export default defineConfig({
	plugins: [sveltekit()],
	server: {
		port: 5173,
		// No proxy needed — API client calls backend directly at http://localhost:3000
	},
	optimizeDeps: {
		include: ['xlsx']
	}
});
