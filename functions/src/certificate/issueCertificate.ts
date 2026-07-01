/**
 * issueCertificate - 이수증 데이터 발급 (Optional)
 * Callable Function
 *
 * 이수 완료한 강의에 대해 이수증 정보 반환
 */

import { onCall, HttpsError } from 'firebase-functions/v2/https'
import { getFirestore } from 'firebase-admin/firestore'
import { COLLECTIONS, getCollectionPath } from '../utils/firestore'

interface IssueCertificateInput {
  courseId: string
}

interface IssueCertificateResponse {
  courseId: string
  certificateId: string
  userName: string
  courseTitle: string
  completedAt: string
  certificateData: {
    id: string
    recipientName: string
    courseName: string
    completionDate: string
    issueDate: string
    certificateNumber: string
  }
}

export const issueCertificate = onCall(
  async (request): Promise<IssueCertificateResponse> => {
    // 1. 인증 확인
    if (!request.auth) {
      throw new HttpsError('unauthenticated', '로그인이 필요합니다')
    }

    const uid = request.auth.uid
    const db = getFirestore()
    const data: IssueCertificateInput = request.data

    // 2. 입력 데이터 검증
    if (!data.courseId || typeof data.courseId !== 'string') {
      throw new HttpsError('invalid-argument', '강의 ID가 필요합니다')
    }

    // 3. 사용자 정보 조회
    let userName = ''
    try {
      const userRef = db.doc(getCollectionPath.user(uid))
      const userSnap = await userRef.get()

      if (!userSnap.exists) {
        throw new HttpsError('not-found', '사용자 정보를 찾을 수 없습니다')
      }

      userName = userSnap.data()?.name || '사용자'
    } catch (error) {
      if (error instanceof HttpsError) throw error
      throw new HttpsError('internal', '사용자 조회 중 오류 발생')
    }

    // 4. 강의 정보 조회
    let courseTitle = ''
    try {
      const courseRef = db.collection(COLLECTIONS.COURSES).doc(data.courseId)
      const courseSnap = await courseRef.get()

      if (!courseSnap.exists) {
        throw new HttpsError('not-found', '해당 강의를 찾을 수 없습니다')
      }

      courseTitle = courseSnap.data()?.title || '강의'
    } catch (error) {
      if (error instanceof HttpsError) throw error
      throw new HttpsError('internal', '강의 조회 중 오류 발생')
    }

    // 5. Progress 확인 (이수 완료 여부)
    let completedAt = ''
    try {
      const progressRef = db.doc(
        getCollectionPath.userProgressDocument(uid, data.courseId)
      )
      const progressSnap = await progressRef.get()

      if (!progressSnap.exists) {
        throw new HttpsError('not-found', '진도를 찾을 수 없습니다')
      }

      const progress = progressSnap.data()
      if (progress?.status !== 'completed') {
        throw new HttpsError(
          'invalid-argument',
          '이수 완료하지 않은 강의입니다'
        )
      }

      completedAt = progress.completedAt?.toDate?.()?.toISOString() || new Date().toISOString()
    } catch (error) {
      if (error instanceof HttpsError) throw error
      throw new HttpsError('internal', '진도 조회 중 오류 발생')
    }

    // 6. 이수증 번호 생성
    const certificateNumber = `CERT-${Date.now()}-${uid.substring(0, 6).toUpperCase()}`
    const certificateId = `cert-${uid}-${data.courseId}`

    return {
      courseId: data.courseId,
      certificateId,
      userName,
      courseTitle,
      completedAt,
      certificateData: {
        id: certificateId,
        recipientName: userName,
        courseName: courseTitle,
        completionDate: new Date(completedAt).toLocaleDateString('ko-KR'),
        issueDate: new Date().toLocaleDateString('ko-KR'),
        certificateNumber,
      },
    }
  }
)
