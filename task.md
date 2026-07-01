# TASK.md - 삼다수 러닝 MVP 개발 작업 계획

**프로젝트명**: 삼다수 러닝 (Samdasoo Learning) - JPDC 임직원 교육 플랫폼 MVP  
**기준 문서**: PRD v0.1 + TECH.md v5.0  
**작성일**: 2026-07-01  
**상태**: 작업 계획 단계 (개발 미진행)

---

## 📋 작업 체크리스트

### Phase 1: 프로젝트 초기화 & 기본 설정
- [ ] 1.1 Next.js 프로젝트 생성 및 정적 Export 설정
- [ ] 1.2 Firebase 프로젝트 초기화 및 Firestore 구성
- [ ] 1.3 TypeScript, TailwindCSS, shadcn/ui 설정
- [ ] 1.4 개발 환경 변수 구성 (.env.local)
- [ ] 1.5 Firebase Functions v2 초기 설정 (Node.js 20, asia-northeast3)
- [ ] 1.6 Git 저장소 초기화 및 .gitignore 설정

### Phase 2: 코어 라이브러리 & 인프라
- [ ] 2.1 `lib/firebase.ts` - Firebase 초기화 (Modular SDK)
- [ ] 2.2 `lib/firestore-schema.ts` - 컬렉션 상수 중앙 관리
- [ ] 2.3 `lib/firestore-helpers.ts` - CRUD 공통 함수 (create/read/update/delete)
- [ ] 2.4 `types/user.ts` - User 타입 정의
- [ ] 2.5 `types/course.ts` - Course, QuizQuestion, CourseCategory 타입
- [ ] 2.6 `types/progress.ts` - Progress 타입
- [ ] 2.7 `lib/validation.ts` - Zod 스키마 (User, Course, Progress 등)

### Phase 3: 인증 시스템 (Auth)
- [ ] 3.1 `lib/auth.ts` - Firebase Auth 헬퍼 (signUp, signIn, signOut)
- [ ] 3.2 `hooks/useAuth.ts` - 인증 상태 관리 커스텀 훅
- [ ] 3.3 `/app/(auth)/login/page.tsx` - 로그인/가입 페이지
- [ ] 3.4 `/app/api/auth/callback` (또는 클라이언트 리다이렉트) - 인증 후 처리
- [ ] 3.5 미인증 사용자 `/login` 자동 리다이렉트 로직
- [ ] 3.6 함수: `functions/src/auth/` 폴더 (향후 필요 시 확장)
- [ ] 3.7 안뇽 캐릭터 표시 (로그인 페이지)

### Phase 4: 강의 관리 시스템 (Course CRUD)
- [ ] 4.1 Firestore 컬렉션 구조 생성 (courses, progress)
- [ ] 4.2 `functions/src/course/createCourse.ts` - 강의 생성 함수 (admin only)
- [ ] 4.3 `functions/src/course/updateCourse.ts` - 강의 수정 함수 (admin only)
- [ ] 4.4 `functions/src/course/deleteCourse.ts` - 강의 삭제 함수 (admin only)
- [ ] 4.5 `/admin/courses/page.tsx` - 강의 목록 (관리자)
- [ ] 4.6 `/admin/courses/edit?id=` - 강의 생성/수정 폼 (react-hook-form + Zod)
- [ ] 4.7 `components/forms/CourseForm.tsx` - 강의 폼 컴포넌트
- [ ] 4.8 권한 검사: Functions에서 `users.role === 'admin'` 확인

### Phase 5: 학습자 강의 수강 시스템
- [ ] 5.1 `/courses/page.tsx` - 강의 목록 (카테고리 필터, 검색)
- [ ] 5.2 `components/CourseCard.tsx` - 강의 카드 (이수 상태 배지 포함)
- [ ] 5.3 `/courses/detail?id=` - 강의 상세/열람 페이지 (쿼리 파라미터)
- [ ] 5.4 영상 콘텐츠 렌더 (YouTube 임베드)
- [ ] 5.5 문서 콘텐츠 렌더 (PDF 뷰어/텍스트)
- [ ] 5.6 "학습 시작" 버튼 → `functions/src/progress/startCourse.ts` 호출
- [ ] 5.7 진도 기록 UI (진행률 표시)
- [ ] 5.8 "완료" 버튼 → `functions/src/progress/updateProgress.ts` 호출

