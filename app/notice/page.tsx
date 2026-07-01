'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { useAuth } from '@/hooks/useAuth'
import { getCollectionPaginated } from '@/lib/firestore-helpers'
import { getCollectionPath } from '@/lib/firestore-schema'
import type { NoticeWithId } from '@/types'

export default function NoticePage() {
  const router = useRouter()
  const { user, loading } = useAuth()
  const [notices, setNotices] = useState<NoticeWithId[]>([])
  const [noticesLoading, setNoticesLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!loading && !user) {
      router.push('/login')
    }
  }, [user, loading, router])

  useEffect(() => {
    if (!loading && user) {
      fetchNotices()
    }
  }, [loading, user])

  async function fetchNotices() {
    try {
      setError(null)
      const data = await getCollectionPaginated(getCollectionPath.notices(), {
        orderByField: 'createdAt',
        orderByDirection: 'desc',
      })

      // published만 필터링
      const published = data.filter((n) => n.status === 'published')
      setNotices(published)
    } catch (err) {
      setError(err instanceof Error ? err.message : '공지사항 조회 실패')
      console.error('fetchNotices error:', err)
    } finally {
      setNoticesLoading(false)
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

  return (
    <main className="min-h-screen bg-gray-50 p-6">
      <div className="mx-auto max-w-4xl">
        {/* 헤더 */}
        <div className="mb-8">
          <Link href="/" className="mb-4 inline-block text-sm text-gray-600 hover:text-gray-900">
            ← 홈
          </Link>
          <h1 className="text-3xl font-bold text-gray-900">공지사항</h1>
          <p className="text-gray-600">
            JPDC 임직원 교육 플랫폼의 최신 소식을 확인하세요
          </p>
        </div>

        {/* 에러 메시지 */}
        {error && (
          <div className="mb-6 rounded-lg bg-red-100 p-4 text-sm text-red-800">
            {error}
          </div>
        )}

        {/* 공지사항 목록 */}
        {noticesLoading ? (
          <div className="text-center text-gray-600">로딩 중...</div>
        ) : notices.length === 0 ? (
          <div className="rounded-lg bg-white p-12 text-center shadow-sm">
            <div className="mb-4 text-4xl">📢</div>
            <p className="text-gray-600">공지사항이 없습니다.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {notices.map((notice) => (
              <Link key={notice.id} href={`/notice/detail?id=${notice.id}`}>
                <div className="card cursor-pointer p-6 hover:shadow-lg transition-shadow">
                  <div className="mb-3 flex items-start justify-between">
                    <h2 className="text-lg font-semibold text-gray-900 flex-1">
                      {notice.title}
                    </h2>
                    <span className="text-xs text-gray-500 ml-4">
                      {new Date(notice.createdAt).toLocaleDateString('ko-KR')}
                    </span>
                  </div>

                  <p className="mb-4 text-gray-600 line-clamp-2">
                    {notice.content}
                  </p>

                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-500">
                      작성자: {notice.author}
                    </span>
                    <span className="text-samdasoo-blue hover:text-samdasoo-dark">
                      자세히 보기 →
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}

        {/* 관리자 링크 (선택) */}
        {user.role === 'admin' && (
          <div className="mt-8 text-center">
            <Link
              href="/admin/notice"
              className="text-samdasoo-blue hover:underline"
            >
              관리자: 공지사항 작성
            </Link>
          </div>
        )}
      </div>
    </main>
  )
}
