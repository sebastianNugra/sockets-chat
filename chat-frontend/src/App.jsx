import { useState } from "react";
import AuthForm from "./components/AuthForm.jsx";
import Avatar from "./components/Avatar.jsx";
import Chat from "./components/Chat.jsx";
import ThemeToggle from "./components/ThemeToggle.jsx";

const KEY = "laboratorio-chat";

function readSession() {
  try {
    const value = JSON.parse(sessionStorage.getItem(KEY));
    return value?.user?.id && value?.token ? value : null;
  } catch {
    return null;
  }
}

export default function App() {
  const [session, setSession] = useState(readSession);

  function signIn(value) {
    sessionStorage.setItem(KEY, JSON.stringify(value));
    setSession(value);
  }

  function signOut() {
    sessionStorage.removeItem(KEY);
    setSession(null);
  }

  if (!session) return <AuthForm onSession={signIn} />;

  return (
    <div className="mx-auto flex h-dvh max-w-6xl flex-col sm:p-4">
      <header className="flex h-14 shrink-0 items-center justify-between gap-3 px-4 sm:px-1">
        <strong className="text-lg tracking-tight">Chat</strong>
        <div className="flex items-center gap-2">
          <ThemeToggle />
          <Avatar name={session.user.name} size={28} />
          <span className="max-w-32 truncate text-sm font-medium">{session.user.name}</span>
          <button className="btn-ghost" onClick={signOut}>Salir</button>
        </div>
      </header>
      <main className="min-h-0 flex-1">
        <Chat session={session} onUnauthorized={signOut} />
      </main>
    </div>
  );
}
