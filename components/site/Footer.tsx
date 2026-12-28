import { ArrowUpIcon, ArrowUpRightIcon } from "@phosphor-icons/react/ssr";
import { profile } from "@/lib/content";
import { Mark } from "./Mark";

export function Footer() {
  return (
    <footer className="wrap flex flex-wrap items-center justify-between gap-6 py-9">
      <Mark />
      <div className="flex items-center gap-7 text-sm font-bold">
        <a href={profile.github}>GitHub <ArrowUpRightIcon size={16} /></a>
        <a href="#home">Back to top <ArrowUpIcon size={16} /></a>
      </div>
    </footer>
  );
}
