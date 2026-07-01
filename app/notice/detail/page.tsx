'use client'

import { useEffect, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { useAuth } from '@/hooks/useAuth'
import { getDocument } from '@/lib/firestore-helpers'
import { getCollectionPath } from '@/lib/firestore-schema'
import type { NoticeWithId } from '@/types'

export default function NoticeDetailPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const { user, loading } = useAuth()
  const noticeId = searchParams.get('id')

  const [notice, setNotice] = useState<NoticeWithId | null>(null)
  const [noticeLoading, setNoticeLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!loading && !user) {
      router.push('/login')
    }
  }, [user, loading, router])

  useEffect(() => {
    if (!loading && user && noticeId) {
      loadNotice()
    }
  }, [loading, user, noticeId])

  async function loadNotice() {
    try {
      setNoticeLoading(true)
      setError(null)

      const data = await getDocument<NoticeWithId>(
        getCollectionPath.notice(noticeId!)
      )

      if (!data) {
        setError('공지사항을 찾을 수 없습니다')
        return
      }

      // published 상태만 조회 가능
      if (data.status !== 'published') {
        setError('공개되지 않은 공지사항입니다')
        return
      }

      setNotice(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : '공지사항 조회 실패')
      console.error('loadNotice error:', err)
    } finally {
      setNoticeLoading(false)
    }
  }

  if (loading || noticeLoading) {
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
      <div className="mx-auto max-w-2xl">
        {/* 헤더 */}
        <div className="mb-8">
          <Link href="/notice" className="mb-4 inline-block text-sm text-gray-600 hover:text-gray-900">
            ← 공지사항 목록
          </Link>
        </div>

        {/* 에러 메시지 */}
        {error && (
          <div className="rounded-lg bg-red-100 p-4 text-sm text-red-800">
            {error}
          </div>
        )}

        {/* 공지사항 내용 */}
        {notice ? (
          <div className="rounded-lg bg-white p-8 shadow-sm">
            {/* 제목 */}
            <h1 className="mb-4 text-3xl font-bold text-gray-900">
              {notice.title}
            </h1>

            {/* 메타 정보 */}
            <div className="mb-6 flex items-center gap-4 border-b border-gray-200 pb-4 text-sm text-gray-600">
              <span>작성자: {notice.author}</span>
              <span>•</span>
              <span>
                작성일: {new Date(notice.createdAt).toLocaleDateString('ko-KR')}
              </span>
              {notice.updatedAt && (
                <>
                  <span>•</span>
                  <span>
                    수정일: {new Date(notice.updatedAt).toLocaleDateString('ko-KR')}
                  </span>
                </>
              )}
            </div>

            {/* 본문 */}
            <div className="prose prose-sm max-w-none mb-8">
              <div className="whitespace-pre-wrap text-gray-700 leading-relaxed">
                {notice.content}
              </div>
            </div>

            {/* 하단 네비게이션 */}
            <div className="flex gap-4 border-t border-gray-200 pt-6">
              <Link
                href="/notice"
                className="flex-1 rounded-lg bg-gray-100 px-4 py-2 text-center font-semibold text-gray-700 hover:bg-gray-200 transition-colors"
              >
                목록으로
              </Link>
              <Link
                href="/"
                className="flex-1 rounded-lg bg-samdasoo-blue px-4 py-2 text-center font-semibold text-white hover:bg-samdasoo-dark transition-colors"
              >
                홈으로
              </Link>
            </div>
          </div>
        ) : null}
      </div>
    </main>
  )
}
