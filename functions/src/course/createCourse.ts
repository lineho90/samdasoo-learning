/**
 * createCourse - 강의 생성 (관리자 only)
 * Callable Function (admin 권한 필수)
 */

import { onCall, HttpsError } from 'firebase-functions/v2/https'
import { getFirestore } from 'firebase-admin/firestore'
import { COLLECTIONS, getCollectionPath } from '../utils/firestore'

interface CreateCourseInput {
  title: string
  description: string
  category: 'company' | 'legal' | 'job' | 'safety'
  thumbnailUrl?: string | null
  contentType: 'video' | 'document'
  contentUrl: string
  durationMin?: number | null
  isRequired: boolean
  order: number
  status: 'active' | 'inactive'
  quiz?: Array<{
    id: string
    question: string
    options: string[]
    answerIndex: number
  }> | null
}

interface CreateCourseResponse {
  courseId: string
  message: string
}

export const createCourse = onCall(
  async (request): Promise<CreateCourseResponse> => {
    // 1. 인증 확인
    if (!request.auth) {
      throw new HttpsError('unauthenticated', '로그인이 필요합니다')
    }

    const uid = request.auth.uid
    const db = getFirestore()

    // 2. 관리자 권한 확인
    try {
      const userDocPath = `users/${uid}`
      const userDocRef = db.doc(userDocPath)
      const userDocSnap = await userDocRef.get()

      if (!userDocSnap.exists) {
        throw new HttpsError('permission-denied', '사용자 정보를 찾을 수 없습니다')
      }

      const userData = userDocSnap.data()
      if (userData?.role !== 'admin') {
        throw new HttpsError('permission-denied', '관리자만 강의를 생성할 수 있습니다')
      }
    } catch (error) {
      if (error instanceof HttpsError) throw error
      throw new HttpsError('internal', '권한 확인 중 오류 발생')
    }

    // 3. 입력 데이터 검증
    const data: CreateCourseInput = request.data

    if (!data.title || typeof data.title !== 'string') {
      throw new HttpsError('invalid-argument', '제목이 필요합니다')
    }

    if (!data.description || typeof data.description !== 'string') {
      throw new HttpsError('invalid-argument', '설명이 필요합니다')
    }

    if (!data.category || !['company', 'legal', 'job', 'safety'].includes(data.category)) {
      throw new HttpsError('invalid-argument', '올바른 카테고리를 선택하세요')
    }

    if (!data.contentType || !['video', 'document'].includes(data.contentType)) {
      throw new HttpsError('invalid-argument', '콘텐츠 타입을 선택하세요')
    }

    if (!data.contentUrl || typeof data.contentUrl !== 'string') {
      throw new HttpsError('invalid-argument', '콘텐츠 URL이 필요합니다')
    }

    if (typeof data.isRequired !== 'boolean') {
      throw new HttpsError('invalid-argument', '필수 여부가 필요합니다')
    }

    // 4. 강의 문서 생성
    try {
      const coursesRef = db.collection(COLLECTIONS.COURSES)
      const newCourseRef = await coursesRef.add({
        title: data.title,
        description: data.description,
        category: data.category,
        thumbnailUrl: data.thumbnailUrl || null,
        contentType: data.contentType,
        contentUrl: data.contentUrl,
        durationMin: data.durationMin || null,
        isRequired: data.isRequired,
        order: data.order || 0,
        status: data.status || 'active',
        quiz: data.quiz || null,
        createdAt: new Date(),
        updatedAt: null,
      })

      return {
        courseId: newCourseRef.id,
        message: '강의가 성공적으로 생성되었습니다',
      }
    } catch (error) {
      console.error('createCourse error:', error)
      throw new HttpsError('internal', '강의 생성 중 오류 발생')
    }
  }
)
