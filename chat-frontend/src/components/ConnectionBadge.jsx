export default function ConnectionBadge({ connected }) {
  return (
    <p role="status" className="flex shrink-0 items-center gap-1.5 text-xs text-muted">
      <span aria-hidden="true"
        className={`size-2 rounded-full transition-colors duration-200 ${connected ? "bg-ok" : "bg-warn"}`} />
      {connected ? "Conectado" : "Reconectando…"}
    </p>
  );
}
