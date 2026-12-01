import { useState } from "react";

const iconProps = {
  width: 20, height: 20, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor",
  strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": "true",
};

// Ambos iconos están apilados y se intercambian con opacidad + escala + blur:
// el cruce entre dos estados se ve como una sola transformación (no dos objetos).
const swap = "absolute inset-0 m-auto transition-[opacity,transform,filter] duration-200 ease-out";
const shown = "opacity-100 scale-100 blur-0";
const hidden = "opacity-0 scale-90 blur-[2px]";

export default function PasswordField({ autoComplete, minLength, hint }) {
  const [visible, setVisible] = useState(false);

  return (
    <label className="grid gap-1.5 text-sm font-medium">Contraseña
      <span className="relative block">
        <input className="field !pr-11" name="password" required minLength={minLength}
          type={visible ? "text" : "password"} autoComplete={autoComplete}
          autoCapitalize="none" autoCorrect="off" spellCheck={false} />
        <button type="button"
          aria-label={visible ? "Ocultar contraseña" : "Mostrar contraseña"} aria-pressed={visible}
          // Evita que el input pierda el foco (y el cursor) al pulsar el ojo.
          onMouseDown={event => event.preventDefault()}
          onClick={() => setVisible(value => !value)}
          className="btn-ghost focus-ring absolute right-1 top-1/2 grid size-9 -translate-y-1/2 place-items-center !p-0">
          <span className="relative block size-5">
            {/* Ojo abierto: la contraseña se ve */}
            <svg {...iconProps} className={`${swap} ${visible ? shown : hidden}`}>
              <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" />
              <circle cx="12" cy="12" r="3" />
            </svg>
            {/* Ojo cerrado (tachado): la contraseña está oculta */}
            <svg {...iconProps} className={`${swap} ${visible ? hidden : shown}`}>
              <path d="M9.9 4.2A10 10 0 0 1 12 5c6.5 0 10 7 10 7a17 17 0 0 1-3.2 4.1M6.6 6.6A17 17 0 0 0 2 12s3.5 7 10 7a10 10 0 0 0 5.4-1.6" />
              <path d="M9.9 9.9a3 3 0 0 0 4.2 4.2" />
              <path d="m2 2 20 20" />
            </svg>
          </span>
        </button>
      </span>
      {hint && <span className="text-xs font-normal text-muted">{hint}</span>}
    </label>
  );
}
