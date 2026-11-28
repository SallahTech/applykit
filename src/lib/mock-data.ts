import { Feature, PricingTier, CVData, Keyword, DemoResult, ExtractedJob, BoardColumn } from "@/types";

export const SAMPLE_JOB_DESCRIPTION = `Software Engineer, Payments at Ledgerly

We're looking for a Software Engineer to join our Payments team and build the systems that move money for thousands of small businesses.

Requirements:
• 5+ years of experience in software engineering
• Strong proficiency in TypeScript, React, and Node.js
• Experience with payment systems
• API design and PostgreSQL
• Understanding of distributed systems and high availability
• PCI compliance knowledge is a plus
• Ruby is nice to have`;

export const DEMO_RESULTS: DemoResult = {
  bullets: [
    "Developed the payment processing module for an e-commerce platform",
    "Designed and built REST APIs handling 10K requests per second",
    "Mentored 3 junior developers and conducted code reviews",
  ],
  changes: [
    "Summary now leads with payments and API work",
    "Payment module bullet moved to the top of its role",
    "\"API design\" and \"payment systems\" added to skills, both backed by existing bullets",
  ],
};

export const FEATURES: Feature[] = [
  {
    icon: "Sparkles",
    title: "Full CV Rewrite, Not Suggestions",
    description: "Other tools highlight keywords. We rewrite your entire CV — summary, bullets, skills — tailored to the specific role.",
  },
  {
    icon: "KanbanSquare",
    title: "Visual Application Tracker",
    description: "Drag-and-drop Kanban board to track every application from Saved to Accepted. Never lose track of where you stand.",
  },
  {
    icon: "Target",
    title: "Match Score Before You Apply",
    description: "See your before/after match score so you know exactly how competitive your CV is before hitting submit.",
  },
  {
    icon: "Bell",
    title: "Follow-Up Reminders",
    description: "Set reminders on any application. Get nudged when it's time to follow up so opportunities don't slip away.",
  },
  {
    icon: "FileDown",
    title: "One-Click PDF Download",
    description: "Download your tailored CV as a clean, ATS-friendly PDF. Ready to attach and send in seconds.",
  },
  {
    icon: "BarChart3",
    title: "Job Search Analytics",
    description: "See your response rate, pipeline breakdown, and match score trends. Data-driven job searching.",
  },
];

export const PRICING_TIERS: PricingTier[] = [
  {
    name: "Free",
    price: "$0",
    priceLabel: "forever free",
    description: "Try it on a few real applications. No card needed.",
    features: [
      { text: "5 active applications", included: true },
      { text: "3 CV tailors/month", included: true },
      { text: "Basic application tracker", included: true },
      { text: "Follow-up reminders", included: false },
      { text: "Analytics dashboard", included: false },
      { text: "Cover letter generation", included: false },
    ],
    cta: "Get Started Free",
    highlighted: false,
  },
  {
    name: "Pro",
    price: "$19",
    priceLabel: "one-time payment",
    description: "Unlimited tailoring and tracking for an active job search.",
    features: [
      { text: "Unlimited applications", included: true },
      { text: "Unlimited CV tailoring", included: true },
      { text: "Advanced application tracker", included: true },
      { text: "Follow-up reminders", included: true },
      { text: "Analytics dashboard", included: true },
      { text: "Cover letter generation", included: false },
    ],
    cta: "Get Pro",
    highlighted: true,
  },
  {
    name: "Pro+",
    price: "$39",
    priceLabel: "one-time payment",
    description: "Everything in Pro, plus cover letters.",
    features: [
      { text: "Unlimited applications", included: true },
      { text: "Unlimited CV tailoring", included: true },
      { text: "Advanced application tracker", included: true },
      { text: "Follow-up reminders", included: true },
      { text: "Analytics dashboard", included: true },
      { text: "Cover letter generation", included: true },
    ],
    cta: "Get Pro+",
    highlighted: false,
  },
];

