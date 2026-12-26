import { CONTACT } from "../contact";

const SOURCES = [
  ["eBird (bird names)", "https://ebird.org"],
  ["Xeno-canto (bird sounds)", "https://xeno-canto.org"],
  ["Wikipedia and Wikimedia Commons (photos)", "https://commons.wikimedia.org"],
];

export default function Contact() {
  const links = [
    ["LinkedIn", CONTACT.linkedin, CONTACT.linkedin],
    ["Gmail", CONTACT.email, `mailto:${CONTACT.email}`],
    ["Portfolio", CONTACT.portfolio, CONTACT.portfolio],
  ];
  return (
    <section className="mx-auto max-w-2xl px-4 py-12 text-center">
      <h1 className="font-display text-5xl font-extrabold">Contact and credits</h1>
      <div className="mt-8 grid gap-4 sm:grid-cols-3">
        {links.map(([name, value, href]) =>
          value ? (
            <a key={name} href={href} target="_blank" rel="noreferrer" className="rounded-2xl bg-navy py-5 font-extrabold text-white">{name}</a>
          ) : (
            <span key={name} className="rounded-2xl border-2 border-dashed border-navy/30 py-5">{name} coming soon</span>
          )
        )}
      </div>
      <h2 className="mt-12 font-display text-3xl font-semibold">Credits</h2>
      <ul className="mt-4 space-y-2">
        {SOURCES.map(([name, url]) => (
          <li key={name}><a href={url} target="_blank" rel="noreferrer" className="underline">{name}</a></li>
        ))}
      </ul>
    </section>
  );
}
