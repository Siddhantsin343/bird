import { useEffect, useRef, useState } from "react";
import { getBirds } from "../services/birdApi";

export default function Navbar({ pages, page, onSearch }) {
  const [term, setTerm] = useState("");
  const [suggestions, setSuggestions] = useState([]);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const [hidden, setHidden] = useState(false);
  const lastY = useRef(0);
  const wrapRef = useRef(null);

  useEffect(() => {
    const onScroll = () => {
      const y = Math.max(0, window.scrollY);
      if (y < 100) setHidden(false);
      else if (Math.abs(y - lastY.current) > 5) setHidden(y > lastY.current);
      lastY.current = y;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Bird-only suggestions come from the eBird taxonomy endpoint, never general web suggestions.
  useEffect(() => {
    if (term.trim().length < 2) {
      setSuggestions([]);
      setOpen(false);
      return;
    }
    let cancelled = false;
    const timer = setTimeout(async () => {
      try {
        const data = await getBirds(term.trim(), 1, 8);
        if (!cancelled) {
          setSuggestions((data.birds || []).slice(0, 8));
          setOpen(true);
          setActive(-1);
        }
      } catch {
        if (!cancelled) {
          setSuggestions([]);
          setOpen(false);
        }
      }
    }, 220);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [term]);

  useEffect(() => {
    const outside = (event) => {
      if (!wrapRef.current?.contains(event.target)) setOpen(false);
    };
    document.addEventListener("mousedown", outside);
    return () => document.removeEventListener("mousedown", outside);
  }, []);

  function choose(value) {
    setTerm(value);
    setOpen(false);
    setSuggestions([]);
    onSearch(value);
  }

  function submit(event) {
    event.preventDefault();
    const selected = active >= 0 ? suggestions[active]?.comName : null;
    const value = selected || term.trim();
    if (value) choose(value);
    else onSearch("");
    document.activeElement?.blur();
  }

  function onKeyDown(event) {
    if (!open || !suggestions.length) {
      if (event.key === "Enter") submit(event);
      return;
    }
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActive((current) => Math.min(current + 1, suggestions.length - 1));
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActive((current) => Math.max(current - 1, 0));
    } else if (event.key === "Escape") {
      setOpen(false);
    } else if (event.key === "Enter") {
      event.preventDefault();
      choose(suggestions[active]?.comName || term.trim());
    }
  }

  return (
    <nav className={`sticky top-0 z-30 border-b border-navy/10 bg-white/90 px-3 py-3 shadow-sm backdrop-blur-xl transition-transform duration-300 focus-within:translate-y-0 sm:px-8 ${hidden ? "-translate-y-full" : ""}`}>
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3">
        <a href="#home" className="flex items-center gap-1 font-display text-2xl font-extrabold tracking-tight sm:text-3xl">
          <img src="/logo.png" alt="" className="h-10 w-10 object-contain" />
          <span>chirpy<span className="text-teal">.</span></span>
        </a>

        <form ref={wrapRef} role="search" className="relative order-3 flex w-full gap-2 md:order-none md:w-[min(38vw,420px)]" onSubmit={submit}>
          <div className="relative min-w-0 flex-1">
            <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-lg">⌕</span>
            <input
              type="search"
              value={term}
              onChange={(event) => setTerm(event.target.value)}
              onFocus={() => suggestions.length && setOpen(true)}
              onKeyDown={onKeyDown}
              aria-label="Search bird species"
              aria-autocomplete="list"
              aria-expanded={open}
              placeholder="Search a bird… e.g. kingfisher"
              className="w-full rounded-full border border-navy/15 bg-slate-50 py-2.5 pl-11 pr-4 text-sm outline-none transition focus:border-teal focus:bg-white focus:ring-4 focus:ring-teal/10"
            />
            {open && (
              <div role="listbox" aria-label="Bird suggestions" className="absolute left-0 right-0 top-[calc(100%+10px)] z-50 overflow-hidden rounded-2xl border border-navy/10 bg-white p-2 shadow-2xl">
                {suggestions.length ? suggestions.map((bird, index) => (
                  <button
                    type="button"
                    role="option"
                    aria-selected={active === index}
                    key={bird.speciesCode || bird.sciName}
                    onMouseDown={(event) => event.preventDefault()}
                    onClick={() => choose(bird.comName)}
                    className={`flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left transition ${active === index ? "bg-teal/10" : "hover:bg-slate-50"}`}
                  >
                    <span>
                      <span className="block text-sm font-extrabold">{bird.comName}</span>
                      <span className="block text-xs italic text-slate-500">{bird.sciName}</span>
                    </span>
                    <span className="text-teal">↗</span>
                  </button>
                )) : (
                  <p className="px-3 py-3 text-sm text-slate-500">No matching bird species found.</p>
                )}
                <p className="px-3 pb-1 pt-2 text-[10px] font-bold uppercase tracking-wider text-slate-400">Bird species suggestions · eBird</p>
              </div>
            )}
          </div>
          <button type="submit" className="rounded-full bg-navy px-5 py-2.5 text-sm font-extrabold text-white shadow-sm transition hover:-translate-y-0.5 hover:bg-teal">Search</button>
        </form>

        <div className="flex items-center gap-1">
          {pages.map(([id, label]) => (
            <a key={id} href={`#${id}`} aria-current={page === id ? "page" : undefined}
              className={`rounded-full px-3 py-2 text-xs font-extrabold transition sm:px-4 sm:text-sm ${page === id ? "bg-navy text-white shadow-sm" : "text-navy/70 hover:bg-teal/10 hover:text-teal"}`}>
              {id === "contact" ? <><span className="sm:hidden">Credits</span><span className="hidden sm:inline">Credits</span></> : label}
            </a>
          ))}
        </div>
      </div>
    </nav>
  );
}
