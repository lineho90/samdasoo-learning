/**
 * Course - 강의 정보
 * Firestore courses 컬렉션
 */

export type CourseCategory = 'company' | 'legal' | 'job' | 'safety'
export type ContentType = 'video' | 'document'
export type CourseStatus = 'active' | 'inactive'

/**
 * 퀴즈 문항 - 클라이언트에 전송할 때 answerIndex 제외
 */
export interface QuizQuestion {
  id: string
  question: string
  options: string[]
  answerIndex: number  // 서버 채점용 - 클라이언트 노출 금지
}

/**
 * 퀴즈 문항 (클라이언트 공개 버전 - answerIndex 제외)
 */
export interface QuizQuestionPublic extends Omit<QuizQuestion, 'answerIndex'> {}

/**
 * 강의 기본 정보
 */
export interface Course {
  title: string
  description: string
  category: CourseCategory
  thumbnailUrl: string | null
  contentType: ContentType
  contentUrl: string  // YouTube URL 또는 문서 URL
  durationMin: number | null
  isRequired: boolean
  order: number
  status: CourseStatus
  quiz: QuizQuestion[] | null  // 객관식 문항 배열
  createdAt: string  // ISO string
  updatedAt: string | null
}

/**
 * ID를 포함한 강의 (Firestore에서 읽을 때)
 */
export interface CourseWithId extends Course {
  id: string
}

/**
 * Firestore 저장소 경계에서만 사용 (Timestamp)
 */
export interface FirestoreCourse extends Omit<Course, 'createdAt' | 'updatedAt'> {
  createdAt: any  // firebase.firestore.Timestamp
  updatedAt: any | null
}

/**
 * 강의 생성 입력 (ID, 타임스탐프 제외)
 */
export type CreateCourseInput = Omit<Course, 'createdAt' | 'updatedAt'>

/**
 * 강의 업데이트 입력 (부분 업데이트)
 */
export type UpdateCourseInput = Partial<Omit<Course, 'createdAt'>>

/**
 * 강의 카드 표시용 (권장 필드만)
 */
export interface CourseCardData extends CourseWithId {
  enrollmentStatus?: 'not_started' | 'in_progress' | 'completed'
  progressPercent?: number
}
