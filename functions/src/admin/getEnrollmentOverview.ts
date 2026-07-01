/**
 * getEnrollmentOverview - 이수 현황 집계 조회 (관리자 only)
 * Callable Function
 *
 * 강의별 이수율, 사용자별 이수 현황 반환
 */

import { onCall, HttpsError } from 'firebase-functions/v2/https'
import { getFirestore } from 'firebase-admin/firestore'
import { COLLECTIONS, getCollectionPath } from '../utils/firestore'

interface EnrollmentOverviewResponse {
  courseStats: Array<{
    courseId: string
    courseTitle: string
    totalEnrolled: number
    completed: number
    inProgress: number
    notStarted: number
    completionRate: number
  }>
  userStats: Array<{
    uid: string
    email: string
    name: string
    department: string
    totalCourses: number
    completedCourses: number
    completionRate: number
  }>
  summary: {
    totalUsers: number
    totalCourses: number
    averageCompletionRate: number
  }
}

export const getEnrollmentOverview = onCall(
  async (request): Promise<EnrollmentOverviewResponse> => {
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
        throw new HttpsError(
          'permission-denied',
          '관리자만 이수 현황을 조회할 수 있습니다'
        )
      }
    } catch (error) {
      if (error instanceof HttpsError) throw error
      throw new HttpsError('internal', '권한 확인 중 오류 발생')
    }

    try {
      // 3. 모든 사용자 조회
      const usersSnapshot = await db
        .collection(COLLECTIONS.USERS)
        .get()

      const users = usersSnapshot.docs.map((doc) => ({
        uid: doc.id,
        ...doc.data(),
      }))

      // 4. 모든 강의 조회
      const coursesSnapshot = await db
        .collection(COLLECTIONS.COURSES)
        .get()

      const courses = coursesSnapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }))

      // 5. 강의별 이수 통계 계산
      const courseStats: EnrollmentOverviewResponse['courseStats'] = []

      for (const course of courses) {
        let totalEnrolled = 0
        let completed = 0
        let inProgress = 0

        // 모든 사용자의 진도 확인
        for (const user of users) {
          const progressPath = getCollectionPath.userProgressDocument(
            user.uid,
            course.id
          )
          const progressDoc = await db.doc(progressPath).get()

          if (progressDoc.exists) {
            totalEnrolled++
            const progress = progressDoc.data()
            if (progress.status === 'completed') {
              completed++
            } else if (progress.status === 'in_progress') {
              inProgress++
            }
          }
        }

        const completionRate =
          totalEnrolled > 0 ? Math.round((completed / totalEnrolled) * 100) : 0

        courseStats.push({
          courseId: course.id,
          courseTitle: course.title,
          totalEnrolled,
          completed,
          inProgress,
          notStarted: totalEnrolled - completed - inProgress,
          completionRate,
        })
      }

      // 6. 사용자별 이수 현황 계산
      const userStats: EnrollmentOverviewResponse['userStats'] = []

      for (const user of users) {
        // 학습자만 통계에 포함
        if (user.role !== 'learner') continue

        let totalCourses = 0
        let completedCourses = 0

        // 사용자의 모든 진도 확인
        for (const course of courses) {
          const progressPath = getCollectionPath.userProgressDocument(
            user.uid,
            course.id
          )
          const progressDoc = await db.doc(progressPath).get()

          if (progressDoc.exists) {
            totalCourses++
            const progress = progressDoc.data()
            if (progress.status === 'completed') {
              completedCourses++
            }
          }
        }

        const completionRate =
          totalCourses > 0 ? Math.round((completedCourses / totalCourses) * 100) : 0

        userStats.push({
          uid: user.uid,
          email: user.email,
          name: user.name,
          department: user.department,
          totalCourses,
          completedCourses,
          completionRate,
        })
      }

      // 7. 전체 통계
      const averageCompletionRate =
        userStats.length > 0
          ? Math.round(
              userStats.reduce((sum, u) => sum + u.completionRate, 0) /
                userStats.length
            )
          : 0

      return {
        courseStats: courseStats.sort((a, b) => b.completionRate - a.completionRate),
        userStats: userStats.sort((a, b) => b.completionRate - a.completionRate),
        summary: {
          totalUsers: userStats.length,
          totalCourses: courses.length,
          averageCompletionRate,
        },
      }
    } catch (error) {
      if (error instanceof HttpsError) throw error
      console.error('getEnrollmentOverview error:', error)
      throw new HttpsError('internal', '이수 현황 조회 중 오류 발생')
    }
  }
)
