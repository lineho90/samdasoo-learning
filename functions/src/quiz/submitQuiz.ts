/**
 * submitQuiz - 퀴즈 채점 (서버 채점, 정답 보호)
 * Callable Function
 *
 * 중요: 정답(answerIndex)은 서버에서만 보관
 * 클라이언트는 사용자 답안만 전송
 */

import { onCall, HttpsError } from 'firebase-functions/v2/https'
import { getFirestore } from 'firebase-admin/firestore'
import { COLLECTIONS, getCollectionPath } from '../utils/firestore'
import { QUIZ_POLICY } from '../types/quiz'

interface SubmitQuizInput {
  courseId: string
  answers: number[]  // 사용자가 선택한 옵션 인덱스 배열
}

interface SubmitQuizResponse {
  courseId: string
  score: number  // 0-100
  passed: boolean
  correctCount: number
  totalCount: number
  message: string
}

interface QuizQuestion {
  id: string
  question: string
  options: string[]
  answerIndex: number  // 서버에서만 알고 있음
}

export const submitQuiz = onCall(
  async (request): Promise<SubmitQuizResponse> => {
    // 1. 인증 확인
    if (!request.auth) {
      throw new HttpsError('unauthenticated', '로그인이 필요합니다')
    }

    const uid = request.auth.uid
    const db = getFirestore()
    const data: SubmitQuizInput = request.data

    // 2. 입력 데이터 검증
    if (!data.courseId || typeof data.courseId !== 'string') {
      throw new HttpsError('invalid-argument', '강의 ID가 필요합니다')
    }

    if (
      !Array.isArray(data.answers) ||
      !data.answers.every((a) => typeof a === 'number')
    ) {
      throw new HttpsError('invalid-argument', '답안 형식이 올바르지 않습니다')
    }

    // 3. 강의 및 퀴즈 데이터 조회
    let quiz: QuizQuestion[] | null = null
    try {
      const courseRef = db.collection(COLLECTIONS.COURSES).doc(data.courseId)
      const courseSnap = await courseRef.get()

      if (!courseSnap.exists) {
        throw new HttpsError('not-found', '해당 강의를 찾을 수 없습니다')
      }

      const courseData = courseSnap.data()
      quiz = courseData?.quiz || null

      if (!quiz || quiz.length === 0) {
        throw new HttpsError('invalid-argument', '퀴즈가 없는 강의입니다')
      }
    } catch (error) {
      if (error instanceof HttpsError) throw error
      throw new HttpsError('internal', '강의 조회 중 오류 발생')
    }

    // 4. 답안 수 확인
    if (data.answers.length !== quiz.length) {
      throw new HttpsError(
        'invalid-argument',
        `답안 개수가 맞지 않습니다 (기대: ${quiz.length}, 받음: ${data.answers.length})`
      )
    }

    // 5. 채점
    let correctCount = 0
    for (let i = 0; i < quiz.length; i++) {
      if (data.answers[i] === quiz[i].answerIndex) {
        correctCount++
      }
    }

    const score = Math.round((correctCount / quiz.length) * 100)
    const passed = score >= QUIZ_POLICY.PASSING_SCORE

    // 6. Progress 업데이트
    try {
      const progressPath = getCollectionPath.userProgressDocument(uid, data.courseId)
      const progressRef = db.doc(progressPath)

      await progressRef.update({
        quizScore: score,
        // 퀴즈 합격 시에만 완료 처리
        ...(passed && {
          status: 'completed',
          progressPercent: 100,
          completedAt: new Date(),
        }),
      })
    } catch (error) {
      console.error('submitQuiz - progress update error:', error)
      throw new HttpsError('internal', '채점 결과 저장 중 오류 발생')
    }

    // 7. 결과 반환
    let message = ''
    if (passed) {
      message = `축하합니다! 퀴즈에 합격했습니다 🎉 (${score}점)`
    } else {
      message = `아쉽습니다. 합격점수(${QUIZ_POLICY.PASSING_SCORE}점)에 도달하지 못했습니다. 다시 시도해주세요.`
    }

    return {
      courseId: data.courseId,
      score,
      passed,
      correctCount,
      totalCount: quiz.length,
      message,
    }
  }
)
