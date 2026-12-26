import { useEffect, useState } from "react";
import { getBirdImage } from "../services/birdApi";

const BIRDS = [
  ["Indian Peafowl", "Pavo cristatus"],
  ["Common Kingfisher", "Alcedo atthis"],
  ["Greater Flamingo", "Phoenicopterus roseus"],
  ["Barn Owl", "Tyto alba"],
  ["Rose-ringed Parakeet", "Psittacula krameri"],
];

export default function Hero() {
  const [photos, setPhotos] = useState({});
  const [index, setIndex] = useState(0);

  useEffect(() => {
    BIRDS.forEach(([name, sci]) =>
      getBirdImage(name, sci)
        .then((d) => setPhotos((p) => ({ ...p, [name]: d.image })))
        .catch(() => {})
    );
    const timer = setInterval(() => setIndex((i) => (i + 1) % BIRDS.length), 3000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="bg-linear-to-br from-navy via-plum to-teal text-white">
      <div className="mx-auto grid max-w-6xl items-center gap-8 px-4 py-12 md:grid-cols-2 md:py-20">
        <div className="text-center md:text-left">
          <h1 className="font-display text-5xl font-extrabold leading-tight lg:text-7xl">Every bird has a song</h1>
          <p className="mt-4 text-lg">See a bird, hear its voice and learn its name.</p>
          <button onClick={() => document.getElementById("birds").scrollIntoView({ behavior: "smooth" })}
            className="mt-6 rounded-full bg-sun px-8 py-3 text-lg font-extrabold text-navy">
            Start listening
          </button>
        </div>
        <div className="relative mx-auto aspect-square w-full max-w-md overflow-hidden rounded-3xl border-8 border-lime bg-white">
          {BIRDS.map(([name], i) => (
            <figure key={name} aria-hidden={i !== index}
              className={`absolute inset-0 transition duration-1000 motion-reduce:transition-none ${i === index ? "scale-100 opacity-100" : "scale-110 opacity-0"}`}>
              <img src={photos[name] || "/logo.png"} alt="" aria-hidden="true" className="absolute inset-0 h-full w-full scale-110 object-cover opacity-60 blur-xl" />
              <img src={photos[name] || "/logo.png"} alt={name} className="relative h-full w-full object-contain pb-14" />
              <figcaption className="absolute inset-x-0 bottom-0 bg-navy/75 py-3 text-center font-display text-xl">{name}</figcaption>
            </figure>
          ))}
        </div>
      </div>
    </div>
  );
}
