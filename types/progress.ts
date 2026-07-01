/**
 * Progress - 사용자의 강의 수강 진도
 * Firestore users/{uid}/progress/{courseId} 저장
 */

export type ProgressStatus = 'in_progress' | 'completed'

/**
 * 진도 정보
 */
export interface Progress {
  courseId: string
  status: ProgressStatus
  progressPercent: number  // 0-100
  quizScore: number | null  // 퀴즈 점수 (없으면 null)
  startedAt: string  // ISO string
  completedAt: string | null  // 이수 완료 시간 (ISO string)
}

/**
 * ID를 포함한 진도 (Firestore에서 읽을 때)
 */
export interface ProgressWithId extends Progress {
  id: string  // courseId와 동일
}

/**
 * Firestore 저장소 경계에서만 사용 (Timestamp)
 */
export interface FirestoreProgress extends Omit<Progress, 'startedAt' | 'completedAt'> {
  startedAt: any  // firebase.firestore.Timestamp
  completedAt: any | null
}

/**
 * 진도 생성 입력
 */
export type CreateProgressInput = Omit<Progress, 'startedAt' | 'completedAt'>

/**
 * 진도 업데이트 입력
 */
export type UpdateProgressInput = Partial<Omit<Progress, 'courseId' | 'startedAt'>>

/**
 * 이수 현황 집계용 (관리자)
 */
export interface EnrollmentStats {
  courseId: string
  courseTitle: string
  totalEnrolled: number
  completed: number
  inProgress: number
  notStarted: number
  completionRate: number  // 0-100
}

/**
 * 사용자별 이수 현황 (관리자)
 */
export interface UserProgressOverview {
  uid: string
  userEmail: string
  userName: string
  department: string
  totalCourses: number
  completedCourses: number
  completionRate: number  // 0-100
}
