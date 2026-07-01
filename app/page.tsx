import Link from 'next/link'

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-gradient-to-b from-samdasoo-light to-white p-4">
      <div className="w-full max-w-2xl text-center">
        {/* 캐릭터 플레이스홀더 */}
        <div className="mb-8 flex justify-center">
          <div className="h-32 w-32 rounded-full bg-samdasoo-blue bg-opacity-20 flex items-center justify-center">
            <span className="text-4xl">😊</span>
          </div>
        </div>

        {/* 제목 */}
        <h1 className="mb-4 text-4xl font-bold text-gray-900">
          삼다수 러닝
        </h1>
        <p className="mb-8 text-lg text-gray-600">
          JPDC 임직원 교육 플랫폼
        </p>

        {/* 소개 텍스트 */}
        <p className="mb-12 text-gray-700">
          회사 소개, 법정 의무교육, 직무 교육을 온라인으로 수강하세요.
          <br />
          무울이와 함께 재미있는 학습을 시작하세요!
        </p>

        {/* CTA 버튼 */}
        <div className="flex flex-col gap-4 sm:flex-row sm:justify-center">
          <Link
            href="/login"
            className="inline-flex items-center justify-center rounded-lg bg-samdasoo-blue px-8 py-3 font-semibold text-white hover:bg-samdasoo-dark transition-colors"
          >
            로그인
          </Link>
          <Link
            href="/courses"
            className="inline-flex items-center justify-center rounded-lg border-2 border-samdasoo-blue px-8 py-3 font-semibold text-samdasoo-blue hover:bg-samdasoo-light transition-colors"
          >
            강의 보기
          </Link>
        </div>

        {/* 푸터 */}
        <div className="mt-16 pt-8 border-t border-gray-300">
          <p className="text-sm text-gray-500">
            © 2026 JPDC. All rights reserved.
          </p>
        </div>
      </div>
    </main>
  )
}
