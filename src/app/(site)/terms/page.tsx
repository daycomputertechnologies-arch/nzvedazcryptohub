import type { Metadata } from "next";
import { PolicyPage } from "@/components/layout/PolicyPage";

export const metadata: Metadata = {
  title: "Terms of Service",
  description: "Terms for using NZVEDAZ Crypto Hub & Academy.",
};

export default function TermsPage() {
  return (
    <PolicyPage
      title="Terms of Service"
      description="These terms set the basic rules for using NZVEDAZ Crypto Hub &amp; Academy. They are a starting point and should be reviewed for your legal needs before a public launch."
    >
      <h2>Using the site</h2>
      <ul>
        <li>Use the site lawfully and respectfully.</li>
        <li>Do not attempt to disrupt, scrape abusively or compromise the service.</li>
        <li>Do not share your account or attempt to access another person&apos;s data.</li>
      </ul>

      <h2>Accounts and access</h2>
      <ul>
        <li>General and Mentee accounts are separate Supabase Auth accounts.</li>
        <li>General accounts can use public lessons and account features.</li>
        <li>Mentee access is for NZVEDAZ-verified Academy mentees and requires a verified Mentee account.</li>
        <li>You are responsible for keeping your login credentials secure.</li>
      </ul>

      <h2>Educational content</h2>
      <p>
        Content is for education and information only. It is not financial, investment, legal or tax
        advice. See the <a href="/disclaimer">Disclaimer</a> for the full notice.
      </p>

      <h2>Third-party services</h2>
      <p>
        The site links to and displays data from third-party services. Those services have their own
        terms and policies, and NZVEDAZ is not responsible for them.
      </p>

      <h2>Changes</h2>
      <p>
        We may update these terms as the product evolves. The date at the top shows the latest
        update.
      </p>

      <h2>Contact</h2>
      <p>
        Questions about these terms: <a href="mailto:enquiries@nzvedazcryptohub.io">enquiries@nzvedazcryptohub.io</a>.
      </p>
    </PolicyPage>
  );
}


