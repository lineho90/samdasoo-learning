/**
 * Zod 검증 스키마
 * 입력 데이터 검증 및 타입 안전성 제공
 */

import { z } from 'zod'

// ========================================
// User 스키마
// ========================================

export const UserSignUpSchema = z.object({
  email: z.string().email('올바른 이메일을 입력하세요'),
  password: z.string().min(6, '비밀번호는 최소 6자 이상이어야 합니다'),
  name: z.string().min(2, '이름은 최소 2자 이상이어야 합니다'),
  department: z.string().min(1, '부서를 입력하세요'),
})

export type UserSignUpInput = z.infer<typeof UserSignUpSchema>

export const UserSignInSchema = z.object({
  email: z.string().email('올바른 이메일을 입력하세요'),
  password: z.string().min(6, '비밀번호를 입력하세요'),
})

export type UserSignInInput = z.infer<typeof UserSignInSchema>

// ========================================
// Course 스키마
// ========================================

export const CourseFormSchema = z.object({
  title: z.string().min(1, '강의 제목을 입력하세요'),
  description: z.string().min(10, '강의 설명은 최소 10자 이상이어야 합니다'),
  category: z.enum(['company', 'legal', 'job', 'safety'], {
    errorMap: () => ({ message: '올바른 카테고리를 선택하세요' }),
  }),
  thumbnailUrl: z.string().url().nullable().optional(),
  contentType: z.enum(['video', 'document'], {
    errorMap: () => ({ message: '콘텐츠 타입을 선택하세요' }),
  }),
  contentUrl: z.string().url('올바른 URL을 입력하세요'),
  durationMin: z
    .number()
    .int('정수로 입력하세요')
    .positive('양수를 입력하세요')
    .nullable()
    .optional(),
  isRequired: z.boolean().default(false),
  order: z.number().int().non_negative().default(0),
  status: z.enum(['active', 'inactive'], {
    errorMap: () => ({ message: '상태를 선택하세요' }),
  }),
  quiz: z
    .array(
      z.object({
        id: z.string(),
        question: z.string().min(1, '문제를 입력하세요'),
        options: z.array(z.string().min(1, '보기를 입력하세요')).length(4),
        answerIndex: z.number().int().min(0).max(3),
      })
    )
    .nullable()
    .optional(),
})

export type CourseFormInput = z.infer<typeof CourseFormSchema>

// ========================================
// Progress 스키마
// ========================================

export const ProgressUpdateSchema = z.object({
  progressPercent: z.number().min(0).max(100),
})

export type ProgressUpdateInput = z.infer<typeof ProgressUpdateSchema>

// ========================================
// Quiz 스키마
// ========================================

export const QuizSubmissionSchema = z.object({
  courseId: z.string().min(1, '강의 ID가 필요합니다'),
  answers: z.array(z.number().int().non_negative()),
})

export type QuizSubmissionInput = z.infer<typeof QuizSubmissionSchema>

// ========================================
// Notice 스키마
// ========================================

export const NoticeFormSchema = z.object({
  title: z.string().min(1, '제목을 입력하세요'),
  content: z.string().min(10, '내용은 최소 10자 이상이어야 합니다'),
  status: z.enum(['published', 'draft']),
  pinnedOrder: z.number().int().nullable().optional(),
})

export type NoticeFormInput = z.infer<typeof NoticeFormSchema>
