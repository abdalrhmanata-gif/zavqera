import { TookLongerPage, tookLongerMetadata } from "../../components/took-longer-page";

// The daily game in English. Arabic lives at /ar/took-longer.
export const metadata = tookLongerMetadata("en");

export default function Page() {
  return <TookLongerPage lang="en" />;
}
