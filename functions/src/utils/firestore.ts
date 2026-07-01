/**
 * Firebase Functions에서 사용할 Firestore 상수
 * (프론트엔드의 lib/firestore-schema.ts와 동일하게 유지)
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
 * Firestore 경로 헬퍼
 */
export const getCollectionPath = {
  // Users
  users: () => COLLECTIONS.USERS,
  user: (uid: string) => `${COLLECTIONS.USERS}/${uid}`,

  // Users의 Progress 서브컬렉션
  userProgress: (uid: string) =>
    `${COLLECTIONS.USERS}/${uid}/${SUBCOLLECTIONS.PROGRESS}`,
  userProgressDocument: (uid: string, courseId: string) =>
    `${COLLECTIONS.USERS}/${uid}/${SUBCOLLECTIONS.PROGRESS}/${courseId}`,

  // Courses
  courses: () => COLLECTIONS.COURSES,
  course: (courseId: string) => `${COLLECTIONS.COURSES}/${courseId}`,

  // Notices
  notices: () => COLLECTIONS.NOTICES,
  notice: (noticeId: string) => `${COLLECTIONS.NOTICES}/${noticeId}`,
} as const
