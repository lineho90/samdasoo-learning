# PowerShell 배포 스크립트
# 사용: .\deploy.ps1

Write-Host "🚀 배포 시작!" -ForegroundColor Green
Write-Host ""

# 1. 타입 체크
Write-Host "📋 Step 1: TypeScript 타입 체크..." -ForegroundColor Cyan
npm run typecheck
if ($LASTEXITCODE -ne 0) {
  Write-Host "❌ 타입 체크 실패!" -ForegroundColor Red
  exit 1
}
Write-Host "✅ 타입 체크 완료!" -ForegroundColor Green
Write-Host ""

# 2. 빌드
Write-Host "🔨 Step 2: Next.js 빌드 중..." -ForegroundColor Cyan
npm run build
if ($LASTEXITCODE -ne 0) {
  Write-Host "❌ 빌드 실패!" -ForegroundColor Red
  exit 1
}
Write-Host "✅ 빌드 완료!" -ForegroundColor Green
Write-Host ""

# 3. Functions 빌드
Write-Host "🔨 Step 3: Cloud Functions 빌드 중..." -ForegroundColor Cyan
Set-Location functions
npm install --legacy-peer-deps
npm run build
if ($LASTEXITCODE -ne 0) {
  Write-Host "❌ Functions 빌드 실패!" -ForegroundColor Red
  Set-Location ..
  exit 1
}
Write-Host "✅ Functions 빌드 완료!" -ForegroundColor Green
Set-Location ..
Write-Host ""

# 4. Firebase 배포
Write-Host "🚀 Step 4: Firebase 배포 중..." -ForegroundColor Cyan
firebase deploy --only hosting,functions,firestore:rules
if ($LASTEXITCODE -ne 0) {
  Write-Host "❌ Firebase 배포 실패!" -ForegroundColor Red
  exit 1
}
Write-Host "✅ Firebase 배포 완료!" -ForegroundColor Green
Write-Host ""

# 5. 배포 완료 메시지
Write-Host "════════════════════════════════════════════════════════" -ForegroundColor Green
Write-Host "✅ 배포 완료!" -ForegroundColor Green
Write-Host "════════════════════════════════════════════════════════" -ForegroundColor Green
Write-Host ""
Write-Host "🌐 호스팅 URL:" -ForegroundColor Cyan
Write-Host "https://<PROJECT_ID>.web.app" -ForegroundColor Cyan
Write-Host ""
Write-Host "📊 Firebase 콘솔:" -ForegroundColor Cyan
Write-Host "https://console.firebase.google.com" -ForegroundColor Cyan
Write-Host ""
