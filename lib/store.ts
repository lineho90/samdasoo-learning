'use client'

/**
 * Zustand 전역 상태 관리
 */

import { create } from 'zustand'
import type { User } from '@/types/user'

interface AppState {
  // 인증
  user: User | null
  isLoading: boolean

  // 학습 상태
  currentCourseId: string | null
  currentProgressPercent: number

  // 액션
  setUser: (user: User | null) => void
  setIsLoading: (loading: boolean) => void
  setCurrentCourseId: (id: string | null) => void
  setCurrentProgressPercent: (percent: number) => void
  reset: () => void
}

export const useAppStore = create<AppState>((set) => ({
  // 초기 상태
  user: null,
  isLoading: false,
  currentCourseId: null,
  currentProgressPercent: 0,

  // 액션
  setUser: (user) => set({ user }),
  setIsLoading: (isLoading) => set({ isLoading }),
  setCurrentCourseId: (id) => set({ currentCourseId: id }),
  setCurrentProgressPercent: (percent) => set({ currentProgressPercent: percent }),

  // 전체 리셋
  reset: () =>
    set({
      user: null,
      isLoading: false,
      currentCourseId: null,
      currentProgressPercent: 0,
    }),
}))
