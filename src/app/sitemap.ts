import type { MetadataRoute } from "next";
import { ecosystemProfiles } from "@/content/ecosystem";
import { learnCourses } from "@/content/learn";

const baseUrl = (
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://nzvedazcryptohub.io"
).replace(/\/$/, "");

const staticRoutes = [
  "",
  "/ecosystem",
  "/education",
  "/intelligence",
  "/markets",
  "/news",
  "/calendar",
  "/bubbles",
  "/learn",
  "/academy",
  "/about",
  "/team",
  "/privacy",
  "/terms",
  "/disclaimer",
];

export default function sitemap(): MetadataRoute.Sitemap {
  const entries: MetadataRoute.Sitemap = staticRoutes.map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date(),
    changeFrequency: route === "" ? "daily" : "weekly",
    priority: route === "" ? 1 : 0.7,
  }));

  for (const profile of ecosystemProfiles) {
    entries.push({
      url: `${baseUrl}/ecosystem/${profile.slug}`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.6,
    });
  }

  for (const course of learnCourses) {
    entries.push({
      url: `${baseUrl}/learn/${course.slug}`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.6,
    });
    for (const lesson of course.lessons) {
      entries.push({
        url: `${baseUrl}/learn/${course.slug}/${lesson.slug}`,
        lastModified: new Date(),
        changeFrequency: "monthly",
        priority: 0.5,
      });
    }
  }

  return entries;
}
