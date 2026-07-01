'use client'

import { useEffect, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { useAuth } from '@/hooks/useAuth'
import { getDocument } from '@/lib/firestore-helpers'
import { getCollectionPath } from '@/lib/firestore-schema'
import { httpsCallable } from 'firebase/functions'
import { functions } from '@/lib/firebase'
import type { CourseWithId, QuizQuestionPublic } from '@/types'

interface QuizState {
  currentQuestion: number
  answers: (number | null)[]
  submitted: boolean
}

interface QuizResult {
  score: number
  passed: boolean
  correctCount: number
  totalCount: number
  message: string
}

export default function QuizPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const { user, loading } = useAuth()
  const courseId = searchParams.get('id')

  const [course, setCourse] = useState<CourseWithId | null>(null)
  const [courseLoading, setCourseLoading] = useState(true)
  const [quizState, setQuizState] = useState<QuizState>({
    currentQuestion: 0,
    answers: [],
    submitted: false,
  })
  const [result, setResult] = useState<QuizResult | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!loading && !user) {
      router.push('/login')
    }
  }, [user, loading, router])

  useEffect(() => {
    if (!loading && user && courseId) {
      loadCourseData()
    }
  }, [loading, user, courseId])

  async function loadCourseData() {
    try {
      setCourseLoading(true)
      setError(null)

      const data = await getDocument<CourseWithId>(
        getCollectionPath.course(courseId!)
      )

      if (!data || !data.quiz || data.quiz.length === 0) {
        setError('퀴즈가 없는 강의입니다')
        return
      }

      setCourse(data)
      setQuizState({
        currentQuestion: 0,
        answers: Array(data.quiz.length).fill(null),
        submitted: false,
      })
    } catch (err) {
      setError(err instanceof Error ? err.message : '강의 로드 실패')
      console.error('loadCourseData error:', err)
    } finally {
      setCourseLoading(false)
    }
  }

  async function handleSubmitQuiz() {
    // 미답변 문제 확인
    if (quizState.answers.includes(null)) {
      setError('모든 문제에 답변해주세요')
      return
    }

    try {
      setSubmitting(true)
      setError(null)

      const submitQuiz = httpsCallable(functions, 'submitQuiz')
      const response = await submitQuiz({
        courseId,
        answers: quizState.answers,
      })

      const quizResult = response.data as QuizResult
      setResult(quizResult)
      setQuizState({ ...quizState, submitted: true })
    } catch (err) {
      setError(err instanceof Error ? err.message : '채점 실패')
      console.error('submitQuiz error:', err)
    } finally {
      setSubmitting(false)
    }
  }

  function handleSelectAnswer(optionIndex: number) {
    const newAnswers = [...quizState.answers]
    newAnswers[quizState.currentQuestion] = optionIndex
    setQuizState({ ...quizState, answers: newAnswers })
  }

  function handleNext() {
    if (quizState.currentQuestion < (course?.quiz?.length || 0) - 1) {
      setQuizState({
        ...quizState,
        currentQuestion: quizState.currentQuestion + 1,
      })
    }
  }

  function handlePrev() {
    if (quizState.currentQuestion > 0) {
      setQuizState({
        ...quizState,
        currentQuestion: quizState.currentQuestion - 1,
      })
    }
  }

  if (loading || courseLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p className="text-gray-600">로딩 중...</p>
      </div>
    )
  }

  if (!user || !course || !course.quiz) {
    return null
  }

  // 결과 화면
  if (result) {
    return (
      <main className="min-h-screen bg-gray-50 p-6">
        <div className="mx-auto max-w-2xl">
          <div className="rounded-lg bg-white p-8 shadow-sm text-center">
            {/* 결과 이모지 */}
            <div className="mb-6 text-6xl">
              {result.passed ? '🎉' : '💪'}
            </div>

            {/* 점수 */}
            <h1 className="mb-4 text-4xl font-bold text-gray-900">
              {result.score}점
            </h1>

            {/* 상태 */}
            <div
              className={`mb-6 inline-block rounded-full px-6 py-2 font-semibold text-white ${
                result.passed ? 'bg-green-600' : 'bg-blue-600'
              }`}
            >
              {result.passed ? '✓ 합격' : '다시 도전'}
            </div>

            {/* 메시지 */}
            <p className="mb-6 text-lg text-gray-700">{result.message}</p>

            {/* 상세 결과 */}
            <div className="mb-8 grid gap-4 sm:grid-cols-2">
              <div className="rounded-lg bg-blue-50 p-4">
                <p className="text-sm text-blue-600">정답 개수</p>
                <p className="text-3xl font-bold text-blue-900">
                  {result.correctCount}/{result.totalCount}
                </p>
              </div>
              <div className="rounded-lg bg-blue-50 p-4">
                <p className="text-sm text-blue-600">합격 기준</p>
                <p className="text-3xl font-bold text-blue-900">60%</p>
              </div>
            </div>

            {/* 무울이 캐릭터 */}
            {result.passed && (
              <div className="mb-6 text-5xl">
                안녕~ 너 정말 잘했어! 🌟
              </div>
            )}

            {/* 버튼 */}
            <div className="flex flex-col gap-3 sm:flex-row sm:justify-center">
              <Link
                href={`/courses/detail?id=${courseId}`}
                className="rounded-lg bg-samdasoo-blue px-6 py-2 font-semibold text-white hover:bg-samdasoo-dark"
              >
                강의로 돌아가기
              </Link>
              {!result.passed && (
                <button
                  onClick={() => {
                    setResult(null)
                    setQuizState({
                      currentQuestion: 0,
                      answers: Array(course.quiz!.length).fill(null),
                      submitted: false,
                    })
                  }}
                  className="rounded-lg bg-blue-600 px-6 py-2 font-semibold text-white hover:bg-blue-700"
                >
                  다시 응시
                </button>
              )}
              <Link
                href="/my"
                className="rounded-lg border-2 border-gray-300 px-6 py-2 font-semibold text-gray-700 hover:bg-gray-50"
              >
                내 학습현황
              </Link>
            </div>
          </div>
        </div>
      </main>
    )
  }

  // 퀴즈 진행 화면
  const quiz = course.quiz
  const currentQ = quiz[quizState.currentQuestion]
  const selectedAnswer = quizState.answers[quizState.currentQuestion]

  return (
    <main className="min-h-screen bg-gray-50 p-6">
      <div className="mx-auto max-w-2xl">
        {/* 헤더 */}
        <div className="mb-8">
          <Link
            href={`/courses/detail?id=${courseId}`}
            className="mb-4 inline-block text-sm text-gray-600 hover:text-gray-900"
          >
            ← 강의로 돌아가기
          </Link>
          <h1 className="text-3xl font-bold text-gray-900">
            {course.title} - 퀴즈
          </h1>
        </div>

        {/* 에러 메시지 */}
        {error && (
          <div className="mb-6 rounded-lg bg-red-100 p-4 text-sm text-red-800">
            {error}
          </div>
        )}

        {/* 진행 상황 */}
        <div className="mb-8 rounded-lg bg-white p-6 shadow-sm">
          <div className="mb-4 flex justify-between text-sm">
            <span className="font-medium text-gray-700">
              문제 {quizState.currentQuestion + 1} / {quiz.length}
            </span>
            <span className="text-gray-600">
              답변: {quizState.answers.filter((a) => a !== null).length} / {quiz.length}
            </span>
          </div>

          {/* 진행률 바 */}
          <div className="h-2 w-full overflow-hidden rounded-full bg-gray-200">
            <div
              className="h-full bg-samdasoo-blue transition-all"
              style={{
                width: `${((quizState.currentQuestion + 1) / quiz.length) * 100}%`,
              }}
            />
          </div>
        </div>

        {/* 문제 */}
        <div className="mb-8 rounded-lg bg-white p-6 shadow-sm">
          {/* 문제 텍스트 */}
          <h2 className="mb-6 text-xl font-semibold text-gray-900">
            {currentQ.question}
          </h2>

          {/* 선택지 */}
          <div className="space-y-3">
            {currentQ.options.map((option, index) => (
              <button
                key={index}
                onClick={() => handleSelectAnswer(index)}
                className={`w-full rounded-lg border-2 p-4 text-left font-medium transition-all ${
                  selectedAnswer === index
                    ? 'border-samdasoo-blue bg-samdasoo-light text-samdasoo-blue'
                    : 'border-gray-200 bg-white text-gray-900 hover:border-gray-300'
                }`}
              >
                <span className="mr-3 inline-flex h-6 w-6 items-center justify-center rounded-full border-2 border-current">
                  {String.fromCharCode(65 + index)}
                </span>
                {option}
              </button>
            ))}
          </div>
        </div>

        {/* 네비게이션 및 제출 */}
        <div className="flex gap-4">
          <button
            onClick={handlePrev}
            disabled={quizState.currentQuestion === 0}
            className="rounded-lg border-2 border-gray-300 px-6 py-2 font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-50"
          >
            ← 이전
          </button>

          {quizState.currentQuestion < quiz.length - 1 ? (
            <button
              onClick={handleNext}
              disabled={selectedAnswer === null}
              className="flex-1 rounded-lg bg-gray-600 px-6 py-2 font-semibold text-white hover:bg-gray-700 disabled:opacity-50"
            >
              다음 →
            </button>
          ) : (
            <button
              onClick={handleSubmitQuiz}
              disabled={submitting || quizState.answers.includes(null)}
              className="flex-1 rounded-lg bg-samdasoo-blue px-6 py-2 font-semibold text-white hover:bg-samdasoo-dark disabled:opacity-50"
            >
              {submitting ? '채점 중...' : '제출'}
            </button>
          )}
        </div>

        {/* 문제 네비게이션 */}
        <div className="mt-8">
          <p className="mb-3 text-sm font-medium text-gray-700">빠른 이동</p>
          <div className="flex flex-wrap gap-2">
            {quiz.map((_, index) => (
              <button
                key={index}
                onClick={() =>
                  setQuizState({ ...quizState, currentQuestion: index })
                }
                className={`h-10 w-10 rounded-lg font-medium transition-all ${
                  quizState.currentQuestion === index
                    ? 'bg-samdasoo-blue text-white'
                    : quizState.answers[index] !== null
                      ? 'bg-green-100 text-green-800'
                      : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                }`}
              >
                {index + 1}
              </button>
            ))}
          </div>
        </div>

        {/* 팁 */}
        <div className="mt-8 rounded-lg bg-blue-50 p-4 text-sm text-blue-800">
          <p className="font-semibold mb-2">💡 팁</p>
          <ul className="list-inside list-disc space-y-1">
            <li>60% 이상의 점수가 필요합니다</li>
            <li>모든 문제에 답변해야 제출할 수 있습니다</li>
            <li>무제한으로 재응시할 수 있습니다</li>
          </ul>
        </div>
      </div>
    </main>
  )
}
