/**
 * Firestore 컬렉션 & 경로 상수 (중앙 관리)
 * AI는 문자열 직접 입력 절대 금지! 반드시 이 파일의 상수 사용
 */

export const COLLECTIONS = {
  USERS: 'users',
  COURSES: 'courses',
  NOTICES: 'notices',
} as const

export const SUBCOLLECTIONS = {
  PROGRESS: 'progress',
} as const

/**
 * Firestore 경로 헬퍼 (오타 방지)
 */
export const getCollectionPath = {
  // Users 컬렉션
  users: () => COLLECTIONS.USERS,
  user: (uid: string) => `${COLLECTIONS.USERS}/${uid}`,

  // Users의 Progress 서브컬렉션
  userProgress: (uid: string) =>
    `${COLLECTIONS.USERS}/${uid}/${SUBCOLLECTIONS.PROGRESS}`,
  userProgressDocument: (uid: string, courseId: string) =>
    `${COLLECTIONS.USERS}/${uid}/${SUBCOLLECTIONS.PROGRESS}/${courseId}`,

  // Courses 컬렉션
  courses: () => COLLECTIONS.COURSES,
  course: (courseId: string) => `${COLLECTIONS.COURSES}/${courseId}`,

  // Notices 컬렉션
  notices: () => COLLECTIONS.NOTICES,
  notice: (noticeId: string) => `${COLLECTIONS.NOTICES}/${noticeId}`,
} as const

/**
 * Firestore 필드명 상수 (타입 안전성)
 */
export const FIELDS = {
  // 공통 필드
  id: 'id',
  createdAt: 'createdAt',
  updatedAt: 'updatedAt',

  // User 필드
  user: {
    uid: 'uid',
    email: 'email',
    name: 'name',
    department: 'department',
    role: 'role',
  },

  // Course 필드
  course: {
    title: 'title',
    description: 'description',
    category: 'category',
    thumbnailUrl: 'thumbnailUrl',
    contentType: 'contentType',
    contentUrl: 'contentUrl',
    durationMin: 'durationMin',
    isRequired: 'isRequired',
    order: 'order',
    status: 'status',
    quiz: 'quiz',
  },

  // Progress 필드
  progress: {
    courseId: 'courseId',
    status: 'status',
    progressPercent: 'progressPercent',
    quizScore: 'quizScore',
    startedAt: 'startedAt',
    completedAt: 'completedAt',
  },

  // Notice 필드
  notice: {
    title: 'title',
    content: 'content',
    author: 'author',
    status: 'status',
    pinnedOrder: 'pinnedOrder',
  },
} as const
