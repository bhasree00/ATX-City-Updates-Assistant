export default function Home() {
  return (
    <main className="mx-auto flex min-h-screen max-w-3xl flex-col justify-center gap-6 px-6 py-16">
      <p className="text-sm font-semibold uppercase tracking-[0.18em] text-emerald-800">
        Foundation scaffold
      </p>
      <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">
        Austin Municipal Updates Assistant
      </h1>
      <p className="max-w-2xl text-lg leading-8 text-stone-700">
        An evidence-first assistant for exploring Austin City Council decisions and discussions.
      </p>
      <aside className="rounded-xl border border-amber-300 bg-amber-50 p-5 text-sm leading-6 text-amber-950">
        This project is under development. It is not an official City of Austin service and does not provide legal
        advice.
      </aside>
    </main>
  );
}

