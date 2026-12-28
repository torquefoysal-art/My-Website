import Link from "next/link";

export function Mark() {
  return (
    <Link href="/#home" aria-label="Foysal Islam home" className="brand inline-flex items-center gap-2">
      <svg viewBox="0 0 54 38" width="43" height="32" fill="currentColor" aria-hidden="true">
        <path d="M12 0H54L46 10H5ZM13 14H43L35 24H21L11 38H0Z" />
      </svg>
      <span>Foysal</span>
    </Link>
  );
}
