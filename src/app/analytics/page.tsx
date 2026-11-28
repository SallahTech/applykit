import { redirect } from "next/navigation";

// Analytics was folded into the summary line on the board.
export default function AnalyticsPage() {
  redirect("/board");
}
