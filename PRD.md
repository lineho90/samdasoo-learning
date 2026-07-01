# PRD — JPDC 임직원 교육 사이트 (MVP)

- **제품명(가칭)**: 삼다수 러닝 (Samdasoo Learning) — JPDC 사내 교육 플랫폼
- **작성일**: 2026-07-01
- **버전**: v0.1 (MVP)
- **기준 기술 문서**: `TECH.md v5.0` (Next.js 정적 Export + Firebase). **변경 없이 그대로 준수.**

---

## 1. 개요

JPDC(제주특별자치도개발공사) 임직원을 위한 사내 교육 웹 플랫폼이다. 회사·제품(삼다수) 소개, 법정 의무교육, 직무 교육을 온라인으로 수강하고 이수 여부를 관리한다. 삼다수 브랜드 캐릭터(무울이)를 UI 전반에 활용해 친근한 학습 경험을 제공한다.

본 MVP는 핵심 학습 흐름(**로그인 → 강의 수강 → 퀴즈 → 이수**)과 관리자의 **강의/이수 관리**에 집중한다.

---

## 2. 목표

### 2.1 배경 / 문제
- 신규 입사자·재직자 교육이 오프라인·문서 중심으로 흩어져 있어 이수 관리와 진도 파악이 어렵다.
- 반복되는 법정 의무교육을 온라인으로 표준화할 필요가 있다.

### 2.2 목표 (MVP)
- 임직원이 웹/모바일에서 강의를 수강하고 이수할 수 있다.
- 관리자가 강의를 등록·관리하고 임직원 이수 현황을 확인할 수 있다.
- 삼다수 캐릭터로 브랜드 일관성과 친근함을 제공한다.

### 2.3 비목표 (Out of Scope, MVP 제외)
- 외부 LMS 연동, SCORM/xAPI
- 실시간 화상 강의·웨비나
- 결제·유료 과정
- 상세 리포팅/BI 대시보드, 조직도 자동 연동
- 다국어 (초기 한국어만)

---

## 3. 대상 사용자 & 역할

| 역할 | 설명 | 주요 행동 |
|------|------|-----------|
| 학습자 (Learner) | 전 JPDC 임직원 | 강의 열람, 진도 학습, 퀴즈 응시, 이수 확인 |
| 관리자 (Admin) | 교육 담당자 / HR | 강의 등록·수정·삭제, 임직원 이수 현황 조회 |

---

## 4. 핵심 가정 (미확정 → 기본값으로 진행)

> 아래는 협의가 끝나지 않은 항목의 기본 가정이다. 확정 시 반영·수정한다. (하단 **16. 오픈 이슈** 참고)

1. 역할은 **학습자·관리자 2종**. 부서/팀 단위 권한 세분화는 Post-MVP.
2. 콘텐츠는 **"강의(Course)" 단일 모델 + 카테고리**로 통일.
3. MVP에 **퀴즈 포함**, 수료증은 간단한 **이수증(옵션)** 으로 제공.
4. 강의 본문은 **영상**(유튜브 임베드/Storage)과 **문서**(PDF/텍스트) 모두 지원.
5. 로그인은 **이메일/비밀번호**(Firebase Auth). 사내 이메일 도메인 제한 권장, 신규 계정 role 기본값은 `learner`, `admin`은 수동 지정.

---

## 5. 범위 (MVP Scope)

### 포함
- 인증 (가입 / 로그인 / 로그아웃)
- 강의 목록 + 카테고리 필터 / 검색
- 강의 상세 + 콘텐츠(영상/문서) 열람
- 수강 진도 · 이수 체크
- 퀴즈(객관식) 응시 + 자동 채점 + 합격 판정
- 내 학습현황 (진행/이수 목록, 이수증 다운로드[옵션])
- 관리자: 강의 CRUD, 이수 현황 조회
- 삼다수 캐릭터 적용

### 제외 (Post-MVP 후보)
- 댓글/커뮤니티, 알림(이메일/푸시), 조직 연동, 상세 통계
- 공지사항 게시판은 **경량 옵션**으로만 다룸 (아래 6.9)

