/**
 * Notice - 공지사항
 * Firestore notices 컬렉션
 */

export type NoticeStatus = 'published' | 'draft'

/**
 * 공지사항
 */
export interface Notice {
  title: string
  content: string
  author: string  // 관리자 이름 또는 UID
  status: NoticeStatus
  pinnedOrder: number | null  // null이면 일반, 숫자면 상단 고정
  createdAt: string  // ISO string
  updatedAt: string | null
}

/**
 * ID를 포함한 공지사항 (Firestore에서 읽을 때)
 */
export interface NoticeWithId extends Notice {
  id: string
}

/**
 * Firestore 저장소 경계에서만 사용 (Timestamp)
 */
export interface FirestoreNotice extends Omit<Notice, 'createdAt' | 'updatedAt'> {
  createdAt: any  // firebase.firestore.Timestamp
  updatedAt: any | null
}

/**
 * 공지사항 생성 입력
 */
export type CreateNoticeInput = Omit<Notice, 'createdAt' | 'updatedAt'>

/**
 * 공지사항 업데이트 입력
 */
export type UpdateNoticeInput = Partial<Omit<Notice, 'createdAt'>>
