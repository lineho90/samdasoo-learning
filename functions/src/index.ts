/**
 * Firebase Functions Entry Point
 * v2 API 사용 (asia-northeast3 리전)
 */

import { setGlobalOptions } from 'firebase-functions/v2'

// 모든 함수에 리전 설정
setGlobalOptions({ region: 'asia-northeast3' })

/**
 * Course 관련 함수
 */
export { createCourse } from './course/createCourse'
export { updateCourse } from './course/updateCourse'
export { deleteCourse } from './course/deleteCourse'

/**
 * Progress 관련 함수
 */
export { startCourse } from './progress/startCourse'
export { updateProgress } from './progress/updateProgress'

/**
 * Quiz 관련 함수
 */
export { submitQuiz } from './quiz/submitQuiz'

/**
 * Admin 관련 함수
 */
export { getEnrollmentOverview } from './admin/getEnrollmentOverview'

/**
 * Certificate 관련 함수 (Optional)
 */
export { issueCertificate } from './certificate/issueCertificate'

/**
 * Notice 관련 함수 (Optional)
 */
// export { createNotice } from './notice/createNotice'
// export { updateNotice } from './notice/updateNotice'
// export { deleteNotice } from './notice/deleteNotice'

/**
 * Health Check (개발용)
 */
import { onCall } from 'firebase-functions/v2/https'

export const healthCheck = onCall(async () => {
  return { status: 'ok', timestamp: new Date().toISOString() }
})
