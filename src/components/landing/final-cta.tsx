import Link from "next/link";

export function FinalCTA() {
  return (
    <section className="border-t px-4 py-20 sm:px-6">
      <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-6 md:flex-row md:items-center">
        <div>
          <h2 className="text-2xl font-bold tracking-tight md:text-3xl">Stop sending the same CV everywhere.</h2>
          <p className="mt-2 text-muted-foreground">Tailor your first three applications free.</p>
        </div>
        <div className="flex flex-wrap gap-3">
        <Link
          href="/demo"
          className="rounded-lg border px-6 py-3 font-semibold transition-colors hover:bg-muted"
        >
          Try the demo
        </Link>
        <Link
          href="/sign-up"
          className="rounded-lg bg-blue-600 px-6 py-3 font-semibold text-white shadow-sm shadow-blue-600/20 transition hover:-translate-y-px hover:bg-blue-700"
        >
          Start free
        </Link>
        </div>
      </div>
    </section>
  );
}
