/**
 * Quiz 관련 타입
 */

/**
 * 사용자의 퀴즈 응시 기록
 * Firestore users/{uid}/progress/{courseId} 문서에 저장
 */
export interface QuizSubmission {
  courseId: string
  quizScore: number  // 0-100
  submittedAt: string  // ISO string
  passed: boolean  // 합격 여부
}

/**
 * 퀴즈 채점 입력 (클라이언트에서 Functions로 전송)
 */
export interface QuizSubmissionInput {
  courseId: string
  answers: number[]  // 사용자가 선택한 옵션 인덱스 배열
}

/**
 * 퀴즈 채점 결과 (Functions에서 클라이언트로 반환)
 */
export interface QuizSubmissionResult {
  score: number  // 0-100
  passed: boolean  // 합격 여부
  correctCount: number  // 정답 개수
  totalCount: number  // 전체 문항 수
  message: string  // 축하 메시지 등
}

/**
 * 퀴즈 채점 정책
 */
export const QUIZ_POLICY = {
  PASSING_SCORE: 60,  // 합격 기준 (60%)
  UNLIMITED_RETRIES: true,  // 무제한 재응시 허용
} as const
