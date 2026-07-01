# ⚡ 빠른 시작 가이드

**5분 안에 배포하기!**

---

## 🎯 최소 필수 단계 (5분)

### 1️⃣ Firebase 프로젝트 생성 (3분)

```
1️⃣ https://console.firebase.google.com
2️⃣ "새 프로젝트" → 프로젝트명: samdasoo-learning
3️⃣ Firestore Database, Auth, Functions, Hosting 활성화
4️⃣ 프로젝트 ID 및 API 키 메모
```

### 2️⃣ GitHub 저장소 및 Secrets 설정 (2분)

```powershell
# GitHub에 푸시
git remote add origin https://github.com/YOUR_USER/samdasoo-learning.git
git branch -M main
git push -u origin main

# GitHub Settings → Secrets에 다음 추가:
# FIREBASE_PROJECT_ID, API_KEY, AUTH_DOMAIN, 
# STORAGE_BUCKET, MESSAGING_SENDER_ID, APP_ID, 
# SERVICE_ACCOUNT (JSON)
```

### 3️⃣ Firestore 규칙 배포 (직접)

```powershell
firebase login
firebase use --add
firebase deploy --only firestore:rules
```

### 4️⃣ 자동 배포 대기

```powershell
# 작은 변경 후 푸시
echo "deployed" >> README.md
git add -A
git commit -m "deploy"
git push

# GitHub Actions가 자동 배포!
# 5-10분 후 완료
```

### 5️⃣ 배포 완료!

```
https://samdasoo-learning.web.app ✅
```

---

## 🔗 중요 링크

| 목적 | 링크 |
|------|------|
| Firebase 콘솔 | https://console.firebase.google.com |
| GitHub 저장소 | https://github.com |
| 배포 상태 | GitHub → Actions |
| 운영 문서 | DEPLOYMENT_READY.md |
| 체크리스트 | FINAL_CHECKLIST.md |

---

## 📋 상세 가이드

- **DEPLOYMENT_READY.md** - Step by Step 배포 가이드
- **FINAL_CHECKLIST.md** - 배포 후 확인 사항
- **DEPLOY.md** - 상세 배포 문서
- **SECURITY.md** - 보안 설정

---

## ⚠️ 주의사항

```
❌ npm install 실패
   → npm install --legacy-peer-deps 사용

❌ GitHub Actions 실패
   → Secrets 모두 추가되었는지 확인

❌ Firestore Rules 에러
   → firebase deploy --only firestore:rules

❌ 호스팅 URL 안 보임
   → Firebase 콘솔 → Hosting 확인
```

---

## ✅ 배포 완료 후

1. **호스팅 URL 확인**
   - https://samdasoo-learning.web.app

2. **관리자 계정 생성**
   - 사이트에서 가입
   - Firestore에서 role: "admin" 설정

3. **기능 테스트**
   - 로그인
   - 강의 수강
   - 퀴즈 풀기
   - 이수증 받기

---

**준비되셨습니까? 지금 배포하세요! 🚀**
