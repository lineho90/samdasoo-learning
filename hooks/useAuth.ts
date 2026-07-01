'use client'

/**
 * useAuth - 인증 상태 관리 훅
 */

import { useEffect, useState } from 'react'
import { onAuthStateChanged, User as FirebaseUser } from 'firebase/auth'
import { auth, db } from '@/lib/firebase'
import { doc, getDoc } from 'firebase/firestore'
import type { User } from '@/types/user'
import { getCollectionPath } from '@/lib/firestore-schema'

interface UseAuthReturn {
  user: User | null
  firebaseUser: FirebaseUser | null
  loading: boolean
  error: Error | null
}

export function useAuth(): UseAuthReturn {
  const [user, setUser] = useState<User | null>(null)
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<Error | null>(null)

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (fbUser) => {
      try {
        setFirebaseUser(fbUser)

        if (fbUser) {
          // Firestore에서 사용자 데이터 조회
          const userDocPath = getCollectionPath.user(fbUser.uid)
          const userDocRef = doc(db, userDocPath)
          const userDocSnap = await getDoc(userDocRef)

          if (userDocSnap.exists()) {
            setUser(userDocSnap.data() as User)
          }
        } else {
          setUser(null)
        }

        setError(null)
      } catch (err) {
        setError(err instanceof Error ? err : new Error('인증 오류 발생'))
      } finally {
        setLoading(false)
      }
    })

    return () => unsubscribe()
  }, [])

  return { user, firebaseUser, loading, error }
}
