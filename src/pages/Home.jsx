import { useEffect, useState, useRef, useCallback } from "react";
import { getBirds } from "../services/birdApi";

import BirdCard from "../components/BirdCard";
import Hero from "../components/Hero";

const BIRDS_PER_PAGE = 24;

export default function Home({ search }) {
  const [birds, setBirds] = useState([]);
  const [playing, setPlaying] = useState(null); // { code, state }
  ;

  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [error, setError] = useState("");
  const [retryKey, setRetryKey] = useState(0);

  const loadMoreRef = useRef(null);
  const loadingRef = useRef(false);
  const hasMoreRef = useRef(true);
  const pageRef = useRef(1);
  const searchRef = useRef(search);
  const requestIdRef = useRef(0);

  // Load the first page whenever the search term changes.
  useEffect(() => {
    const requestId = ++requestIdRef.current;
    let active = true;

    searchRef.current = search;
    loadingRef.current = true;
    hasMoreRef.current = true;
    pageRef.current = 1;

    setBirds([]);
    setHasMore(true);
    setLoading(true);
    setLoadingMore(false);
    setError("");

    async function loadInitialBirds() {
      try {
        const data = await getBirds(search, 1, BIRDS_PER_PAGE);
        if (!active || requestId !== requestIdRef.current) return;

        // Accept the paginated response and safely handle an older array response.
        const birdList = Array.isArray(data?.birds)
          ? data.birds
          : Array.isArray(data)
            ? data
            : [];

        setBirds(birdList);

        const moreAvailable = Boolean(data?.hasMore);
        hasMoreRef.current = moreAvailable;
        setHasMore(moreAvailable);
        pageRef.current = Number(data?.page) || 1;

        if (!birdList.length && data?.total > 0) {
          setError("The bird API returned an unexpected response. Please restart the backend.");
        }
      } catch (err) {
        console.error("Bird loading error:", err);
        if (active && requestId === requestIdRef.current) {
          setError("Unable to load birds. Please check that the backend is running.");
        }
      } finally {
        if (active && requestId === requestIdRef.current) {
          loadingRef.current = false;
          setLoading(false);
        }
      }
    }

    loadInitialBirds();

    return () => {
      active = false;
    };
  }, [search, retryKey]);

  // Load the next page when the user reaches the bottom.
  const loadMoreBirds = useCallback(async () => {
    if (loadingRef.current || !hasMoreRef.current) return;

    loadingRef.current = true;
    const requestId = requestIdRef.current;
    const nextPage = hasMoreRef.current === "restart" ? 1 : pageRef.current + 1;

    setLoadingMore(true);
    setError("");

    try {
      const data = await getBirds(searchRef.current, nextPage, BIRDS_PER_PAGE);
      if (requestId !== requestIdRef.current) return;

      const nextBirds = Array.isArray(data?.birds)
        ? data.birds
        : Array.isArray(data)
          ? data
          : [];

      setBirds((current) => [...current, ...nextBirds]);

      pageRef.current = Number(data?.page) || nextPage;

      const loop = !data.hasMore && !searchRef.current;
      hasMoreRef.current = loop ? "restart" : Boolean(data.hasMore);
      setHasMore(Boolean(hasMoreRef.current));

      if (!nextBirds.length) {
        hasMoreRef.current = false;
        setHasMore(false);
      }
    } catch (err) {
      console.error("Loading more birds:", err);
      if (requestId === requestIdRef.current) {
        setError("Could not load more birds. Please try again.");
      }
    } finally {
      if (requestId === requestIdRef.current) {
        loadingRef.current = false;
        setLoadingMore(false);
      }
    }
  }, []);

  // Observe the bottom sentinel. Reconnect after each batch is appended.
  useEffect(() => {
    const target = loadMoreRef.current;
    if (!target || loading || !hasMore) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          loadMoreBirds();
        }
      },
      { root: null, rootMargin: "400px", threshold: 0 }
    );

    observer.observe(target);
    return () => observer.disconnect();
  }, [loading, hasMore, birds.length, loadMoreBirds]);

  // One shared player, started directly by the tap so phones allow it
  const audioRef = useRef(null);
  const timerRef = useRef(null);

  function stop() {
    clearTimeout(timerRef.current);
    const audio = audioRef.current;
    if (audio) {
      audio.onplaying = audio.onerror = audio.onended = null;
      audio.pause();
    }
    window.speechSynthesis?.cancel();
    setPlaying(null);
  }

  function playSound(bird) {
    stop();
    const audio = (audioRef.current ||= new Audio());
    const fail = () => setPlaying({ code: bird.speciesCode, state: "missing" });
    setPlaying({ code: bird.speciesCode, state: "loading" });
    audio.onplaying = () => {
      setPlaying({ code: bird.speciesCode, state: "playing" });
      timerRef.current = setTimeout(stop, 4500);
    };
    audio.onended = stop;
    audio.onerror = fail;
    audio.src = `/api/voice?species=${encodeURIComponent(bird.sciName)}`;
    audio.play().catch((err) => err.name !== "AbortError" && fail());
  }

  function sayName(bird) {
    stop();
    if (!window.speechSynthesis) return;
    const voice = new SpeechSynthesisUtterance(bird.comName);
    voice.rate = 0.8;
    window.speechSynthesis.speak(voice);
  }

  return (
    <>
      <Hero />
      <section id="birds" className="mx-auto max-w-6xl scroll-mt-32 px-4 py-10">
        <h2 className="text-center font-display text-4xl font-extrabold">Meet the birds</h2>
        {search && <p className="mt-2 text-center">Showing results for “{search}”</p>}

        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {birds.map((bird, i) => (
            <BirdCard key={`${bird.speciesCode}-${i}`} bird={bird}
              state={playing?.code === bird.speciesCode ? playing.state : ""}
              onSound={playSound} onName={sayName} />
          ))}
        </div>

        <div ref={loadMoreRef} className="h-5" />
        {(loading || loadingMore) && <p className="py-4 text-center">Finding more birds…</p>}
        {!loading && !error && !birds.length && <p className="py-4 text-center">No bird by that name. Try another word.</p>}
        {error && (
          <p className="py-4 text-center">
            {error}{" "}
            <button className="font-bold underline"
              onClick={birds.length ? loadMoreBirds : () => setRetryKey((k) => k + 1)}>Try again</button>
          </p>
        )}
      </section>
    </>
  );
}