---

## 6. 기능 요구사항

### 6.1 인증 (Auth)
- **스토리**: 임직원으로서 로그인해 내 학습에 접근하고 싶다.
- **상세**: Firebase Auth 이메일/비밀번호. 가입 시 이름·부서 입력, `users` 문서 생성(role 기본 `learner`). 미인증 접근 시 `/login`으로 리다이렉트.
- **인수조건**: 로그인 성공 시 홈 이동 / 실패 시 오류 메시지 / 로그아웃 동작 / `admin` 계정만 관리자 화면 접근.

### 6.2 강의 목록 (Course List)
- **스토리**: 수강 가능한 강의를 카테고리로 찾고 싶다.
- **상세**: `/courses`. 카드 목록, 카테고리 필터(회사소개/법정의무/직무/안전보건), `active` 강의만 노출, 제목 키워드 검색. 각 카드에 내 이수 상태 배지.
- **인수조건**: 필터·검색 동작 / `inactive` 강의 미노출 / 내 이수 상태 표시.

### 6.3 강의 상세 & 열람 (Course Detail)
- **스토리**: 강의 내용을 보고 학습하고 싶다.
- **상세**: `/courses/detail?id={courseId}`. 영상(임베드) 또는 문서(PDF 뷰어/텍스트) 렌더. "학습 시작" 시 progress `in_progress` 기록. 열람 완료(영상 종료 / 문서 끝 / 명시적 '완료' 버튼) 시 진도 갱신. 퀴즈가 있으면 "퀴즈 응시" 노출.
- **인수조건**: `id` 쿼리로 강의 로드 / 콘텐츠 타입별 렌더 / 진도 기록 / 없는 `id`는 안내 화면.

### 6.4 진도 & 이수 (Progress)
- **스토리**: 어디까지 들었는지, 이수했는지 알고 싶다.
- **상세**: `users/{uid}/progress/{courseId}`에 status/진행률/점수 저장. **이수 조건 = 콘텐츠 열람 완료 + (퀴즈가 있으면) 퀴즈 합격.** 완료 시 `completedAt` 기록.
- **인수조건**: 진행률 반영 / 이수 조건 충족 시 `completed` / 내 학습현황에 반영.

### 6.5 퀴즈 (Quiz)
- **스토리**: 학습 내용을 확인하는 퀴즈를 풀고 싶다.
- **상세**: `/courses/quiz?id={courseId}`. 객관식 N문항. 제출 시 Functions(`submitQuiz`)에서 **서버 채점**(정답은 클라이언트에 노출 금지). 합격 기준(예: 60%) 이상이면 통과 → progress 갱신. 결과 화면(점수·합불)에 **넵 캐릭터** 노출.
- **인수조건**: 문항 렌더 / 제출 채점 / 합격 시 이수 처리 / 재응시 허용(MVP: 무제한).

### 6.6 이수증 (Certificate, 옵션)
- **스토리**: 이수한 강의의 이수증을 받고 싶다.
- **상세**: 이수 완료 강의에 대해 이름·강의명·이수일이 담긴 이수증을 화면/PDF로 제공. MVP는 화면 카드 + 브라우저 인쇄 또는 클라이언트 PDF 생성. 서버 발급/전자서명은 Post-MVP.
- **인수조건(옵션)**: 이수 완료 시 이수증 확인/다운로드.

### 6.7 관리자 — 강의 관리 (Admin Course CRUD)
- **스토리**: 관리자로서 강의를 등록·수정·삭제하고 싶다.
- **상세**: `/admin/courses` 목록, `/admin/courses/edit?id=` (`id` 없으면 신규 생성). 제목/설명/카테고리/썸네일/콘텐츠(타입·URL)/필수여부/상태/퀴즈 문항 입력(react-hook-form + Zod). **CUD는 Functions(`createCourse`/`updateCourse`/`deleteCourse`) 경유.**
- **인수조건**: 관리자만 접근 / 생성·수정·삭제 반영 / 검증 오류 처리.

