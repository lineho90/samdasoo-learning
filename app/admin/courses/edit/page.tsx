'use client'

import { useEffect, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { useAuth } from '@/hooks/useAuth'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { CourseFormSchema, type CourseFormInput } from '@/lib/validation'
import { getDocument } from '@/lib/firestore-helpers'
import { getCollectionPath } from '@/lib/firestore-schema'
import { httpsCallable } from 'firebase/functions'
import { functions } from '@/lib/firebase'
import type { CourseWithId } from '@/types'

export default function EditCoursePage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const { user, loading } = useAuth()
  const courseId = searchParams.get('id')

  const [course, setCourse] = useState<CourseWithId | null>(null)
  const [courseLoading, setCourseLoading] = useState(!!courseId)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [redirecting, setRedirecting] = useState(false)

  const form = useForm<CourseFormInput>({
    resolver: zodResolver(CourseFormSchema),
    defaultValues: {
      status: 'active',
      isRequired: false,
      order: 0,
    },
  })

  // 권한 확인
  useEffect(() => {
    if (!loading && (!user || user.role !== 'admin')) {
      setRedirecting(true)
      router.push('/login')
    }
  }, [user, loading, router])

  // 강의 데이터 로드
  useEffect(() => {
    if (courseId && !course) {
      loadCourse()
    }
  }, [courseId, course])

  async function loadCourse() {
    try {
      setCourseLoading(true)
      const data = await getDocument<CourseWithId>(
        getCollectionPath.course(courseId!)
      )
      if (data) {
        setCourse(data)
        form.reset(data)
      } else {
        setError('강의를 찾을 수 없습니다')
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : '강의 로드 실패')
    } finally {
      setCourseLoading(false)
    }
  }

  async function onSubmit(data: CourseFormInput) {
    try {
      setSubmitting(true)
      setError(null)

      if (courseId) {
        // 수정
        const updateCourse = httpsCallable(functions, 'updateCourse')
        await updateCourse({ courseId, ...data })
        alert('강의가 수정되었습니다')
      } else {
        // 생성
        const createCourse = httpsCallable(functions, 'createCourse')
        const result = await createCourse(data)
        alert('강의가 생성되었습니다')
      }

      router.push('/admin/courses')
    } catch (err) {
      setError(err instanceof Error ? err.message : '저장 실패')
    } finally {
      setSubmitting(false)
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

  if (courseId && courseLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p className="text-gray-600">강의 로드 중...</p>
      </div>
    )
  }

  return (
    <main className="min-h-screen bg-gray-50 p-6">
      <div className="mx-auto max-w-2xl">
        {/* 헤더 */}
        <div className="mb-8">
          <Link href="/admin/courses" className="mb-4 inline-block text-sm text-gray-600 hover:text-gray-900">
            ← 강의 관리
          </Link>
          <h1 className="text-3xl font-bold text-gray-900">
            {courseId ? '강의 수정' : '새 강의 생성'}
          </h1>
        </div>

        {/* 에러 메시지 */}
        {error && (
          <div className="mb-6 rounded-lg bg-red-100 p-4 text-sm text-red-800">
            {error}
          </div>
        )}

        {/* 폼 */}
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6 rounded-lg bg-white p-8 shadow-sm">
          {/* 기본 정보 */}
          <fieldset className="space-y-4 border-b border-gray-200 pb-6">
            <legend className="text-lg font-semibold text-gray-900">기본 정보</legend>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                제목 *
              </label>
              <input
                type="text"
                placeholder="강의 제목"
                {...form.register('title')}
                className="w-full"
              />
              {form.formState.errors.title && (
                <p className="mt-1 text-sm text-red-600">
                  {form.formState.errors.title.message}
                </p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                설명 *
              </label>
              <textarea
                placeholder="강의 설명 (최소 10자)"
                rows={4}
                {...form.register('description')}
                className="w-full"
              />
              {form.formState.errors.description && (
                <p className="mt-1 text-sm text-red-600">
                  {form.formState.errors.description.message}
                </p>
              )}
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  카테고리 *
                </label>
                <select {...form.register('category')} className="w-full">
                  <option value="">선택</option>
                  <option value="company">회사소개</option>
                  <option value="legal">법정의무</option>
                  <option value="job">직무</option>
                  <option value="safety">안전보건</option>
                </select>
                {form.formState.errors.category && (
                  <p className="mt-1 text-sm text-red-600">
                    {form.formState.errors.category.message}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  순서
                </label>
                <input
                  type="number"
                  {...form.register('order', { valueAsNumber: true })}
                  className="w-full"
                />
              </div>
            </div>
          </fieldset>

          {/* 콘텐츠 */}
          <fieldset className="space-y-4 border-b border-gray-200 pb-6">
            <legend className="text-lg font-semibold text-gray-900">콘텐츠</legend>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                콘텐츠 타입 *
              </label>
              <select {...form.register('contentType')} className="w-full">
                <option value="">선택</option>
                <option value="video">영상 (YouTube)</option>
                <option value="document">문서 (PDF/텍스트)</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                콘텐츠 URL *
              </label>
              <input
                type="url"
                placeholder="https://..."
                {...form.register('contentUrl')}
                className="w-full"
              />
              {form.formState.errors.contentUrl && (
                <p className="mt-1 text-sm text-red-600">
                  {form.formState.errors.contentUrl.message}
                </p>
              )}
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  소요 시간 (분)
                </label>
                <input
                  type="number"
                  {...form.register('durationMin', { valueAsNumber: true })}
                  className="w-full"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  썸네일 URL
                </label>
                <input
                  type="url"
                  {...form.register('thumbnailUrl')}
                  className="w-full"
                />
              </div>
            </div>
          </fieldset>

          {/* 설정 */}
          <fieldset className="space-y-4 border-b border-gray-200 pb-6">
            <legend className="text-lg font-semibold text-gray-900">설정</legend>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    {...form.register('isRequired')}
                  />
                  <span className="text-sm font-medium text-gray-700">
                    필수 강의
                  </span>
                </label>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  상태
                </label>
                <select {...form.register('status')} className="w-full">
                  <option value="active">활성</option>
                  <option value="inactive">비활성</option>
                </select>
              </div>
            </div>
          </fieldset>

          {/* 버튼 */}
          <div className="flex gap-4">
            <button
              type="submit"
              disabled={submitting || courseLoading}
              className="flex-1 rounded-lg bg-samdasoo-blue px-4 py-2 font-semibold text-white hover:bg-samdasoo-dark disabled:opacity-50"
            >
              {submitting ? (
                courseId ? '수정 중...' : '생성 중...'
              ) : (
                courseId ? '수정' : '생성'
              )}
            </button>
            <Link
              href="/admin/courses"
              className="flex-1 rounded-lg border-2 border-gray-300 px-4 py-2 font-semibold text-gray-700 hover:bg-gray-50"
            >
              취소
            </Link>
          </div>
        </form>

        {/* 팁 */}
        <div className="mt-6 rounded-lg bg-blue-50 p-4 text-sm text-blue-800">
          <p className="font-semibold mb-2">💡 팁</p>
          <ul className="list-inside list-disc space-y-1">
            <li>영상: YouTube 임베드 URL 또는 Storage 링크</li>
            <li>문서: PDF URL 또는 텍스트 내용</li>
            <li>필수 강의는 임직원이 반드시 수강해야 합니다</li>
          </ul>
        </div>
      </div>
    </main>
  )
}
