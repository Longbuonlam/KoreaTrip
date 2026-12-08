import { cn } from "@/lib/utils";

export function Bow({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 32" fill="currentColor" aria-hidden className={cn("shrink-0", className)}>
      <ellipse cx="13" cy="16" rx="11" ry="8" transform="rotate(-28 13 16)" />
      <ellipse cx="35" cy="16" rx="11" ry="8" transform="rotate(28 35 16)" />
      <rect x="20" y="10" width="8" height="12" rx="4" />
    </svg>
  );
}
