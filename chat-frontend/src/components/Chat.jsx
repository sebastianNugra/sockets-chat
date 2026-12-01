import { Fragment, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { api } from "../services/api.js";
import { useChatSocket } from "../hooks/useChatSocket.js";
import { useContacts } from "../hooks/useContacts.js";
import Avatar from "./Avatar.jsx";
import ConnectionBadge from "./ConnectionBadge.jsx";
import ConversationSidebar from "./ConversationSidebar.jsx";
import MessageComposer from "./MessageComposer.jsx";
import MessageList from "./MessageList.jsx";
import CallsPanel from "./CallsPanel.jsx";
import NavRail from "./NavRail.jsx";

function mergeMessages(previous, incoming) {
  const byId = new Map(previous.map(message => [message.id, message]));
  for (const message of incoming) byId.set(message.id, message);
  return [...byId.values()].sort((a, b) =>
    Date.parse(a.createdAt) - Date.parse(b.createdAt)
    || a.id.localeCompare(b.id));
}

const EMPTY = [];

export default function Chat({ session, onUnauthorized, onSignOut }) {
  const { user, token } = session;
  const [conversations, setConversations] = useState([]);
  const [tab, setTab] = useState("chats");
  const [selected, setSelected] = useState("");
  // Persona elegida que todavía no tiene conversación: se crea al enviar el primer mensaje.
  const [pending, setPending] = useState(null);
  const [byConversation, setByConversation] = useState({});
  const [loadedIds, setLoadedIds] = useState(() => new Set());
  const [unread, setUnread] = useState(() => new Set());
  const [draft, setDraft] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false); // creando conversación o enviando
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const { contacts, addContact } = useContacts(user.id);

  // Refs para que el manejador de socket sea estable y no reconecte en cada render.
  const selectedRef = useRef("");
  const knownRef = useRef(new Set());
  const refreshRef = useRef(() => {});

  function report(err) {
    if (err.name === "AbortError") return;
    if (err.status === 401) onUnauthorized();
    else setError(err.message);
  }

  async function refreshLists(signal) {
    try {
      const chats = await api("/conversations", { token, signal });
      if (signal?.aborted) return;
      setConversations(chats.conversations); // el backend envuelve la lista
    } catch (err) {
      if (!signal?.aborted) report(err);
    }
  }

  useEffect(() => {
    selectedRef.current = selected;
    knownRef.current = new Set(conversations.map(chat => chat.id));
    refreshRef.current = () => refreshLists();
  });

  useEffect(() => {
    const controller = new AbortController();
    refreshLists(controller.signal);
    return () => controller.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  // Búsqueda de personas (con espera de 250 ms entre pulsaciones).
  useEffect(() => {
    const text = query.trim();
    if (text.length < 2) { setResults([]); setSearching(false); return; }
    setSearching(true);
    const controller = new AbortController();
    const timer = setTimeout(() => {
      api(`/users?q=${encodeURIComponent(text)}`, { token, signal: controller.signal })
        .then(data => { setResults(data.users); setSearching(false); })
        .catch(err => { if (err.name !== "AbortError") { setSearching(false); report(err); } });
    }, 250);
    return () => { clearTimeout(timer); controller.abort(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query, token]);

  const addMessages = useCallback((id, messages) => {
    setByConversation(previous => ({
      ...previous,
      [id]: mergeMessages(previous[id] || EMPTY, messages),
    }));
  }, []);

  // Actualiza la vista previa y sube la conversación al principio de la lista.
  const bumpConversation = useCallback(message => {
    setConversations(previous => {
      const found = previous.find(chat => chat.id === message.conversationId);
      if (!found) return previous;
      const last = { id: message.id, content: message.content, senderId: message.senderId, createdAt: message.createdAt };
      return [{ ...found, lastMessage: last }, ...previous.filter(chat => chat !== found)];
    });
  }, []);

  const receiveMessage = useCallback(message => {
    addMessages(message.conversationId, [message]);
    if (knownRef.current.has(message.conversationId)) bumpConversation(message);
    else refreshRef.current(); // conversación nueva iniciada por otra persona
    if (message.conversationId !== selectedRef.current && message.senderId !== user.id) {
      setUnread(previous => new Set(previous).add(message.conversationId));
    }
  }, [addMessages, bumpConversation, user.id]);

  const { connected, connectionError, connectionCount, send } =
    useChatSocket(token, receiveMessage);

  // Si el servidor rechaza el token del socket (vencido o inválido), cerrar sesión.
  useEffect(() => {
    if (connectionError.startsWith("Token")) onUnauthorized();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [connectionError]);

  // Historial por REST: al abrir un chat y tras cada reconexión.
  useEffect(() => {
    if (!selected) return;
    const controller = new AbortController();
    api(`/conversations/${selected}/messages?limit=30`, { token, signal: controller.signal })
      .then(data => {
        if (controller.signal.aborted) return;
        addMessages(selected, data.messages);
        setLoadedIds(previous => new Set(previous).add(selected));
      })
      .catch(err => {
        if (!controller.signal.aborted) report(err);
      });
    return () => controller.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token, selected, addMessages, connectionCount]);

  const chatName = useCallback(chat => {
    if (chat.members.length > 2) return chat.title || "Grupo";
    return chat.members.find(member => member.id !== user.id)?.name || chat.title || "Conversación";
  }, [user.id]);

  const previewOf = useCallback(chat => {
    const last = chat.lastMessage;
    if (!last) return "";
    return `${last.senderId === user.id ? "Tú: " : ""}${last.content}`;
  }, [user.id]);

  const current = conversations.find(chat => chat.id === selected);

  // Solo conversaciones con mensajes (más la abierta, aunque aún esté vacía).
  const visibleConversations = useMemo(
    () => conversations.filter(chat => chat.lastMessage || chat.id === selected),
    [conversations, selected]);

  // Personas: con quienes he conversado + contactos agregados desde la búsqueda.
  const people = useMemo(() => {
    const byId = new Map(contacts.map(person => [person.id, person]));
    for (const chat of conversations) {
      for (const member of chat.members) if (member.id !== user.id) byId.set(member.id, member);
    }
    return [...byId.values()].sort((a, b) => a.name.localeCompare(b.name, "es"));
  }, [contacts, conversations, user.id]);

  function selectConversation(id) {
    setSelected(id);
    setPending(null);
    setDraft("");
    setError("");
    setUnread(previous => {
      if (!previous.has(id)) return previous;
      const next = new Set(previous);
      next.delete(id);
      return next;
    });
  }

  function closeChat() {
    setSelected("");
    setPending(null);
  }

  // Abre el chat 1 a 1 con una persona; si aún no existe, queda listo para el primer mensaje.
  function openWithUser(person, fromSearch) {
    if (busy) return;
    if (fromSearch) { addContact(person); setQuery(""); }
    const existing = conversations.find(chat =>
      chat.members.length === 2 && chat.members.some(member => member.id === person.id));
    if (existing) return selectConversation(existing.id);
    setSelected("");
    setPending(person);
    setDraft("");
    setError("");
  }

  async function sendMessage(event) {
    event.preventDefault();
    const content = draft.trim();
    if ((!selected && !pending) || !content || !connected || busy) return;

    setBusy(true);
    setError("");
    try {
      let id = selected;
      if (!id) {
        // Primera vez: crear la conversación y pasar a ella antes de enviar.
        const { conversation } = await api("/conversations", {
          method: "POST", token,
          body: { title: `${user.name} y ${pending.name}`.slice(0, 100), memberIds: [pending.id] },
        });
        id = conversation.id;
        setConversations(previous => [conversation, ...previous.filter(chat => chat.id !== id)]);
        setLoadedIds(previous => new Set(previous).add(id));
        setSelected(id);
        setPending(null);
      }
      const saved = await send(id, content);
      addMessages(saved.conversationId, [saved]);
      bumpConversation(saved);
      setDraft("");
    } catch (err) {
      if (err.status) report(err); else setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  const open = Boolean(selected || pending);
  const title = pending ? pending.name : current ? chatName(current) : "";
  const chatKey = pending ? `p:${pending.id}` : selected;

  const failure = error || (connectionError && !connectionError.startsWith("Token") ? `Socket.IO: ${connectionError}` : "");

  return (
    <div className="flex h-dvh flex-col-reverse bg-surface md:flex-row">
      {/* En móvil la barra va abajo y se oculta al abrir un chat para dar espacio */}
      <NavRail className={tab === "chats" && open ? "hidden md:flex" : "flex"}
        tab={tab} onTab={setTab} user={user} onSignOut={onSignOut} unreadCount={unread.size} />

      <div className="relative min-h-0 min-w-0 flex-1">
        {failure && (
          <p className="fade-in absolute left-1/2 top-3 z-20 w-max max-w-[90%] -translate-x-1/2 rounded-lg bg-danger px-3 py-2 text-sm text-white shadow-card" role="alert">
            {failure}
          </p>
        )}

        {tab === "calls" ? <CallsPanel /> : (
          <div className="grid h-full min-h-0 md:grid-cols-[22rem_minmax(0,1fr)]">
            <ConversationSidebar
              className={`${open ? "hidden md:flex" : "flex"} border-line md:border-r`}
              conversations={visibleConversations} people={people}
              selected={selected} pendingId={pending?.id} unread={unread}
              nameOf={chatName} previewOf={previewOf} busy={busy}
              query={query} onQuery={setQuery} results={results} searching={searching}
              onSelect={selectConversation} onOpenUser={openWithUser}
            />

            <section className={`${open ? "flex" : "hidden md:flex"} min-h-0 min-w-0 flex-col`}>
              {!open ? (
                <div className="grid flex-1 place-items-center bg-bg p-6 text-center">
                  <div>
                    <p className="font-semibold">Selecciona una conversación</p>
                    <p className="mt-1 text-sm text-muted">O busca a una persona para empezar a chatear.</p>
                    <div className="mt-4 flex justify-center"><ConnectionBadge connected={connected} /></div>
                  </div>
                </div>
              ) : (
                <>
                  <header className="flex items-center gap-3 border-b border-line px-3 py-3">
                    <button type="button" className="btn-ghost -mr-1 md:hidden" aria-label="Volver a las conversaciones"
                      onClick={closeChat}>
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                        strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d="m15 18-6-6 6-6" />
                      </svg>
                    </button>
                    <Avatar name={title} size={36} />
                    <h2 className="min-w-0 flex-1 truncate font-semibold">{title}</h2>
                    <ConnectionBadge connected={connected} />
                  </header>

                  {/* Un solo contenedor con key: al cambiar de chat se descarta TODO el anterior
                      (lista, scroll y campo). Dos hermanos con la misma key duplicaban chats. */}
                  <Fragment key={chatKey}>
                    <MessageList messages={pending ? EMPTY : byConversation[selected] || EMPTY}
                      userId={user.id} ready={pending ? true : loadedIds.has(selected)}
                      showNames={Boolean(current) && current.members.length > 2} />
                    <MessageComposer value={draft} onChange={setDraft}
                      onSend={sendMessage} enabled={connected} sending={busy} />
                  </Fragment>
                </>
              )}
            </section>
          </div>
        )}
      </div>
    </div>
  );
}
