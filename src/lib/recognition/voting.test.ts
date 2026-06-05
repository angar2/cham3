// majority / recentDir voting 단위테스트 (PRD 6.3)

import { describe, it, expect } from 'vitest';
import { majority, recentDir } from './voting';
import type { Dir } from '../design/dirs';

describe('majority', () => {
  it('전부 같은 방향 → 그 방향', () => {
    expect(majority(['R', 'R', 'R', 'R'])).toBe('R');
  });

  it('과도기 C 후 후반 R 집중 → R', () => {
    // 초반 C(과도기), 후반 R에 가중 → R
    expect(majority(['C', 'C', 'R', 'R', 'R', 'R'])).toBe('R');
  });

  it('빈 시퀀스 → null', () => {
    expect(majority([])).toBeNull();
  });

  it('전부 null(미검출) → null', () => {
    expect(majority([null, null, null])).toBeNull();
  });

  it('null은 가중 0 — 유효 프레임만 집계', () => {
    expect(majority([null, 'L', null, 'L'])).toBe('L');
  });

  it('후반 가중이 초반 단순 다수를 뒤집음', () => {
    // 단순 카운트: L 4 vs R 3 → L 다수. 하지만 후반(인덱스 4~6) R에 가중2 → R 6 > L 4.
    const frames: (Dir | null)[] = ['L', 'L', 'L', 'L', 'R', 'R', 'R'];
    expect(majority(frames)).toBe('R');
  });

  it('최고 가중 동률 → null(판정 불가)', () => {
    // 후반 가중 끔(lateWeight 1) → L 1 vs R 1 동률 → null
    expect(majority(['L', 'R'], { lateWeight: 1 })).toBeNull();
  });
});

describe('recentDir', () => {
  it('최근 n프레임 단순 최빈값(후반 가중 없음)', () => {
    // 최근 4: C,R,R,R → R
    expect(recentDir(['L', 'L', 'C', 'R', 'R', 'R'], 4)).toBe('R');
  });

  it('최근 구간 동률 → null', () => {
    expect(recentDir(['L', 'R'], 2)).toBeNull();
  });

  it('빈 → null', () => {
    expect(recentDir([])).toBeNull();
  });
});
