// judge / outcomeCopy 모드×결과 매트릭스 단위테스트 (PRD 7.4/7.5)

import { describe, it, expect } from 'vitest';
import { judge, isWin, countsAsLife, outcomeCopy, type Outcome } from './judge';
import { DIRS } from '../design/dirs';

describe('judge — 수비(다르면 성공)', () => {
  // 수비: player ≠ computer → win
  for (const p of DIRS) {
    for (const c of DIRS) {
      const expected: Outcome = p !== c ? 'win' : 'lose';
      it(`player=${p} vs computer=${c} → ${expected}`, () => {
        expect(judge(p, c, 'defense')).toBe(expected);
      });
    }
  }
});

describe('judge — 공격(같으면 성공)', () => {
  // 공격: player == computer → win
  for (const p of DIRS) {
    for (const c of DIRS) {
      const expected: Outcome = p === c ? 'win' : 'lose';
      it(`player=${p} vs computer=${c} → ${expected}`, () => {
        expect(judge(p, c, 'attack')).toBe(expected);
      });
    }
  }
});

describe('judge — ambiguous', () => {
  it('player null → 모드 무관 ambiguous', () => {
    expect(judge(null, 'C', 'defense')).toBe('ambiguous');
    expect(judge(null, 'L', 'attack')).toBe('ambiguous');
  });
});

describe('isWin / countsAsLife', () => {
  it('win만 승리', () => {
    expect(isWin('win')).toBe(true);
    expect(isWin('lose')).toBe(false);
    expect(isWin('ambiguous')).toBe(false);
  });
  it('lose·ambiguous는 목숨 차감 대상, win은 아님', () => {
    expect(countsAsLife('lose')).toBe(true);
    expect(countsAsLife('ambiguous')).toBe(true);
    expect(countsAsLife('win')).toBe(false);
  });
});

describe('outcomeCopy (PRD 7.5)', () => {
  it('수비 카피', () => {
    expect(outcomeCopy('defense', 'win')).toBe('잘 피했다! 👏');
    expect(outcomeCopy('defense', 'lose')).toBe('걸렸다! 😵');
    expect(outcomeCopy('defense', 'ambiguous')).toBe('고개를 확실히! 😅');
  });
  it('공격 카피', () => {
    expect(outcomeCopy('attack', 'win')).toBe('맞혔다! 🎯');
    expect(outcomeCopy('attack', 'lose')).toBe('놓쳤다! 😖');
    expect(outcomeCopy('attack', 'ambiguous')).toBe('손을 확실히 펴서! 😅');
  });
});
