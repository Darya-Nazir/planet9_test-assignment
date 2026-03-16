export function AppShell() {
  return (
    <main className="min-h-screen bg-foam text-ink">
      <section className="mx-auto flex min-h-screen w-full max-w-5xl flex-col justify-center px-6 py-16">
        <div className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm">
          <p className="text-sm font-semibold uppercase tracking-[0.3em] text-tide">
            Stage 1
          </p>
          <h1 className="mt-4 text-4xl font-semibold tracking-tight">
            Planet9 Wallet Dashboard
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-7 text-slate-600">
            Frontend infrastructure is initialized. The application shell,
            providers, environment config, and build pipeline are ready for the
            domain implementation stages.
          </p>
        </div>
      </section>
    </main>
  );
}

