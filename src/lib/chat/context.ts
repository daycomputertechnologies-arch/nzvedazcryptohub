import { ecosystemProfiles } from "@/content/ecosystem";
import { learnCourses } from "@/content/learn";
import { coaches, leadership } from "@/content/team";

const siteRoutes = [
  ["/", "Home"],
  ["/ecosystem", "Ecosystem products and community initiatives"],
  ["/learn", "Free structured crypto courses"],
  ["/academy", "Academy courses and paid learning access"],
  ["/markets", "Live market data"],
  ["/news", "Crypto news"],
  ["/calendar", "Economic calendar"],
  ["/bubbles", "Crypto bubbles visualisation"],
  ["/about", "About NZVEDAZ and the Foundation"],
  ["/team", "Leadership and coaches"],
  ["/privacy", "Privacy policy"],
  ["/terms", "Terms"],
  ["/disclaimer", "Disclaimer"],
] as const;

const socialLinks = [
  ["X (Twitter)", "https://twitter.com/NzvedazCrypto"],
  ["Facebook", "https://www.facebook.com/VengieZim/"],
  ["Instagram", "https://www.instagram.com/nzvedazcryptoacademy/"],
  ["TikTok", "https://www.tiktok.com/@nzvedazcryptohub"],
  ["YouTube", "https://youtube.com/@nzvedazcryptohub"],
] as const;

export function buildSiteContext(): string {
  const routes = siteRoutes.map(([path, label]) => `- ${path}: ${label}`).join("\n");

  const ecosystem = ecosystemProfiles
    .map((profile) => {
      const links =
        profile.links.length > 0
          ? ` Links: ${profile.links.map((link) => `${link.label} (${link.href})`).join(", ")}.`
          : " No confirmed links.";
      return `- ${profile.name} (${profile.kind}, ${profile.tag}): ${profile.role} ${profile.intro}${links}`;
    })
    .join("\n");

  const leadershipSummary = leadership.map((member) => member.role).join(", ");
  const team = [
    `- Leadership roles: ${leadershipSummary}. Names and photos are pending confirmation.`,
    `- Coaches: ${coaches.length} coach placeholders (${coaches[0]?.role ?? "Coach 1"} to ${coaches.at(-1)?.role ?? "Coach 12"}). Coach phone numbers are placeholders.`,
    "- Do not invent team names, photos or contact details.",
  ].join("\n");

  const learn = learnCourses
    .map((course) => {
      const lessons = course.lessons
        .map((lesson) => `${lesson.title} [${lesson.access}]`)
        .join("; ");
      return `- ${course.title} (${course.level}, /learn/${course.slug}): ${course.description} Lessons: ${lessons}`;
    })
    .join("\n");

  const contact = [
    "- Email: enquiries@nzvedazcryptohub.io",
    ...socialLinks.map(([label, href]) => `- ${label}: ${href}`),
  ].join("\n");

  return [
    "Site map:",
    routes,
    "",
    "Ecosystem:",
    ecosystem,
    "Unverified details are pending confirmation; do not invent them.",
    "",
    "Team:",
    team,
    "",
    "Learn:",
    learn,
    "",
    "Contact:",
    contact,
  ].join("\n");
}
