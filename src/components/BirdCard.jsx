import { useEffect, useState } from "react";
import { getBirdImage } from "../services/birdApi";

export default function BirdCard({ bird, state, onSound, onName }) {
  const [photo, setPhoto] = useState(null);
  const [ready, setReady] = useState(false);
  const [waiting, setWaiting] = useState(true);

  useEffect(() => {
    let active = true;
    getBirdImage(bird.comName, bird.sciName)
      .then((data) => {
        if (!active) return;
        setPhoto(data);
        if (!data.image) setWaiting(false);
      })
      .catch(() => active && setWaiting(false));
    return () => {
      active = false;
    };
  }, [bird.comName, bird.sciName]);

  const label =
    {
      loading: "Loading sound…",
      playing: "Now singing",
      missing: "Sound unavailable",
    }[state] || "Hear its voice";

  return (
    <article
      className={`group flex flex-col overflow-hidden rounded-[1.7rem] border bg-white text-center shadow-sm transition duration-300 hover:-translate-y-1.5 hover:shadow-xl ${state === "playing" ? "border-pink ring-4 ring-pink/10" : "border-navy/10"}`}
    >
      <button
        onClick={() => onSound(bird)}
        aria-label={`Play ${bird.comName} sound`}
        className="relative aspect-[4/3] overflow-hidden bg-gradient-to-br from-lime/30 via-teal/10 to-plum/10"
      >
        {!ready && (
          <div className="absolute inset-0 grid place-items-center">
            <img
              src="/logo.png"
              alt=""
              className={`h-24 w-24 object-contain opacity-70 ${waiting ? "animate-pulse" : ""}`}
            />
          </div>
        )}
        {ready && photo?.image && (
          <img
            src={photo.image}
            alt=""
            aria-hidden="true"
            className="absolute inset-0 h-full w-full scale-110 object-cover opacity-25 blur-xl"
          />
        )}
        {photo?.image && (
          <img
            src={photo.image}
            alt={bird.comName}
            loading="lazy"
            onLoad={() => setReady(true)}
            onError={() => {
              setPhoto(null);
              setWaiting(false);
            }}
            className={`relative h-full w-full object-contain p-3 transition duration-500 group-hover:scale-105 ${ready ? "opacity-100" : "opacity-0"}`}
          />
        )}
        <span className="absolute bottom-3 right-3 rounded-full bg-white/90 px-3 py-1 text-xs font-extrabold text-navy shadow">
          ▶ Listen
        </span>
      </button>
      <div className="flex flex-1 flex-col px-4 pb-5 pt-4">
        <h3 className="font-display text-2xl font-extrabold leading-tight">
          {bird.comName}
        </h3>
        <p className="mt-1 text-xs italic text-slate-500">{bird.sciName}</p>
        <div className="mt-5 flex flex-wrap justify-center gap-2">
          <button
            onClick={() => onName(bird)}
            className="rounded-full bg-teal/10 px-4 py-2 text-sm font-extrabold text-teal transition hover:bg-teal hover:text-white"
          >
            🗣️ Say name
          </button>
          <button
            onClick={() => onSound(bird)}
            disabled={state === "loading"}
            className={`rounded-full px-4 py-2 text-sm font-extrabold text-white transition hover:-translate-y-0.5 ${state === "playing" ? "bg-pink" : "bg-plum hover:bg-navy"} disabled:opacity-60`}
          >
            ♫ {label}
          </button>
        </div>
      </div>
    </article>
  );
}
