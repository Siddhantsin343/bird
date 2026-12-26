import { useEffect, useState } from "react";

export default function Welcome({ onDone }) {
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 2500);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="fixed inset-0 z-50 grid place-items-center overflow-y-auto bg-linear-to-br from-navy via-plum to-teal p-5 text-center">
      {loading ? (
        <div role="status" className="text-white">
          <img src="/logo.png" alt="" className="mx-auto h-56 w-56 animate-bounce rounded-full bg-white object-contain motion-reduce:animate-none" />
          <p className="mt-4 font-display text-4xl font-extrabold">Chirpy</p>
          <p>Waking up the birds…</p>
        </div>
      ) : (
        <div role="alertdialog" aria-modal="true" aria-labelledby="notice-title" className="pop w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl">
          <p className="text-5xl">🎧</p>
          <h2 id="notice-title" className="mt-2 font-display text-3xl font-extrabold">Before you listen</h2>
          <p className="mt-3">Some bird sounds are loud and some are quiet. Please start with a low volume and adjust it for each bird.</p>
          <p className="mt-2 font-extrabold">For the best experience, use headphones.</p>
          <button autoFocus onClick={onDone} className="mt-5 rounded-full bg-plum px-10 py-3 text-lg font-extrabold text-white">OK</button>
        </div>
      )}
    </div>
  );
}
