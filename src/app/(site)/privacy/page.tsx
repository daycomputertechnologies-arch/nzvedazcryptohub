import type { Metadata } from "next";
import { PolicyPage } from "@/components/layout/PolicyPage";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "How NZVEDAZ Crypto Hub & Academy handles personal information.",
};

export default function PrivacyPage() {
  return (
    <PolicyPage
      title="Privacy Policy"
      description="NZVEDAZ Crypto Hub &amp; Academy is built to collect as little personal information as possible. This page explains how separate General and Mentee accounts and learning data are handled today."
    >
      <h2>What we collect now</h2>
      <ul>
        <li>Information you send us directly, such as an email to our support address.</li>
        <li>Basic technical data needed to serve the site, such as standard server logs.</li>
        <li>Account data when you create an account (see below).</li>
      </ul>

      <h2>Account data</h2>
      <ul>
        <li>Account name, email, and authentication data handled by Supabase Auth in separate General and Mentee projects.</li>
        <li>Learning progress, bookmarks, quiz attempts and entitlements linked to your account.</li>
        <li>Marketing preference for General accounts when you choose to opt in.</li>
        <li>Session cookies needed to keep you signed in.</li>
        <li>Transactional account emails (verification, magic link, reset) through Supabase Auth, and welcome emails through Resend.</li>
      </ul>

      <h2>Third-party services</h2>
      <p>
        Market data, news, calendars and the AI assistant may be provided by third-party services.
        When you use those features, those services may receive the data required to answer the
        request, such as an IP address or the question you submit.
      </p>

      <h2>Your choices</h2>
      <p>
        You can request access, correction, or deletion by emailing{" "}
        <a href="mailto:enquiries@nzvedazcryptohub.io">enquiries@nzvedazcryptohub.io</a>.
      </p>

      <h2>Contact</h2>
      <p>
        Privacy questions: <a href="mailto:enquiries@nzvedazcryptohub.io">enquiries@nzvedazcryptohub.io</a>.
      </p>
    </PolicyPage>
  );
}

