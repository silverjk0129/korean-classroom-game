/** 사용자가 선택한 게임 모드 */
export type GameMode = 'read' | 'listen';

/** 앱 화면 목록 */
export type Screen = 'home' | 'guide' | 'mission' | 'result' | 'cards';

/** 단어 카드 종류: PASS한 단어 정답 확인 / 전체 단어 복습 */
export type CardsKind = 'answers' | 'review';

/** 미션 종료 후 결과 요약 */
export interface MissionSummary {
  mode: GameMode;
  /** 미션을 실제로 진행한 시간 (재도전 시간 누적, 결과·카드 화면 제외) */
  elapsedMs: number;
  totalCount: number;
  solvedWords: string[];
  skippedWords: string[];
}
