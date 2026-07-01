'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { useAuth } from '@/hooks/useAuth'
import { getCollectionPaginated } from '@/lib/firestore-helpers'
import { getCollectionPath } from '@/lib/firestore-schema'
import type { CourseWithId } from '@/types'

type CourseCategory = 'company' | 'legal' | 'job' | 'safety' | 'all'

const CATEGORY_LABELS: Record<CourseCategory, string> = {
  company: '회사소개',
  legal: '법정의무',
  job: '직무',
  safety: '안전보건',
  all: '전체',
}

export default function CoursesPage() {
  const router = useRouter()
  const { user, loading } = useAuth()
  const [courses, setCourses] = useState<CourseWithId[]>([])
  const [coursesLoading, setCoursesLoading] = useState(true)
  const [selectedCategory, setSelectedCategory] = useState<CourseCategory>('all')
  const [searchQuery, setSearchQuery] = useState('')
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!loading && !user) {
      router.push('/login')
    }
  }, [user, loading, router])

  useEffect(() => {
    if (!loading && user) {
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

      // active 강의만 필터링
      const activeCourses = data.filter((c) => c.status === 'active')
      setCourses(activeCourses)
    } catch (err) {
      setError(err instanceof Error ? err.message : '강의 조회 실패')
      console.error('fetchCourses error:', err)
    } finally {
      setCoursesLoading(false)
    }
  }

  // 필터링된 강의 목록
  const filteredCourses = courses.filter((course) => {
    const matchesCategory = selectedCategory === 'all' || course.category === selectedCategory
    const matchesSearch =
      searchQuery === '' ||
      course.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      course.description.toLowerCase().includes(searchQuery.toLowerCase())
    return matchesCategory && matchesSearch
  })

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

  return (
    <main className="min-h-screen bg-gray-50 p-6">
      <div className="mx-auto max-w-6xl">
        {/* 헤더 */}
        <div className="mb-8">
          <Link href="/" className="mb-4 inline-block text-sm text-gray-600 hover:text-gray-900">
            ← 홈
          </Link>
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">강의 목록</h1>
              <p className="text-gray-600">
                안녕하세요, <strong>{user.name}</strong>님! 강의를 선택해 학습을 시작하세요.
              </p>
            </div>
            <Link
              href="/my"
              className="text-samdasoo-blue hover:underline"
            >
              내 학습현황 →
            </Link>
          </div>
        </div>

        {/* 에러 메시지 */}
        {error && (
          <div className="mb-6 rounded-lg bg-red-100 p-4 text-sm text-red-800">
            {error}
          </div>
        )}

        {/* 검색 & 필터 */}
        <div className="mb-8 space-y-4 rounded-lg bg-white p-6 shadow-sm">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              검색
            </label>
            <input
              type="text"
              placeholder="강의명이나 설명으로 검색..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              카테고리
            </label>
            <div className="flex flex-wrap gap-2">
              {(Object.entries(CATEGORY_LABELS) as Array<[CourseCategory, string]>).map(
                ([cat, label]) => (
                  <button
                    key={cat}
                    onClick={() => setSelectedCategory(cat)}
                    className={`rounded-full px-4 py-2 text-sm font-medium transition-colors ${
                      selectedCategory === cat
                        ? 'bg-samdasoo-blue text-white'
                        : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                    }`}
                  >
                    {label}
                  </button>
                )
              )}
            </div>
          </div>
        </div>

        {/* 강의 그리드 */}
        {coursesLoading ? (
          <div className="text-center text-gray-600">로딩 중...</div>
        ) : filteredCourses.length === 0 ? (
          <div className="rounded-lg bg-white p-12 text-center shadow-sm">
            <div className="mb-4 text-4xl">🔍</div>
            <p className="text-gray-600">
              {searchQuery
                ? '검색 결과가 없습니다.'
                : '강의가 없습니다.'}
            </p>
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filteredCourses.map((course) => (
              <Link key={course.id} href={`/courses/detail?id=${course.id}`}>
                <div className="card overflow-hidden hover:shadow-lg cursor-pointer h-full flex flex-col">
                  {/* 썸네일 */}
                  <div className="relative h-40 bg-gradient-to-br from-samdasoo-light to-blue-100">
                    {course.thumbnailUrl ? (
                      <img
                        src={course.thumbnailUrl}
                        alt={course.title}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center text-4xl">
                        {course.category === 'company' && '🏢'}
                        {course.category === 'legal' && '⚖️'}
                        {course.category === 'job' && '💼'}
                        {course.category === 'safety' && '🦺'}
                      </div>
                    )}
                    {course.isRequired && (
                      <div className="absolute right-0 top-0 bg-red-500 px-3 py-1 text-xs font-bold text-white">
                        필수
                      </div>
                    )}
                  </div>

                  {/* 내용 */}
                  <div className="flex flex-1 flex-col p-4">
                    <div className="mb-2 flex items-start justify-between">
                      <h3 className="font-semibold text-gray-900 flex-1">
                        {course.title}
                      </h3>
                    </div>
                    <p className="mb-4 flex-1 text-sm text-gray-600">
                      {course.description.substring(0, 80)}...
                    </p>

                    {/* 메타 정보 */}
                    <div className="space-y-2 border-t border-gray-200 pt-4">
                      <div className="flex justify-between text-xs text-gray-600">
                        <span>
                          {course.category === 'company' && '회사소개'}
                          {course.category === 'legal' && '법정의무'}
                          {course.category === 'job' && '직무'}
                          {course.category === 'safety' && '안전보건'}
                        </span>
                        {course.durationMin && (
                          <span>⏱ {course.durationMin}분</span>
                        )}
                      </div>
                      {course.quiz && (
                        <div className="text-xs text-samdasoo-blue">
                          📝 퀴즈 {course.quiz.length}문항 포함
                        </div>
                      )}
                    </div>
                  </div>

                  {/* CTA */}
                  <button className="mt-4 w-full rounded-lg bg-samdasoo-blue py-2 font-semibold text-white hover:bg-samdasoo-dark transition-colors">
                    강의 보기
                  </button>
                </div>
              </Link>
            ))}
          </div>
        )}

        {/* 통계 */}
        {!coursesLoading && courses.length > 0 && (
          <div className="mt-8 rounded-lg bg-white p-6 shadow-sm">
            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <p className="text-sm text-gray-600">전체 강의</p>
                <p className="text-2xl font-bold text-gray-900">{courses.length}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">필수 강의</p>
                <p className="text-2xl font-bold text-red-600">
                  {courses.filter((c) => c.isRequired).length}
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-600">퀴즈 포함</p>
                <p className="text-2xl font-bold text-blue-600">
                  {courses.filter((c) => c.quiz && c.quiz.length > 0).length}
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </main>
  )
}