### Phase 6: 진도 & 이수 관리
- [ ] 6.1 `users/{uid}/progress/{courseId}` 서브컬렉션 구조
- [ ] 6.2 `functions/src/progress/startCourse.ts` - 수강 시작 (progress 생성)
- [ ] 6.3 `functions/src/progress/updateProgress.ts` - 진도 갱신
- [ ] 6.4 이수 조건 로직: 콘텐츠 완료 + (퀴즈 있으면) 합격
- [ ] 6.5 `completedAt` 타임스탐프 기록
- [ ] 6.6 `/my/page.tsx` - 내 학습현황 (이수/진행 목록)
- [ ] 6.7 `components/ProgressCard.tsx` - 진도 카드 컴포넌트

### Phase 7: 퀴즈 시스템
- [ ] 7.1 `types/quiz.ts` - QuizQuestion 타입 정의 (answerIndex 서버 전용)
- [ ] 7.2 `/courses/quiz?id=` - 퀴즈 응시 페이지 (쿼리 파라미터)
- [ ] 7.3 `components/QuizForm.tsx` - 퀴즈 폼 컴포넌트
- [ ] 7.4 `functions/src/quiz/submitQuiz.ts` - 퀴즈 채점 함수 (서버 채점, answerIndex 보관)
- [ ] 7.5 합격 기준 로직 (예: 60% 이상)
- [ ] 7.6 퀴즈 결과 화면 (점수, 합불, 넵 캐릭터 표시)
- [ ] 7.7 재응시 허용 (무제한, MVP)
- [ ] 7.8 QuizQuestionPublic 타입 (answerIndex 제외) - 클라이언트용

### Phase 8: 이수증 (Optional)
- [ ] 8.1 `/my/certificate?id=` - 이수증 페이지 (이름, 강의명, 이수일 표시)
- [ ] 8.2 브라우저 인쇄 또는 클라이언트 PDF 생성
- [ ] 8.3 사랑해 캐릭터 표시 (이수증)

### Phase 9: 관리자 대시보드
- [ ] 9.1 `/admin/page.tsx` - 관리자 대시보드 (이수 요약)
- [ ] 9.2 `/admin/progress/page.tsx` - 이수 현황 조회 페이지
- [ ] 9.3 `functions/src/admin/getEnrollmentOverview.ts` - 이수 현황 집계 함수
- [ ] 9.4 강의별/사용자별 이수율 표시
- [ ] 9.5 필터 기능 (강의, 부서)
- [ ] 9.6 CSV 내보내기 (옵션)
- [ ] 9.7 관리자 권한 검사

### Phase 10: 공지사항 (경량 옵션)
- [ ] 10.1 Firestore `notices` 컬렉션 구조
- [ ] 10.2 `/notice/page.tsx` - 공지사항 목록
- [ ] 10.3 `/notice/detail?id=` - 공지사항 상세
- [ ] 10.4 `functions/src/notice/createNotice.ts` (admin only)
- [ ] 10.5 `functions/src/notice/updateNotice.ts` (admin only)
- [ ] 10.6 `functions/src/notice/deleteNotice.ts` (admin only)
- [ ] 10.7 샘플 공지 게시글 데이터 생성

