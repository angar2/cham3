// 앱 진입점 — Svelte 앱 마운트 + 실행 환경 점검
import { mount } from 'svelte';
import './app.css';
import App from './App.svelte';
import { checkEnvironment } from './utils/env';

const env = checkEnvironment();
if (!env.ok) {
  console.warn('[참참참]', env.warning);
}

const app = mount(App, {
  target: document.getElementById('app')!,
});

export default app;
