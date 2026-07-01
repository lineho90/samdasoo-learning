# 보안 가이드

## 🔐 보안 정책

삼다수 러닝 플랫폼의 보안을 위해 다음 정책을 준수합니다.

### 1. 인증 (Authentication)

- **Firebase Auth**: 이메일/비밀번호 기반 인증
- **역할 관리**: User 문서의 `role` 필드로 학습자/관리자 구분
- **토큰 관리**: Firebase가 자동 관리 (클라이언트에서 조작 불가)

```typescript
// ✅ 올바른 방법
const user = auth.currentUser  // Firebase가 관리하는 현재 사용자

// ❌ 금지: 수동 토큰 관리
localStorage.setItem('token', token)
```

### 2. 접근 제어 (Access Control)

#### Firestore Rules

```
- Users: 자신의 정보만 읽기 가능
- Courses: 모든 사용자가 읽기 가능 (활성 강의만)
- Progress: 자신의 진도만 읽기 가능
- Notices: 모든 사용자가 읽기 가능
```

#### Functions 권한 검사

모든 Functions에서 권한 확인:

```typescript
// 인증 확인
if (!request.auth) {
  throw new HttpsError('unauthenticated', '로그인 필요')
}

// 관리자 권한 확인
const userDoc = await db.doc(`users/${request.auth.uid}`).get()
if (userDoc.data().role !== 'admin') {
  throw new HttpsError('permission-denied', '권한 없음')
}
```

### 3. 데이터 변경 (CUD 작업)

**원칙**: 클라이언트는 직접 쓰기 불가 → 모두 Functions 경유

```typescript
// ✅ 올바른 방법
const createCourse = httpsCallable(functions, 'createCourse')
await createCourse({ title: '...' })  // Functions에서 권한 검사

// ❌ 금지: Firestore 직접 쓰기
await setDoc(doc(db, 'courses/123'), { ... })  // Rules로 차단됨
```

### 4. 퀴즈 정답 보호

**중요**: 정답은 서버에서만 보관

```typescript
// Functions에서만 정답에 접근
const quiz = courseDoc.data().quiz  // [{ question, options, answerIndex }]

// 클라이언트에는 공개 버전만 전송
const publicQuiz = quiz.map(q => ({
  id: q.id,
  question: q.question,
  options: q.options,
  // answerIndex는 절대 전송하지 않음
}))
```

### 5. XSS 방지

```typescript
// ✅ 안전: textContent 사용
element.textContent = userInput

// ❌ 위험: innerHTML 사용
element.innerHTML = userInput  // XSS 취약점

// ✅ React는 기본으로 XSS 방지
<div>{userInput}</div>  // 자동으로 이스케이프됨
```

### 6. 환경변수 관리

```env
# .env.local (로컬 개발용, git 무시)

# 공개 키 (클라이언트 노출 가능)
NEXT_PUBLIC_FIREBASE_API_KEY=xxx
NEXT_PUBLIC_FIREBASE_PROJECT_ID=xxx

# 비공개 키 (절대 노출 금지)
FIREBASE_SERVICE_ACCOUNT_KEY=xxx  # git 무시, Functions 환경에만
```

**규칙:**
- `NEXT_PUBLIC_` 접두사: 브라우저에서 노출됨 (공개 설정값만)
- 접두사 없음: 서버 환경변수 (Functions, CI/CD에서만 사용)

### 7. 데이터 검증 (Validation)

클라이언트와 서버 모두에서 검증:

```typescript
// 클라이언트: Zod 스키마
const CourseFormSchema = z.object({
  title: z.string().min(1),
  ...
})

// 서버 (Functions): 다시 검증
if (!data.title || typeof data.title !== 'string') {
  throw new HttpsError('invalid-argument', 'Title required')
}
```

### 8. 로깅 및 모니터링

```typescript
// ✅ 적절한 로깅
console.error('createCourse error:', error.message)

// ❌ 민감한 정보 노출 금지
console.log('User password:', password)
console.log('API Key:', apiKey)
```

## 📋 배포 전 보안 체크리스트

배포 전에 다음을 확인하세요:

- [ ] Firestore Rules 배포됨 (`firebase deploy --only firestore:rules`)
- [ ] 환경변수 설정 확인 (`.env.local` 생성, git 무시)
- [ ] Firebase 서비스 계정 키 (.json) git 무시됨
- [ ] 민감한 데이터 로깅 제거
- [ ] HTTPS 강제 (Firebase Hosting 기본)
- [ ] CORS 설정 확인 (필요시)
- [ ] 함수별 권한 검사 구현됨
- [ ] 입력 데이터 검증 구현됨
- [ ] XSS 방지 (textContent 사용)
- [ ] SQL Injection 없음 (Firestore는 NoSQL이므로 해당 없음)

## 🚨 보안 사고 대응

### 의심되는 활동 감지 시

1. **즉시 조치**
   - 해당 사용자 계정 비활성화 (관리자만)
   - Firebase 콘솔 확인

2. **원인 파악**
   - Functions 로그 확인 (`firebase functions:log`)
   - Firestore 감사 로그 확인 (Cloud Audit Logs)

3. **조치**
   - 필요시 데이터 복구
   - Firestore Rules 업데이트
   - Functions 수정

## 📚 참고 자료

- [Firebase Security Best Practices](https://firebase.google.com/docs/firestore/best-practices)
- [OWASP Top 10](https://owasp.org/www-project-top-ten/)
- [Firebase Authentication Security](https://firebase.google.com/docs/auth/best-practices)

## 📞 보안 문의

보안 관련 문제 발견 시:
- 관리자에게 즉시 보고
- 이메일: lineho90@gmail.com
- 민감한 정보는 공개 채널에서 공유하지 않기
