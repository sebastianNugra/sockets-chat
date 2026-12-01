import { useCallback, useEffect, useRef, useState } from "react";
import { api } from "../services/api.js";
import { useChatSocket } from "../hooks/useChatSocket.js";
import Avatar from "./Avatar.jsx";
import ConnectionBadge from "./ConnectionBadge.jsx";
import ConversationSidebar from "./ConversationSidebar.jsx";
import MessageComposer from "./MessageComposer.jsx";
import MessageList from "./MessageList.jsx";

function mergeMessages(previous, incoming) {
  const byId = new Map(previous.map(message => [message.id, message]));
  for (const message of incoming) byId.set(message.id, message);
  return [...byId.values()].sort((a, b) =>
    Date.parse(a.createdAt) - Date.parse(b.createdAt)
    || a.id.localeCompare(b.id));
}

export default function Chat({ session, onUnauthorized }) {
  const { user, token } = session;
  const [users, setUsers] = useState([]);
  const [conversations, setConversations] = useState([]);
  const [selected, setSelected] = useState("");
  const [byConversation, setByConversation] = useState({});
  const [loadedIds, setLoadedIds] = useState(() => new Set());
  const [unread, setUnread] = useState(() => new Set());
  const [draft, setDraft] = useState("");
  const [error, setError] = useState("");
  const [creating, setCreating] = useState(false);
  const [sending, setSending] = useState(false);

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
      const [people, chats] = await Promise.all([
        api("/users", { token, signal }),
        api("/conversations", { token, signal }),
      ]);
      if (signal?.aborted) return;
      // El backend envuelve las listas: { users } y { conversations }.
      setUsers(people.users);
      setConversations(chats.conversations);
      return chats.conversations;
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

  const addMessages = useCallback((id, messages) => {
    setByConversation(previous => ({
      ...previous,
      [id]: mergeMessages(previous[id] || [], messages),
    }));
  }, []);

  const receiveMessage = useCallback(message => {
    addMessages(message.conversationId, [message]);
    // Conversación nueva iniciada por otra persona: refrescar la lista.
    if (!knownRef.current.has(message.conversationId)) refreshRef.current();
    if (message.conversationId !== selectedRef.current && message.senderId !== user.id) {
      setUnread(previous => new Set(previous).add(message.conversationId));
    }
  }, [addMessages, user.id]);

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

  function selectConversation(id) {
    setSelected(id);
    setDraft("");
    setError("");
    setUnread(previous => {
      if (!previous.has(id)) return previous;
      const next = new Set(previous);
      next.delete(id);
      return next;
    });
  }

  // Abre el chat 1 a 1 con una persona; si no existe todavía, lo crea.
  async function openWithUser(person) {
    if (creating || sending) return;
    const existing = conversations.find(chat =>
      chat.members.length === 2 && chat.members.some(member => member.id === person.id));
    if (existing) return selectConversation(existing.id);

    setCreating(true);
    setError("");
    try {
      const { conversation } = await api("/conversations", {
        method: "POST", token,
        body: { title: `${user.name} y ${person.name}`.slice(0, 100), memberIds: [person.id] },
      });
      await refreshLists();
      selectConversation(conversation.id);
    } catch (err) {
      report(err);
    } finally {
      setCreating(false);
    }
  }

  async function sendMessage(event) {
    event.preventDefault();
    const content = draft.trim();
    if (!selected || !content || !connected || sending || creating) return;

    setSending(true);
    setError("");
    try {
      const saved = await send(selected, content);
      addMessages(saved.conversationId, [saved]);
      setDraft("");
    } catch (err) {
      setError(err.message);
    } finally {
      setSending(false);
    }
  }

  const current = conversations.find(chat => chat.id === selected);

  return (
    <div className="flex h-full flex-col gap-2">
      {(error || (connectionError && !connectionError.startsWith("Token"))) && (
        <p className="fade-in mx-4 rounded-lg bg-danger/10 px-3 py-2 text-sm text-danger sm:mx-0" role="alert">
          {error || `Socket.IO: ${connectionError}`}
        </p>
      )}

      <div className="grid min-h-0 flex-1 overflow-hidden bg-surface shadow-card sm:rounded-2xl md:grid-cols-[21rem_minmax(0,1fr)]">
        <ConversationSidebar
          className={`${selected ? "hidden md:flex" : "flex"} border-line md:border-r`}
          conversations={conversations} users={users} selected={selected} unread={unread}
          nameOf={chatName} busy={creating || sending}
          onSelect={selectConversation} onOpenUser={openWithUser}
          onRefresh={() => refreshLists()}
        />

        <section className={`${selected ? "flex" : "hidden md:flex"} min-h-0 min-w-0 flex-col`}>
          {!current ? (
            <div className="grid flex-1 place-items-center p-6 text-center">
              <div>
                <p className="font-semibold">Selecciona una conversación</p>
                <p className="mt-1 text-sm text-muted">O elige a una persona para empezar a chatear.</p>
                <div className="mt-4 flex justify-center"><ConnectionBadge connected={connected} /></div>
              </div>
            </div>
          ) : (
            <>
              <header className="flex items-center gap-3 border-b border-line px-3 py-3">
                <button type="button" className="btn-ghost -mr-1 md:hidden" aria-label="Volver a las conversaciones"
                  onClick={() => setSelected("")}>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                    strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="m15 18-6-6 6-6" />
                  </svg>
                </button>
                <Avatar name={chatName(current)} size={36} />
                <h2 className="min-w-0 flex-1 truncate font-semibold">{chatName(current)}</h2>
                <ConnectionBadge connected={connected} />
              </header>

              {/* key: al cambiar de conversación se reinicia el estado de scroll/animación */}
              <MessageList key={selected} messages={byConversation[selected] || []}
                userId={user.id} ready={loadedIds.has(selected)} showNames={current.members.length > 2} />

              <MessageComposer key={selected} value={draft} onChange={setDraft}
                onSend={sendMessage} enabled={connected && !creating} sending={sending} />
            </>
          )}
        </section>
      </div>
    </div>
  );
}
