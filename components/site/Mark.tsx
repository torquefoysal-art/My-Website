import Link from "next/link";

export function Mark() {
  return (
    <Link href="/#home" aria-label="Foysal Studio home" className="brand">
      <svg viewBox="0 0 44 42" width="41" height="39" fill="none" aria-hidden="true">
        <path fill="#163df4" d="M0 42V13L13 0H44L32 12H13V29Z"/>
        <path fill="#0719a4" d="M0 13 13 0V29L0 42Z"/>
        <path fill="#163df4" d="M13 17H31L19 29H13Z"/>
        <circle cx="36" cy="31" r="5.25" fill="#ce993e"/>
      </svg>
      <span>Foysal<span className="studio-word"> Studio</span></span>
    </Link>
  );
}
