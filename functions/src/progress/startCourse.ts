/**
 * startCourse - 수강 시작 (progress 생성)
 * Callable Function
 */

import { onCall, HttpsError } from 'firebase-functions/v2/https'
import { getFirestore } from 'firebase-admin/firestore'
import { COLLECTIONS, getCollectionPath } from '../utils/firestore'

interface StartCourseInput {
  courseId: string
}

interface StartCourseResponse {
  courseId: string
  message: string
}

export const startCourse = onCall(
  async (request): Promise<StartCourseResponse> => {
    // 1. 인증 확인
    if (!request.auth) {
      throw new HttpsError('unauthenticated', '로그인이 필요합니다')
    }

    const uid = request.auth.uid
    const db = getFirestore()
    const data: StartCourseInput = request.data

    // 2. 입력 데이터 검증
    if (!data.courseId || typeof data.courseId !== 'string') {
      throw new HttpsError('invalid-argument', '강의 ID가 필요합니다')
    }

    // 3. 강의 존재 여부 확인
    try {
      const courseRef = db.collection(COLLECTIONS.COURSES).doc(data.courseId)
      const courseSnap = await courseRef.get()

      if (!courseSnap.exists) {
        throw new HttpsError('not-found', '해당 강의를 찾을 수 없습니다')
      }
    } catch (error) {
      if (error instanceof HttpsError) throw error
      throw new HttpsError('internal', '강의 조회 중 오류 발생')
    }

    // 4. 이미 진행 중인지 확인
    try {
      const progressPath = getCollectionPath.userProgressDocument(uid, data.courseId)
      const progressRef = db.doc(progressPath)
      const progressSnap = await progressRef.get()

      if (progressSnap.exists) {
        // 이미 수강 시작함
        return {
          courseId: data.courseId,
          message: '이미 수강 중인 강의입니다',
        }
      }
    } catch (error) {
      console.error('startCourse - progress check error:', error)
      throw new HttpsError('internal', '진도 조회 중 오류 발생')
    }

    // 5. Progress 문서 생성
    try {
      const progressPath = getCollectionPath.userProgressDocument(uid, data.courseId)
      await db.doc(progressPath).set({
        courseId: data.courseId,
        status: 'in_progress',
        progressPercent: 0,
        quizScore: null,
        startedAt: new Date(),
        completedAt: null,
      })

      return {
        courseId: data.courseId,
        message: '강의 수강을 시작했습니다',
      }
    } catch (error) {
      console.error('startCourse error:', error)
      throw new HttpsError('internal', '수강 시작 중 오류 발생')
    }
  }
)
