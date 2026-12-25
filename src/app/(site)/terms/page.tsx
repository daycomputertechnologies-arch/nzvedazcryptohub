import type { Metadata } from "next";
import { PolicyPage } from "@/components/layout/PolicyPage";

export const metadata: Metadata = {
  title: "Terms of Use",
  description: "The terms that apply to using NZVEDAZ Crypto Hub & Academy.",
};

export default function TermsPage() {
  return (
    <PolicyPage title="Terms of Use" description="The terms that apply to using NZVEDAZ Crypto Hub & Academy.">
      <p>
        This draft describes the intended terms of use. It will be replaced by reviewed terms
        before launch.
      </p>

      <h2>Educational purpose</h2>
      <p>
        Content is provided for education and general information. It is not financial,
        investment, legal or tax advice. You are responsible for your own decisions.
      </p>

      <h2>Accounts</h2>
      <ul>
        <li>Provide accurate information and keep your credentials secure.</li>
        <li>Do not share your account or attempt to access another member&apos;s data.</li>
        <li>Do not abuse, scrape at scale, disrupt or attempt to compromise the service.</li>
        <li>Accounts that break these rules may be restricted.</li>
      </ul>

      <h2>Third-party content and services</h2>
      <p>
        Market data may be delayed or aggregated. News headlines link to external publishers, and
        the economic calendar is provided by TradingView. NZVEDAZ does not control those services
        and is not responsible for their content or availability.
      </p>

      <h2>Payments and Academy access</h2>
      <p>
        Paid Academy access is tied to purchases made through the existing Shopify store and to
        entitlements verified by NZVEDAZ. Refunds and cancellations follow the store&apos;s policy.
      </p>

      <h2>Intellectual property</h2>
      <p>
        The NZVEDAZ name, logos and original lesson content remain the property of NZVEDAZ or its
        licensors. Do not republish course material without permission.
      </p>

      <h2>Changes and contact</h2>
      <p>
        These terms may change. Material changes will be announced on the site. Questions:
        enquiries@nzvedazcryptohub.io.
      </p>
    </PolicyPage>
  );
}
