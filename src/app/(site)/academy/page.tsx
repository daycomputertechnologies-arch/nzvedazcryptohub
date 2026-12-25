import type { Metadata } from "next";
import { PlaceholderPage } from "@/components/ui/PlaceholderPage";
import { placeholderRoutes } from "@/content/placeholders";

const content = placeholderRoutes.academy;

export const metadata: Metadata = {
  title: content.title,
  robots: { index: false },
};

export default function AcademyPage() {
  return <PlaceholderPage {...content} />;
}
