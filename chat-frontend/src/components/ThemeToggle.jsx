import { useTheme } from "../hooks/useTheme.js";

const iconProps = {
  width: 20, height: 20, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor",
  strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": "true",
};

// Los dos iconos se apilan y se cruzan con opacidad + escala + blur (como el ojo de la contraseña).
const swap = "absolute inset-0 m-auto transition-[opacity,transform,filter] duration-200 ease-out";
const shown = "opacity-100 scale-100 blur-0";
const hidden = "opacity-0 scale-90 blur-[2px]";

export default function ThemeToggle({ className = "" }) {
  const { theme, toggleTheme } = useTheme();
  const dark = theme === "dark";

  return (
    <button type="button" onClick={toggleTheme}
      aria-label={dark ? "Cambiar a tema claro" : "Cambiar a tema oscuro"}
      title={dark ? "Tema claro" : "Tema oscuro"}
      className={`btn-ghost focus-ring grid size-10 place-items-center !p-0 ${className}`}>
      <span className="relative block size-5">
        {/* Luna: se muestra en tema claro (pulsa para ir a oscuro) */}
        <svg {...iconProps} className={`${swap} ${dark ? hidden : shown}`}>
          <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z" />
        </svg>
        {/* Sol: se muestra en tema oscuro (pulsa para ir a claro) */}
        <svg {...iconProps} className={`${swap} ${dark ? shown : hidden}`}>
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
        </svg>
      </span>
    </button>
  );
}
