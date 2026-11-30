import type { Metadata } from "next";
import Link from "next/link";
import { Logo } from "@/components/landing/logo";

export const metadata: Metadata = {
  title: "Privacy policy | ApplyKit",
  description: "What ApplyKit stores, who processes it, and how to delete it.",
};

const UPDATED = "28 November 2026";
const CONTACT = "sallahbbc@gmail.com";

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mt-10">
      <h2 className="text-lg font-semibold">{title}</h2>
      <div className="mt-3 space-y-3 text-[15px] leading-relaxed text-muted-foreground">{children}</div>
    </section>
  );
}

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="border-b">
        <div className="mx-auto flex h-16 max-w-3xl items-center px-4 sm:px-6">
          <Logo />
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
        <h1 className="text-3xl font-bold tracking-tight">Privacy policy</h1>
        <p className="mt-2 text-sm text-muted-foreground">Last updated {UPDATED}</p>

        <Section title="Who is responsible">
          <p>
            ApplyKit is built and run by Baboucarr Sallah. For any question about your data, or to
            exercise your rights, email{" "}
            <a href={`mailto:${CONTACT}`} className="text-foreground underline underline-offset-4">
              {CONTACT}
            </a>
            .
          </p>
        </Section>

        <Section title="What we store">
          <ul className="list-disc space-y-2 pl-5">
            <li>Your account: email address, name and a securely hashed password.</li>
            <li>
              Your CV: the file you upload and the structured text extracted from it (contact
              details, experience, education, skills).
            </li>
            <li>Tailored versions of your CV and the job descriptions you paste or link.</li>
            <li>The applications on your board, including notes, dates and contacts you add.</li>
            <li>Usage counts for your plan, such as how many CVs you&apos;ve tailored this month.</li>
          </ul>
          <p>
            We count page visits with Vercel Web Analytics, which uses no cookies and doesn&apos;t
            follow you to other sites. We don&apos;t use advertising trackers.
          </p>
        </Section>

        <Section title="Why we use it">
          <p>
            Only to provide the service you signed up for: storing your CV and applications,
            tailoring your CV to a job, and sending follow-up reminders you set. The legal basis is
            performing our agreement with you (GDPR Article 6(1)(b)).
          </p>
        </Section>

        <Section title="Who processes it for us">
          <ul className="list-disc space-y-2 pl-5">
            <li>
              <span className="text-foreground">Supabase</span> hosts the database, file storage and
              sign-in.
            </li>
            <li>
              <span className="text-foreground">OpenAI</span>
              {" receives your CV content and the job description when you upload a CV or tailor it, to read and rewrite it. Under OpenAI's API terms, data sent through the API isn't used to train their models."}
            </li>
            <li>
              <span className="text-foreground">Vercel</span> hosts the website and counts page
              visits without cookies.
            </li>
            <li>
              <span className="text-foreground">Resend</span> delivers reminder emails, if you have
              follow-ups due.
            </li>
          </ul>
          <p>
            Some of these providers may process data outside the EU. Where they do, they rely on
            the safeguards required by GDPR, such as standard contractual clauses.
          </p>
        </Section>

        <Section title="Cookies and local storage">
          <p>
            We use only the cookies needed to keep you signed in. Your theme and board view
            preferences are saved in your browser&apos;s local storage and never leave your device.
          </p>
        </Section>

        <Section title="How long we keep it">
          <p>
            Until you delete it or delete your account. Deleting your account removes your
            profile, CV files, tailored CVs and applications straight away.
          </p>
        </Section>

        <Section title="Your rights">
          <p>
            You can access, correct, export or delete your data, object to how it&apos;s used, or
            ask us to restrict it. You can delete your account yourself in{" "}
            <Link href="/settings" className="text-foreground underline underline-offset-4">
              Settings → Account
            </Link>
            . For anything else, email {CONTACT}. You also have the right to complain to your local
            data protection authority.
          </p>
        </Section>
      </main>
    </div>
  );
}