export const ORIGINAL_CV: CVData = {
  name: "Alex Chen",
  contact: "alex@email.com · San Francisco, CA · linkedin.com/in/alexchen",
  summary:
    "Full stack engineer with 5 years of experience building web applications. Proficient in React, Node.js, and cloud infrastructure. Passionate about creating user-friendly products that solve real problems.",
  experience: [
    {
      company: "TechCorp Inc.",
      title: "Senior Software Engineer",
      dateRange: "2022 - Present",
      bullets: [
        { text: "Led development of customer-facing dashboard using React and TypeScript", enhanced: false },
        { text: "Built RESTful APIs handling 10K requests per second", enhanced: false },
        { text: "Mentored 3 junior developers and conducted code reviews", enhanced: false },
      ],
    },
    {
      company: "StartupXYZ",
      title: "Software Engineer",
      dateRange: "2020 - 2022",
      bullets: [
        { text: "Implemented CI/CD pipeline reducing deployment time by 60%", enhanced: false },
        { text: "Developed payment processing module for e-commerce platform", enhanced: false },
        { text: "Collaborated with product team on feature specifications", enhanced: false },
      ],
    },
  ],
  skills: [
    { name: "React", status: "default" },
    { name: "TypeScript", status: "default" },
    { name: "Node.js", status: "default" },
    { name: "PostgreSQL", status: "default" },
    { name: "AWS", status: "default" },
    { name: "Docker", status: "default" },
    { name: "GraphQL", status: "default" },
    { name: "Python", status: "default" },
  ],
};

// Every change below rewords or reorders something already in ORIGINAL_CV.
// Nothing is invented: no new numbers, tools or achievements.
export const TAILORED_CV: CVData = {
  name: "Alex Chen",
  contact: "alex@email.com · San Francisco, CA · linkedin.com/in/alexchen",
  summary:
    "Full stack engineer with 5 years of experience in React, TypeScript and Node.js. Built a payment processing module for an e-commerce platform and REST APIs serving 10K requests per second.",
  experience: [
    {
      company: "TechCorp Inc.",
      title: "Senior Software Engineer",
      dateRange: "2022 - Present",
      bullets: [
        { text: "Designed and built REST APIs handling 10K requests per second", enhanced: true },
        { text: "Led development of customer-facing dashboard using React and TypeScript", enhanced: false },
        { text: "Mentored 3 junior developers and conducted code reviews", enhanced: false },
      ],
    },
    {
      company: "StartupXYZ",
      title: "Software Engineer",
      dateRange: "2020 - 2022",
      bullets: [
        { text: "Developed the payment processing module for an e-commerce platform", enhanced: true },
        { text: "Implemented CI/CD pipeline reducing deployment time by 60%", enhanced: false },
        { text: "Collaborated with product team on feature specifications", enhanced: false },
      ],
    },
  ],
  skills: [
    { name: "TypeScript", status: "matched" },
    { name: "React", status: "matched" },
    { name: "Node.js", status: "matched" },
    { name: "PostgreSQL", status: "matched" },
    { name: "API design", status: "added" },
    { name: "Payment systems", status: "added" },
    { name: "AWS", status: "default" },
    { name: "Docker", status: "default" },
    { name: "GraphQL", status: "default" },
    { name: "Python", status: "default" },
  ],
};

export const KEYWORDS: Keyword[] = [
  { text: "TypeScript", found: true },
  { text: "React", found: true },
  { text: "Node.js", found: true },
  { text: "payment systems", found: true },
  { text: "API design", found: true },
  { text: "PostgreSQL", found: true },
  { text: "distributed systems", found: false },
  { text: "high availability", found: false },
  { text: "PCI compliance", found: false },
  { text: "Ruby", found: false },
];

export const DEMO_SCORES = { before: 48, after: 71 };

export const CV_CHANGES: string[] = [
  "Summary rewritten to emphasize payments and fintech experience",
  "Payment processing bullet enhanced with metrics and Stripe-relevant keywords",
  "Added \"payment systems\" and \"financial APIs\" to skills",
  "Reordered experience bullets to lead with most relevant achievements",
];

export const EXTRACTED_JOB: ExtractedJob = {
  company: "Stripe",
  position: "Software Engineer, Payments",
  location: "San Francisco / Remote",
  salaryRange: "$180,000 - $220,000",
  requirements: [
    { text: "TypeScript", type: "required" },
    { text: "Payment Systems", type: "required" },
    { text: "API Design", type: "required" },
    { text: "React", type: "required" },
    { text: "Distributed Systems", type: "required" },
    { text: "5+ years", type: "required" },
    { text: "Ruby", type: "nice-to-have" },
  ],
};

export const BOARD_COLUMNS: BoardColumn[] = [
  { id: "saved", name: "Saved" },
  { id: "applied", name: "Applied" },
  { id: "phone-screen", name: "Phone Screen" },
  { id: "interview", name: "Interview" },
  { id: "offer", name: "Offer" },
  { id: "rejected", name: "Rejected" },
  { id: "accepted", name: "Accepted" },
];


export const COLUMN_ACCENTS: Record<string, string> = {
  saved: "transparent",
  applied: "#3b82f6",
  "phone-screen": "#10b981",
  interview: "#10b981",
  offer: "#f59e0b",
  rejected: "#ef4444",
  accepted: "#10b981",
};
