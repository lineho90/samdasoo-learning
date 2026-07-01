'use client'

/**
 * Firestore 공통 CRUD 함수
 * 클라이언트 직접 접근: 읽기 전용, 실시간 리스너만 사용
 * 데이터 변경(CUD): Firebase Functions 경유 필수
 */

import {
  doc,
  getDoc,
  collection,
  getDocs,
  query,
  where,
  limit,
  orderBy,
  Query,
  QueryConstraint,
  DocumentData,
  Timestamp,
} from 'firebase/firestore'
import { db } from './firebase'

/**
 * 단일 문서 읽기
 */
export async function getDocument<T extends DocumentData>(
  path: string
): Promise<(T & { id: string }) | null> {
  try {
    const docRef = doc(db, path)
    const docSnap = await getDoc(docRef)

    if (!docSnap.exists()) {
      return null
    }

    return { id: docSnap.id, ...docSnap.data() } as T & { id: string }
  } catch (error) {
    console.error('getDocument error:', error)
    throw error
  }
}

/**
 * 컬렉션 전체 조회
 */
export async function getCollection<T extends DocumentData>(
  path: string
): Promise<(T & { id: string })[]> {
  try {
    const collectionRef = collection(db, path)
    const querySnapshot = await getDocs(collectionRef)

    return querySnapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    })) as (T & { id: string })[]
  } catch (error) {
    console.error('getCollection error:', error)
    throw error
  }
}

/**
 * 조건부 쿼리 실행
 */
export async function queryCollection<T extends DocumentData>(
  collectionPath: string,
  constraints: QueryConstraint[]
): Promise<(T & { id: string })[]> {
  try {
    const collectionRef = collection(db, collectionPath)
    const q = query(collectionRef, ...constraints)
    const querySnapshot = await getDocs(q)

    return querySnapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    })) as (T & { id: string })[]
  } catch (error) {
    console.error('queryCollection error:', error)
    throw error
  }
}

/**
 * 특정 필드로 문서 찾기
 * 예: findByField('courses', 'title', '강의명')
 */
export async function findByField<T extends DocumentData>(
  collectionPath: string,
  fieldName: string,
  fieldValue: any
): Promise<(T & { id: string })[]> {
  try {
    const results = await queryCollection<T>(collectionPath, [
      where(fieldName, '==', fieldValue),
    ])
    return results
  } catch (error) {
    console.error('findByField error:', error)
    throw error
  }
}

/**
 * 컬렉션 조회 + 정렬 + 제한
 */
export async function getCollectionPaginated<T extends DocumentData>(
  collectionPath: string,
  options?: {
    orderByField?: string
    orderByDirection?: 'asc' | 'desc'
    limitTo?: number
  }
): Promise<(T & { id: string })[]> {
  try {
    const collectionRef = collection(db, collectionPath)
    const constraints: QueryConstraint[] = []

    if (options?.orderByField) {
      constraints.push(orderBy(options.orderByField, options?.orderByDirection || 'asc'))
    }

    if (options?.limitTo) {
      constraints.push(limit(options.limitTo))
    }

    const q = query(collectionRef, ...constraints)
    const querySnapshot = await getDocs(q)

    return querySnapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    })) as (T & { id: string })[]
  } catch (error) {
    console.error('getCollectionPaginated error:', error)
    throw error
  }
}

/**
 * Firestore Timestamp를 ISO string으로 변환
 */
export function timestampToString(timestamp: Timestamp | null | undefined): string | null {
  if (!timestamp) return null
  return timestamp.toDate().toISOString()
}

/**
 * ISO string을 Firestore Timestamp로 변환
 */
export function stringToTimestamp(isoString: string): Timestamp {
  return Timestamp.fromDate(new Date(isoString))
}
