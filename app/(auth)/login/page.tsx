'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { signIn, signUp } from '@/lib/auth'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { UserSignInSchema, UserSignUpSchema } from '@/lib/validation'
import type { UserSignInInput, UserSignUpInput } from '@/lib/validation'

export default function LoginPage() {
  const router = useRouter()
  const [isSignUp, setIsSignUp] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // 로그인 폼
  const signInForm = useForm<UserSignInInput>({
    resolver: zodResolver(UserSignInSchema),
  })

  // 회원가입 폼
  const signUpForm = useForm<UserSignUpInput>({
    resolver: zodResolver(UserSignUpSchema),
  })

  // 로그인 처리
  async function handleSignIn(data: UserSignInInput) {
    try {
      setError(null)
      await signIn(data.email, data.password)
      router.push('/courses')
    } catch (err) {
      setError(err instanceof Error ? err.message : '로그인 실패')
    }
  }

  // 회원가입 처리
  async function handleSignUp(data: UserSignUpInput) {
    try {
      setError(null)
      await signUp(data.email, data.password, data.name, data.department)
      // 회원가입 후 자동 로그인
      await signIn(data.email, data.password)
      router.push('/courses')
    } catch (err) {
      setError(err instanceof Error ? err.message : '회원가입 실패')
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-gradient-to-b from-samdasoo-light to-white p-4">
      <div className="w-full max-w-md">
        {/* 헤더 */}
        <div className="mb-8 text-center">
          <h1 className="mb-2 text-3xl font-bold text-gray-900">삼다수 러닝</h1>
          <p className="text-gray-600">JPDC 임직원 교육 플랫폼</p>
        </div>

        {/* 에러 메시지 */}
        {error && (
          <div className="mb-6 rounded-lg bg-red-100 p-4 text-sm text-red-800">
            {error}
          </div>
        )}

        {/* 폼 */}
        {!isSignUp ? (
          // 로그인 폼
          <form onSubmit={signInForm.handleSubmit(handleSignIn)} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                이메일
              </label>
              <input
                type="email"
                placeholder="example@jpdc.co.kr"
                {...signInForm.register('email')}
                className="w-full"
              />
              {signInForm.formState.errors.email && (
                <p className="mt-1 text-sm text-red-600">
                  {signInForm.formState.errors.email.message}
                </p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                비밀번호
              </label>
              <input
                type="password"
                placeholder="••••••"
                {...signInForm.register('password')}
                className="w-full"
              />
              {signInForm.formState.errors.password && (
                <p className="mt-1 text-sm text-red-600">
                  {signInForm.formState.errors.password.message}
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={signInForm.formState.isSubmitting}
              className="w-full rounded-lg bg-samdasoo-blue px-4 py-2 font-semibold text-white hover:bg-samdasoo-dark disabled:opacity-50"
            >
              {signInForm.formState.isSubmitting ? '로그인 중...' : '로그인'}
            </button>

            <p className="text-center text-sm text-gray-600">
              계정이 없으신가요?{' '}
              <button
                type="button"
                onClick={() => setIsSignUp(true)}
                className="font-semibold text-samdasoo-blue hover:underline"
              >
                회원가입
              </button>
            </p>
          </form>
        ) : (
          // 회원가입 폼
          <form onSubmit={signUpForm.handleSubmit(handleSignUp)} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                이메일
              </label>
              <input
                type="email"
                placeholder="example@jpdc.co.kr"
                {...signUpForm.register('email')}
                className="w-full"
              />
              {signUpForm.formState.errors.email && (
                <p className="mt-1 text-sm text-red-600">
                  {signUpForm.formState.errors.email.message}
                </p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                비밀번호
              </label>
              <input
                type="password"
                placeholder="••••••"
                {...signUpForm.register('password')}
                className="w-full"
              />
              {signUpForm.formState.errors.password && (
                <p className="mt-1 text-sm text-red-600">
                  {signUpForm.formState.errors.password.message}
                </p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                이름
              </label>
              <input
                type="text"
                placeholder="홍길동"
                {...signUpForm.register('name')}
                className="w-full"
              />
              {signUpForm.formState.errors.name && (
                <p className="mt-1 text-sm text-red-600">
                  {signUpForm.formState.errors.name.message}
                </p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                부서
              </label>
              <input
                type="text"
                placeholder="인사부"
                {...signUpForm.register('department')}
                className="w-full"
              />
              {signUpForm.formState.errors.department && (
                <p className="mt-1 text-sm text-red-600">
                  {signUpForm.formState.errors.department.message}
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={signUpForm.formState.isSubmitting}
              className="w-full rounded-lg bg-samdasoo-blue px-4 py-2 font-semibold text-white hover:bg-samdasoo-dark disabled:opacity-50"
            >
              {signUpForm.formState.isSubmitting ? '가입 중...' : '회원가입'}
            </button>

            <p className="text-center text-sm text-gray-600">
              이미 계정이 있으신가요?{' '}
              <button
                type="button"
                onClick={() => setIsSignUp(false)}
                className="font-semibold text-samdasoo-blue hover:underline"
              >
                로그인
              </button>
            </p>
          </form>
        )}
      </div>
    </main>
  )
}
