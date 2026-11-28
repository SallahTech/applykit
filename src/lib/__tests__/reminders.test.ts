import { describe, expect, it } from "vitest";
import { buildReminderEmail } from "@/lib/reminders";

const today = new Date(2026, 10, 28, 7, 0); // 28 Nov 2026, 07:00 local
const url = "https://tailormicv.com";

describe("buildReminderEmail", () => {
  it("names the company when one follow-up is due", () => {
    const email = buildReminderEmail(
      "Alex Chen",
      [{ company_name: "Ledgerly", job_title: "Software Engineer", follow_up_date: "2026-11-28" }],
      url,
      today
    );
    expect(email.subject).toBe("Follow up with Ledgerly today");
    expect(email.text).toContain("Hi Alex,");
    expect(email.text).toContain("- Ledgerly, Software Engineer (due today)");
    expect(email.text).toContain(`${url}/board`);
    expect(email.text).toContain(`${url}/settings`);
  });

  it("counts several and lists the most overdue first", () => {
    const email = buildReminderEmail(
      null,
      [
        { company_name: "Today Co", job_title: "Dev", follow_up_date: "2026-11-28" },
        { company_name: "Late Co", job_title: "Dev", follow_up_date: "2026-11-25" },
        { company_name: "Yesterday Co", job_title: "Dev", follow_up_date: "2026-11-27" },
      ],
      url,
      today
    );
    expect(email.subject).toBe("3 follow-ups due today");
    expect(email.text.startsWith("Hi,")).toBe(true);
    const order = ["Late Co", "Yesterday Co", "Today Co"].map((c) => email.text.indexOf(c));
    expect(order).toEqual([...order].sort((a, b) => a - b));
    expect(email.text).toContain("(3 days overdue)");
    expect(email.text).toContain("(1 day overdue)");
  });

  it("escapes HTML in user-entered text", () => {
    const email = buildReminderEmail(
      "<b>Eve</b>",
      [{ company_name: '<img src=x onerror="alert(1)">', job_title: "A & B", follow_up_date: "2026-11-28" }],
      url,
      today
    );
    expect(email.html).not.toContain("<img src=x");
    expect(email.html).toContain("&lt;img src=x onerror=&quot;alert(1)&quot;&gt;");
    expect(email.html).toContain("A &amp; B");
    expect(email.html).not.toContain("<b>Eve</b>");
  });
});
