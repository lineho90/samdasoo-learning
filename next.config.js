/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'export',  // 정적 Export (SSR 비활성화)
  reactStrictMode: true,
  images: {
    unoptimized: true,  // Firebase Hosting은 이미지 최적화 미지원
  },
  trailingSlash: true,  // 정적 호스팅 권장

  // Path alias
  webpack: (config) => {
    return config
  },
}

export default nextConfig
