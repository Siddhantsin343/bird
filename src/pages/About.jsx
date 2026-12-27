const FEATURES = [
  ["01", "Discover species", "Explore a growing catalogue of bird species. Search by a familiar name or scientific name and keep discovering as you scroll."],
  ["02", "See the bird", "Each bird profile pairs its name with an image when one is available, helping you connect the name to the bird."],
  ["03", "Listen and learn", "Play a bird recording or use the name button to hear its common name spoken aloud. Headphones make the details easier to hear."],
];

export default function About() {
  return (
    <section className="relative overflow-hidden px-4 py-16 sm:py-24">
      <div className="pointer-events-none absolute -right-24 top-10 h-72 w-72 rounded-full bg-lime/30 blur-3xl" />
      <div className="pointer-events-none absolute -left-24 bottom-0 h-72 w-72 rounded-full bg-teal/15 blur-3xl" />
      <div className="relative mx-auto max-w-5xl">
        <p className="text-center text-xs font-extrabold uppercase tracking-[.3em] text-teal">A little about us</p>
        <h1 className="mt-3 text-center font-display text-5xl font-extrabold sm:text-6xl">Curiosity takes <span className="text-teal">flight.</span></h1>
        <p className="mx-auto mt-5 max-w-2xl text-center text-lg leading-relaxed text-slate-600">
          Chirpy is a simple, playful way to explore the wonderful world of birds — discover their names, see what they look like and listen to their calls.
        </p>

        <div className="mt-12 grid gap-5 md:grid-cols-3">
          {FEATURES.map(([number, title, description]) => (
            <article key={number} className="rounded-3xl border border-navy/10 bg-white p-7 shadow-sm transition hover:-translate-y-1 hover:shadow-lg">
              <span className="font-display text-4xl font-extrabold text-teal/35">{number}</span>
              <h2 className="mt-4 font-display text-2xl font-extrabold">{title}</h2>
              <p className="mt-3 leading-relaxed text-slate-600">{description}</p>
            </article>
          ))}
        </div>

        <div className="mt-8 rounded-3xl bg-navy p-7 text-white sm:p-10">
          <p className="text-xs font-extrabold uppercase tracking-[.25em] text-lime">Listen responsibly</p>
          <h2 className="mt-2 font-display text-3xl font-extrabold">Let wild birds stay wild.</h2>
          <p className="mt-3 max-w-3xl leading-relaxed text-white/80">
            Keep playback at a comfortable volume. When outdoors, avoid playing bird calls to attract or disturb wild birds, especially near nests. This project is for learning and exploration.
          </p>
        </div>
      </div>
    </section>
  );
}
