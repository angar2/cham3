// 디자인 파생 유틸 단위 테스트 — Vitest
import { describe, it, expect } from 'vitest';
import { modeColor, dirRotate, dirShift, resultCopy } from './utils';

describe('design/utils', () => {
  it('modeColor: attack→coral / defense→cyan', () => {
    expect(modeColor('attack')).toBe('var(--c-coral)');
    expect(modeColor('defense')).toBe('var(--c-cyan)');
  });

  it('dirRotate: L=-22 / C=0 / R=22', () => {
    expect(dirRotate('L')).toBe(-22);
    expect(dirRotate('C')).toBe(0);
    expect(dirRotate('R')).toBe(22);
  });

  it('dirShift: L=-12 / C=0 / R=12', () => {
    expect(dirShift('L')).toBe(-12);
    expect(dirShift('C')).toBe(0);
    expect(dirShift('R')).toBe(12);
  });

  it('resultCopy: attack 승=맞혔다 / 패=놓쳤다', () => {
    expect(resultCopy('attack', 'win')).toBe('맞혔다!');
    expect(resultCopy('attack', 'lose')).toBe('놓쳤다!');
  });

  it('resultCopy: defense 승=잘 피했다 / 패=걸렸다', () => {
    expect(resultCopy('defense', 'win')).toBe('잘 피했다!');
    expect(resultCopy('defense', 'lose')).toBe('걸렸다!');
  });

  it('resultCopy: null 결과는 빈 문자열', () => {
    expect(resultCopy('attack', null)).toBe('');
    expect(resultCopy('defense', null)).toBe('');
  });
});
