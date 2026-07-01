# 배포 체크리스트 - 삼다수 러닝

**배포 날짜**: 2026-07-01  
**상태**: ✅ 준비 완료

---

## ✅ 배포 전 필수 체크

### 1단계: Firebase 프로젝트 생성

- [ ] [Firebase 콘솔](https://console.firebase.google.com) 접속
- [ ] 새 프로젝트 생성
  ```
  프로젝트명: samdasoo-learning (또는 선택)
  위치: 대한민국
  ```
- [ ] Google Analytics 활성화 (선택)

### 2단계: Firebase 서비스 설정

#### Authentication 활성화
- [ ] Firebase 콘솔 → Authentication
- [ ] "이메일/비밀번호" 활성화
- [ ] 이메일 확인 필수 설정 (권장)

#### Firestore 생성
- [ ] Firebase 콘솔 → Firestore Database
- [ ] 모드: **프로덕션** (규칙으로 보안 설정)
- [ ] 위치: **asia-northeast3** (한국)

#### Cloud Functions 활성화
- [ ] Firebase 콘솔 → Cloud Functions
- [ ] Node.js 20 런타임 지원 확인

#### Hosting 활성화
- [ ] Firebase 콘솔 → Hosting
- [ ] 사이트 생성

### 3단계: Firebase 서비스 계정 생성

- [ ] Firebase 콘솔 → 설정 (⚙️) → 서비스 계정
- [ ] "새 비공개 키 생성" 클릭
- [ ] JSON 파일 다운로드
- [ ] **안전한 곳에 보관** (git 무시)

### 4단계: Firebase 설정값 수집

Firebase 콘솔 → 프로젝트 설정에서 다음 정보 복사:

```
프로젝트 ID:          [FIREBASE_PROJECT_ID]
API 키:              [FIREBASE_API_KEY]
인증 도메인:          [FIREBASE_AUTH_DOMAIN]
스토리지 버킷:        [FIREBASE_STORAGE_BUCKET]
메시징 발신자 ID:     [FIREBASE_MESSAGING_SENDER_ID]
앱 ID:              [FIREBASE_APP_ID]
```

### 5단계: GitHub Secrets 설정

GitHub 레포지토리 → Settings → Secrets and variables → Actions

**다음 Secrets 추가:**

| Secret | 값 | 비고 |
|--------|-----|------|
| `FIREBASE_PROJECT_ID` | 프로젝트 ID | Firebase 콘솔에서 복사 |
| `FIREBASE_API_KEY` | API Key | Firebase 콘솔 → 설정에서 복사 |
| `FIREBASE_AUTH_DOMAIN` | 인증 도메인 | `[PROJECT_ID].firebaseapp.com` |
| `FIREBASE_STORAGE_BUCKET` | 스토리지 버킷 | `[PROJECT_ID].appspot.com` |
| `FIREBASE_MESSAGING_SENDER_ID` | 메시징 발신자 ID | Firebase 콘솔에서 복사 |
| `FIREBASE_APP_ID` | 앱 ID | Firebase 콘솔에서 복사 |
| `FIREBASE_SERVICE_ACCOUNT` | 서비스 계정 JSON | **전체 JSON 파일 내용** (한 줄로) |

**서비스 계정 JSON 추가 방법:**
```bash
# 다운로드한 JSON 파일 전체 내용을 복사
cat downloaded-service-account.json

# GitHub Secrets의 FIREBASE_SERVICE_ACCOUNT에 붙여넣기
# (여러 줄이어도 됨 - GitHub이 자동 처리)
```

---

## ✅ 로컬 배포 테스트

### 1단계: 환경 설정

```bash
# .env.local 파일 생성
cp .env.example .env.local

# Firebase 설정값 입력
NEXT_PUBLIC_FIREBASE_API_KEY=your_api_key
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your_project_id
# ... 나머지 설정값
```

### 2단계: Firebase CLI 설정

```bash
# Firebase로 로그인
firebase login

# 프로젝트 선택
firebase use --add
# 프롬프트:
# Which project do you want to add? → 프로젝트 선택
# What alias do you want to use for this project? → "default" 입력
```

### 3단계: 빌드

```bash
# 프론트엔드 빌드
pnpm build

# Functions 빌드
cd functions
pnpm install
pnpm run build
cd ..

# 빌드 결과 확인
# out/ 폴더 생성됨 (Next.js 정적)
# functions/lib/ 폴더 생성됨 (Cloud Functions)
```

### 4단계: 로컬 배포 테스트

```bash
# Firebase 에뮬레이터 실행 (선택)
firebase emulators:start

# 또는 직접 배포 시뮬레이션
firebase deploy --dry-run
```

### 5단계: 실제 배포

```bash
# 전체 배포
firebase deploy

# 또는 선택적 배포
firebase deploy --only hosting          # 프론트엔드만
firebase deploy --only functions        # Functions만
firebase deploy --only firestore:rules  # Rules만
```

### 6단계: 배포 확인

```bash
# 호스팅 URL 확인
firebase hosting:sites:list

# Functions 배포 확인
firebase functions:log --tail

# Firestore 접근 확인
firebase firestore:delete --all --yes   # 필요 시에만 - 데이터 삭제 주의!
```

---

## ✅ GitHub Actions 자동 배포

### 자동 배포 작동 방식

```
git push origin main
         ↓
GitHub Actions 트리거 (.github/workflows/deploy.yml)
         ↓
1. 코드 체크아웃
2. 의존성 설치
3. TypeScript 타입 체크
4. Next.js 빌드
5. Cloud Functions 빌드
6. Firebase 배포 (자동)
         ↓
✅ 배포 완료
```

### GitHub Actions 상태 확인

- GitHub 레포지토리 → Actions 탭
- 최신 워크플로우 확인
- 배포 로그 확인

---

## ✅ 배포 후 검증

### 1단계: 호스팅 확인

```bash
# 브라우저에서 접속
https://<PROJECT_ID>.web.app

# 또는
firebase hosting:sites:list
# 출력된 URL로 접속
```

**확인 항목:**
- [ ] 페이지 로드 가능
- [ ] 로그인/가입 페이지 표시
- [ ] 스타일링 정상
- [ ] 이미지 로드됨

### 2단계: 기능 검증

```bash
# 로그인 테스트
# 1. 회원가입 시도
# 2. 로그인 시도
# 3. 강의 목록 확인

# 강의 수강 테스트 (관리자 계정으로)
# 1. 강의 생성
# 2. 학습자 계정으로 수강 시작
# 3. 퀴즈 응시
# 4. 이수 완료
```

### 3단계: Firebase 콘솔 확인

**Authentication:**
- [ ] 생성된 사용자 표시

**Firestore:**
- [ ] `users` 컬렉션에 데이터
- [ ] `courses` 컬렉션에 데이터
- [ ] `progress` 서브컬렉션에 데이터

**Functions:**
- [ ] 함수 목록에 8개 함수 표시
- [ ] 함수별 실행 로그 확인

**Hosting:**
- [ ] 배포 이력 표시
- [ ] 트래픽 통계 (로드 가능)

### 4단계: 보안 검증

```bash
# Firestore Rules 확인
# 1. 미인증 사용자 접근 불가 확인
# 2. 다른 사용자 데이터 읽기 불가 확인
# 3. 클라이언트 직접 쓰기 불가 확인
```

---

## ⚠️ 트러블슈팅

### 배포 실패 시

**에러: "Project not initialized"**
```bash
firebase use --add
# 프로젝트 선택
```

**에러: "Authentication required"**
```bash
firebase logout
firebase login
```

**에러: "Functions deployment failed"**
```bash
cd functions
pnpm install
pnpm run build
cd ..
firebase deploy --only functions
```

**에러: "Hosting deployment failed"**
```bash
rm -rf out
pnpm build
firebase deploy --only hosting
```

### 런타임 에러 시

**Functions 로그 확인:**
```bash
firebase functions:log --tail
```

**콘솔 에러 확인:**
- 브라우저 개발자 도구 (F12)
- Network 탭에서 API 호출 확인
- Console 탭에서 에러 확인

---

## 📋 최종 체크리스트

### 배포 전

- [ ] `.env.local` 생성 및 설정값 입력
- [ ] `pnpm build` 성공
- [ ] `firebase deploy --dry-run` 성공
- [ ] 모든 GitHub Secrets 설정 완료
- [ ] Firestore Rules 배포 확인

### 배포 중

- [ ] `firebase deploy` 실행
- [ ] 배포 완료 대기 (2-5분)
- [ ] 배포 로그 확인

### 배포 후

- [ ] 호스팅 URL 접속 가능
- [ ] 로그인/가입 동작
- [ ] 강의 조회 가능
- [ ] 관리자 기능 동작
- [ ] Firebase 콘솔에서 데이터 확인

---

## 🎯 배포 후 운영

### 정기 점검

**일일:**
- [ ] 호스팅 상태 확인
- [ ] Functions 에러 로그 확인
- [ ] 사용자 피드백 모니터링

**주간:**
- [ ] Firestore 스토리지 사용량 확인
- [ ] Functions 실행 시간 모니터링
- [ ] 성능 지표 분석

**월간:**
- [ ] 보안 검토
- [ ] 백업 확인
- [ ] 비용 검토

### 버전 관리

**새 버전 배포:**
```bash
# 1. 로컬에서 테스트
pnpm build
firebase deploy --dry-run

# 2. Git 커밋
git add .
git commit -m "Release v0.1.1"

# 3. 푸시 (GitHub Actions 자동 배포)
git push origin main
```

### 롤백

**이전 버전으로 복구:**
```bash
# Hosting 이전 버전 확인
firebase hosting:channel:list

# 이전 버전으로 복구
firebase hosting:clone <previous-version>
```

---

## 🎉 배포 완료!

**축하합니다!** 삼다수 러닝이 운영 중입니다.

배포 URL: `https://<PROJECT_ID>.web.app`

### 이제 해야 할 일

1. **사용자 안내**
   - 접속 URL 공유
   - 로그인 방법 설명
   - 사용 가이드 배포

2. **모니터링**
   - Firebase 콘솔 정기 확인
   - 에러 로그 모니터링
   - 사용자 피드백 수집

3. **개선 계획**
   - 버그 수정
   - 성능 최적화
   - 신규 기능 개발

---

## 📞 지원

배포 중 문제 발생 시:

1. **DEPLOY.md** 참고
2. **Firebase 콘솔** 에러 로그 확인
3. **GitHub Actions** 배포 로그 확인
4. **관리자에게 보고**: lineho90@gmail.com

---

**삼다수 러닝 MVP 배포 완료! 🚀**
