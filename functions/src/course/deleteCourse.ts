/**
 * deleteCourse - 강의 삭제 (관리자 only)
 * Callable Function (admin 권한 필수)
 */

import { onCall, HttpsError } from 'firebase-functions/v2/https'
import { getFirestore } from 'firebase-admin/firestore'
import { COLLECTIONS } from '../utils/firestore'

interface DeleteCourseInput {
  courseId: string
}

interface DeleteCourseResponse {
  courseId: string
  message: string
}

export const deleteCourse = onCall(
  async (request): Promise<DeleteCourseResponse> => {
    // 1. 인증 확인
    if (!request.auth) {
      throw new HttpsError('unauthenticated', '로그인이 필요합니다')
    }

    const uid = request.auth.uid
    const db = getFirestore()

    // 2. 관리자 권한 확인
    try {
      const userDocRef = db.doc(`users/${uid}`)
      const userDocSnap = await userDocRef.get()

      if (!userDocSnap.exists) {
        throw new HttpsError('permission-denied', '사용자 정보를 찾을 수 없습니다')
      }

      const userData = userDocSnap.data()
      if (userData?.role !== 'admin') {
        throw new HttpsError('permission-denied', '관리자만 강의를 삭제할 수 있습니다')
      }
    } catch (error) {
      if (error instanceof HttpsError) throw error
      throw new HttpsError('internal', '권한 확인 중 오류 발생')
    }

    // 3. 입력 데이터 검증
    const data: DeleteCourseInput = request.data

    if (!data.courseId || typeof data.courseId !== 'string') {
      throw new HttpsError('invalid-argument', '강의 ID가 필요합니다')
    }

    // 4. 강의 존재 여부 확인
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

    // 5. 강의 삭제
    try {
      await db.collection(COLLECTIONS.COURSES).doc(data.courseId).delete()

      return {
        courseId: data.courseId,
        message: '강의가 성공적으로 삭제되었습니다',
      }
    } catch (error) {
      console.error('deleteCourse error:', error)
      throw new HttpsError('internal', '강의 삭제 중 오류 발생')
    }
  }
)
