'use client'

import { useEffect, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { useAuth } from '@/hooks/useAuth'
import { getDocument } from '@/lib/firestore-helpers'
import { getCollectionPath } from '@/lib/firestore-schema'
import { httpsCallable } from 'firebase/functions'
import { functions } from '@/lib/firebase'
import type { CourseWithId, Progress } from '@/types'

export default function CourseDetailPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const { user, loading } = useAuth()
  const courseId = searchParams.get('id')

  const [course, setCourse] = useState<CourseWithId | null>(null)
  const [progress, setProgress] = useState<Progress | null>(null)
  const [courseLoading, setCourseLoading] = useState(true)
  const [progressLoading, setProgressLoading] = useState(false)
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

      // 강의 정보 조회
      const courseData = await getDocument<CourseWithId>(
        getCollectionPath.course(courseId!)
      )

      if (!courseData) {
        setError('강의를 찾을 수 없습니다')
        return
      }

      setCourse(courseData)

      // 진도 정보 조회
      const progressData = await getDocument<Progress>(
        getCollectionPath.userProgressDocument(user!.uid, courseId!)
      )

      setProgress(progressData)
    } catch (err) {
      setError(err instanceof Error ? err.message : '데이터 로드 실패')
      console.error('loadCourseData error:', err)
    } finally {
      setCourseLoading(false)
    }
  }

  async function handleStartCourse() {
    try {
      setProgressLoading(true)
      const startCourse = httpsCallable(functions, 'startCourse')
      await startCourse({ courseId })
      // 진도 다시 로드
      await loadCourseData()
    } catch (err) {
      setError(err instanceof Error ? err.message : '수강 시작 실패')
    } finally {
      setProgressLoading(false)
    }
  }

  async function handleCompleteCourse() {
    try {
      setProgressLoading(true)
      const updateProgress = httpsCallable(functions, 'updateProgress')
      await updateProgress({ courseId, progressPercent: 100 })
      // 진도 다시 로드
      await loadCourseData()
    } catch (err) {
      setError(err instanceof Error ? err.message : '완료 처리 실패')
    } finally {
      setProgressLoading(false)
    }
  }

  if (loading || courseLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p className="text-gray-600">로딩 중...</p>
      </div>
    )
  }

  if (!user || !course) {
    return null
  }

  const isStarted = !!progress
  const isCompleted = progress?.status === 'completed'

  return (
    <main className="min-h-screen bg-gray-50 p-6">
      <div className="mx-auto max-w-4xl">
        {/* 헤더 */}
        <div className="mb-8">
          <Link href="/courses" className="mb-4 inline-block text-sm text-gray-600 hover:text-gray-900">
            ← 강의 목록
          </Link>
        </div>

        {/* 에러 메시지 */}
        {error && (
          <div className="mb-6 rounded-lg bg-red-100 p-4 text-sm text-red-800">
            {error}
          </div>
        )}

        {/* 메인 콘텐츠 */}
        <div className="grid gap-6 lg:grid-cols-3">
          {/* 콘텐츠 영역 */}
          <div className="lg:col-span-2">
            {/* 강의 정보 */}
            <div className="mb-6 rounded-lg bg-white p-6 shadow-sm">
              <div className="mb-4 flex items-start justify-between">
                <div>
                  <h1 className="mb-2 text-3xl font-bold text-gray-900">
                    {course.title}
                  </h1>
                  <p className="mb-4 text-gray-600">{course.description}</p>
                </div>
                {course.isRequired && (
                  <div className="rounded-lg bg-red-100 px-3 py-1 text-sm font-semibold text-red-800">
                    필수
                  </div>
                )}
              </div>

              {/* 메타 정보 */}
              <div className="flex flex-wrap gap-4 border-t border-gray-200 pt-4 text-sm text-gray-600">
                <div>
                  {course.category === 'company' && '📍 회사소개'}
                  {course.category === 'legal' && '⚖️ 법정의무'}
                  {course.category === 'job' && '💼 직무'}
                  {course.category === 'safety' && '🦺 안전보건'}
                </div>
                {course.durationMin && (
                  <div>⏱ {course.durationMin}분</div>
                )}
                {course.quiz && (
                  <div>📝 퀴즈 {course.quiz.length}문항</div>
                )}
              </div>
            </div>

            {/* 콘텐츠 영역 */}
            <div className="mb-6 rounded-lg bg-white p-6 shadow-sm">
              <h2 className="mb-4 text-xl font-semibold text-gray-900">학습 내용</h2>

              {isStarted ? (
                <>
                  {/* 진행 상황 표시 */}
                  {progress && (
                    <div className="mb-6">
                      <div className="mb-2 flex justify-between">
                        <span className="text-sm font-medium text-gray-700">
                          진행률
                        </span>
                        <span className="text-sm font-bold text-samdasoo-blue">
                          {progress.progressPercent}%
                        </span>
                      </div>
                      <div className="h-2 w-full overflow-hidden rounded-full bg-gray-200">
                        <div
                          className="h-full bg-samdasoo-blue transition-all duration-300"
                          style={{ width: `${progress.progressPercent}%` }}
                        />
                      </div>
                    </div>
                  )}

                  {/* 콘텐츠 렌더링 */}
                  {course.contentType === 'video' ? (
                    <div className="mb-6 aspect-video overflow-hidden rounded-lg bg-gray-900">
                      {course.contentUrl.includes('youtube.com') ||
                      course.contentUrl.includes('youtu.be') ? (
                        <iframe
                          width="100%"
                          height="100%"
                          src={course.contentUrl.replace(
                            /watch\?v=/,
                            'embed/'
                          )}
                          title={course.title}
                          frameBorder="0"
                          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                          allowFullScreen
                        />
                      ) : (
                        <video
                          width="100%"
                          height="100%"
                          controls
                          src={course.contentUrl}
                        />
                      )}
                    </div>
                  ) : (
                    <div className="mb-6 rounded-lg bg-gray-50 p-6">
                      <p className="mb-4 text-gray-700 whitespace-pre-wrap">
                        {course.contentUrl}
                      </p>
                      <a
                        href={course.contentUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-samdasoo-blue hover:underline"
                      >
                        문서 보기 →
                      </a>
                    </div>
                  )}

                  {/* 완료 버튼 */}
                  {!isCompleted && (
                    <button
                      onClick={handleCompleteCourse}
                      disabled={progressLoading}
                      className="w-full rounded-lg bg-green-600 px-4 py-3 font-semibold text-white hover:bg-green-700 disabled:opacity-50"
                    >
                      {progressLoading ? '처리 중...' : '✓ 강의 완료'}
                    </button>
                  )}

                  {/* 이미 완료한 경우 */}
                  {isCompleted && (
                    <div className="rounded-lg bg-green-50 p-4 text-center">
                      <p className="text-lg font-bold text-green-700">
                        ✓ 강의 완료!
                      </p>
                      <p className="text-sm text-green-600">
                        축하합니다! 이 강의를 완료했습니다.
                      </p>
                    </div>
                  )}
                </>
              ) : (
                <div className="text-center">
                  <div className="mb-4 text-5xl">📚</div>
                  <p className="mb-6 text-gray-600">
                    강의를 수강하려면 아래의 &quot;수강 시작&quot; 버튼을 클릭하세요.
                  </p>
                  <button
                    onClick={handleStartCourse}
                    disabled={progressLoading}
                    className="inline-flex rounded-lg bg-samdasoo-blue px-8 py-3 font-semibold text-white hover:bg-samdasoo-dark disabled:opacity-50"
                  >
                    {progressLoading ? '시작 중...' : '▶ 수강 시작'}
                  </button>
                </div>
              )}
            </div>

            {/* 퀴즈 섹션 */}
            {course.quiz && course.quiz.length > 0 && isStarted && (
              <div className="rounded-lg bg-white p-6 shadow-sm">
                <h2 className="mb-4 text-xl font-semibold text-gray-900">
                  퀴즈
                </h2>
                <p className="mb-4 text-gray-600">
                  학습을 완료한 후 퀴즈에 응시하세요.
                </p>
                <Link
                  href={`/courses/quiz?id=${courseId}`}
                  className="inline-flex rounded-lg bg-blue-600 px-6 py-2 font-semibold text-white hover:bg-blue-700"
                >
                  퀴즈 응시 →
                </Link>
              </div>
            )}
          </div>

          {/* 사이드바 */}
          <div className="lg:col-span-1">
            {/* 강의 정보 카드 */}
            <div className="rounded-lg bg-white p-6 shadow-sm">
              <h3 className="mb-4 font-semibold text-gray-900">학습 현황</h3>

              <div className="space-y-4">
                <div>
                  <p className="text-xs font-medium text-gray-600 uppercase">
                    상태
                  </p>
                  <p className="mt-1 text-lg font-bold">
                    {isCompleted ? (
                      <span className="text-green-600">✓ 완료</span>
                    ) : isStarted ? (
                      <span className="text-blue-600">◐ 진행 중</span>
                    ) : (
                      <span className="text-gray-600">○ 미시작</span>
                    )}
                  </p>
                </div>

                {progress && (
                  <>
                    <div>
                      <p className="text-xs font-medium text-gray-600 uppercase">
                        진행률
                      </p>
                      <p className="mt-1 text-lg font-bold text-samdasoo-blue">
                        {progress.progressPercent}%
                      </p>
                    </div>

                    <div>
                      <p className="text-xs font-medium text-gray-600 uppercase">
                        시작일
                      </p>
                      <p className="mt-1 text-sm text-gray-700">
                        {new Date(progress.startedAt).toLocaleDateString('ko-KR')}
                      </p>
                    </div>

                    {progress.completedAt && (
                      <div>
                        <p className="text-xs font-medium text-gray-600 uppercase">
                          완료일
                        </p>
                        <p className="mt-1 text-sm text-gray-700">
                          {new Date(progress.completedAt).toLocaleDateString(
                            'ko-KR'
                          )}
                        </p>
                      </div>
                    )}
                  </>
                )}
              </div>

              {/* CTA */}
              <Link
                href="/my"
                className="mt-6 block w-full text-center rounded-lg bg-gray-100 px-4 py-2 font-semibold text-gray-900 hover:bg-gray-200"
              >
                내 학습현황
              </Link>
            </div>
          </div>
        </div>
      </div>
    </main>
  )
}
