// isHandOpen / handDir 합성 랜드마크 단위테스트 (PRD 6.2)

import { describe, it, expect } from 'vitest';
import { isHandOpen, handDir, HAND_IDX } from './handDir';
import type { Pt } from './yaw';

// 손 21점 합성. 손목 아래(y 큼), 손가락 위(y 작음). tipsX로 손끝 수평 위치 조정.
// open=true면 TIP을 MCP보다 손목에서 멀게(위로), false면 TIP을 MCP 근처(접힘).
function makeHand(tipsX: number, open = true): Pt[] {
  const pts: Pt[] = Array.from({ length: 21 }, () => ({ x: 0.5, y: 0.7 }));
  pts[HAND_IDX.wrist] = { x: 0.5, y: 0.9 };
  pts[HAND_IDX.middleMcp] = { x: 0.5, y: 0.6 }; // 손 크기 기준(손목과 0.3)
  for (const [tip, mcp] of HAND_IDX.fingers) {
    pts[mcp] = { x: 0.5, y: 0.6 };
    // 폄: tip y=0.4 (손목 0.9에서 0.5 거리 > mcp 0.3). 접힘: tip y=0.65 (0.25 < 0.3).
    pts[tip] = { x: tipsX, y: open ? 0.4 : 0.65 };
  }
  return pts;
}

describe('isHandOpen', () => {
  it('쫙 편 손(TIP이 MCP보다 손목에서 멈) → true', () => {
    expect(isHandOpen(makeHand(0.5, true))).toBe(true);
  });
  it('주먹/접힌 손(TIP이 MCP 근처) → false', () => {
    expect(isHandOpen(makeHand(0.5, false))).toBe(false);
  });
  it('빈 입력 → false', () => {
    expect(isHandOpen([])).toBe(false);
  });
});

describe('handDir', () => {
  const H = 0.3;
  it('손 위로 곧게 폄(손끝 ≈ 손목 x) → C(정면)', () => {
    expect(handDir(makeHand(0.5, true), H)).toBe('C');
  });
  it('손이 사용자 오른쪽 향함(손끝 raw 왼쪽) → R', () => {
    // mirroredDx(wrist0.5, tips0.35)=0.15; /handSize0.3 = +0.5 > H → R
    expect(handDir(makeHand(0.35, true), H)).toBe('R');
  });
  it('손이 사용자 왼쪽 향함(손끝 raw 오른쪽) → L', () => {
    expect(handDir(makeHand(0.65, true), H)).toBe('L');
  });
  it('주먹은 방향 무관 null(모호)', () => {
    expect(handDir(makeHand(0.35, false), H)).toBeNull();
  });
});
