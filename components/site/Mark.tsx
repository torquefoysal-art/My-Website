import Link from "next/link";

export function Mark() {
  return (
    <Link href="/#home" aria-label="Foysal Studio home" className="brand">
      <svg viewBox="0 0 54 38" width="48" height="34" fill="currentColor" aria-hidden="true">
        <path d="M12 0H54L46 10H5Z"/>
        <path d="M13 14H43L35 24H21L11 38H0Z"/>
      </svg>
      <span>Foysal<span className="studio-word"> Studio</span></span>
    </Link>
  );
}
