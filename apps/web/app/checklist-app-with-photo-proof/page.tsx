import { NeedPage, needMetadata } from "../../components/need-page";
import { NEED_PAGES } from "../../lib/need-pages.mjs";

// The words, and the rules for them, are in lib/need-pages.mjs.
const words = NEED_PAGES[1];

export const metadata = needMetadata(words);

export default function PhotoNeedPage() {
  return <NeedPage words={words} />;
}
