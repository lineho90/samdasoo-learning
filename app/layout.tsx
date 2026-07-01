import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: '삼다수 러닝 - JPDC 임직원 교육 플랫폼',
  description: 'JPDC 임직원을 위한 온라인 교육 플랫폼',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="ko">
      <body className="bg-white text-gray-900">
        {children}
      </body>
    </html>
  )
}
