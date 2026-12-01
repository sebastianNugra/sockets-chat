import { useEffect, useRef, useState } from "react";
import Avatar from "./Avatar.jsx";
import ThemeToggle from "./ThemeToggle.jsx";

const icon = {
  width: 24, height: 24, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor",
  strokeWidth: 1.9, strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": "true",
};

const TABS = [
  {
    id: "chats", label: "Chats",
    svg: <svg {...icon}><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12Z" /></svg>,
  },
  {
    id: "calls", label: "Llamadas",
    svg: <svg {...icon}><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8.1 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2Z" /></svg>,
  },
];

// Barra de opciones: a la izquierda en escritorio, abajo en móvil.
// Abajo del todo: tema y perfil (con menú para cerrar sesión).
export default function NavRail({ tab, onTab, user, onSignOut, unreadCount = 0, className = "" }) {
  const [menu, setMenu] = useState(false);
  const wrapper = useRef(null);

  useEffect(() => {
    if (!menu) return;
    const onPointer = event => { if (!wrapper.current?.contains(event.target)) setMenu(false); };
    const onKey = event => { if (event.key === "Escape") setMenu(false); };
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [menu]);

  return (
    <nav aria-label="Secciones"
      className={`shrink-0 items-center justify-around gap-1 border-t border-line bg-surface px-2 pb-[max(0.25rem,env(safe-area-inset-bottom))] pt-1 md:w-[4.25rem] md:flex-col md:justify-start md:border-r md:border-t-0 md:px-0 md:py-3 ${className}`}>
      {TABS.map(item => {
        const active = tab === item.id;
        return (
          <button key={item.id} type="button" onClick={() => onTab(item.id)}
            aria-current={active ? "page" : undefined} title={item.label}
            className={`btn-ghost focus-ring relative grid h-12 w-16 place-items-center gap-0 !p-0 md:size-11 ${active ? "!bg-accent-soft !text-accent" : ""}`}>
            {item.svg}
            <span className="text-[10px] font-medium leading-none md:sr-only">{item.label}</span>
            {item.id === "chats" && unreadCount > 0 && (
              <span className="absolute right-3 top-1.5 grid min-w-4 place-items-center rounded-full bg-accent px-1 text-[10px] font-bold leading-4 text-accent-fg md:right-0.5 md:top-0.5"
                aria-label={`${unreadCount} conversaciones con mensajes nuevos`}>
                {unreadCount > 9 ? "9+" : unreadCount}
              </span>
            )}
          </button>
        );
      })}

      {/* Empuja tema y perfil al final de la barra en escritorio */}
      <div className="hidden md:block md:flex-1" />

      <ThemeToggle className="md:mb-1" />

      <div ref={wrapper} className="relative">
        <button type="button" onClick={() => setMenu(open => !open)}
          aria-label="Mi perfil" aria-haspopup="menu" aria-expanded={menu}
          className="press focus-ring grid size-11 place-items-center rounded-full">
          <Avatar name={user.name} size={34} />
        </button>

        {menu && (
          <div role="menu" aria-label="Perfil"
            className="pop-in absolute bottom-full right-0 z-30 mb-2 w-72 origin-bottom-right rounded-2xl bg-surface p-3 shadow-card md:bottom-0 md:left-full md:right-auto md:mb-0 md:ml-2 md:origin-bottom-left">
            <div className="flex items-center gap-3 p-1">
              <Avatar name={user.name} size={44} />
              <div className="min-w-0">
                <p className="truncate font-semibold">{user.name}</p>
                <p className="truncate text-xs text-muted">{user.email}</p>
              </div>
            </div>
            <button type="button" role="menuitem" onClick={onSignOut}
              className="btn-ghost hoverable focus-ring mt-2 w-full !justify-start text-left !text-danger">
              Cerrar sesión
            </button>
          </div>
        )}
      </div>
    </nav>
  );
}
