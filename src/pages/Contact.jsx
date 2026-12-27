import { CONTACT } from "../contact";

const SOURCES = [
  ["eBird", "Bird taxonomy and species names", "https://ebird.org"],
  ["Xeno-canto", "Community-contributed bird sound recordings", "https://xeno-canto.org"],
  ["Wikipedia", "Bird information and article images", "https://www.wikipedia.org"],
  ["Wikimedia Commons", "Openly licensed and freely reusable media", "https://commons.wikimedia.org"],
];

export default function Contact() {
  return (
    <section className="relative overflow-hidden px-4 py-16 sm:py-24">
      <div className="pointer-events-none absolute -left-20 top-10 h-64 w-64 rounded-full bg-plum/10 blur-3xl" />
      <div className="relative mx-auto max-w-4xl">
        <p className="text-center text-xs font-extrabold uppercase tracking-[.3em] text-teal">Say hello</p>
        <h1 className="mt-3 text-center font-display text-5xl font-extrabold sm:text-6xl">Let's connect<span className="text-teal">.</span></h1>
        <p className="mx-auto mt-4 max-w-xl text-center leading-relaxed text-slate-600">
          Have feedback, spotted something to improve, or just want to talk about the project? I'd love to hear from you.
        </p>

        <div className="mt-9 grid gap-4 sm:grid-cols-2">
          <a href={`mailto:${CONTACT.email}`} className="group rounded-3xl bg-navy p-7 text-white shadow-lg transition hover:-translate-y-1 hover:bg-teal">
            <span className="text-3xl">✉️</span>
            <span className="mt-5 block text-xs font-extrabold uppercase tracking-widest text-white/60">Email</span>
            <span className="mt-1 block break-all text-lg font-extrabold">{CONTACT.email}</span>
            <span className="mt-4 inline-block text-sm font-bold">Send a message ↗</span>
          </a>
          <a href={CONTACT.linkedin} target="_blank" rel="noreferrer" className="group rounded-3xl border border-navy/10 bg-white p-7 shadow-sm transition hover:-translate-y-1 hover:border-teal hover:shadow-lg">
            <span className="text-3xl">in</span>
            <span className="mt-5 block text-xs font-extrabold uppercase tracking-widest text-slate-400">LinkedIn</span>
            <span className="mt-1 block text-lg font-extrabold">Siddhant Singh</span>
            <span className="mt-4 inline-block text-sm font-bold text-teal">Connect with me ↗</span>
          </a>
        </div>

        <div className="mt-14">
          <div className="text-center">
            <p className="text-xs font-extrabold uppercase tracking-[.3em] text-teal">Behind the wings</p>
            <h2 className="mt-2 font-display text-3xl font-extrabold">Data & project credits</h2>
            <p className="mt-2 text-sm text-slate-500">Chirpy brings together data and media from these external resources.</p>
          </div>
          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            {SOURCES.map(([name, description, url]) => (
              <a key={name} href={url} target="_blank" rel="noreferrer" className="flex items-center justify-between gap-4 rounded-2xl border border-navy/10 bg-white p-5 transition hover:border-teal hover:shadow-md">
                <span>
                  <span className="block font-extrabold">{name}</span>
                  <span className="mt-1 block text-sm text-slate-500">{description}</span>
                </span>
                <span className="text-xl text-teal">↗</span>
              </a>
            ))}
          </div>
          <p className="mt-5 text-center text-xs leading-relaxed text-slate-400">
            Bird images and recordings remain the property of their respective contributors and are subject to their own licenses and attribution requirements. Please check the source record for individual media terms.
          </p>
        </div>
      </div>
    </section>
  );
}
