# 🚀 배포 준비 완료 가이드

## ✅ 프로젝트 상태: 배포 준비 완료!

**작성일:** 2026-07-01  
**프로젝트:** 삼다수 러닝 (Samdasoo Learning)  
**버전:** v1.0.0 MVP  

---

## 📋 배포 전 필수 단계 (사용자)

### **Step 1️⃣ : Firebase 프로젝트 생성** ⏱️ 5분

1. [Firebase 콘솔](https://console.firebase.google.com) 접속
2. **새 프로젝트 생성**
   - 프로젝트명: `samdasoo-learning` (또는 원하는 이름)
   - Google Analytics: **비활성화** (선택사항)

3. **프로젝트 설정 완료 후:**
   - 좌측 메뉴 → 설정 ⚙️ → 프로젝트 설정
   - 다음 정보 **메모**: 
     ```
     프로젝트 ID: ____________
     API 키: ____________________
     인증 도메인: ____________
     스토리지 버킷: ____________
     메시징 발신자 ID: ____________
     앱 ID: ____________
     ```

4. **서비스 활성화** (각각 클릭)
   - ✅ Firestore Database
   - ✅ Authentication (이메일/비밀번호)
   - ✅ Cloud Functions (asia-northeast3)
   - ✅ Cloud Storage
   - ✅ Hosting

---

### **Step 2️⃣ : Firestore 규칙 배포** ⏱️ 1분

```bash
cd C:\Users\user\Desktop\20260702\test2222

# Firebase CLI 로그인
firebase login

# 프로젝트 선택
firebase use --add
# 프로젝트 선택 시 방금 생성한 samdasoo-learning 선택

# Firestore Rules 배포
firebase deploy --only firestore:rules
```

---

### **Step 3️⃣ : GitHub 저장소 생성** ⏱️ 3분

1. [GitHub](https://github.com/new) 접속
2. **저장소 생성**
   - Repository name: `samdasoo-learning`
   - Description: `JPDC Employee Learning Platform`
   - Public / Private: **Private** (권장)
   - README.md: 체크 해제

3. **로컬에서 GitHub에 푸시**

```bash
cd C:\Users\user\Desktop\20260702\test2222

# GitHub 저장소 연결
git remote add origin https://github.com/YOUR_USERNAME/samdasoo-learning.git
git branch -M main
git push -u origin main

# 확인: GitHub 페이지에서 코드가 보이면 성공! ✅
```

---

### **Step 4️⃣ : GitHub Secrets 설정** ⏱️ 5분

1. GitHub 저장소 → **Settings** → **Secrets and variables** → **Actions**

2. **다음 7개 Secret 추가** (Firebase 설정값 사용):

| Secret 이름 | 값 | 출처 |
|------------|-----|------|
| `FIREBASE_PROJECT_ID` | `samdasoo-learning` | Firebase 콘솔 설정 |
| `FIREBASE_API_KEY` | `AIza...` | Firebase 콘솔 설정 |
| `FIREBASE_AUTH_DOMAIN` | `samdasoo-learning.firebaseapp.com` | Firebase 콘솔 설정 |
| `FIREBASE_STORAGE_BUCKET` | `samdasoo-learning.appspot.com` | Firebase 콘솔 설정 |
| `FIREBASE_MESSAGING_SENDER_ID` | `123456789` | Firebase 콘솔 설정 |
| `FIREBASE_APP_ID` | `1:123456789:web:abc...` | Firebase 콘솔 설정 |
| `FIREBASE_SERVICE_ACCOUNT` | (JSON 전체) | 아래 참고 |

#### **FIREBASE_SERVICE_ACCOUNT JSON 생성:**

```bash
# 터미널에서 실행
firebase init admin-sdk

# 또는 Firebase 콘솔에서:
# 1. 프로젝트 설정 → 서비스 계정
# 2. "새 비공개 키 생성" 클릭
# 3. JSON 파일 전체 내용 복사
# 4. GitHub Secrets에 붙여넣기
```

**예시 (JSON 구조):**
```json
{
  "type": "service_account",
  "project_id": "samdasoo-learning",
  "private_key_id": "...",
  "private_key": "-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n",
  "client_email": "firebase-adminsdk-...@samdasoo-learning.iam.gserviceaccount.com",
  ...
}
```

---

### **Step 5️⃣ : 자동 배포 확인** ⏱️ 2분

```bash
# 로컬에서 작은 변경 후 커밋
echo "# Deployment Ready" >> README.md
git add .
git commit -m "chore: ready for deployment"
git push origin main
```

**GitHub Actions 확인:**
1. GitHub 저장소 → **Actions**
2. "Deploy to Firebase" 워크플로우 진행 상황 확인
3. 모든 스텝 ✅ 통과하면 배포 완료!

---

## 🎯 배포 완료 확인

### 1️⃣ 호스팅 URL 확인

배포 완료 후 다음 URL 방문:
```
https://samdasoo-learning.web.app
```

또는 Firebase 콘솔에서:
```bash
firebase hosting:sites:list
```

### 2️⃣ 관리자 계정 생성

```
1. 배포된 사이트 접속
2. "시작하기" → 가입
3. 이메일/비밀번호 입력
4. Firebase 콘솔 → Authentication
5. 생성된 사용자 클릭
6. Custom Claims 추가: { "role": "admin" }
   또는 Firestore에서 users/{uid} → role: "admin" 설정
```

### 3️⃣ 기능 테스트

- [ ] 로그인/회원가입
- [ ] 강의 수강
- [ ] 퀴즈 제출
- [ ] 이수증 발급
- [ ] 공지사항 조회
- [ ] 관리자 기능 (강의 생성/수정)

---

## 📊 배포 후 모니터링

### Firebase 콘솔 체크

```
1. Hosting → 배포 이력 확인
2. Functions → 로그 확인
3. Firestore → 데이터 확인
4. Authentication → 사용자 목록
```

### 자동 배포 설정

GitHub에 푸시하면 자동으로 배포됩니다:
```
main 브랜치 푸시
    ↓
GitHub Actions 트리거
    ↓
1. 타입 체크
2. 빌드
3. Firebase 배포
    ↓
배포 완료 ✅
```

---

## 🚨 배포 실패 시 대응

### 문제: GitHub Actions 실패

```bash
# 1. GitHub Actions 로그 확인
GitHub → Actions → 실패한 워크플로우 클릭

# 2. 에러 메시지 확인
# 일반적인 원인:
# - Secrets 누락
# - Firebase 프로젝트 미설정
# - Functions 빌드 실패

# 3. 로컬 테스트
npm install --legacy-peer-deps
npm run build
cd functions && npm run build && cd ..
firebase deploy --only firestore:rules
```

### 문제: Firestore Rules 에러

```bash
firebase emulators:start --only firestore
# 규칙 문법 검증 후
firebase deploy --only firestore:rules
```

### 문제: Functions 배포 실패

```bash
cd functions
npm run build
npm test  # 테스트 실행
cd ..
firebase deploy --only functions
```

---

## 📞 지원

배포 문제 발생 시:
- **Firebase 문서**: https://firebase.google.com/docs
- **GitHub Actions 문서**: https://docs.github.com/en/actions
- **관리자 연락처**: lineho90@gmail.com

---

## ✨ 완성된 기능

| 기능 | 상태 | 비고 |
|------|------|-----|
| 사용자 인증 | ✅ | 이메일/비밀번호 |
| 강의 관리 | ✅ | 생성/수정/삭제 |
| 강의 수강 | ✅ | 영상/문서 지원 |
| 퀴즈 시스템 | ✅ | 서버 채점 |
| 이수현황 | ✅ | 통계 대시보드 |
| 이수증 | ✅ | 인쇄/다운로드 |
| 공지사항 | ✅ | CRUD |
| 보안 | ✅ | Firestore Rules |
| 자동 배포 | ✅ | GitHub Actions |

---

## 📈 다음 단계 (선택사항)

배포 후 다음 개선 사항을 고려하세요:

1. **도메인 연결**
   - 커스텀 도메인 구매
   - Firebase Hosting 설정

2. **이메일 알림**
   - 가입 확인 이메일
   - 이수증 발급 알림

3. **분석**
   - Google Analytics 통합
   - 사용자 행동 추적

4. **백업**
   - Firestore 자동 백업 설정
   - Cloud Storage 백업

5. **성능 최적화**
   - CDN 설정
   - 이미지 최적화

---

**모든 준비가 완료되었습니다! 🎉**

배포하세요! → https://console.firebase.google.com
