export function SkipLink() {
  return (
    <a
      href="#main-content"
      className="sr-only rounded-md bg-card text-sm font-medium text-foreground shadow-lg focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:outline-2 focus:outline-offset-2 focus:outline-ring"
    >
      <span className="block px-4 py-2">Skip to content</span>
    </a>
  );
}
