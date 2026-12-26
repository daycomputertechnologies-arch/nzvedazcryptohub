import { describe, expect, it } from "vitest";
import {
  getCourse,
  getLesson,
  getLessonNeighbours,
  learnCourses,
  toCourseSummary,
} from "@/content/learn";

describe("learn catalogue", () => {
  it("has eight unique courses with lessons and two public lessons each", () => {
    expect(learnCourses).toHaveLength(8);
    expect(new Set(learnCourses.map((course) => course.slug)).size).toBe(8);
    for (const course of learnCourses) {
      expect(course.lessons.length).toBeGreaterThanOrEqual(4);
      expect(course.lessons.filter((lesson) => lesson.access === "public").length).toBeGreaterThanOrEqual(2);
      expect(new Set(course.lessons.map((lesson) => lesson.slug)).size).toBe(course.lessons.length);
    }
  });

  it("marks advanced lessons as mentee-only", () => {
    for (const course of learnCourses) {
      const restricted = course.lessons.filter((lesson) => lesson.access === "mentee");
      expect(restricted.length).toBeGreaterThanOrEqual(1);
    }
  });

  it("looks up courses and lessons", () => {
    expect(getCourse("bitcoin-fundamentals")?.title).toBe("Bitcoin Fundamentals");
    expect(getCourse("missing")).toBeUndefined();
    expect(getLesson("bitcoin-fundamentals", "what-is-bitcoin")?.access).toBe("public");
    expect(getLesson("bitcoin-fundamentals", "missing")).toBeUndefined();
  });

  it("summarises lesson counts and minutes", () => {
    const course = getCourse("introduction-to-cryptocurrency");
    if (!course) throw new Error("course missing");
    const summary = toCourseSummary(course);
    expect(summary.lessonCount).toBe(course.lessons.length);
    expect(summary.publicLessonCount).toBe(2);
    expect(summary.totalMinutes).toBe(
      course.lessons.reduce((total, lesson) => total + lesson.estimatedMinutes, 0),
    );
  });

  it("returns previous and next lessons in order", () => {
    const course = getCourse("understanding-blockchain");
    if (!course) throw new Error("course missing");
    const first = getLessonNeighbours(course, course.lessons[0].slug);
    expect(first.previous).toBeUndefined();
    expect(first.next?.slug).toBe(course.lessons[1].slug);
    const last = getLessonNeighbours(course, course.lessons[course.lessons.length - 1].slug);
    expect(last.next).toBeUndefined();
  });
});
