/** 사용자가 선택한 게임 모드 */
export type GameMode = 'read' | 'listen';

/** 앱 화면 목록 */
export type Screen = 'home' | 'guide' | 'mission' | 'result';

/** 10개 미션 종료 후 결과 요약 */
export interface MissionSummary {
  mode: GameMode;
  elapsedSeconds: number;
  totalCount: number;
  solvedWords: string[];
  skippedWords: string[];
}
