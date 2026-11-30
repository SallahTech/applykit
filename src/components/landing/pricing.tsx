import Link from "next/link";
import { Check, Minus } from "lucide-react";
import { PRICING_TIERS } from "@/lib/mock-data";

export function Pricing() {
  return (
    <section id="pricing" aria-labelledby="pricing-heading" className="border-t bg-muted/30 px-4 py-20 sm:px-6">
      <div className="mx-auto max-w-6xl">
        <p className="text-sm font-medium text-blue-600 dark:text-blue-400">Pricing</p>
        <h2 id="pricing-heading" className="mt-2 text-3xl font-bold tracking-tight md:text-4xl">
          Free while ApplyKit is in beta.
        </h2>
        <p className="mt-4 max-w-xl text-muted-foreground">
          Use everything below for free during the beta. Pro arrives after it: a single
          payment for higher limits, no subscription.
        </p>

        <div className="mt-10 grid max-w-3xl gap-6 md:grid-cols-2">
          {PRICING_TIERS.map((tier) => (
            <div
              key={tier.name}
              className={`flex flex-col rounded-xl border bg-card p-6 ${
                tier.highlighted ? "border-blue-600 ring-1 ring-blue-600 dark:border-blue-500 dark:ring-blue-500" : ""
              }`}
            >
              <h3 className="font-semibold">{tier.name}</h3>
              <p className="mt-3">
                <span className="text-4xl font-bold tracking-tight">{tier.price}</span>
                <span className="ml-2 text-sm text-muted-foreground">{tier.priceLabel}</span>
              </p>
              <p className="mt-2 text-sm text-muted-foreground">{tier.description}</p>
              <ul className="mb-8 mt-6 flex-1 space-y-2.5">
                {tier.features.map((f) => (
                  <li key={f.text} className={`flex items-center gap-2 text-sm ${f.included ? "" : "text-muted-foreground/70"}`}>
                    {f.included ? (
                      <Check className="size-4 shrink-0 text-emerald-600 dark:text-emerald-400" aria-label="Included" />
                    ) : (
                      <Minus className="size-4 shrink-0" aria-label="Not included" />
                    )}
                    {f.text}
                  </li>
                ))}
              </ul>
              {tier.comingSoon ? (
                <span
                  aria-disabled="true"
                  className="rounded-lg border border-dashed px-4 py-2.5 text-center text-sm font-medium text-muted-foreground"
                >
                  {tier.cta}
                </span>
              ) : (
                <Link
                  href="/sign-up"
                  className={`rounded-lg px-4 py-2.5 text-center text-sm font-semibold transition-colors ${
                    tier.highlighted
                      ? "bg-blue-600 text-white hover:bg-blue-700"
                      : "border hover:bg-muted"
                  }`}
                >
                  {tier.cta}
                </Link>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
