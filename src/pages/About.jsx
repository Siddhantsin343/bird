const PARTS = [
  ["Why Chirpy?", "Children learn best by seeing and hearing. Chirpy puts a bird’s photo, name and real call together, so they can learn to recognise the birds around them."],
  ["How to use it", "Open Home, pick a bird and tap “Hear me” for a two-second call. Tap “Name” to hear what it is called."],
  ["For education only", "This is a free learning project for children, parents and teachers. Photos and recordings belong to their creators."],
  ["Be kind to birds", "Listen quietly outdoors, leave nests alone and avoid playing bird calls near wild birds, as it can disturb them."],
];

export default function About() {
  return (
    <section className="mx-auto max-w-4xl px-4 py-12">
      <h1 className="text-center font-display text-5xl font-extrabold">About Chirpy</h1>
      <div className="mt-8 grid gap-5 md:grid-cols-2">
        {PARTS.map(([title, text]) => (
          <div key={title} className="rounded-3xl border-t-8 border-teal bg-white p-6 shadow">
            <h2 className="font-display text-2xl font-semibold text-plum">{title}</h2>
            <p className="mt-2 leading-relaxed">{text}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
