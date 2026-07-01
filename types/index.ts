// User 타입
export type {
  User,
  FirestoreUser,
  CreateUserInput,
  UpdateUserInput,
} from './user'

// Course 타입
export type {
  CourseCategory,
  ContentType,
  CourseStatus,
  QuizQuestion,
  QuizQuestionPublic,
  Course,
  CourseWithId,
  FirestoreCourse,
  CreateCourseInput,
  UpdateCourseInput,
  CourseCardData,
} from './course'

// Progress 타입
export type {
  ProgressStatus,
  Progress,
  ProgressWithId,
  FirestoreProgress,
  CreateProgressInput,
  UpdateProgressInput,
  EnrollmentStats,
  UserProgressOverview,
} from './progress'

// Quiz 타입
export type {
  QuizSubmission,
  QuizSubmissionInput,
  QuizSubmissionResult,
} from './quiz'

export { QUIZ_POLICY } from './quiz'

// Notice 타입
export type {
  NoticeStatus,
  Notice,
  NoticeWithId,
  FirestoreNotice,
  CreateNoticeInput,
  UpdateNoticeInput,
} from './notice'
