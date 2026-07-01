'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { useAuth } from '@/hooks/useAuth'

export default function AdminDashboard() {
  const router = useRouter()
  const { user, loading } = useAuth()
  const [redirecting, setRedirecting] = useState(false)

  useEffect(() => {
    if (!loading && (!user || user.role !== 'admin')) {
      setRedirecting(true)
      router.push('/login')
    }
  }, [user, loading, router])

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
          <h1 className="mb-2 text-3xl font-bold text-gray-900">관리자 대시보드</h1>
          <p className="text-gray-600">강의와 이수 현황을 관리하세요</p>
        </div>

        {/* 사용자 정보 */}
        <div className="mb-8 rounded-lg bg-white p-6 shadow-sm">
          <h2 className="mb-4 text-lg font-semibold">관리자 정보</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <p className="text-sm text-gray-600">이름</p>
              <p className="font-medium">{user.name}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">이메일</p>
              <p className="font-medium">{user.email}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">부서</p>
              <p className="font-medium">{user.department}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">권한</p>
              <p className="font-medium text-samdasoo-blue">관리자</p>
            </div>
          </div>
        </div>

        {/* 빠른 메뉴 */}
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {/* 강의 관리 */}
          <Link href="/admin/courses">
            <div className="card cursor-pointer p-6 hover:shadow-lg">
              <div className="mb-4 text-3xl">📚</div>
              <h3 className="mb-2 font-semibold text-gray-900">강의 관리</h3>
              <p className="text-sm text-gray-600">강의를 생성, 수정, 삭제합니다</p>
            </div>
          </Link>

          {/* 이수 현황 */}
          <Link href="/admin/progress">
            <div className="card cursor-pointer p-6 hover:shadow-lg">
              <div className="mb-4 text-3xl">📊</div>
              <h3 className="mb-2 font-semibold text-gray-900">이수 현황</h3>
              <p className="text-sm text-gray-600">임직원별 강의 이수 현황을 확인합니다</p>
            </div>
          </Link>

          {/* 공지사항 (옵션) */}
          <Link href="/admin/notice">
            <div className="card cursor-pointer p-6 hover:shadow-lg">
              <div className="mb-4 text-3xl">📢</div>
              <h3 className="mb-2 font-semibold text-gray-900">공지사항</h3>
              <p className="text-sm text-gray-600">공지사항을 작성하고 관리합니다</p>
            </div>
          </Link>
        </div>

        {/* 최근 활동 */}
        <div className="mt-8 rounded-lg bg-white p-6 shadow-sm">
          <h2 className="mb-4 text-lg font-semibold">시작 가이드</h2>
          <ol className="space-y-3">
            <li className="flex gap-3">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-samdasoo-blue text-sm font-semibold text-white">
                1
              </span>
              <span className="text-gray-700">
                <strong>강의 생성</strong>: &quot;강의 관리&quot;에서 새로운 강의를 등록합니다
              </span>
            </li>
            <li className="flex gap-3">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-samdasoo-blue text-sm font-semibold text-white">
                2
              </span>
              <span className="text-gray-700">
                <strong>공지</strong>: 임직원에게 새로운 강의를 공지합니다
              </span>
            </li>
            <li className="flex gap-3">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-samdasoo-blue text-sm font-semibold text-white">
                3
              </span>
              <span className="text-gray-700">
                <strong>모니터링</strong>: 이수 현황에서 진도를 확인합니다
              </span>
            </li>
          </ol>
        </div>

        {/* 로그아웃 */}
        <div className="mt-8 text-center">
          <Link href="/login" className="text-sm text-gray-600 hover:text-samdasoo-blue">
            로그아웃
          </Link>
        </div>
      </div>
    </main>
  )
}
