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
      {unread && <span className="size-2.5 shrink-0 rounded-full bg-accent" role="img" aria-label="Mensajes nuevos" />}
    </button>
  );
}

const Title = ({ id, children }) => (
  <h2 id={id} className="mb-1 px-1 text-xs font-semibold uppercase tracking-wide text-muted">{children}</h2>
);

export default function ConversationSidebar({
  me, conversations, people, selected, pendingId, unread, nameOf, previewOf,
  query, onQuery, results, searching, onSelect, onOpenUser, busy, className = "",
}) {
  const searchActive = query.trim().length >= 2;

  return (
    <aside className={`min-h-0 flex-col gap-4 overflow-y-auto p-3 ${className}`}>
      {/* Mi cuenta */}
      <div className="flex items-center gap-3 rounded-xl bg-soft p-2.5">
        <Avatar name={me.name} size={40} />
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold">{me.name}</p>
          <p className="truncate text-xs text-muted">{me.email}</p>
        </div>
        <span className="shrink-0 rounded-full bg-accent-soft px-2 py-0.5 text-[11px] font-semibold text-accent">Tú</span>
      </div>

      <section aria-labelledby="chats-title">
        <Title id="chats-title">Conversaciones</Title>
        {conversations.length === 0
          ? <p className="px-1 py-2 text-sm text-muted">Todavía no has conversado con nadie. Busca a una persona para empezar.</p>
          : (
            <ul className="grid gap-0.5">
              {conversations.map(chat => (
                <li key={chat.id}>
                  <Row name={nameOf(chat)} subtitle={previewOf(chat)}
                    active={selected === chat.id} unread={unread.has(chat.id)}
                    disabled={busy} onClick={() => onSelect(chat.id)} />
                </li>
              ))}
            </ul>
          )}
      </section>

      <section aria-labelledby="people-title">
        <Title id="people-title">Personas</Title>
        <input type="search" className="field !rounded-xl !py-2 text-sm" value={query}
          onChange={e => onQuery(e.target.value)} placeholder="Buscar por nombre o correo"
          aria-label="Buscar personas" autoComplete="off" spellCheck={false} />

        {searchActive ? (
          <div className="mt-2">
            {searching && results.length === 0 && <p className="px-1 py-2 text-sm text-muted" role="status">Buscando…</p>}
            {!searching && results.length === 0 && <p className="px-1 py-2 text-sm text-muted">Sin resultados para «{query.trim()}».</p>}
            <ul className="grid gap-0.5">
              {results.map(person => (
                <li key={person.id}>
                  <Row name={person.name} subtitle={person.email} active={pendingId === person.id}
                    disabled={busy} onClick={() => onOpenUser(person, true)} />
                </li>
              ))}
            </ul>
          </div>
        ) : (
          <div className="mt-2">
            {people.length === 0
              ? <p className="px-1 py-2 text-sm text-muted">Aquí aparecerán las personas con las que converses o que agregues desde la búsqueda.</p>
              : (
                <ul className="grid gap-0.5">
                  {people.map(person => (
                    <li key={person.id}>
                      <Row name={person.name} subtitle={person.email} active={pendingId === person.id}
                        disabled={busy} onClick={() => onOpenUser(person, false)} />
                    </li>
                  ))}
                </ul>
              )}
          </div>
        )}
      </section>
    </aside>
  );
}