### Phase 11: UI/UX & 캐릭터 통합
- [ ] 11.1 삼다수 캐릭터 에셋 구성 (안뇽, 넵, 사랑해)
- [ ] 11.2 홈 페이지 (`/`) - 내 학습 요약, 추천 강의
- [ ] 11.3 안뇽 캐릭터: 로그인, 홈 환영, 빈 상태
- [ ] 11.4 넵 캐릭터: 제출 완료, 정답, 이수 완료
- [ ] 11.5 사랑해 캐릭터: 진도 독려, 응원 메시지
- [ ] 11.6 shadcn/ui 기본 컴포넌트 확장 (Card, Button, Input 등)
- [ ] 11.7 삼다수 블루 컬러 테마 적용 (#00AEEF)
- [ ] 11.8 반응형 디자인 (모바일 우선)
- [ ] 11.9 접근성 기본 적용 (키보드 포커스, 색 대비)

### Phase 12: 상태 관리 & 커스텀 훅
- [ ] 12.1 `lib/store.ts` - Zustand 스토어 (선택사항)
- [ ] 12.2 `hooks/useAuthUser.ts` - 현재 사용자 정보 훅
- [ ] 12.3 `hooks/useCourse.ts` - 강의 조회 훅
- [ ] 12.4 `hooks/useProgress.ts` - 진도 조회 훅
- [ ] 12.5 `hooks/useRealtimeProgress.ts` - 실시간 진도 구독 (optional)

### Phase 13: 에러 처리 & 로깅
- [ ] 13.1 FirebaseError 처리 표준 적용 (try-catch 패턴)
- [ ] 13.2 Functions에서 HttpsError 적절히 throw
- [ ] 13.3 사용자 친화적 오류 메시지 표시
- [ ] 13.4 Console 로그 정리 (개발/운영 모드 구분)
- [ ] 13.5 `components/ErrorBoundary.tsx` (선택사항)

### Phase 14: 테스트 작성
- [ ] 14.1 vitest 설정
- [ ] 14.2 단위 테스트: 퀴즈 채점 로직 (`functions/src/quiz/submitQuiz.test.ts`)
- [ ] 14.3 단위 테스트: 진도 계산 로직
- [ ] 14.4 단위 테스트: 인증 유틸 함수
- [ ] 14.5 단위 테스트: Zod 검증 스키마
- [ ] 14.6 Firestore 규칙 테스트 (선택사항)

### Phase 15: 성능 최적화
- [ ] 15.1 동적 import (`next/dynamic`) - 무거운 컴포넌트 분할
- [ ] 15.2 이미지 최적화 (Next.js Image, unoptimized: true)
- [ ] 15.3 Firestore 쿼리 최적화 (limit, where 조건)
- [ ] 15.4 번들 크기 분석 및 최적화
- [ ] 15.5 CDN 캐싱 설정 (firebase.json)

### Phase 16: 보안 & Firestore Rules
- [ ] 16.1 Firebase Authentication Rules 설정
- [ ] 16.2 Firestore Rules 작성 (읽기/쓰기 권한)
- [ ] 16.3 Functions 권한 검사 (admin, learner 역할 분리)
- [ ] 16.4 환경변수 관리 (NEXT_PUBLIC_ 구분)
- [ ] 16.5 XSS 방지 (textContent 사용)
- [ ] 16.6 퀴즈 정답 서버 보관 확인
- [ ] 16.7 CORS 설정 (필요 시)

### Phase 17: 샘플 데이터 & Seed
- [ ] 17.1 샘플 강의 6개 생성 (Firestore에 직접 또는 관리자 UI로)
- [ ] 17.2 샘플 사용자 생성 (관리자, 학습자)
- [ ] 17.3 샘플 진도/이수 데이터 생성
- [ ] 17.4 샘플 공지사항 3개 생성
- [ ] 17.5 Firestore seed script 작성 (선택사항)

### Phase 18: 빌드 & 배포 준비
- [ ] 18.1 `next.config.js` 검증 (output: export, unoptimized images)
- [ ] 18.2 `firebase.json` 검증 (hosting, functions 설정)
- [ ] 18.3 Functions 환경 변수 설정 (firebase-functions/params)
- [ ] 18.4 GitHub Actions CI/CD 파이프라인 설정 (선택사항)
- [ ] 18.5 로컬 빌드 테스트 (`pnpm build`)
- [ ] 18.6 Functions 빌드 테스트 (`functions && pnpm build`)

### Phase 19: 배포 & 운영
- [ ] 19.1 Firebase Hosting에 정적 파일 배포
- [ ] 19.2 Cloud Functions 배포 (asia-northeast3)
- [ ] 19.3 Firestore 인덱스 생성 (필요 시)
- [ ] 19.4 배포 후 기본 기능 테스트 (로그인, 강의 수강 등)
- [ ] 19.5 모니터링 대시보드 설정 (선택사항)

### Phase 20: 검수 & QA
- [ ] 20.1 기능별 검수 체크리스트 작성
- [ ] 20.2 학습자 흐름 테스트 (로그인 → 강의 → 퀴즈 → 이수)
- [ ] 20.3 관리자 흐름 테스트 (강의 생성 → 이수 현황 조회)
- [ ] 20.4 반응형 디자인 테스트 (모바일/태블릿/데스크톱)
- [ ] 20.5 브라우저 호환성 테스트 (Chrome, Edge, Safari)
- [ ] 20.6 성능 측정 (Lighthouse, Core Web Vitals)
- [ ] 20.7 보안 검토 (OWASP, 환경변수 노출 확인)

---

## 📊 Phase별 우선순위 & 의존성

```
Phase 1-2 (기초 구성) → Phase 3 (인증) → Phase 4-5 (강의 시스템)
                                          ↓
                                    Phase 6-7 (진도/퀴즈)
                                          ↓
                                    Phase 9 (관리자)
                                          ↓
                              Phase 11 (UI/캐릭터) - 병렬 가능
                                          ↓
                              Phase 12-13 (상태/에러)
                                          ↓
                              Phase 14-15 (테스트/성능)
                                          ↓
                              Phase 16-17 (보안/샘플)
                                          ↓
                              Phase 18-19 (배포)
                                          ↓
                              Phase 20 (QA/검수)
```

---

## 🔑 핵심 기술 결정사항

| 항목 | 선택 | 사유 |
|------|------|------|
| 프론트엔드 | Next.js (App Router) | 정적 Export, Firebase Hosting |
| 백엔드 | Firebase Functions v2 | 서버리스, 확장성 |
| 데이터베이스 | Firestore | Firebase 네이티브, 실시간 |
| 인증 | Firebase Auth | 통합, 간편 |
| 상태관리 | Zustand (선택) | 가볍고 단순 |
| UI 라이브러리 | shadcn/ui | 커스터마이징, 접근성 |
| 폼 관리 | react-hook-form + Zod | 타입 안전, 검증 |
| 스타일링 | TailwindCSS v4 | CSS-first, 모바일 우선 |
| 테스트 | vitest | 빠르고 경량 |
| 배포 | Firebase Hosting + Functions | 정적 Export + 서버리스 |

---

## ⚠️ 주요 제약사항 (TECH.md 기준)

| ID | 제약 | 대응 방안 |
|----|------|---------|
| SE-01 | `[param]` 동적 라우트 시 `generateStaticParams` 필수 | 동적 라우트 미사용 → 쿼리 파라미터 활용 |
| SE-02 | 런타임 생성 ID 경로 불가 | 강의/퀴즈/공지 상세 = `?id=` 쿼리 파라미터 |
| SE-03 | Route Handler 배포 안 됨 | 모든 서버 API = Firebase Functions Callable |
| SE-04 | `getServerSideProps` 불가 | 클라이언트 fetch 또는 Functions 호출 |
| SE-05 | `revalidate`/ISR 불가 | 클라이언트 재조회 또는 실시간 리스너 |

---

## 📝 파일 생성 계획 (핵심 파일 목록)

### Frontend
```
app/
  ├── (auth)/login/page.tsx
  ├── page.tsx (홈)
  ├── courses/
  │   ├── page.tsx (강의 목록)
  │   ├── detail/page.tsx (강의 상세)
  │   └── quiz/page.tsx (퀴즈)
  ├── my/page.tsx (내 학습현황)
  ├── admin/
  │   ├── page.tsx (대시보드)
  │   ├── courses/page.tsx (강의 관리)
  │   ├── courses/edit/page.tsx
  │   └── progress/page.tsx (이수 현황)
  └── notice/
      ├── page.tsx (공지 목록)
      └── detail/page.tsx (공지 상세)

components/
  ├── CourseCard.tsx
  ├── ProgressCard.tsx
  ├── QuizForm.tsx
  ├── forms/CourseForm.tsx
  ├── ui/ (shadcn/ui)
  └── characters/ (캐릭터 렌더 컴포넌트)

lib/
  ├── firebase.ts
  ├── firestore-schema.ts
  ├── firestore-helpers.ts
  ├── auth.ts
  ├── validation.ts
  └── store.ts (Zustand)

types/
  ├── index.ts
  ├── user.ts
  ├── course.ts
  ├── progress.ts
  └── quiz.ts

hooks/
  ├── useAuth.ts
  ├── useCourse.ts
  ├── useProgress.ts
  └── useRealtimeProgress.ts
```

### Firebase Functions
```
functions/
  ├── src/
  │   ├── index.ts
  │   ├── auth/ (향후 확장)
  │   ├── course/
  │   │   ├── createCourse.ts
  │   │   ├── updateCourse.ts
  │   │   └── deleteCourse.ts
  │   ├── progress/
  │   │   ├── startCourse.ts
  │   │   └── updateProgress.ts
  │   ├── quiz/
  │   │   └── submitQuiz.ts (핵심: 서버 채점)
  │   ├── admin/
  │   │   └── getEnrollmentOverview.ts
  │   ├── notice/ (optional)
  │   │   ├── createNotice.ts
  │   │   ├── updateNotice.ts
  │   │   └── deleteNotice.ts
  │   ├── types/ (Functions 전용 타입)
  │   ├── utils/firestore.ts (컬렉션 상수)
  │   └── lib/ (공통 함수)
  ├── package.json
  ├── tsconfig.json
  └── .env (로컬 개발용)
```

---

## 🎯 오픈 이슈 (PRD 16번 항목)

다음 사항은 개발 착수 전 확정 필요:

1. **역할 범위**: 학습자·관리자 2종으로 확정? 부서/팀 권한 필요? → **현재 2종 기본값**
2. **콘텐츠 모델**: "강의 단일 + 카테고리"로 확정? → **현재 기본값**
3. **기능 범위**: 퀴즈·이수증 포함 여부 확정? → **현재 포함 가정 (이수증은 옵션)**
4. **콘텐츠 주력**: 영상 vs 문서? → **현재 둘 다 지원**
5. **계정 정책**: 자체 가입(도메인 제한) vs 관리자 사전 등록 vs SSO? → **현재 자체 가입(도메인 제한 권장)**
6. **공지사항**: MVP 포함(경량) vs 제외? → **경량으로 포함 가정 (Phase 10)**
7. **이수 합격 기준** (예: 60%) 및 **재응시 정책** 확정 → **현재 60%, 무제한 재응시 가정**

---

## ✅ 개발 시작 전 체크리스트

- [ ] 위 오픈 이슈 7개 중 미확정 항목 확인
- [ ] 팀 내 기술 스택 동의
- [ ] Firebase 프로젝트 생성 및 접근 권한 확보
- [ ] 디자인/브랜딩 가이드 최종 확인 (삼다수 블루, 캐릭터 에셋)
- [ ] 샘플 강의 콘텐츠 준비 (영상 URL, PDF 파일)
- [ ] CI/CD 파이프라인 선택 (GitHub Actions or 수동 배포)
- [ ] 배포 환경 (Firebase 프로젝트명, 리전 asia-northeast3 확인)

---

## 📚 참고 문서

- **PRD.md** — 제품 요구사항 정의
- **TECH.md** — 기술 스택 & 구현 가이드
- PRD 섹션 7: 정보구조 & 화면 맵
- PRD 섹션 8: 데이터 모델
- TECH.md: 폴더 구조, 네이밍 규칙, 필수 구현 패턴
