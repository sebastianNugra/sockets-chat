import { useState } from "react";
import AuthForm from "./components/AuthForm.jsx";
import Chat from "./components/Chat.jsx";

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

  // Pantalla completa: la barra lateral, el perfil y el cierre de sesión viven dentro de Chat.
  return <Chat session={session} onUnauthorized={signOut} onSignOut={signOut} />;
}
