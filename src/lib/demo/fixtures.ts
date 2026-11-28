import type { ParsedCVData } from "@/lib/ai/provider";
import type {
  Application,
  BaseCVRecord,
  Profile,
  TailorResult,
  TailoredCVRecord,
} from "@/lib/supabase/db-types";

// Sample data for the demo. Dates are relative to "now" so follow-ups and
// "applied N days ago" always look current.

const DEMO_USER = "demo-user";

function daysFromNow(n: number): string {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return d.toISOString();
}
function dateOnly(n: number): string {
  return daysFromNow(n).slice(0, 10);
}

export const DEMO_EMAIL = "alex@example.com";

export const demoCV: ParsedCVData = {
  contact: {
    name: "Alex Chen",
    email: DEMO_EMAIL,
    location: "Berlin, Germany",
    linkedin: "linkedin.com/in/alexchen",
  },
  summary:
    "Full stack engineer with 5 years of experience building web applications. Proficient in React, Node.js, and cloud infrastructure. Passionate about creating user-friendly products that solve real problems.",
  experience: [
    {
      company: "TechCorp Inc.",
      title: "Senior Software Engineer",
      start_date: "2022",
      end_date: "Present",
      bullets: [
        "Led development of customer-facing dashboard using React and TypeScript",
        "Built RESTful APIs handling 10K requests per second",
        "Mentored 3 junior developers and conducted code reviews",
      ],
    },
    {
      company: "StartupXYZ",
      title: "Software Engineer",
      start_date: "2020",
      end_date: "2022",
      bullets: [
        "Implemented CI/CD pipeline reducing deployment time by 60%",
        "Developed payment processing module for e-commerce platform",
        "Collaborated with product team on feature specifications",
      ],
    },
  ],
  education: [{ institution: "TU Berlin", degree: "BSc Computer Science", year: "2020" }],
  skills: ["React", "TypeScript", "Node.js", "PostgreSQL", "AWS", "Docker", "GraphQL", "Python"],
  certifications: [],
};

// Same rules as the real tailoring prompt: reword and reorder, never invent.
const tailoredCV: ParsedCVData = {
  ...demoCV,
  summary:
    "Full stack engineer with 5 years of experience in React, TypeScript and Node.js. Built a payment processing module for an e-commerce platform and REST APIs serving 10K requests per second.",
  experience: [
    {
      ...demoCV.experience[0],
      bullets: [
        "Designed and built REST APIs handling 10K requests per second",
        "Led development of customer-facing dashboard using React and TypeScript",
        "Mentored 3 junior developers and conducted code reviews",
      ],
    },
    {
      ...demoCV.experience[1],
      bullets: [
        "Developed the payment processing module for an e-commerce platform",
        "Implemented CI/CD pipeline reducing deployment time by 60%",
        "Collaborated with product team on feature specifications",
      ],
    },
  ],
  skills: ["TypeScript", "React", "Node.js", "PostgreSQL", "API design", "Payment systems", "AWS", "Docker", "GraphQL", "Python"],
};

export const demoTailorResult: TailorResult = {
  original: demoCV,
  tailored: tailoredCV,
  changes: [
    "Summary now leads with payments and API work",
    "Payment module bullet moved to the top of its role",
    '"API design" and "payment systems" added to skills, both backed by existing bullets',
  ],
  match_score_before: 48,
  match_score_after: 71,
  keywords_found: ["TypeScript", "React", "Node.js", "payment systems", "API design", "PostgreSQL"],
  keywords_missing: ["distributed systems", "high availability", "PCI compliance", "Ruby"],
  enhanced_bullets: [
    "Designed and built REST APIs handling 10K requests per second",
    "Developed the payment processing module for an e-commerce platform",
  ],
  skill_statuses: [
    { name: "TypeScript", status: "matched" },
    { name: "React", status: "matched" },
    { name: "Node.js", status: "matched" },
    { name: "PostgreSQL", status: "matched" },
    { name: "API design", status: "added" },
    { name: "Payment systems", status: "added" },
  ],
  extracted_requirements: [
    "5+ years of software engineering",
    "TypeScript, React and Node.js",
    "Payment systems",
    "API design and PostgreSQL",
  ],
};

export function makeDemoProfile(): Profile {
  return {
    id: DEMO_USER,
    full_name: "Alex Chen",
    plan: "free",
    cv_tailors_used: 1,
    cv_tailors_period: dateOnly(0).slice(0, 8) + "01",
    cv_tailors_limit: 3,
    applications_limit: 5,
    email_reminders: true,
    created_at: daysFromNow(-40),
    updated_at: daysFromNow(-1),
  };
}

export function makeDemoBaseCV(): BaseCVRecord {
  return {
    id: "demo-cv",
    user_id: DEMO_USER,
    file_url: "",
    file_name: "Alex Chen CV.pdf",
    parsed_data: demoCV,
    is_active: true,
    created_at: daysFromNow(-40),
    updated_at: daysFromNow(-40),
  };
}

export function makeDemoTailored(): TailoredCVRecord[] {
  return [
    {
      id: "demo-tailored-1",
      application_id: "demo-app-2",
      base_cv_id: "demo-cv",
      tailored_data: tailoredCV,
      changes_summary: demoTailorResult.changes.join("\n"),
      match_score_before: 48,
      match_score_after: 71,
      pdf_url: null,
      created_at: daysFromNow(-6),
    },
  ];
}

function app(
  n: number,
  fields: Partial<Application> & Pick<Application, "company_name" | "job_title" | "status">
): Application {
  return {
    id: `demo-app-${n}`,
    user_id: DEMO_USER,
    job_url: null,
    job_description: null,
    match_score: null,
    salary_range: null,
    location: null,
    applied_date: null,
    follow_up_date: null,
    notes: null,
    contact_name: null,
    contact_email: null,
    board_position: 0,
    created_at: daysFromNow(-10),
    updated_at: daysFromNow(-1),
    ...fields,
  };
}

export function makeDemoApplications(): Application[] {
  return [
    app(1, { company_name: "Northwind Health", job_title: "Frontend Engineer", status: "saved", location: "Remote (EU)", created_at: daysFromNow(-2) }),
    app(2, { company_name: "Ledgerly", job_title: "Software Engineer, Payments", status: "applied", match_score: 71, location: "Berlin", salary_range: "€70-85k", applied_date: dateOnly(-6), follow_up_date: dateOnly(0), contact_name: "Maya Fischer" }),
    app(3, { company_name: "Brightpath", job_title: "Full Stack Developer", status: "applied", match_score: 64, location: "Hybrid, Munich", applied_date: dateOnly(-12), follow_up_date: dateOnly(-2) }),
    app(4, { company_name: "Kitepoint", job_title: "Senior React Engineer", status: "interview", match_score: 82, location: "Remote", salary_range: "€80-95k", applied_date: dateOnly(-20), follow_up_date: dateOnly(3), notes: "Technical interview with the platform team." }),
    app(5, { company_name: "Oakline Studio", job_title: "Frontend Developer", status: "rejected", match_score: 55, applied_date: dateOnly(-30) }),
    app(6, { company_name: "Fernhill Labs", job_title: "Product Engineer", status: "phone-screen", match_score: 76, location: "Amsterdam", applied_date: dateOnly(-9) }),
  ];
}
