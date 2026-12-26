import { useEffect, useRef, useState } from "react";

export default function Navbar({ pages, page, onSearch }) {
  const [term, setTerm] = useState("");
  const [hidden, setHidden] = useState(false);
  const lastY = useRef(0);

  // Scrolling down shows the bar, scrolling up hides it. It always shows at the top.
  useEffect(() => {
    const onScroll = () => {
      const y = Math.max(0, window.scrollY);
      if (y < 100) setHidden(false);
      else if (Math.abs(y - lastY.current) > 5) setHidden(y < lastY.current);
      lastY.current = y;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <nav className={`sticky top-0 z-10 flex flex-wrap items-center justify-between gap-2 bg-white px-3 py-2 shadow transition-transform duration-300 focus-within:translate-y-0 sm:px-8 ${hidden ? "-translate-y-full" : ""}`}>
      <a href="#home" className="flex items-center font-display text-2xl font-extrabold sm:text-3xl">
        <img src="/logo.png" alt="" className="h-12 w-12 scale-150 object-contain" />Chirpy
      </a>
      <form role="search" className="order-last flex w-full gap-2 md:order-none md:w-80"
        onSubmit={(e) => { e.preventDefault(); onSearch(term.trim()); document.activeElement.blur(); }}>
        <input type="search" value={term} onChange={(e) => setTerm(e.target.value)}
          aria-label="Search birds" placeholder="Search: parrot, owl…"
          className="min-w-0 flex-1 rounded-full border-2 border-navy/20 px-4 py-1.5 text-base" />
        <button className="rounded-full bg-navy px-4 font-bold text-white">Find</button>
      </form>
      <div className="flex gap-1">
        {pages.map(([id, label]) => (
          <a key={id} href={`#${id}`} aria-current={page === id ? "page" : undefined}
            className={`rounded-full px-2 py-2 text-xs font-extrabold sm:px-4 sm:text-base ${page === id ? "bg-navy text-white" : "hover:bg-lime/50"}`}>
            {id === "contact" ? <><span className="sm:hidden">Contact</span><span className="hidden sm:inline">{label}</span></> : label}
          </a>
        ))}
      </div>
    </nav>
  );
}
