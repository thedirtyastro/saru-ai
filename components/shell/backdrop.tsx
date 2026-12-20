/** A faint wash of light at the top of the page. Nothing else: the work should carry the page. */
export function Backdrop() {
  return <div aria-hidden="true" className="light-shaft pointer-events-none absolute inset-0" />;
}
