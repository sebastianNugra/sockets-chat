import { useEffect, useState } from "react";

// El video se elige según el tema del sistema (los clips son opacos).
const isDark = () => typeof matchMedia === "function"
  && matchMedia("(prefers-color-scheme: dark)").matches;

// Video que "dibuja" el formulario sobre el recuadro. Cubre exactamente la tarjeta
// (los clips están preparados a la misma proporción: 384×472) y avisa con onDone
// cuando termina, para que el formulario real aparezca.
export default function LoginIntro({ playing, onDone }) {
  const [src] = useState(() => `/videos/login-${isDark() ? "dark" : "light"}.mp4`);

  // Red de seguridad: si el video nunca arranca, o se queda colgado, no bloquear el acceso.
  useEffect(() => {
    const timer = setTimeout(onDone, 3500);
    return () => clearTimeout(timer);
  }, [onDone]);

  return (
    <div aria-hidden="true"
      className={`pointer-events-none absolute inset-0 overflow-hidden rounded-3xl bg-surface transition-[opacity,filter] duration-200 ease-out ${playing ? "opacity-100 blur-0" : "opacity-0 blur-[2px]"}`}>
      <video className="size-full object-fill" src={src}
        autoPlay muted playsInline preload="auto" disablePictureInPicture
        onEnded={onDone} onError={onDone} />
    </div>
  );
}
