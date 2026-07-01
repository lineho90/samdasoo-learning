'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { useAuth } from '@/hooks/useAuth'
import { httpsCallable } from 'firebase/functions'
import { functions } from '@/lib/firebase'

interface CourseStatItem {
  courseId: string
  courseTitle: string
  totalEnrolled: number
  completed: number
  inProgress: number
  notStarted: number
  completionRate: number
}

interface UserStatItem {
  uid: string
  email: string
  name: string
  department: string
  totalCourses: number
  completedCourses: number
  completionRate: number
}

interface EnrollmentData {
  courseStats: CourseStatItem[]
  userStats: UserStatItem[]
  summary: {
    totalUsers: number
    totalCourses: number
    averageCompletionRate: number
  }
}

type TabType = 'courses' | 'users'

export default function AdminProgressPage() {
  const router = useRouter()
  const { user, loading } = useAuth()
  const [data, setData] = useState<EnrollmentData | null>(null)
  const [dataLoading, setDataLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [tab, setTab] = useState<TabType>('courses')
  const [redirecting, setRedirecting] = useState(false)

  // 권한 확인
  useEffect(() => {
    if (!loading && (!user || user.role !== 'admin')) {
      setRedirecting(true)
      router.push('/login')
    }
  }, [user, loading, router])

  // 데이터 로드
  useEffect(() => {
    if (!loading && user && user.role === 'admin') {
      loadEnrollmentData()
    }
  }, [loading, user])

  async function loadEnrollmentData() {
    try {
      setError(null)
      setDataLoading(true)

      const getEnrollmentOverview = httpsCallable(functions, 'getEnrollmentOverview')
      const result = await getEnrollmentOverview({})

      setData(result.data as EnrollmentData)
    } catch (err) {
      setError(err instanceof Error ? err.message : '데이터 로드 실패')
      console.error('loadEnrollmentData error:', err)
    } finally {
      setDataLoading(false)
    }
  }

  if (loading || redirecting) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p className="text-gray-600">로딩 중...</p>
      </div>
    )
  }

  if (!user || user.role !== 'admin') {
    return null
  }

  return (
    <main className="min-h-screen bg-gray-50 p-6">
      <div className="mx-auto max-w-6xl">
        {/* 헤더 */}
        <div className="mb-8">
          <Link href="/admin" className="mb-4 inline-block text-sm text-gray-600 hover:text-gray-900">
            ← 관리자 대시보드
          </Link>
          <h1 className="text-3xl font-bold text-gray-900">이수 현황</h1>
        </div>

        {/* 에러 메시지 */}
        {error && (
          <div className="mb-6 rounded-lg bg-red-100 p-4 text-sm text-red-800">
            {error}
          </div>
        )}

        {dataLoading ? (
          <div className="text-center text-gray-600">로딩 중...</div>
        ) : data ? (
          <>
            {/* 통계 */}
            <div className="mb-8 grid gap-4 sm:grid-cols-3">
              <div className="card p-6">
                <p className="text-sm text-gray-600">전체 임직원</p>
                <p className="mt-2 text-3xl font-bold text-gray-900">
                  {data.summary.totalUsers}
                </p>
              </div>
              <div className="card p-6">
                <p className="text-sm text-gray-600">전체 강의</p>
                <p className="mt-2 text-3xl font-bold text-gray-900">
                  {data.summary.totalCourses}
                </p>
              </div>
              <div className="card p-6">
                <p className="text-sm text-gray-600">평균 이수율</p>
                <p className="mt-2 text-3xl font-bold text-samdasoo-blue">
                  {data.summary.averageCompletionRate}%
                </p>
              </div>
            </div>

            {/* 탭 */}
            <div className="mb-8 flex gap-4 border-b border-gray-200">
              <button
                onClick={() => setTab('courses')}
                className={`px-4 py-2 font-semibold transition-colors ${
                  tab === 'courses'
                    ? 'border-b-2 border-samdasoo-blue text-samdasoo-blue'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                강의별 현황 ({data.courseStats.length})
              </button>
              <button
                onClick={() => setTab('users')}
                className={`px-4 py-2 font-semibold transition-colors ${
                  tab === 'users'
                    ? 'border-b-2 border-samdasoo-blue text-samdasoo-blue'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                임직원별 현황 ({data.userStats.length})
              </button>
            </div>

            {/* 강의별 현황 */}
            {tab === 'courses' && (
              <div className="rounded-lg bg-white shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="border-b border-gray-200 bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">
                          강의명
                        </th>
                        <th className="px-6 py-3 text-center text-sm font-semibold text-gray-900">
                          수강자
                        </th>
                        <th className="px-6 py-3 text-center text-sm font-semibold text-gray-900">
                          이수
                        </th>
                        <th className="px-6 py-3 text-center text-sm font-semibold text-gray-900">
                          진행중
                        </th>
                        <th className="px-6 py-3 text-center text-sm font-semibold text-gray-900">
                          미시작
                        </th>
                        <th className="px-6 py-3 text-right text-sm font-semibold text-gray-900">
                          이수율
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                      {data.courseStats.map((course) => (
                        <tr key={course.courseId} className="hover:bg-gray-50">
                          <td className="px-6 py-4">
                            <p className="font-medium text-gray-900">
                              {course.courseTitle}
                            </p>
                          </td>
                          <td className="px-6 py-4 text-center">
                            <p className="font-medium text-gray-900">
                              {course.totalEnrolled}
                            </p>
                          </td>
                          <td className="px-6 py-4 text-center">
                            <span className="inline-flex rounded-full bg-green-100 px-3 py-1 text-sm font-medium text-green-800">
                              {course.completed}
                            </span>
                          </td>
                          <td className="px-6 py-4 text-center">
                            <span className="inline-flex rounded-full bg-blue-100 px-3 py-1 text-sm font-medium text-blue-800">
                              {course.inProgress}
                            </span>
                          </td>
                          <td className="px-6 py-4 text-center">
                            <span className="inline-flex rounded-full bg-gray-100 px-3 py-1 text-sm font-medium text-gray-800">
                              {course.notStarted}
                            </span>
                          </td>
                          <td className="px-6 py-4 text-right">
                            <div className="flex items-center justify-end gap-2">
                              <div className="w-20 h-2 overflow-hidden rounded-full bg-gray-200">
                                <div
                                  className="h-full bg-samdasoo-blue"
                                  style={{ width: `${course.completionRate}%` }}
                                />
                              </div>
                              <span className="font-bold text-samdasoo-blue w-12 text-right">
                                {course.completionRate}%
                              </span>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* 임직원별 현황 */}
            {tab === 'users' && (
              <div className="rounded-lg bg-white shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="border-b border-gray-200 bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">
                          이름
                        </th>
                        <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">
                          이메일
                        </th>
                        <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">
                          부서
                        </th>
                        <th className="px-6 py-3 text-center text-sm font-semibold text-gray-900">
                          수강 강의
                        </th>
                        <th className="px-6 py-3 text-center text-sm font-semibold text-gray-900">
                          이수
                        </th>
                        <th className="px-6 py-3 text-right text-sm font-semibold text-gray-900">
                          이수율
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                      {data.userStats.map((user) => (
                        <tr key={user.uid} className="hover:bg-gray-50">
                          <td className="px-6 py-4">
                            <p className="font-medium text-gray-900">{user.name}</p>
                          </td>
                          <td className="px-6 py-4 text-sm text-gray-600">
                            {user.email}
                          </td>
                          <td className="px-6 py-4 text-sm text-gray-600">
                            {user.department}
                          </td>
                          <td className="px-6 py-4 text-center">
                            <p className="font-medium text-gray-900">
                              {user.totalCourses}
                            </p>
                          </td>
                          <td className="px-6 py-4 text-center">
                            <span className="inline-flex rounded-full bg-green-100 px-3 py-1 text-sm font-medium text-green-800">
                              {user.completedCourses}
                            </span>
                          </td>
                          <td className="px-6 py-4 text-right">
                            <div className="flex items-center justify-end gap-2">
                              <div className="w-20 h-2 overflow-hidden rounded-full bg-gray-200">
                                <div
                                  className="h-full bg-samdasoo-blue"
                                  style={{ width: `${user.completionRate}%` }}
                                />
                              </div>
                              <span className="font-bold text-samdasoo-blue w-12 text-right">
                                {user.completionRate}%
                              </span>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* 새로고침 버튼 */}
            <div className="mt-8 text-center">
              <button
                onClick={loadEnrollmentData}
                className="text-sm text-gray-600 hover:text-gray-900"
              >
                🔄 새로고침
              </button>
            </div>
          </>
        ) : null}
      </div>
    </main>
  )
}
