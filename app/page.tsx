import Link from 'next/link'

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-gradient-to-b from-samdasoo-light to-white p-4">
      <div className="w-full max-w-4xl text-center">
        {/* 캐릭터 이모지 애니메이션 */}
        <div className="mb-8 flex justify-center">
          <div className="relative">
            <div className="h-40 w-40 rounded-full bg-samdasoo-blue bg-opacity-10 flex items-center justify-center border-4 border-samdasoo-blue border-opacity-30">
              <span className="text-7xl animate-bounce">🐧</span>
            </div>
            <div className="absolute -right-4 -top-4 text-3xl">💙</div>
            <div className="absolute -left-4 bottom-4 text-3xl">✨</div>
          </div>
        </div>

        {/* 제목 */}
        <h1 className="mb-4 text-5xl font-bold text-gray-900">
          삼다수 러닝
        </h1>
        <p className="mb-2 text-2xl text-samdasoo-blue font-semibold">
          JPDC 임직원 교육 플랫폼
        </p>
        <p className="mb-12 text-lg text-gray-600">
          안녕하세요! 무울이와 함께 재미있게 학습해보세요 🎉
        </p>

        {/* 특징 섹션 */}
        <div className="mb-12 grid gap-6 sm:grid-cols-3">
          <div className="card p-6">
            <div className="mb-3 text-4xl">📚</div>
            <h3 className="font-semibold text-gray-900">다양한 강의</h3>
            <p className="text-sm text-gray-600 mt-2">
              회사소개, 법정의무교육, 직무교육
            </p>
          </div>
          <div className="card p-6">
            <div className="mb-3 text-4xl">✅</div>
            <h3 className="font-semibold text-gray-900">체계적 학습</h3>
            <p className="text-sm text-gray-600 mt-2">
              진도관리, 퀴즈, 이수증
            </p>
          </div>
          <div className="card p-6">
            <div className="mb-3 text-4xl">📊</div>
            <h3 className="font-semibold text-gray-900">이수현황</h3>
            <p className="text-sm text-gray-600 mt-2">
              학습 진도를 한눈에 확인
            </p>
          </div>
        </div>

        {/* 소개 텍스트 */}
        <div className="mb-12 rounded-lg bg-samdasoo-light p-8 border-l-4 border-samdasoo-blue">
          <p className="text-lg text-gray-700 leading-relaxed">
            삼다수 러닝은 JPDC 임직원들을 위한 <strong>온라인 교육 플랫폼</strong>입니다.
            <br />
            집, 사무실, 어디서나 자신의 페이스에 맞춰 강의를 수강할 수 있습니다.
            <br />
            <span className="text-samdasoo-blue font-semibold">
              무울이와 함께 시작하세요! 🐧
            </span>
          </p>
        </div>

        {/* CTA 버튼 */}
        <div className="flex flex-col gap-4 sm:flex-row sm:justify-center">
          <Link
            href="/login"
            className="inline-flex items-center justify-center rounded-lg bg-samdasoo-blue px-8 py-3 font-semibold text-white hover:bg-samdasoo-dark transition-all hover:shadow-lg transform hover:scale-105"
          >
            🚀 시작하기
          </Link>
          <Link
            href="/courses"
            className="inline-flex items-center justify-center rounded-lg border-2 border-samdasoo-blue px-8 py-3 font-semibold text-samdasoo-blue hover:bg-samdasoo-light transition-all"
          >
            📚 강의 미리보기
          </Link>
        </div>

        {/* FAQ */}
        <div className="mt-16 text-left">
          <h2 className="mb-6 text-2xl font-bold text-gray-900 text-center">
            자주 묻는 질문
          </h2>
          <div className="space-y-4">
            <details className="card p-4 cursor-pointer hover:bg-gray-50">
              <summary className="font-semibold text-gray-900">
                가입은 어떻게 하나요?
              </summary>
              <p className="mt-3 text-gray-600 text-sm">
                로그인 페이지에서 이메일과 비밀번호로 가입할 수 있습니다. 회사 이메일 사용을 권장합니다.
              </p>
            </details>
            <details className="card p-4 cursor-pointer hover:bg-gray-50">
              <summary className="font-semibold text-gray-900">
                강의는 언제 수강할 수 있나요?
              </summary>
              <p className="mt-3 text-gray-600 text-sm">
                24시간 언제든지 수강할 수 있습니다. 모바일/태블릿/PC 모두 지원합니다.
              </p>
            </details>
            <details className="card p-4 cursor-pointer hover:bg-gray-50">
              <summary className="font-semibold text-gray-900">
                이수증은 어떻게 받나요?
              </summary>
              <p className="mt-3 text-gray-600 text-sm">
                강의를 완료하고 퀴즈에 합격하면 이수증을 받을 수 있습니다.
              </p>
            </details>
          </div>
        </div>

        {/* 푸터 */}
        <div className="mt-16 pt-8 border-t border-gray-300">
          <div className="flex justify-center gap-4 mb-4 text-sm">
            <Link href="/notice" className="text-gray-600 hover:text-samdasoo-blue">
              공지사항
            </Link>
            <span className="text-gray-300">•</span>
            <a href="mailto:lineho90@gmail.com" className="text-gray-600 hover:text-samdasoo-blue">
              문의
            </a>
          </div>
          <p className="text-sm text-gray-500">
            © 2026 JPDC. All rights reserved.
          </p>
          <p className="text-xs text-gray-400 mt-2">
            Made with 💙 by Claude
          </p>
        </div>
      </div>
    </main>
  )
}