### 6.8 관리자 — 이수 현황 (Admin Progress Overview)
- **스토리**: 임직원별·강의별 이수 현황을 보고 싶다.
- **상세**: `/admin/progress`. Functions(`getEnrollmentOverview`)로 집계 조회(강의별 이수자 수, 사용자별 이수 목록). 강의/부서 필터. CSV 내보내기는 옵션.
- **인수조건**: 관리자만 접근 / 이수 현황 표시.

### 6.9 공지사항 (Announcements, 경량 옵션)
- **상세**: `/notice` 목록 + `/notice/detail?id=` 상세. 관리자 작성. 샘플 게시글 포함(11.3).
- **비고**: MVP 포함 여부는 오픈 이슈로 확인.

---

## 7. 정보구조 & 화면 맵 (라우팅)

> **정적 Export 제약(SE-02)에 따라 런타임 생성 ID는 쿼리 파라미터로 처리.** `[id]` 동적 라우트는 사용하지 않는다.

| 경로 | 화면 | 접근 | 비고 |
|------|------|------|------|
| `/login` | 로그인 / 가입 | 공개 | 안뇽 캐릭터 |
| `/` | 홈 / 대시보드 | 학습자 | 내 학습 요약, 추천 강의 |
| `/courses` | 강의 목록 | 학습자 | 카테고리 필터 / 검색 |
| `/courses/detail?id=` | 강의 상세 / 열람 | 학습자 | **쿼리 파라미터** |
| `/courses/quiz?id=` | 퀴즈 응시 | 학습자 | **쿼리 파라미터** |
| `/my` | 내 학습현황 | 학습자 | 이수/진행, 이수증 |
| `/admin` | 관리자 대시보드 | 관리자 | 이수 요약 |
| `/admin/courses` | 강의 관리 목록 | 관리자 | |
| `/admin/courses/edit?id=` | 강의 생성 / 수정 | 관리자 | `id` 없으면 신규 |
| `/admin/progress` | 이수 현황 | 관리자 | |
| `/notice`, `/notice/detail?id=` | 공지(옵션) | 학습자/관리자 | **쿼리 파라미터** |

---

## 8. 데이터 모델 (Firestore)

> TECH.md 규칙 준수: 컬렉션 상수는 `lib/firestore-schema.ts`에서 중앙 관리, 도메인 타입은 ISO string 타임스탬프, 저장 경계에서만 `Timestamp` 사용.

### 8.1 컬렉션
- `users/{uid}`
- `courses/{courseId}`
- `courses/{courseId}`의 `quiz` — 문항 배열 필드(MVP 단순화). 문항이 많아지면 서브컬렉션으로 승격.
- `users/{uid}/progress/{courseId}`
- (옵션) `notices/{noticeId}`

### 8.2 타입 (요약)
```ts
// types/user.ts
export interface User {
  uid: string
  email: string
  name: string
  department: string
  role: 'learner' | 'admin'
  createdAt: string
}

// types/course.ts
export type CourseCategory = 'company' | 'legal' | 'job' | 'safety'
export type ContentType = 'video' | 'document'

export interface QuizQuestion {
  id: string
  question: string
  options: string[]
  answerIndex: number      // 서버 채점용 — 클라이언트 노출 금지
}

export interface Course {
  title: string
  description: string
  category: CourseCategory
  thumbnailUrl: string | null
  contentType: ContentType
  contentUrl: string          // 영상 URL 또는 문서 URL
  durationMin: number | null
  isRequired: boolean
  order: number
  status: 'active' | 'inactive'
  quiz: QuizQuestion[] | null
  createdAt: string
  updatedAt: string | null
}
export interface CourseWithId extends Course { id: string }

// types/progress.ts
export interface Progress {
  courseId: string
  status: 'in_progress' | 'completed'
  progressPercent: number
  quizScore: number | null
  startedAt: string
  completedAt: string | null
}
```

> 퀴즈를 클라이언트에 내려줄 때는 `answerIndex`를 제외한 별도 타입(`QuizQuestionPublic`)을 사용해 정답 노출을 방지한다.

---

## 9. 서버 로직 (Firebase Functions · v2 Callable · `asia-northeast3`)

