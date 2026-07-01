/**
 * updateProgress - 진도 갱신
 * Callable Function
 */

import { onCall, HttpsError } from 'firebase-functions/v2/https'
import { getFirestore } from 'firebase-admin/firestore'
import { getCollectionPath } from '../utils/firestore'

interface UpdateProgressInput {
  courseId: string
  progressPercent: number
}

interface UpdateProgressResponse {
  courseId: string
  status: 'in_progress' | 'completed'
  message: string
}

export const updateProgress = onCall(
  async (request): Promise<UpdateProgressResponse> => {
    // 1. 인증 확인
    if (!request.auth) {
      throw new HttpsError('unauthenticated', '로그인이 필요합니다')
    }

    const uid = request.auth.uid
    const db = getFirestore()
    const data: UpdateProgressInput = request.data

    // 2. 입력 데이터 검증
    if (!data.courseId || typeof data.courseId !== 'string') {
      throw new HttpsError('invalid-argument', '강의 ID가 필요합니다')
    }

    if (
      typeof data.progressPercent !== 'number' ||
      data.progressPercent < 0 ||
      data.progressPercent > 100
    ) {
      throw new HttpsError('invalid-argument', '진행률은 0~100 사이여야 합니다')
    }

    // 3. Progress 문서 조회
    try {
      const progressPath = getCollectionPath.userProgressDocument(uid, data.courseId)
      const progressRef = db.doc(progressPath)
      const progressSnap = await progressRef.get()

      if (!progressSnap.exists) {
        throw new HttpsError('not-found', '진도를 찾을 수 없습니다')
      }

      const progress = progressSnap.data()

      // 4. Progress 업데이트
      const updateData: any = {
        progressPercent: data.progressPercent,
      }

      // 100%면 완료 처리
      if (data.progressPercent === 100 && progress.status !== 'completed') {
        updateData.status = 'completed'
        updateData.completedAt = new Date()
      }

      await progressRef.update(updateData)

      return {
        courseId: data.courseId,
        status: updateData.status || progress.status,
        message: data.progressPercent === 100
          ? '강의를 완료했습니다! 축하합니다 🎉'
          : `진도가 ${data.progressPercent}%로 업데이트되었습니다`,
      }
    } catch (error) {
      if (error instanceof HttpsError) throw error
      console.error('updateProgress error:', error)
      throw new HttpsError('internal', '진도 업데이트 중 오류 발생')
    }
  }
)
