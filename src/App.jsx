import { useEffect, useState } from "react";
import Home from "./pages/Home";
import About from "./pages/About";
import Contact from "./pages/Contact";
import Welcome from "./components/Welcome";
import Navbar from "./components/Navbar";

const PAGES = [["home", "Home"], ["about", "About"], ["contact", "Contact & credits"]];
const current = () => {
  const name = window.location.hash.slice(1);
  return PAGES.some(([id]) => id === name) ? name : "home";
};

export default function App() {
  const [page, setPage] = useState(current);

  const [search, setSearch] = useState("");
  const [welcomed, setWelcomed] = useState(() => {
    try { return sessionStorage.getItem("chirpy-welcomed") === "yes"; } catch { return false; }
  });

  function enter() {
    try { sessionStorage.setItem("chirpy-welcomed", "yes"); } catch { /* storage blocked */ }
    window.location.hash = "home";
    setWelcomed(true);
  }

  function find(term) {
    setSearch(term);
    window.location.hash = "home";
    setTimeout(() => document.getElementById("birds")?.scrollIntoView({ behavior: "smooth" }), 100);
  }

  useEffect(() => {
    const change = () => { setPage(current()); window.scrollTo(0, 0); };
    window.addEventListener("hashchange", change);
    return () => window.removeEventListener("hashchange", change);
  }, []);

  return (
    <>
    {!welcomed && <Welcome onDone={enter} />}
    <div className="flex min-h-screen flex-col" inert={!welcomed}>
      <Navbar pages={PAGES} page={page} onSearch={find} />
      <main className="flex-1">
        {/* Home stays mounted so loaded birds are kept */}
        <div hidden={page !== "home"}><Home search={search} /></div>
        {page === "about" && <About />}
        {page === "contact" && <Contact />}
      </main>
      <footer className="bg-navy px-4 py-8 text-center text-white">
        <p className="font-display text-2xl font-semibold text-lime">Chirpy</p>
        <p className="mt-1 text-white/70">Discover birds. Listen closer. Stay curious.</p>
        <p className="mt-3 flex justify-center gap-5 text-sm underline underline-offset-4">
          {PAGES.map(([id, label]) => <a key={id} href={`#${id}`}>{label}</a>)}
        </p>
      </footer>
    </div>
    </>
  );
}
