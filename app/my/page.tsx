'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { useAuth } from '@/hooks/useAuth'
import { queryCollection, getDocument } from '@/lib/firestore-helpers'
import { getCollectionPath } from '@/lib/firestore-schema'
import { where } from 'firebase/firestore'
import type { Progress, CourseWithId } from '@/types'

interface CourseProgress {
  course: CourseWithId
  progress: Progress
}

export default function MyProgressPage() {
  const router = useRouter()
  const { user, loading } = useAuth()
  const [courseProgress, setCourseProgress] = useState<CourseProgress[]>([])
  const [dataLoading, setDataLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!loading && !user) {
      router.push('/login')
    }
  }, [user, loading, router])

  useEffect(() => {
    if (!loading && user) {
      loadProgressData()
    }
  }, [loading, user])

  async function loadProgressData() {
    try {
      setError(null)

      // 사용자의 모든 진도 조회
      const progressList = await queryCollection<Progress>(
        getCollectionPath.userProgress(user!.uid),
        []
      )

      if (progressList.length === 0) {
        setCourseProgress([])
        return
      }

      // 각 강의의 상세 정보 조회
      const results: CourseProgress[] = []
      for (const progress of progressList) {
        const course = await getDocument<CourseWithId>(
          getCollectionPath.course(progress.courseId)
        )
        if (course) {
          results.push({ course, progress })
        }
      }

      // 진행 상태순 정렬 (완료, 진행 중, 미시작)
      results.sort((a, b) => {
        const statusOrder = { completed: 0, in_progress: 1, not_started: 2 }
        return statusOrder[a.progress.status] - statusOrder[b.progress.status]
      })

      setCourseProgress(results)
    } catch (err) {
      setError(err instanceof Error ? err.message : '데이터 로드 실패')
      console.error('loadProgressData error:', err)
    } finally {
      setDataLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p className="text-gray-600">로딩 중...</p>
      </div>
    )
  }

  if (!user) {
    return null
  }

  const completed = courseProgress.filter(
    (cp) => cp.progress.status === 'completed'
  ).length
  const inProgress = courseProgress.filter(
    (cp) => cp.progress.status === 'in_progress'
  ).length
  const notStarted = courseProgress.filter(
    (cp) => cp.progress.status !== 'completed' && cp.progress.status !== 'in_progress'
  ).length
  const completionRate = courseProgress.length > 0
    ? Math.round((completed / courseProgress.length) * 100)
    : 0

  return (
    <main className="min-h-screen bg-gray-50 p-6">
      <div className="mx-auto max-w-6xl">
        {/* 헤더 */}
        <div className="mb-8">
          <Link href="/courses" className="mb-4 inline-block text-sm text-gray-600 hover:text-gray-900">
            ← 강의 목록
          </Link>
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">
                내 학습현황
              </h1>
              <p className="text-gray-600">
                {user.name}님의 강의 수강 현황입니다
              </p>
            </div>
          </div>
        </div>

        {/* 에러 메시지 */}
        {error && (
          <div className="mb-6 rounded-lg bg-red-100 p-4 text-sm text-red-800">
            {error}
          </div>
        )}

        {/* 통계 */}
        <div className="mb-8 grid gap-4 sm:grid-cols-4">
          <div className="card p-6">
            <p className="text-sm text-gray-600">전체 강의</p>
            <p className="mt-2 text-3xl font-bold text-gray-900">
              {courseProgress.length}
            </p>
          </div>
          <div className="card p-6">
            <p className="text-sm text-gray-600">이수 완료</p>
            <p className="mt-2 text-3xl font-bold text-green-600">{completed}</p>
          </div>
          <div className="card p-6">
            <p className="text-sm text-gray-600">진행 중</p>
            <p className="mt-2 text-3xl font-bold text-blue-600">{inProgress}</p>
          </div>
          <div className="card p-6">
            <p className="text-sm text-gray-600">이수율</p>
            <p className="mt-2 text-3xl font-bold text-samdasoo-blue">
              {completionRate}%
            </p>
          </div>
        </div>

        {/* 진행률 바 */}
        <div className="mb-8 rounded-lg bg-white p-6 shadow-sm">
          <div className="mb-3 flex justify-between">
            <h2 className="font-semibold text-gray-900">전체 진행률</h2>
            <span className="font-bold text-samdasoo-blue">{completionRate}%</span>
          </div>
          <div className="h-4 w-full overflow-hidden rounded-full bg-gray-200">
            <div
              className="h-full bg-gradient-to-r from-samdasoo-blue to-blue-600 transition-all duration-500"
              style={{ width: `${completionRate}%` }}
            />
          </div>
        </div>

        {/* 강의 목록 */}
        {dataLoading ? (
          <div className="text-center text-gray-600">로딩 중...</div>
        ) : courseProgress.length === 0 ? (
          <div className="rounded-lg bg-white p-12 text-center shadow-sm">
            <div className="mb-4 text-5xl">📚</div>
            <p className="mb-6 text-gray-600">
              아직 수강한 강의가 없습니다.
            </p>
            <Link
              href="/courses"
              className="inline-flex rounded-lg bg-samdasoo-blue px-6 py-2 font-semibold text-white hover:bg-samdasoo-dark"
            >
              강의 보기
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {/* 탭 형식의 필터 */}
            <div className="flex gap-2 border-b border-gray-200">
              <button className="border-b-2 border-samdasoo-blue px-4 py-2 font-semibold text-samdasoo-blue">
                전체 ({courseProgress.length})
              </button>
            </div>

            {/* 강의 카드 */}
            {courseProgress.map(({ course, progress }) => (
              <div
                key={course.id}
                className="card flex flex-col gap-4 p-6 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex-1">
                  <div className="mb-2 flex items-start gap-2">
                    <div className="text-2xl">
                      {progress.status === 'completed' && '✓'}
                      {progress.status === 'in_progress' && '◐'}
                      {!['completed', 'in_progress'].includes(progress.status) && '○'}
                    </div>
                    <div className="flex-1">
                      <h3 className="font-semibold text-gray-900">
                        {course.title}
                      </h3>
                      <p className="text-sm text-gray-600">
                        {course.description.substring(0, 60)}...
                      </p>
                    </div>
                  </div>

                  {/* 진행률 */}
                  <div className="mb-2 flex items-center gap-2">
                    <div className="h-2 flex-1 overflow-hidden rounded-full bg-gray-200">
                      <div
                        className="h-full bg-samdasoo-blue transition-all"
                        style={{ width: `${progress.progressPercent}%` }}
                      />
                    </div>
                    <span className="text-sm font-medium text-gray-600">
                      {progress.progressPercent}%
                    </span>
                  </div>

                  {/* 상태 배지 */}
                  <div className="flex flex-wrap gap-2">
                    <span
                      className={`inline-flex rounded-full px-3 py-1 text-xs font-medium ${
                        progress.status === 'completed'
                          ? 'bg-green-100 text-green-800'
                          : 'bg-blue-100 text-blue-800'
                      }`}
                    >
                      {progress.status === 'completed' ? '✓ 이수 완료' : '◐ 진행 중'}
                    </span>

                    {progress.quizScore !== null && (
                      <span className="inline-flex rounded-full bg-purple-100 px-3 py-1 text-xs font-medium text-purple-800">
                        📝 퀴즈: {progress.quizScore}점
                      </span>
                    )}

                    {course.isRequired && (
                      <span className="inline-flex rounded-full bg-red-100 px-3 py-1 text-xs font-medium text-red-800">
                        필수
                      </span>
                    )}
                  </div>
                </div>

                {/* CTA 버튼 */}
                <div className="flex gap-2 sm:flex-col">
                  <Link
                    href={`/courses/detail?id=${course.id}`}
                    className="rounded-lg bg-samdasoo-blue px-4 py-2 text-sm font-semibold text-white hover:bg-samdasoo-dark transition-colors whitespace-nowrap"
                  >
                    {progress.status === 'completed' ? '다시 보기' : '계속'}
                  </Link>

                  {course.quiz && progress.status === 'completed' && (
                    <Link
                      href={`/courses/quiz?id=${course.id}`}
                      className="rounded-lg bg-purple-600 px-4 py-2 text-sm font-semibold text-white hover:bg-purple-700 transition-colors whitespace-nowrap"
                    >
                      퀴즈
                    </Link>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* 팁 */}
        {courseProgress.length > 0 && completionRate < 100 && (
          <div className="mt-8 rounded-lg bg-blue-50 p-4 text-sm text-blue-800">
            <p className="font-semibold mb-2">💡 학습 팁</p>
            <ul className="list-inside list-disc space-y-1">
              <li>
                필수 강의를 먼저 완료하세요 (
                {courseProgress.filter((cp) => cp.course.isRequired).length}개)
              </li>
              <li>각 강의의 내용을 완료한 후 "강의 완료" 버튼을 클릭하세요</li>
              <li>
                퀴즈가 있는 강의는 60% 이상의 점수가 필요합니다
              </li>
            </ul>
          </div>
        )}
      </div>
    </main>
  )
}
