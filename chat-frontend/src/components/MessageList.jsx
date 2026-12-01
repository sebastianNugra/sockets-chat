import { Fragment, useLayoutEffect, useRef } from "react";

const timeFmt = new Intl.DateTimeFormat("es", { hour: "2-digit", minute: "2-digit" });
const dayFmt = new Intl.DateTimeFormat("es", { weekday: "long", day: "numeric", month: "long" });
const GROUP_MS = 5 * 60 * 1000;

function dayLabel(date) {
  const today = new Date();
  const yesterday = new Date(today.getTime() - 86_400_000);
  if (date.toDateString() === today.toDateString()) return "Hoy";
  if (date.toDateString() === yesterday.toDateString()) return "Ayer";
  return dayFmt.format(date);
}

export default function MessageList({ messages, userId, ready, showNames }) {
  const scroller = useRef(null);
  const seen = useRef(null);
  const shown = useRef(0);

  // Los mensajes ya cargados (historial) no se animan; solo los que llegan después.
  if (ready && seen.current === null) seen.current = new Set(messages.map(m => m.id));

  useLayoutEffect(() => {
    const el = scroller.current;
    if (!el || !ready) return;
    const last = messages[messages.length - 1];
    const nearBottom = el.scrollHeight - el.scrollTop - el.clientHeight < 140;
    if (shown.current === 0 || last?.senderId === userId || nearBottom) {
      el.scrollTop = el.scrollHeight;
    }
    shown.current = messages.length;
  }, [messages, ready, userId]);

  if (!ready) {
    return <p className="grid flex-1 place-items-center text-sm text-muted" role="status">Cargando mensajes…</p>;
  }
  if (messages.length === 0) {
    return <p className="fade-in grid flex-1 place-items-center px-6 text-center text-sm text-muted">Todavía no hay mensajes. Escribe el primero.</p>;
  }

  let previous = null;
  return (
    <ol ref={scroller} aria-label="Historial de mensajes" aria-live="polite" aria-relevant="additions"
      className="flex min-h-0 flex-1 flex-col overflow-y-auto overscroll-contain px-4 py-4">
      {messages.map(message => {
        const date = new Date(message.createdAt);
        const mine = message.senderId === userId;
        const newDay = !previous || date.toDateString() !== new Date(previous.createdAt).toDateString();
        const grouped = !newDay && previous.senderId === message.senderId
          && date - new Date(previous.createdAt) < GROUP_MS;
        previous = message;
        const live = !seen.current.has(message.id);

        return (
          <Fragment key={message.id}>
            {newDay && (
              <li className="my-3 text-center text-xs capitalize text-muted" aria-hidden="true">{dayLabel(date)}</li>
            )}
            <li className={`${live ? "msg-in" : ""} flex max-w-[82%] flex-col ${mine ? "self-end items-end" : "self-start items-start"} ${grouped ? "mt-0.5" : "mt-3"}`}>
              {showNames && !mine && !grouped && (
                <span className="mb-0.5 px-1 text-xs font-medium text-muted">{message.sender?.name || "Usuario"}</span>
              )}
              <div className={`break-words rounded-2xl px-3.5 py-2 ${mine ? "rounded-br-md bg-accent text-accent-fg" : "rounded-bl-md bg-soft"}`}>
                <p className="whitespace-pre-wrap">{message.content}</p>
                <time dateTime={message.createdAt} className="mt-0.5 block text-right text-[11px] opacity-60">
                  {timeFmt.format(date)}
                </time>
              </div>
            </li>
          </Fragment>
        );
      })}
    </ol>
  );
}