> CUD는 Functions 경유. 읽기/실시간 구독은 클라이언트 직접(`firestore-helpers`).

| 함수 | 역할 | 권한 |
|------|------|------|
| `createCourse` | 강의 생성 | admin |
| `updateCourse` | 강의 수정 | admin |
| `deleteCourse` | 강의 삭제 | admin |
| `startCourse` | 수강 시작 (progress 생성) | learner |
| `updateProgress` | 진도 갱신 | learner |
| `submitQuiz` | 퀴즈 채점 + 합불 + 이수 판정 | learner |
| `getEnrollmentOverview` | 이수 현황 집계 조회 | admin |
| `issueCertificate` (옵션) | 이수증 데이터 발급 | learner |
| `createNotice` / `updateNotice` / `deleteNotice` (옵션) | 공지 CUD | admin |

- **읽기(클라이언트 직접)**: 강의 목록/상세, 내 progress, 공지 목록/상세.
- **인증/권한**: `request.auth` 확인 + `users` 문서의 role 검사(관리자 함수). admin 판별은 `users.role === 'admin'`(필요 시 custom claims 병행).

---

## 10. 브랜딩 & 캐릭터 활용

첨부된 삼다수 캐릭터 **무울이** 3종을 UI 상태별로 사용한다.

| 에셋(파일) | 표정 / 동작 | 사용처 |
|------|------|------|
| `안녕_문구_-무울이-01.jpg` | 손 흔들며 "안뇽~" | 로그인/홈 환영, 빈 상태(empty) 인사 |
| `네_문구_-무울이-01.jpg` | 경례 + 반짝임 "넵" | 제출 완료, 퀴즈 정답, 이수 완료 축하 |
| `사랑해_문구_-무울이-01.jpg` | 손하트 + 하트 | 진도 독려, 응원 메시지, 이수증/뱃지 |

- **톤**: 밝고 친근. 삼다수 블루(`#00AEEF` 계열, 예시 — 브랜드 가이드 확정 시 교체) 포인트.
- **UI 기반**: shadcn/ui, 모바일 우선 반응형.

---

## 11. 샘플 콘텐츠 (예시 데이터)

> MVP 시연·초기 시드용 예시. 실제 콘텐츠는 관리자가 등록한다.
> ⚠️ 법정 의무교육 관련 문항/정답은 **담당 부서가 최신 법령 기준으로 검수** 후 사용할 것(아래는 형식 예시).

### 11.1 샘플 강의 목록

| 제목 | 카테고리 | 콘텐츠 | 필수 | 퀴즈 |
|------|---------|--------|------|------|
| JPDC 신입사원 온보딩: 우리 회사 이야기 | company | 영상 | O | 3문항 |
| 제주삼다수 브랜드 스토리와 가치 | company | 문서(PDF) | X | 2문항 |
| 직장 내 성희롱 예방 교육 (법정) | legal | 영상 | O | 5문항 |
| 개인정보보호 기본 교육 (법정) | legal | 문서 | O | 4문항 |
| 산업안전보건: 현장 안전수칙 | safety | 영상 | O | 5문항 |
| 삼다수 생산·품질관리(QC) 기초 | job | 문서 | X | 3문항 |

### 11.2 샘플 강의 문서 (Firestore 예시)
```json
{
  "title": "직장 내 성희롱 예방 교육",
  "description": "법정 의무교육. 성희롱의 정의, 사례, 예방과 대응 절차를 학습합니다.",
  "category": "legal",
  "thumbnailUrl": null,
  "contentType": "video",
  "contentUrl": "https://www.youtube.com/embed/example-id",
  "durationMin": 30,
  "isRequired": true,
  "order": 1,
  "status": "active",
  "quiz": [
    {
      "id": "q1",
      "question": "직장 내 성희롱 발생 시 가장 먼저 취해야 할 조치로 적절한 것은?",
      "options": [
        "모른 척 넘어간다",
        "회사 고충처리 담당(창구)에 신고한다",
        "개인 SNS에 공개한다",
        "즉시 퇴사한다"
      ],
      "answerIndex": 1
    },
    {
      "id": "q2",
      "question": "다음 중 예방 교육의 목적으로 가장 거리가 먼 것은?",
      "options": [
        "성희롱 예방 인식 제고",
        "발생 시 대응 절차 숙지",
        "피해자 보호",
        "특정 개인 징계"
      ],
      "answerIndex": 3
    }
  ],
  "createdAt": "2026-07-01T09:00:00.000Z",
  "updatedAt": null
}
```

