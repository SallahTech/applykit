import { PenLine, KanbanSquare, Target, Bell, FileDown, BarChart3 } from "lucide-react";

const features = [
  { icon: PenLine, title: "A rewrite, not a checklist", description: "Summary, bullets and skills rewritten for the role, instead of a list of keywords to add yourself." },
  { icon: Target, title: "Match score and gaps", description: "See how well your CV fits before you apply, and which requirements it doesn't cover." },
  { icon: KanbanSquare, title: "Application board", description: "Drag applications from Saved to Accepted so you always know where each one stands." },
  { icon: Bell, title: "Follow-up reminders", description: "Set a reminder on any application so a promising lead doesn't go quiet." },
  { icon: FileDown, title: "Clean PDF export", description: "Download the tailored CV as a simple, ATS-friendly PDF." },
  { icon: BarChart3, title: "Search analytics", description: "Response rate, pipeline by stage and match score trends across your search." },
];

export function Features() {
  return (
    <section id="features" aria-labelledby="features-heading" className="border-t px-4 py-20 sm:px-6">
      <div className="mx-auto max-w-6xl">
        <p className="text-sm font-medium text-blue-600 dark:text-blue-400">Features</p>
        <h2 id="features-heading" className="mt-2 text-3xl font-bold tracking-tight md:text-4xl">
          Everything for one job search, in one place.
        </h2>
        <ul className="mt-10 grid gap-x-10 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
          {features.map(({ icon: Icon, title, description }) => (
            <li key={title}>
              <Icon className="size-5 text-blue-600 dark:text-blue-400" aria-hidden="true" />
              <h3 className="mt-3 font-semibold">{title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{description}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
