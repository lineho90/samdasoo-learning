# 배포 가이드

## 🚀 배포 전 체크리스트

배포 전에 다음 사항을 확인하세요:

### 1. 환경 설정

```bash
# .env.local 파일 생성 (템플릿에서)
cp .env.example .env.local

# Firebase 설정값 입력
# NEXT_PUBLIC_FIREBASE_API_KEY=...
# NEXT_PUBLIC_FIREBASE_PROJECT_ID=...
```

### 2. 로컬 테스트

```bash
# 개발 서버 실행
pnpm dev

# 정적 빌드 테스트
pnpm build
pnpm start  # 또는 firebase serve

# 타입 체크
pnpm exec tsc --noEmit
```

### 3. 코드 검수

```bash
# 린트 확인
pnpm lint

# 테스트 실행
pnpm test

# 커밋 준비
git status
git diff
```

---

## 📋 수동 배포 (로컬)

### 1단계: Firebase 로그인

```bash
firebase login
```

### 2단계: 프로젝트 설정

```bash
# 현재 프로젝트 확인
firebase projects:list

# 프로젝트 선택 (없으면 firebase init)
firebase use --add
```

### 3단계: 빌드

```bash
# 프론트엔드 빌드
pnpm build

# Functions 빌드
cd functions && pnpm install && pnpm run build && cd ..
```

### 4단계: 배포

```bash
# 전체 배포
firebase deploy

# 또는 선택적 배포
firebase deploy --only hosting        # 호스팅만
firebase deploy --only functions      # Functions만
firebase deploy --only firestore:rules  # Rules만
```

### 5단계: 확인

```bash
# 배포 상태 확인
firebase status

# 호스팅 URL 확인
firebase hosting:sites:list
```

---

## 🤖 자동 배포 (GitHub Actions)

### GitHub Secrets 설정

GitHub 레포지토리 Settings → Secrets and variables → Actions에서 다음을 추가:

| Secret | 값 | 출처 |
|--------|-----|------|
| `FIREBASE_PROJECT_ID` | 프로젝트 ID | Firebase 콘솔 |
| `FIREBASE_API_KEY` | API Key | Firebase 콘솔 → 설정 |
| `FIREBASE_AUTH_DOMAIN` | 인증 도메인 | Firebase 콘솔 → 설정 |
| `FIREBASE_STORAGE_BUCKET` | 스토리지 버킷 | Firebase 콘솔 → 설정 |
| `FIREBASE_MESSAGING_SENDER_ID` | 메시징 발신자 ID | Firebase 콘솔 → 설정 |
| `FIREBASE_APP_ID` | 앱 ID | Firebase 콘솔 → 설정 |
| `FIREBASE_SERVICE_ACCOUNT` | 서비스 계정 JSON | Firebase 콘솔 → 서비스 계정 |

### Firebase 서비스 계정 JSON 생성

1. [Firebase 콘솔](https://console.firebase.google.com) 접속
2. 프로젝트 선택 → 설정 (⚙️) → 서비스 계정
3. "새 비공개 키 생성" 클릭
4. JSON 파일 전체 내용을 `FIREBASE_SERVICE_ACCOUNT`에 복사

```bash
# 또는 CLI로 생성
firebase init --export-default
```

### 자동 배포 작동 방식

```
Push to main branch
        ↓
GitHub Actions 트리거
        ↓
1. 코드 체크아웃
2. 의존성 설치
3. 타입 체크
4. Next.js 빌드
5. Functions 빌드
6. Firebase 배포 (Hosting + Functions + Rules)
        ↓
배포 완료 ✅
```

---

## 🔧 배포 스크립트

### 로컬 배포 스크립트

```bash
#!/bin/bash
# deploy.sh

set -e

echo "🚀 배포 시작..."

# 타입 체크
echo "📋 타입 체크 중..."
pnpm exec tsc --noEmit

# 빌드
echo "🔨 빌드 중..."
pnpm build

# Functions 빌드
echo "🔨 Functions 빌드 중..."
cd functions && pnpm install && pnpm run build && cd ..

# 배포
echo "🚀 Firebase 배포 중..."
firebase deploy

echo "✅ 배포 완료!"
echo "호스팅 URL: https://$(firebase projects:list --json | jq -r '.[0].projectId').web.app"
```

사용:
```bash
chmod +x deploy.sh
./deploy.sh
```

---

## ⚠️ 배포 후 확인

### 1. 호스팅 확인

```bash
# 배포된 사이트 방문
https://<PROJECT_ID>.web.app
```

### 2. Functions 로그 확인

```bash
firebase functions:log
```

### 3. Firestore 데이터 확인

Firebase 콘솔 → Firestore Database → 데이터 탭

### 4. 에러 모니터링

Firebase 콘솔 → Functions → 로그

---

## 🚨 배포 실패 대응

### 문제: 타입 에러

```bash
# 타입 체크
pnpm exec tsc --noEmit

# 수정 후 재배포
firebase deploy --only hosting
```

### 문제: 빌드 실패

```bash
# 캐시 제거
rm -rf .next out node_modules
pnpm install
pnpm build
```

### 문제: Functions 배포 실패

```bash
# Functions 빌드 체크
cd functions
pnpm run build  # 에러 확인

# 오류 수정 후
pnpm run build
cd ..
firebase deploy --only functions
```

### 문제: Firestore Rules 배포 실패

```bash
# Rules 문법 검사
firebase emulators:start --only firestore

# 콘솔에서 Rules 문법 검증
firebase deploy --only firestore:rules
```

### 문제: 환경변수 누락

```bash
# GitHub Secrets 확인
# Settings → Secrets and variables → Actions

# 로컬: .env.local 확인
cat .env.local  # 필수 변수 확인
```

---

## 📊 배포 모니터링

### Firebase 콘솔 체크

- **Hosting**: 배포 이력, 트래픽
- **Functions**: 실행 로그, 성능
- **Firestore**: 읽기/쓰기 작업, 저장소
- **Authentication**: 사용자 수

### 커스텀 모니터링

```typescript
// lib/monitoring.ts (향후 추가 가능)
import { initializeAnalytics } from 'firebase/analytics'

export const analytics = initializeAnalytics(app)
```

---

## 🔄 롤백

배포 후 문제 발생 시:

### 1. Hosting 롤백

```bash
firebase hosting:channel:list   # 이전 배포 확인
firebase hosting:clone <version>  # 이전 버전으로 복구
```

### 2. Functions 롤백

Functions는 자동으로 이전 버전을 유지하지 않으므로:
- 이전 commit으로 checkout
- 다시 빌드/배포

### 3. Firestore 복구

- Firebase 백업 (자동 백업 설정 권장)
- 필요시 수동 복구

---

## 📞 배포 지원

배포 중 문제 발생 시:
- Firebase 로그 확인: `firebase functions:log`
- GitHub Actions 로그 확인
- Firebase 콘솔 상태 페이지 확인
- 관리자에게 보고: lineho90@gmail.com

---

## 📚 참고 자료

- [Firebase 배포 가이드](https://firebase.google.com/docs/hosting/deploy)
- [Firebase Functions 배포](https://firebase.google.com/docs/functions/get-started/deploy)
- [GitHub Actions](https://docs.github.com/en/actions)
- [firebase-tools CLI](https://firebase.google.com/docs/cli)
