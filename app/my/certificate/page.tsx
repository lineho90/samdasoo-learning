'use client'

import { useEffect, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { useAuth } from '@/hooks/useAuth'
import { getDocument } from '@/lib/firestore-helpers'
import { getCollectionPath } from '@/lib/firestore-schema'
import { httpsCallable } from 'firebase/functions'
import { functions } from '@/lib/firebase'
import type { CourseWithId } from '@/types'

interface CertificateData {
  courseId: string
  certificateId: string
  userName: string
  courseTitle: string
  completedAt: string
  certificateData: {
    id: string
    recipientName: string
    courseName: string
    completionDate: string
    issueDate: string
    certificateNumber: string
  }
}

export default function CertificatePage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const { user, loading } = useAuth()
  const courseId = searchParams.get('id')

  const [certificate, setCertificate] = useState<CertificateData | null>(null)
  const [course, setCourse] = useState<CourseWithId | null>(null)
  const [loading2, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!loading && !user) {
      router.push('/login')
    }
  }, [user, loading, router])

  useEffect(() => {
    if (!loading && user && courseId) {
      loadCertificate()
    }
  }, [loading, user, courseId])

  async function loadCertificate() {
    try {
      setLoading(true)
      setError(null)

      // 이수증 발급
      const issueCertificate = httpsCallable(functions, 'issueCertificate')
      const result = await issueCertificate({ courseId })
      const certData = result.data as CertificateData

      setCertificate(certData)

      // 강의 정보 로드
      const courseData = await getDocument<CourseWithId>(
        getCollectionPath.course(courseId!)
      )
      if (courseData) {
        setCourse(courseData)
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : '이수증 발급 실패')
      console.error('loadCertificate error:', err)
    } finally {
      setLoading(true)
    }
  }

  function handlePrint() {
    window.print()
  }

  function handleDownload() {
    // 간단한 텍스트 다운로드 구현
    if (!certificate) return

    const content = `
삼다수 러닝 이수증
=====================================

이수자: ${certificate.certificateData.recipientName}
강의명: ${certificate.certificateData.courseName}
이수일: ${certificate.certificateData.completionDate}
발급일: ${certificate.certificateData.issueDate}
이수증번호: ${certificate.certificateData.certificateNumber}

=====================================
이 증서는 상기 인물이 해당 강의를 성공적으로
이수했음을 인증합니다.

JPDC 교육팀
    `.trim()

    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' })
    const link = document.createElement('a')
    link.href = URL.createObjectURL(blob)
    link.download = `${certificate.courseTitle}_이수증.txt`
    link.click()
  }

  if (loading || loading2) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p className="text-gray-600">로딩 중...</p>
      </div>
    )
  }

  if (!user || !certificate) {
    return null
  }

  return (
    <main className="min-h-screen bg-gray-100 p-6 print:bg-white">
      <div className="mx-auto max-w-4xl">
        {/* 인쇄 버튼 영역 */}
        <div className="mb-6 flex gap-4 print:hidden">
          <Link
            href="/my"
            className="rounded-lg bg-gray-600 px-6 py-2 font-semibold text-white hover:bg-gray-700"
          >
            ← 돌아가기
          </Link>
          <button
            onClick={handlePrint}
            className="rounded-lg bg-samdasoo-blue px-6 py-2 font-semibold text-white hover:bg-samdasoo-dark"
          >
            🖨️ 인쇄
          </button>
          <button
            onClick={handleDownload}
            className="rounded-lg bg-green-600 px-6 py-2 font-semibold text-white hover:bg-green-700"
          >
            ⬇️ 다운로드
          </button>
        </div>

        {/* 에러 메시지 */}
        {error && (
          <div className="mb-6 rounded-lg bg-red-100 p-4 text-sm text-red-800 print:hidden">
            {error}
          </div>
        )}

        {/* 이수증 카드 */}
        <div className="rounded-lg bg-white p-12 shadow-lg print:shadow-none print:p-8">
          {/* 캐릭터 */}
          <div className="mb-8 text-center text-6xl">
            사랑해 💕
          </div>

          {/* 제목 */}
          <div className="mb-8 border-b-4 border-samdasoo-blue pb-6 text-center">
            <h1 className="mb-2 text-4xl font-bold text-gray-900">이수증</h1>
            <p className="text-gray-600">Certificate of Completion</p>
          </div>

          {/* 본문 */}
          <div className="mb-12 space-y-6 text-center">
            <p className="text-gray-700">
              본 증서는 아래의 인물이 다음 강의를 성공적으로 이수했음을
              <br />
              증명합니다.
            </p>

            {/* 이수자명 */}
            <div>
              <p className="text-sm text-gray-600">이수자</p>
              <p className="border-b-2 border-gray-400 py-2 text-2xl font-bold text-gray-900">
                {certificate.certificateData.recipientName}
              </p>
            </div>

            {/* 강의명 */}
            <div>
              <p className="text-sm text-gray-600">강의명</p>
              <p className="border-b-2 border-gray-400 py-2 text-xl font-semibold text-gray-900">
                {certificate.certificateData.courseName}
              </p>
            </div>

            {/* 이수일 */}
            <div className="grid grid-cols-2 gap-6">
              <div>
                <p className="text-sm text-gray-600">이수일</p>
                <p className="border-b-2 border-gray-400 py-2 text-lg font-semibold text-gray-900">
                  {certificate.certificateData.completionDate}
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-600">발급일</p>
                <p className="border-b-2 border-gray-400 py-2 text-lg font-semibold text-gray-900">
                  {certificate.certificateData.issueDate}
                </p>
              </div>
            </div>
          </div>

          {/* 서명 영역 */}
          <div className="mb-6 flex justify-around border-t-2 border-gray-400 pt-8">
            <div className="text-center">
              <div className="mb-2 h-16"></div>
              <p className="text-sm text-gray-700">JPDC 교육팀</p>
            </div>
          </div>

          {/* 이수증 번호 */}
          <div className="text-center text-xs text-gray-500">
            Certificate No: {certificate.certificateData.certificateNumber}
          </div>

          {/* 축하 메시지 */}
          <div className="mt-8 rounded-lg bg-samdasoo-light p-4 text-center print:bg-gray-50">
            <p className="text-lg font-semibold text-samdasoo-blue">
              🎉 축하합니다! 이수를 완료했습니다! 🎉
            </p>
          </div>
        </div>

        {/* 하단 정보 */}
        <div className="mt-6 rounded-lg bg-blue-50 p-4 text-center text-sm text-blue-800 print:hidden">
          <p>
            이 이수증은 인쇄하거나 다운로드하여 보관할 수 있습니다.
          </p>
        </div>
      </div>

      {/* 인쇄 스타일 */}
      <style>{`
        @media print {
          body {
            margin: 0;
            padding: 0;
            background: white;
          }
          main {
            padding: 0;
            background: white;
          }
        }
      `}</style>
    </main>
  )
}
