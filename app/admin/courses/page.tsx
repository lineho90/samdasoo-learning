'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { useAuth } from '@/hooks/useAuth'
import { getCollectionPaginated } from '@/lib/firestore-helpers'
import { getCollectionPath } from '@/lib/firestore-schema'
import type { CourseWithId } from '@/types'

export default function AdminCoursesPage() {
  const router = useRouter()
  const { user, loading } = useAuth()
  const [courses, setCourses] = useState<CourseWithId[]>([])
  const [coursesLoading, setCoursesLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [redirecting, setRedirecting] = useState(false)

  // 권한 확인
  useEffect(() => {
    if (!loading && (!user || user.role !== 'admin')) {
      setRedirecting(true)
      router.push('/login')
    }
  }, [user, loading, router])

  // 강의 조회
  useEffect(() => {
    if (!loading && user && user.role === 'admin') {
      fetchCourses()
    }
  }, [loading, user])

  async function fetchCourses() {
    try {
      setError(null)
      const data = await getCollectionPaginated(getCollectionPath.courses(), {
        orderByField: 'order',
        orderByDirection: 'asc',
      })
      setCourses(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : '강의 조회 실패')
      console.error('fetchCourses error:', err)
    } finally {
      setCoursesLoading(false)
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
        <div className="mb-8 flex items-center justify-between">
          <div>
            <Link href="/admin" className="mb-4 inline-block text-sm text-gray-600 hover:text-gray-900">
              ← 관리자 대시보드
            </Link>
            <h1 className="text-3xl font-bold text-gray-900">강의 관리</h1>
          </div>
          <Link
            href="/admin/courses/edit"
            className="inline-flex items-center rounded-lg bg-samdasoo-blue px-4 py-2 font-semibold text-white hover:bg-samdasoo-dark"
          >
            + 새 강의
          </Link>
        </div>

        {/* 에러 메시지 */}
        {error && (
          <div className="mb-6 rounded-lg bg-red-100 p-4 text-sm text-red-800">
            {error}
          </div>
        )}

        {/* 강의 목록 */}
        <div className="rounded-lg bg-white shadow-sm overflow-hidden">
          {coursesLoading ? (
            <div className="p-8 text-center text-gray-600">
              로딩 중...
            </div>
          ) : courses.length === 0 ? (
            <div className="p-8 text-center text-gray-600">
              생성된 강의가 없습니다.
              <br />
              <Link href="/admin/courses/edit" className="text-samdasoo-blue hover:underline">
                새 강의를 생성
              </Link>
              하세요.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="border-b border-gray-200 bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">
                      제목
                    </th>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">
                      카테고리
                    </th>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">
                      상태
                    </th>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">
                      필수
                    </th>
                    <th className="px-6 py-3 text-right text-sm font-semibold text-gray-900">
                      액션
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {courses.map((course) => (
                    <tr key={course.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4">
                        <div>
                          <p className="font-medium text-gray-900">{course.title}</p>
                          <p className="text-sm text-gray-600">{course.description.substring(0, 50)}...</p>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className="inline-flex rounded-full bg-blue-100 px-3 py-1 text-sm font-medium text-blue-800">
                          {course.category === 'company' && '회사소개'}
                          {course.category === 'legal' && '법정의무'}
                          {course.category === 'job' && '직무'}
                          {course.category === 'safety' && '안전보건'}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className={`inline-flex rounded-full px-3 py-1 text-sm font-medium ${
                            course.status === 'active'
                              ? 'bg-green-100 text-green-800'
                              : 'bg-gray-100 text-gray-800'
                          }`}
                        >
                          {course.status === 'active' ? '활성' : '비활성'}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className={`inline-flex rounded-full px-3 py-1 text-sm font-medium ${
                            course.isRequired
                              ? 'bg-red-100 text-red-800'
                              : 'bg-gray-100 text-gray-800'
                          }`}
                        >
                          {course.isRequired ? '필수' : '선택'}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex justify-end gap-2">
                          <Link
                            href={`/admin/courses/edit?id=${course.id}`}
                            className="text-sm text-samdasoo-blue hover:underline"
                          >
                            수정
                          </Link>
                          <button
                            onClick={() => handleDelete(course.id)}
                            className="text-sm text-red-600 hover:underline"
                          >
                            삭제
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* 통계 */}
        {courses.length > 0 && (
          <div className="mt-8 grid gap-4 sm:grid-cols-3">
            <div className="card p-6">
              <p className="text-sm text-gray-600">전체 강의</p>
              <p className="text-2xl font-bold text-gray-900">{courses.length}</p>
            </div>
            <div className="card p-6">
              <p className="text-sm text-gray-600">활성 강의</p>
              <p className="text-2xl font-bold text-green-600">
                {courses.filter((c) => c.status === 'active').length}
              </p>
            </div>
            <div className="card p-6">
              <p className="text-sm text-gray-600">필수 강의</p>
              <p className="text-2xl font-bold text-red-600">
                {courses.filter((c) => c.isRequired).length}
              </p>
            </div>
          </div>
        )}
      </div>
    </main>
  )

  async function handleDelete(courseId: string) {
    if (!confirm('이 강의를 삭제하시겠습니까?')) {
      return
    }

    try {
      const { deleteCourse } = await import('firebase/functions').then(
        (m) => import('@/lib/firebase').then((f) => ({
          deleteCourse: (id: string) =>
            import('firebase/functions')
              .then(() => {
                // Functions 호출은 다음 Phase에서 구현
                console.log('Delete:', id)
              }),
        }))
      )

      // TODO: Functions 호출 구현
      alert('강의 삭제 기능은 곧 구현됩니다')
    } catch (err) {
      alert(err instanceof Error ? err.message : '삭제 실패')
    }
  }
}
