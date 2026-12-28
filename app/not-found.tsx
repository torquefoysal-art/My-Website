import Link from "next/link";
import { Mark } from "@/components/site/Mark";

export default function NotFound() {
  return (
    <main className="wrap flex min-h-dvh flex-col items-start justify-center gap-8">
      <Mark />
      <h1 className="section-title">Page not found</h1>
      <Link className="action primary" href="/">Return home</Link>
    </main>
  );
}
