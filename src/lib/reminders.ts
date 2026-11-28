import { calendarDaysBetween, parseDate } from "@/lib/dates";

export interface DueApplication {
  company_name: string;
  job_title: string;
  follow_up_date: string;
}

export interface ReminderEmail {
  subject: string;
  text: string;
  html: string;
}

const escapeHtml = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

function dueLabel(date: string, today: Date): string {
  const days = calendarDaysBetween(today, parseDate(date));
  if (days === 0) return "due today";
  const late = -days;
  return `${late} ${late === 1 ? "day" : "days"} overdue`;
}

/** Builds the daily digest for one user. Overdue items come first. */
export function buildReminderEmail(
  name: string | null,
  items: DueApplication[],
  appUrl: string,
  today = new Date()
): ReminderEmail {
  const sorted = [...items].sort((a, b) => a.follow_up_date.localeCompare(b.follow_up_date));
  const count = sorted.length;
  const subject =
    count === 1
      ? `Follow up with ${sorted[0].company_name} today`
      : `${count} follow-ups due today`;
  const greeting = name ? `Hi ${name.split(" ")[0]},` : "Hi,";
  const boardUrl = `${appUrl}/board`;
  const settingsUrl = `${appUrl}/settings`;

  const lines = sorted.map(
    (a) => `- ${a.company_name}, ${a.job_title} (${dueLabel(a.follow_up_date, today)})`
  );
  const text = [
    greeting,
    "",
    count === 1 ? "You set a follow-up for this application:" : "You set follow-ups for these applications:",
    "",
    ...lines,
    "",
    `Open your board: ${boardUrl}`,
    "",
    `You get this email because follow-up reminders are on. Turn them off in Settings: ${settingsUrl}`,
  ].join("\n");

  const rows = sorted
    .map(
      (a) => `<tr>
  <td style="padding:10px 0;border-bottom:1px solid #e5e7eb">
    <div style="font-weight:600;color:#111827">${escapeHtml(a.company_name)}</div>
    <div style="color:#6b7280;font-size:14px">${escapeHtml(a.job_title)}</div>
  </td>
  <td style="padding:10px 0;border-bottom:1px solid #e5e7eb;text-align:right;color:${
    a.follow_up_date < today.toISOString().slice(0, 10) ? "#b91c1c" : "#b45309"
  };font-size:14px;white-space:nowrap">${dueLabel(a.follow_up_date, today)}</td>
</tr>`
    )
    .join("");

  const html = `<!doctype html><html><body style="margin:0;background:#f6f7f9;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:32px 16px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:520px;background:#ffffff;border:1px solid #e5e7eb;border-radius:12px">
<tr><td style="padding:28px">
  <p style="margin:0 0 4px;font-weight:600;color:#2563eb">ApplyKit</p>
  <p style="margin:16px 0 8px;color:#111827">${escapeHtml(greeting)}</p>
  <p style="margin:0 0 12px;color:#374151">${
    count === 1 ? "You set a follow-up for this application:" : "You set follow-ups for these applications:"
  }</p>
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0">${rows}</table>
  <p style="margin:24px 0 0"><a href="${boardUrl}" style="display:inline-block;background:#2563eb;color:#ffffff;text-decoration:none;font-weight:600;padding:10px 18px;border-radius:8px">Open your board</a></p>
</td></tr></table>
<p style="max-width:520px;margin:16px auto 0;color:#9ca3af;font-size:12px">You get this email because follow-up reminders are on. <a href="${settingsUrl}" style="color:#6b7280">Turn them off in Settings</a>.</p>
</td></tr></table></body></html>`;

  return { subject, text, html };
}
