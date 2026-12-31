import type { Metadata } from "next";
import { Phone, UserRound } from "lucide-react";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { coaches, leadership } from "@/content/team";
import type { TeamMember } from "@/content/team";
import { CoachBookingForm } from "@/components/booking/CoachBookingForm";

export const metadata: Metadata = {
  title: "Team",
  description:
    "Leadership and coaches at NZVEDAZ Crypto Hub & Academy. Profiles, photographs and phone numbers are placeholders pending official confirmation.",
};

function PhotoPlaceholder() {
  return (
    <div
      aria-hidden="true"
      className="flex aspect-[4/5] items-center justify-center rounded-2xl border border-dashed border-border bg-gradient-to-br from-surface-2 to-surface"
    >
      <UserRound className="h-10 w-10 text-text-muted/70" />
    </div>
  );
}

function TeamCard({ member, showPhone = false }: { member: TeamMember; showPhone?: boolean }) {
  return (
    <article className="rounded-2xl border border-border bg-surface/70 p-5 transition hover:border-brand-blue/50 hover:bg-surface motion-safe:hover:-translate-y-0.5">
      {member.photo ? (
        <img
          src={member.photo}
          alt={member.name ? `${member.name} photo` : "CEO photo"}
          className="rounded-2xl aspect-[4/5] w-full object-cover mb-3"
        />
      ) : (
        <PhotoPlaceholder />
      )}
      {!member.photo && (
        <p className="mt-3 text-[11px] font-medium uppercase tracking-[0.16em] text-text-muted">
          Photo placeholder
        </p>
      )}
      <h3 className="mt-2 text-lg font-semibold tracking-tight text-text">{member.role}</h3>
      <p className="mt-1 text-sm text-text-secondary">
        {member.name ?? "Name pending official confirmation."}
      </p>
      <div className="mt-2 flex gap-2">
        <a href="https://www.facebook.com/VengieZim/" target="_blank" rel="noopener noreferrer">
          <img src="/assets/icons/facebook.png" alt="Facebook" className="h-5 w-5 object-contain" />
        </a>
        <a href="https://twitter.com/NzvedazCrypto" target="_blank" rel="noopener noreferrer">
          <img src="/assets/icons/twitter.png" alt="Twitter" className="h-5 w-5 object-contain" />
        </a>
        <a href="https://www.instagram.com/nzvedazcryptoacademy/" target="_blank" rel="noopener noreferrer">
          <img src="/assets/icons/instagram.png" alt="Instagram" className="h-5 w-5 object-contain" />
        </a>
      </div>
      {showPhone && member.phone ? (
        <p className="mt-3 inline-flex items-center gap-2 rounded-lg border border-border bg-surface-2/70 px-3 py-2 text-sm tabular-nums text-text-secondary">
          <Phone aria-hidden="true" className="h-4 w-4 text-brand-teal" />
          <img src="/assets/icons/whatsapp.png" alt="WhatsApp" className="h-5 w-5 object-contain" />
          <span>
            <span className="sr-only">Phone placeholder: </span>
            {member.phone}
          </span>
        </p>
      ) : null}
    </article>
  );
}

export default function TeamPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
      <SectionHeading
        eyebrow="Team"
        title="The People Behind NZVEDAZ"
        description="Leadership and coaches supporting the NZVEDAZ Crypto Hub & Academy community. Names, photographs and contact details are published only once officially confirmed."
      />

      <section aria-labelledby="leadership-heading" className="mt-12">
        <h2 id="leadership-heading" className="text-sm font-semibold uppercase tracking-[0.18em] text-text-muted">
          Leadership
        </h2>
        <div className="mt-5 grid max-w-3xl gap-5 sm:grid-cols-2">
          {leadership.map((member) => (
            <TeamCard key={member.role} member={member} />
          ))}
        </div>
      </section>

      <section aria-labelledby="coaches-heading" className="mt-14">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 id="coaches-heading" className="text-sm font-semibold uppercase tracking-[0.18em] text-text-muted">
              Coaches
            </h2>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-text-secondary">
              Twelve coach profiles will appear here. Phone numbers are placeholders until the coaching team is confirmed.
            </p>
          </div>
          <span className="rounded-full border border-border px-3 py-1 text-xs font-medium text-text-secondary">
            12 coaches
          </span>
        </div>
        <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {coaches.map((member) => (
            <TeamCard key={member.role} member={member} showPhone />
          ))}
        </div>
      </section>

      <section aria-labelledby="booking-heading" className="mt-12">
        <h2 id="booking-heading" className="text-sm font-semibold uppercase tracking-[0.18em] text-text-muted">
          Book a Coaching Session
        </h2>
        <p className="mt-2 text-sm text-text-secondary">
          Mentees can book one-on-one sessions with our coaches. Select a coach, topic, and time slot below.
        </p>
        <CoachBookingForm coaches={coaches} />
      </section>

      <div className="mt-12 flex flex-wrap gap-3">
        <ButtonLink href="/about" variant="secondary">
          About NZVEDAZ
        </ButtonLink>
        <ButtonLink href="/learn">Start Learning</ButtonLink>
      </div>
    </div>
  );
}
