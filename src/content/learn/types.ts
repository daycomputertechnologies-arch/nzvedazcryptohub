export type LessonBlock =
  | { type: "paragraph"; text: string }
  | { type: "heading"; text: string }
  | { type: "list"; items: string[] }
  | { type: "callout"; title?: string; text: string; tone?: "info" | "warning" };

export type QuizQuestion = {
  question: string;
  options: string[];
  answer: number;
  explanation: string;
};

export type LessonAccess = "public" | "mentee";

export type Lesson = {
  slug: string;
  title: string;
  summary: string;
  access: LessonAccess;
  estimatedMinutes: number;
  blocks: LessonBlock[];
  quiz?: QuizQuestion[];
};

export type CourseLevel = "Beginner" | "Intermediate";

export type Course = {
  slug: string;
  title: string;
  description: string;
  level: CourseLevel;
  lessons: Lesson[];
};

export type CourseSummary = Omit<Course, "lessons"> & {
  lessonCount: number;
  publicLessonCount: number;
  totalMinutes: number;
};
