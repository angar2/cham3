// 방향 상수 — 좌(L)/정면(C)/우(R) 단일 소스
export type Dir = 'L' | 'C' | 'R';

export const DIRS: Dir[] = ['L', 'C', 'R'];

export const DIR_LABEL: Record<Dir, string> = {
  L: '왼쪽',
  C: '정면',
  R: '오른쪽',
};
