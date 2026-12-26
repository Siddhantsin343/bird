import { useEffect, useState } from "react";
import { getBirdImage } from "../services/birdApi";

export default function BirdCard({ bird, state, onSound, onName }) {
  const [photo, setPhoto] = useState(null);
  const [ready, setReady] = useState(false);
  const [waiting, setWaiting] = useState(true);

  useEffect(() => {
    let active = true;
    getBirdImage(bird.comName, bird.sciName)
      .then((d) => { if (!active) return; setPhoto(d); if (!d.image) setWaiting(false); })
      .catch(() => active && setWaiting(false));
    return () => { active = false; };
  }, [bird.comName, bird.sciName]);

  const label = { loading: "Getting sound…", playing: "Singing!", missing: "No sound yet" }[state] || "Hear me";

  return (
    <article className={`flex flex-col rounded-3xl border-4 p-3 text-center shadow-lg ${state === "playing" ? "border-pink bg-lime/40" : "border-white bg-white"}`}>
      <button onClick={() => onSound(bird)} aria-label={`Hear the ${bird.comName}`}
        className="relative aspect-4/3 overflow-hidden rounded-2xl bg-linear-to-br from-lime/40 to-teal/30">
        {!ready && (
          <img src="/logo.png" alt="" className={`absolute inset-0 h-full w-full scale-150 object-contain ${waiting ? "animate-pulse" : ""}`} />
        )}
        {ready && photo?.image && (
          <img src={photo.image} alt="" aria-hidden="true"
            className="absolute inset-0 h-full w-full scale-110 object-cover opacity-60 blur-xl" />
        )}
        {photo?.image && (
          <img src={photo.image} alt={bird.comName} loading="lazy"
            onLoad={() => setReady(true)} onError={() => { setPhoto(null); setWaiting(false); }}
            className={`relative h-full w-full object-contain transition-opacity duration-500 ${ready ? "opacity-100" : "opacity-0"}`} />
        )}
      </button>
      <h3 className="my-3 flex-1 font-display text-2xl font-semibold">{bird.comName}</h3>
      <div className="flex flex-wrap justify-center gap-2">
        <button onClick={() => onName(bird)} className="rounded-full bg-teal px-5 py-2 font-extrabold text-white">🗣️ Name</button>
        <button onClick={() => onSound(bird)} className="rounded-full bg-plum px-5 py-2 font-extrabold text-white">🎵 {label}</button>
      </div>
      <p className="mt-3 flex justify-center gap-4 text-xs underline opacity-70">
        {photo?.source && <a href={photo.source} target="_blank" rel="noreferrer">photo credit</a>}
        <a href={`/api/voice?credit=1&species=${encodeURIComponent(bird.sciName)}`} target="_blank" rel="noreferrer">sound credit</a>
      </p>
    </article>
  );
}
