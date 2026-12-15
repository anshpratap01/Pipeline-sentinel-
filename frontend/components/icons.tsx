// One authored icon set: 20px grid, 1.6 stroke, round joins.
type P = { className?: string; title?: string };

const base = (title?: string) => ({
  width: 20,
  height: 20,
  viewBox: '0 0 20 20',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.6,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
  role: title ? 'img' : undefined,
  'aria-hidden': title ? undefined : true,
});

/** The mark: a shield carrying three slotted strips. */
export function ShieldMark({ className, title }: P) {
  return (
    <svg {...base(title)} viewBox="0 0 24 24" className={className}>
      {title && <title>{title}</title>}
      <path d="M12 2.6 4.2 5.4v5.9c0 4.9 3.2 8.6 7.8 10.1 4.6-1.5 7.8-5.2 7.8-10.1V5.4L12 2.6Z" />
      <path d="M8 9.2h8M8 12.4h8M9.4 15.6h5.2" />
    </svg>
  );
}

export function GitHubMark({ className, title }: P) {
  return (
    <svg width="20" height="20" viewBox="0 0 16 16" fill="currentColor" className={className} role={title ? 'img' : undefined} aria-hidden={title ? undefined : true}>
      {title && <title>{title}</title>}
      <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0 0 16 8c0-4.42-3.58-8-8-8Z" />
    </svg>
  );
}

export function ArrowRight({ className }: P) {
  return (
    <svg {...base()} className={className}>
      <path d="M4 10h11.5M11 5.5 15.5 10 11 14.5" />
    </svg>
  );
}

export function CopyIcon({ className }: P) {
  return (
    <svg {...base()} className={className}>
      <rect x="6.5" y="6.5" width="10" height="10" rx="1.6" />
      <path d="M13.5 6.5V4.6c0-.6-.5-1.1-1.1-1.1H4.6c-.6 0-1.1.5-1.1 1.1v7.8c0 .6.5 1.1 1.1 1.1h1.9" />
    </svg>
  );
}

export function CheckIcon({ className }: P) {
  return (
    <svg {...base()} className={className}>
      <path d="m4.5 10.5 3.6 3.5 7.4-8" />
    </svg>
  );
}

export function LogOutIcon({ className }: P) {
  return (
    <svg {...base()} className={className}>
      <path d="M8 3.5H5a1.5 1.5 0 0 0-1.5 1.5v10A1.5 1.5 0 0 0 5 16.5h3M12.5 13.5 16 10l-3.5-3.5M16 10H8" />
    </svg>
  );
}

export function RetryIcon({ className }: P) {
  return (
    <svg {...base()} className={className}>
      <path d="M15.8 9.2A6 6 0 1 1 13.9 5M15.8 3.6v3.6h-3.6" />
    </svg>
  );
}
