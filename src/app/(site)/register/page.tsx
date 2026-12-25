import type { Metadata } from "next";
import { PlaceholderPage } from "@/components/ui/PlaceholderPage";
import { placeholderRoutes } from "@/content/placeholders";

const content = placeholderRoutes.register;

export const metadata: Metadata = {
  title: content.title,
  robots: { index: false },
};

export default function RegisterPage() {
  return <PlaceholderPage {...content} />;
}
