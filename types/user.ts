/**
 * User - Firestore users 컬렉션
 * 도메인 타입 (ISO string 타임스탐프 사용)
 */
export interface User {
  uid: string
  email: string
  name: string
  department: string
  role: 'learner' | 'admin'
  createdAt: string  // ISO string (2026-07-01T00:00:00.000Z)
}

/**
 * Firestore 저장소 경계에서만 사용 (Timestamp 타입)
 */
export interface FirestoreUser extends Omit<User, 'createdAt'> {
  createdAt: any  // firebase.firestore.Timestamp
}

/**
 * 사용자 생성 입력 (ID, 타임스탐프 제외)
 */
export type CreateUserInput = Omit<User, 'uid' | 'createdAt'>

/**
 * 사용자 업데이트 입력 (부분 업데이트)
 */
export type UpdateUserInput = Partial<Omit<User, 'uid' | 'createdAt' | 'email'>>
