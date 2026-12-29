type BrandMarkProps = { className?: string };

export function BrandMark({ className }: BrandMarkProps) {
  return <svg className={className} viewBox="0 0 40 40" fill="none" aria-hidden="true" focusable="false">
    <path d="M20 4.5v31M4.5 20h31M9.05 9.05l21.9 21.9m0-21.9-21.9 21.9" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" />
    <circle cx="20" cy="20" r="3.2" fill="currentColor" />
  </svg>;
}
