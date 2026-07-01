# 삼다수 러닝 (Samdasoo Learning)

JPDC 임직원 교육 플랫폼 MVP

## 📋 개요

- **제품명**: 삼다수 러닝 — JPDC 사내 교육 플랫폼
- **기술 스택**: Next.js 15 + Firebase + TypeScript
- **배포**: Firebase Hosting + Cloud Functions

## 🚀 시작하기

### 사전 요구사항

- Node.js 20+
- pnpm 8+
- Firebase CLI
- Firebase 프로젝트 (사전 생성 필요)

### 1. 환경 설정

```bash
# .env.local 파일 생성 (템플릿: .env.example)
cp .env.example .env.local

# Firebase 설정값 입력
# NEXT_PUBLIC_FIREBASE_API_KEY=...
# NEXT_PUBLIC_FIREBASE_PROJECT_ID=...
```

### 2. 의존성 설치

```bash
# 프론트엔드 의존성
pnpm install

# Firebase Functions 의존성
cd functions
pnpm install
cd ..
```

### 3. 로컬 개발

```bash
# 개발 서버 시작
pnpm dev

# Firebase Emulator 실행 (선택)
firebase emulators:start
```

접속: http://localhost:3000

### 4. 빌드 & 배포

```bash
# 정적 빌드
pnpm build

# Firebase 배포
firebase deploy

# 호스팅만 배포
firebase deploy --only hosting

# Functions만 배포
firebase deploy --only functions
```

## 📁 프로젝트 구조

```
project/
├── app/                    # Next.js 페이지 (정적 Export)
│   ├── (auth)/login/      # 로그인 / 가입
│   ├── courses/           # 강의 목록, 상세
│   ├── admin/             # 관리자 페이지
│   ├── my/                # 내 학습현황
│   └── notice/            # 공지사항 (옵션)
├── components/            # 재사용 컴포넌트
├── lib/                   # 라이브러리 & 헬퍼
│   ├── firebase.ts        # Firebase 초기화
│   ├── firestore-schema.ts  # 컬렉션 상수 (중앙 관리)
│   ├── firestore-helpers.ts # CRUD 공통 함수
│   ├── auth.ts            # 인증 헬퍼
│   └── validation.ts      # Zod 스키마
├── types/                 # TypeScript 타입
├── hooks/                 # 커스텀 훅
├── functions/             # Firebase Functions
│   ├── src/
│   │   ├── course/        # 강의 CRUD
│   │   ├── progress/      # 진도 관리
│   │   ├── quiz/          # 퀴즈 채점
│   │   ├── admin/         # 관리자 기능
│   │   └── utils/         # 공통 유틸
│   ├── package.json
│   └── tsconfig.json
├── firebase.json
├── next.config.js
└── task.md               # 작업 계획서
```

## 🔧 기술 가이드

### Firestore 경로 사용

```typescript
// ❌ 금지: 문자열 직접 입력
const path = 'users/uid123'

// ✅ 권장: getCollectionPath 사용
import { getCollectionPath } from '@/lib/firestore-schema'
const path = getCollectionPath.user('uid123')
```

### Firestore 읽기

```typescript
import { getDocument } from '@/lib/firestore-helpers'
import { getCollectionPath } from '@/lib/firestore-schema'

const course = await getDocument(getCollectionPath.course('course123'))
```

### Firebase Functions 호출

```typescript
import { httpsCallable } from 'firebase/functions'
import { functions } from '@/lib/firebase'

const createCourse = httpsCallable(functions, 'createCourse')
const result = await createCourse({ title: '...' })
```

### 타입 정의

```typescript
import type { User, Course, Progress } from '@/types'
```

## 📊 핵심 데이터 모델

### Users Collection
```typescript
{
  uid: string
  email: string
  name: string
  department: string
  role: 'learner' | 'admin'
  createdAt: string (ISO)
}
```

### Courses Collection
```typescript
{
  title: string
  description: string
  category: 'company' | 'legal' | 'job' | 'safety'
  contentType: 'video' | 'document'
  contentUrl: string
  status: 'active' | 'inactive'
  quiz: QuizQuestion[] | null
  createdAt: string (ISO)
  updatedAt: string | null
}
```

### Progress (users/{uid}/progress/{courseId})
```typescript
{
  courseId: string
  status: 'in_progress' | 'completed'
  progressPercent: number
  quizScore: number | null
  startedAt: string (ISO)
  completedAt: string | null
}
```

## 🛡️ 보안

- Firebase Auth로 인증 관리
- Firestore Rules로 데이터 접근 제어
- Functions에서 권한 검사 (admin/learner)
- 퀴즈 정답은 서버에만 보관

## 📝 개발 체크리스트

- [x] 프로젝트 초기화
- [x] TypeScript 설정
- [x] Firebase 설정
- [x] 기본 타입 정의
- [x] 라이브러리 작성
- [x] 로그인 페이지
- [ ] 강의 관리 (CRUD)
- [ ] 강의 수강
- [ ] 진도 관리
- [ ] 퀴즈 시스템
- [ ] 관리자 대시보드
- [ ] 테스트
- [ ] 배포

자세한 작업 계획은 [task.md](./task.md) 참고

## 📞 문의

- 담당자: JPDC 교육팀
- 이메일: lineho90@gmail.com

## 📄 라이센스

JPDC Internal Project
