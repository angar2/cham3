import { defineConfig } from 'vite';
import { svelte } from '@sveltejs/vite-plugin-svelte';

// https://vite.dev/config/
export default defineConfig({
  plugins: [svelte()],
  server: {
    // 모바일 실기기 테스트용 — LAN 노출 + cloudflared 터널 도메인 허용
    host: true,
    allowedHosts: ['.trycloudflare.com'],
  },
});
