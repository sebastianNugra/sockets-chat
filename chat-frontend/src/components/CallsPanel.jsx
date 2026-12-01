// Las llamadas aún no existen en el backend: se muestra un estado vacío honesto.
export default function CallsPanel() {
  return (
    <div className="grid h-full min-h-0 bg-surface md:grid-cols-[21rem_minmax(0,1fr)]">
      <aside className="flex min-h-0 flex-col gap-3 border-line p-4 md:border-r">
        <h1 className="text-xl font-bold tracking-tight">Llamadas</h1>
        <p className="text-sm text-muted">Tu historial de llamadas aparecerá aquí.</p>
      </aside>
      <section className="hidden place-items-center p-6 text-center md:grid">
        <div className="max-w-xs">
          <p className="font-semibold">Llamadas próximamente</p>
          <p className="mt-1 text-sm text-muted">
            Por ahora puedes chatear en tiempo real desde la sección Chats.
          </p>
        </div>
      </section>
    </div>
  );
}
