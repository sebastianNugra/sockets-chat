// Con puntero preciso se enfoca el campo al abrir el chat; en móvil no, para no abrir el teclado.
const canHover = typeof matchMedia === "function"
  && matchMedia("(hover: hover) and (pointer: fine)").matches;

export default function MessageComposer({ value, onChange, onSend, enabled, sending = false }) {
  const disabled = !enabled || sending || !value.trim();
  return (
    <form className="flex items-center gap-2 border-t border-line p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]"
      onSubmit={onSend}>
      <label className="min-w-0 flex-1">
        <span className="sr-only">Mensaje</span>
        {/* readOnly (no disabled) mientras se envía: así el campo no pierde el foco. */}
        <input className="field !rounded-full !px-4" placeholder="Escribe un mensaje"
          value={value} maxLength={4000} readOnly={sending} autoFocus={canHover}
          autoComplete="off" enterKeyHint="send"
          onChange={e => onChange(e.target.value)} />
      </label>
      <button className="btn-primary grid size-11 shrink-0 place-items-center !rounded-full !p-0"
        disabled={disabled} aria-label={sending ? "Enviando" : "Enviar mensaje"}>
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor"
          strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M12 19V5M5 12l7-7 7 7" />
        </svg>
      </button>
    </form>
  );
}
