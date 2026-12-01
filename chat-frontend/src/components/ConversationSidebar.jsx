import Avatar from "./Avatar.jsx";

function Row({ name, subtitle, active, unread, onClick, disabled }) {
  return (
    <button type="button" onClick={onClick} disabled={disabled} aria-current={active ? "true" : undefined}
      className={`hoverable press focus-ring flex w-full items-center gap-3 rounded-xl p-2.5 text-left disabled:opacity-50 ${active ? "bg-accent-soft" : ""}`}>
      <Avatar name={name} size={40} />
      <span className="min-w-0 flex-1">
        <span className="block truncate text-sm font-semibold">{name}</span>
        {subtitle && <span className="block truncate text-xs text-muted">{subtitle}</span>}
      </span>
      {unread && <span className="size-2.5 shrink-0 rounded-full bg-accent" aria-label="Mensajes nuevos" />}
    </button>
  );
}

export default function ConversationSidebar({
  conversations, users, selected, unread, nameOf, onSelect, onOpenUser,
  onRefresh, busy, className = "",
}) {
  return (
    <aside className={`min-h-0 flex-col gap-4 overflow-y-auto p-3 ${className}`}>
      <section aria-labelledby="chats-title">
        <div className="mb-1 flex items-center justify-between px-1">
          <h2 id="chats-title" className="text-xs font-semibold uppercase tracking-wide text-muted">Conversaciones</h2>
          <button type="button" className="btn-ghost -my-1 !px-2 !py-1 text-xs" onClick={onRefresh}>Actualizar</button>
        </div>
        {conversations.length === 0
          ? <p className="px-1 py-2 text-sm text-muted">Aún no tienes conversaciones. Empieza una desde «Personas».</p>
          : (
            <ul className="grid gap-0.5">
              {conversations.map(chat => (
                <li key={chat.id}>
                  <Row name={nameOf(chat)} subtitle={chat.members.length > 2 ? `${chat.members.length} participantes` : ""}
                    active={selected === chat.id} unread={unread.has(chat.id)}
                    disabled={busy} onClick={() => onSelect(chat.id)} />
                </li>
              ))}
            </ul>
          )}
      </section>

      <section aria-labelledby="people-title">
        <h2 id="people-title" className="mb-1 px-1 text-xs font-semibold uppercase tracking-wide text-muted">Personas</h2>
        {users.length === 0
          ? <p className="px-1 py-2 text-sm text-muted">No hay más usuarios registrados.</p>
          : (
            <ul className="grid gap-0.5">
              {users.map(person => (
                <li key={person.id}>
                  <Row name={person.name} subtitle={person.email} disabled={busy}
                    onClick={() => onOpenUser(person)} />
                </li>
              ))}
            </ul>
          )}
      </section>
    </aside>
  );
}
