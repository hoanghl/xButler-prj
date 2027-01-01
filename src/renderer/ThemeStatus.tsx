import type { Result, Theme } from '../shared/bridge';

/** `result` is null until the bridge has answered. */
export function ThemeStatus({ result }: { result: Result<Theme> | null }) {
  if (!result) return <p className="muted">Reading your settings…</p>;
  if (!result.ok) return <p className="bad">{result.error.message}</p>;
  return (
    <p>
      <span className="muted">Saved theme:</span> {result.value}
    </p>
  );
}
