import { useState } from "react";
import { api } from "../services/api.js";

export default function AuthForm({ onSession }) {
  const [register, setRegister] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function submit(event) {
    event.preventDefault();
    if (busy) return;
    const data = Object.fromEntries(new FormData(event.currentTarget));
    setBusy(true);
    setError("");
    try {
      const path = register ? "/auth/register" : "/auth/login";
      onSession(await api(path, { method: "POST", body: data }));
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="grid min-h-full place-items-center p-4">
      <section className="rise-in w-full max-w-sm rounded-3xl bg-surface p-7 shadow-card">
        <div aria-hidden="true"
          className="mb-5 grid size-11 place-items-center rounded-2xl bg-accent text-accent-fg">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor"
            strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12Z" />
          </svg>
        </div>
        <h1 className="text-2xl font-bold tracking-tight">
          {register ? "Crea tu cuenta" : "Bienvenido de nuevo"}
        </h1>
        <p className="mt-1 text-sm text-muted">
          {register ? "Solo tarda unos segundos." : "Inicia sesión para continuar."}
        </p>

        {/* key: al cambiar de modo se re-monta el formulario y se limpian los campos */}
        <form key={register ? "register" : "login"} className="mt-6 grid gap-4" onSubmit={submit}>
          {register && (
            <label className="grid gap-1.5 text-sm font-medium">Nombre
              <input className="field" name="name" autoComplete="name" required minLength={2} maxLength={100} />
            </label>
          )}
          <label className="grid gap-1.5 text-sm font-medium">Correo
            <input className="field" name="email" type="email" autoComplete="email" required />
          </label>
          <label className="grid gap-1.5 text-sm font-medium">Contraseña
            <input className="field" name="password" type="password" required
              autoComplete={register ? "new-password" : "current-password"}
              minLength={register ? 8 : 1} />
            {register && <span className="text-xs font-normal text-muted">Mínimo 8 caracteres.</span>}
          </label>
          <button className="btn-primary mt-1" disabled={busy}>
            {busy ? "Enviando…" : register ? "Crear cuenta" : "Entrar"}
          </button>
        </form>

        {error && (
          <p className="fade-in mt-4 rounded-lg bg-danger/10 px-3 py-2 text-sm text-danger" role="alert">
            {error}
          </p>
        )}

        <button className="btn-ghost -mx-3 mt-4" type="button" disabled={busy}
          onClick={() => { setRegister(!register); setError(""); }}>
          {register ? "Ya tengo cuenta" : "Crear una cuenta"}
        </button>
      </section>
    </div>
  );
}