### 11.3 샘플 공지 게시글 (옵션)
```
1) [필수교육 안내] 2026년 상반기 법정 의무교육 이수 안내
   - 대상: 전 임직원 / 기한: 07/31 / 미이수자 재안내 예정
2) [신규 강의] '제주삼다수 브랜드 스토리' 강의가 오픈되었습니다 🎉
3) [시스템] 교육 사이트 오픈 — 안뇽! 무울이와 함께 학습을 시작하세요
```

---

## 12. 기술 제약 대조 (TECH.md SE-01 ~ SE-05)

> 정적 Export 제약과 본 PRD의 충돌 여부 점검. **결과: 충돌 없음.**

| ID | 제약 | 본 PRD 대응 | 충돌 |
|----|------|-------------|------|
| SE-01 | `[param]` 동적 라우트 시 `generateStaticParams` 필수 | 동적 라우트 미사용 | 없음 |
| SE-02 | 런타임 생성 ID 경로 불가 | 강의/퀴즈/공지 상세 = 쿼리 파라미터(`?id=`) | 없음 |
| SE-03 | Route Handler 배포 안 됨 | 모든 서버 API = Firebase Functions Callable | 없음 |
| SE-04 | `getServerSideProps` 불가 | SSR 미사용, 클라이언트 fetch/구독 | 없음 |
| SE-05 | `revalidate`/ISR 불가 | 갱신은 클라이언트 재조회 / 실시간 리스너 | 없음 |

---

## 13. 비기능 요구사항 (NFR)

- **성능**: 정적 자산 CDN 캐싱, 무거운 컴포넌트 `next/dynamic` 코드 분할, Firestore 쿼리 `limit` 적용.
- **보안**: CUD는 Functions + 권한 검사, Firestore Rules 최소화(읽기 위주 허용), 퀴즈 정답 서버 보관, XSS 방지(`textContent` 사용), 환경변수 규칙 준수(`NEXT_PUBLIC_` 접두사 구분).
- **테스트**: vitest로 채점 로직 등 핵심 함수 단위 테스트.
- **반응형/접근성**: 모바일 우선, 키보드 포커스·색 대비 기본 준수, shadcn/ui.
- **지원 브라우저**: 최신 Chrome / Edge / Safari.
- **오류 처리**: TECH.md 에러 처리 표준(`FirebaseError` 분기) 적용.

---

## 14. 성공 지표 (MVP)

- 필수 교육 이수율, 강의 완주율, 관리자 강의 등록 소요시간 등. (구체적 기준치는 오픈 후 설정)

---

## 15. Post-MVP (향후 확장)

- 부서/팀 권한 세분화, 조직 연동
- 알림(이메일/푸시), 마감 리마인더
- 상세 통계/리포트, CSV/엑셀 내보내기 강화
- 서버 서명 이수증(PDF), 뱃지/포인트 게이미피케이션
- 커뮤니티/댓글, 설문·만족도 조사
- SSO(회사 계정) 로그인, 다국어

---

## 16. 오픈 이슈 (확인 필요)

1. **역할 범위**: 학습자·관리자 2종으로 확정? 부서/팀 권한 필요?
2. **콘텐츠 모델**: "강의 단일 + 카테고리"로 확정?
3. **기능 범위**: 퀴즈·이수증 포함 여부 확정?
4. **콘텐츠 주력**: 영상 vs 문서?
5. **계정 정책**: 자체 가입(도메인 제한) vs 관리자 사전 등록 vs SSO?
6. **공지사항**: MVP 포함(경량) vs 제외?
7. **이수 합격 기준**(예: 60%)과 재응시 정책 확정.
