import Link from "next/link";
import { HeroDemo } from "./hero-demo";

export function Hero() {
  return (
    <section aria-labelledby="hero-heading" className="mx-auto grid max-w-6xl items-center gap-12 px-4 pb-20 pt-16 sm:px-6 lg:grid-cols-[1.1fr_0.9fr] lg:pt-24">
      <div>
        <h1 id="hero-heading" className="max-w-[15ch] text-4xl font-bold leading-[1.05] tracking-tight sm:text-5xl lg:text-6xl">
          Tailor your CV to every job, without making anything up.
        </h1>
        <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted-foreground">
          Paste a job description and ApplyKit rewrites your CV around it: a sharper
          summary, the most relevant bullets first, the job&apos;s own wording. It only
          uses what&apos;s already in your CV and tells you what&apos;s missing. Then track
          every application on one board.
        </p>
        <div className="mt-8 flex flex-wrap items-center gap-4">
          <Link
            href="/sign-up"
            className="rounded-lg bg-blue-600 px-6 py-3 font-semibold text-white shadow-sm shadow-blue-600/20 transition hover:-translate-y-px hover:bg-blue-700"
          >
            Start free
          </Link>
          <Link
            href="/demo"
            className="rounded-lg border px-6 py-3 font-semibold transition-colors hover:bg-muted"
          >
            Try the demo
          </Link>
        </div>
        <p className="mt-5 text-sm text-muted-foreground">
          The demo needs no account. Free plan: 3 tailored CVs a month, no card needed.
        </p>
      </div>

      <HeroDemo />
    </section>
  );
}
