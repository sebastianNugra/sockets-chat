function hue(name) {
  let h = 0;
  for (const char of name) h = (h * 31 + char.charCodeAt(0)) % 360;
  return h;
}

export default function Avatar({ name = "?", size = 40 }) {
  const initials = name.trim().split(/\s+/).slice(0, 2)
    .map(word => word[0]).join("").toUpperCase();
  return (
    <span aria-hidden="true"
      className="grid shrink-0 select-none place-items-center rounded-full font-semibold text-white"
      style={{
        width: size, height: size, fontSize: size * 0.38,
        background: `hsl(${hue(name)} 50% 42%)`,
      }}>
      {initials}
    </span>
  );
}
