export function TrimoraMark({ className = "size-5" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <path d="M4 5h16v4h-6v10h-4V9H4V5Z" fill="currentColor" />
      <path d="m17 12 4-4v11h-4v-7Z" fill="currentColor" opacity=".45" />
    </svg>
  );
}
