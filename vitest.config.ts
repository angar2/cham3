// Vitest 설정 — 순수 로직 단위 테스트(판정/방향 계산/환경 체크 등) 전용
// 빌드 설정(vite.config.ts)과 분리: 테스트는 Svelte 플러그인 불필요 + vite8/vitest 타입 충돌 회피
import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'node',
    include: ['src/**/*.test.ts'],
  },
});
