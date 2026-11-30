import type { Metadata } from "next";
import { ImportPlan } from "../../../components/import-plan";
import { getTranslate } from "../../../lib/i18n-server";

// Where the ZAVQERA browser extension sends an assistant's answer. The text
// arrives after "#", which browsers never send to a server, so it reaches us
// only when this page posts it to be read, exactly as if it had been pasted
// into the box on /try. Nothing about it is stored before Save.
export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslate();
  return {
    title: t("Turn it into steps") + " · Zavqera",
    robots: { index: false, follow: false },
    alternates: { canonical: "/try" },
  };
}

export default function ImportPlanPage() {
  return <div className="container try-page"><ImportPlan /></div>;
}
