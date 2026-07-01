'use client'

/**
 * Firebase Authentication 헬퍼
 */

import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut as firebaseSignOut,
  User as FirebaseUser,
  AuthError,
} from 'firebase/auth'
import { auth, db } from './firebase'
import { doc, setDoc } from 'firebase/firestore'
import { getCollectionPath } from './firestore-schema'
import { QUIZ_POLICY } from '@/types'

/**
 * 회원가입
 * - Firebase Auth에 사용자 생성
 * - Firestore users 컬렉션에 사용자 문서 생성
 */
export async function signUp(
  email: string,
  password: string,
  name: string,
  department: string
): Promise<FirebaseUser> {
  try {
    // Firebase Auth에 사용자 생성
    const userCredential = await createUserWithEmailAndPassword(auth, email, password)
    const user = userCredential.user

    // Firestore에 사용자 문서 생성
    const userDocPath = getCollectionPath.user(user.uid)
    await setDoc(doc(db, userDocPath), {
      uid: user.uid,
      email: email,
      name: name,
      department: department,
      role: 'learner',  // 기본값: 학습자
      createdAt: new Date().toISOString(),
    })

    return user
  } catch (error) {
    throw handleAuthError(error)
  }
}

/**
 * 로그인
 */
export async function signIn(email: string, password: string): Promise<FirebaseUser> {
  try {
    const userCredential = await signInWithEmailAndPassword(auth, email, password)
    return userCredential.user
  } catch (error) {
    throw handleAuthError(error)
  }
}

/**
 * 로그아웃
 */
export async function signOut(): Promise<void> {
  try {
    await firebaseSignOut(auth)
  } catch (error) {
    throw handleAuthError(error)
  }
}

/**
 * Firebase 인증 에러 처리
 */
function handleAuthError(error: any): Error {
  if (error instanceof AuthError) {
    switch (error.code) {
      case 'auth/email-already-in-use':
        return new Error('이미 가입한 이메일입니다')
      case 'auth/invalid-email':
        return new Error('유효하지 않은 이메일 주소입니다')
      case 'auth/weak-password':
        return new Error('비밀번호가 너무 약합니다 (최소 6자)')
      case 'auth/user-not-found':
        return new Error('가입하지 않은 이메일입니다')
      case 'auth/wrong-password':
        return new Error('비밀번호가 일치하지 않습니다')
      case 'auth/too-many-requests':
        return new Error('너무 많은 로그인 시도가 있었습니다. 잠시 후 다시 시도하세요')
      default:
        return new Error(`인증 오류: ${error.code}`)
    }
  }
  return error instanceof Error ? error : new Error('알 수 없는 오류 발생')
}

/**
 * 현재 사용자 확인
 */
export function getCurrentUser(): FirebaseUser | null {
  return auth.currentUser
}

/**
 * 사용자 ID 토큰 가져오기 (Functions 호출용)
 */
export async function getIdToken(): Promise<string> {
  const user = auth.currentUser
  if (!user) {
    throw new Error('로그인이 필요합니다')
  }
  return await user.getIdToken()
}
