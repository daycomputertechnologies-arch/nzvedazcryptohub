import type { Metadata } from "next";
import { PolicyPage } from "@/components/layout/PolicyPage";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "How NZVEDAZ Crypto Hub & Academy handles personal data.",
};

export default function PrivacyPage() {
  return (
    <PolicyPage title="Privacy Policy" description="How NZVEDAZ Crypto Hub & Academy handles personal data.">
      <p>
        This draft summarises the intended data practices of the platform. It will be replaced by a
        reviewed policy before launch.
      </p>

      <h2>What the site collects today</h2>
      <ul>
        <li>Standard server logs, which may include IP address, browser details and requested pages.</li>
        <li>No advertising or analytics trackers. None are added without owner approval.</li>
        <li>No account data yet, because member accounts have not launched.</li>
      </ul>

      <h2>When member accounts launch</h2>
      <ul>
        <li>Name, email address and password, handled by Supabase Auth. Passwords are hashed and never stored by application code.</li>
        <li>Learning progress, bookmarks, quiz attempts and entitlements linked to your account.</li>
        <li>Session cookies managed by Supabase server helpers. They are used to keep you signed in.</li>
      </ul>

      <h2>Third-party services</h2>
      <p>
        Market data comes from CoinGecko, the economic calendar from TradingView, and news
        headlines from external publishers. Following a link to another site is subject to that
        site&apos;s privacy policy. Embedded widgets may load resources from their provider.
      </p>

      <h2>Your choices</h2>
      <p>
        Members will be able to request account deletion from the account page or by email. We
        keep data only as long as needed for the service and legal obligations.
      </p>

      <h2>Contact</h2>
      <p>For privacy questions, contact enquiries@nzvedazcryptohub.io.</p>
    </PolicyPage>
  );
}
