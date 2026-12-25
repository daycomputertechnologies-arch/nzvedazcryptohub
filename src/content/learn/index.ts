import { introductionToCryptocurrency } from "./courses/introduction-to-cryptocurrency";
import { understandingBlockchain } from "./courses/understanding-blockchain";
import { bitcoinFundamentals } from "./courses/bitcoin-fundamentals";
import { understandingAltcoins } from "./courses/understanding-altcoins";
import { cryptoWalletsAndSecurity } from "./courses/crypto-wallets-and-security";
import { introductionToDefi } from "./courses/introduction-to-defi";
import { understandingBnb } from "./courses/understanding-bnb";
import { cryptoMarketBasics } from "./courses/crypto-market-basics";
import type { Course, CourseSummary, Lesson } from "./types";

export const learnCourses: Course[] = [
  introductionToCryptocurrency,
  understandingBlockchain,
  bitcoinFundamentals,
  understandingAltcoins,
  cryptoWalletsAndSecurity,
  introductionToDefi,
  understandingBnb,
  cryptoMarketBasics,
];

export function getCourse(slug: string): Course | undefined {
  return learnCourses.find((course) => course.slug === slug);
}

export function getLesson(courseSlug: string, lessonSlug: string): Lesson | undefined {
  return getCourse(courseSlug)?.lessons.find((lesson) => lesson.slug === lessonSlug);
}

export function toCourseSummary(course: Course): CourseSummary {
  return {
    slug: course.slug,
    title: course.title,
    description: course.description,
    level: course.level,
    lessonCount: course.lessons.length,
    publicLessonCount: course.lessons.filter((lesson) => lesson.access === "public").length,
    totalMinutes: course.lessons.reduce((total, lesson) => total + lesson.estimatedMinutes, 0),
  };
}

export function getLessonNeighbours(
  course: Course,
  lessonSlug: string,
): { previous?: Lesson; next?: Lesson } {
  const index = course.lessons.findIndex((lesson) => lesson.slug === lessonSlug);
  if (index === -1) return {};
  return {
    ...(index > 0 ? { previous: course.lessons[index - 1] } : {}),
    ...(index < course.lessons.length - 1 ? { next: course.lessons[index + 1] } : {}),
  };
}
