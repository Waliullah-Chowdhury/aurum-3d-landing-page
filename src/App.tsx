import { useEffect, useRef, useState, type ReactNode } from "react";
import { motion } from "framer-motion";
import Scene from "./Scene";
import { state } from "./store";

const NAV = [
  { id: "home", label: "Home" },
  { id: "works", label: "Works" },
  { id: "services", label: "Services" },
  { id: "contact", label: "Contact" },
];

const WORKS = [
  { n: "01", title: "Maison Chronos", tag: "Haute Horlogerie · WebGL Configurator", img: "https://images.pexels.com/photos/3419331/pexels-photo-3419331.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=400&w=600" },
  { n: "02", title: "Villa Serenissima", tag: "Private Estates · 3D Walkthrough", img: "https://images.pexels.com/photos/28054849/pexels-photo-28054849.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=400&w=600" },
  { n: "03", title: "Azure Yachts", tag: "Marine Luxury · Immersive Showroom", img: "https://images.pexels.com/photos/13574596/pexels-photo-13574596.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=400&w=600" },
];

const SERVICES = [
  { n: "I", title: "3D Brand Worlds", text: "Real-time WebGL universes that make your brand feel tangible, rare and unforgettable." },
  { n: "II", title: "Product Experiences", text: "Cinematic configurators and showrooms that turn browsers into high-value clients." },
  { n: "III", title: "UI / UX Direction", text: "Considered interfaces, silky motion and typography with the confidence of couture." },
  { n: "IV", title: "Growth Engineering", text: "Performance-obsessed builds engineered to convert at the very top of the market." },
];

const STATS = [
  { v: "$1.2B+", l: "Brand value elevated" },
  { v: "48", l: "International awards" },
  { v: "97%", l: "Client retention" },
];

function Tilt({ children, className = "" }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const move = (e: React.PointerEvent) => {
    const el = ref.current!;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    el.style.transform = `perspective(900px) rotateX(${-y * 12}deg) rotateY(${x * 14}deg) translateZ(14px) scale(1.02)`;
  };
  const leave = () => {
    ref.current!.style.transform = "perspective(900px) rotateX(0) rotateY(0) translateZ(0) scale(1)";
  };
  return (
    <div
      ref={ref}
      onPointerMove={move}
      onPointerLeave={leave}
      className={`transition-transform duration-200 ease-out will-change-transform ${className}`}
      style={{ transformStyle: "preserve-3d" }}
    >
      {children}
    </div>
  );
}

const reveal = {
  initial: { opacity: 0, y: 50 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-80px" },
  transition: { duration: 0.9, ease: [0.22, 1, 0.36, 1] as const },
};

function Eyebrow({ children }: { children: ReactNode }) {
  return (
    <div className="mb-5 flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.35em] text-gold">
      <span className="h-px w-10 bg-gold" />
      {children}
    </div>
  );
}

export default function App() {
  const [active, setActive] = useState("home");
  const [interactive, setInteractive] = useState(true);
  const root = useRef<HTMLDivElement>(null);
  const glow = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onScroll = () => {
      const secs = NAV.map((n) => document.getElementById(n.id)!).filter(Boolean);
      const tops = secs.map((s) => s.offsetTop);
      const y = window.scrollY;
      let i = 0;
      for (let k = 0; k < tops.length; k++) if (y >= tops[k] - 1) i = k;
      const next = tops[i + 1];
      state.scroll = next ? i + Math.min(1, (y - tops[i]) / (next - tops[i])) : i;
      const mid = y + window.innerHeight * 0.5;
      let a = 0;
      for (let k = 0; k < tops.length; k++) if (mid >= tops[k]) a = k;
      setActive(NAV[a].id);
      root.current?.style.setProperty("--p", String(Math.min(1, state.scroll / (NAV.length - 1))));
    };
    const onMove = (e: PointerEvent) => {
      state.px = (e.clientX / window.innerWidth) * 2 - 1;
      state.py = -((e.clientY / window.innerHeight) * 2 - 1);
      if (glow.current) glow.current.style.transform = `translate(${e.clientX - 200}px, ${e.clientY - 200}px)`;
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    window.addEventListener("pointermove", onMove);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      window.removeEventListener("pointermove", onMove);
    };
  }, []);

  const go = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
  const toggle = () => {
    state.interactive = !interactive;
    setInteractive(!interactive);
  };

  return (
    <div ref={root} className="relative">
      {/* sky */}
      <div className="sky-bg fixed inset-0 -z-0" />
      <div
        ref={glow}
        className="pointer-events-none fixed left-0 top-0 z-[5] h-[400px] w-[400px] rounded-full transition-opacity duration-500"
        style={{ background: "radial-gradient(circle, rgba(255,230,160,.28), transparent 65%)", opacity: interactive ? 1 : 0 }}
      />

      <Scene />

      {/* frame */}
      <div className="pointer-events-none fixed inset-2 z-30 rounded-[28px] border border-white/25 md:inset-4 md:rounded-[36px]" />

      {/* top bar */}
      <header className="fixed left-0 right-0 top-0 z-40 flex items-center justify-between px-7 py-6 md:px-14 md:py-9">
        <button onClick={() => go("home")} className="font-serif text-xl italic tracking-wide">
          Aurum<span className="text-gold">®</span>
        </button>
        <button onClick={() => go("contact")} className="btn-gold rounded-full px-5 py-2.5 text-[11px] font-bold uppercase tracking-[0.2em] transition hover:scale-105">
          Request Access
        </button>
      </header>

      {/* side nav */}
      <nav className="fixed bottom-10 left-10 z-40 hidden flex-col gap-2.5 text-sm md:flex">
        {NAV.map((n) => (
          <button
            key={n.id}
            onClick={() => go(n.id)}
            className={`group flex items-center gap-3 text-left transition ${active === n.id ? "text-white" : "text-white/55 hover:text-white"}`}
          >
            <span className={`h-px bg-gold transition-all ${active === n.id ? "w-8" : "w-0 group-hover:w-4"}`} />
            <span className={active === n.id ? "font-semibold" : ""}>{n.label}</span>
          </button>
        ))}
        <div className="mt-4 flex items-center gap-3 text-xs text-white/70">
          <span className="leading-tight">
            Interactive
            <br />
            Mode
          </span>
          <button
            onClick={toggle}
            aria-label="Toggle interactive mode"
            className={`relative h-6 w-12 rounded-full border border-white/30 transition ${interactive ? "bg-gold/90" : "bg-white/15"}`}
          >
            <span className={`absolute top-0.5 h-4.5 w-4.5 rounded-full bg-white shadow transition-all ${interactive ? "left-6.5" : "left-0.5"}`} style={{ height: 18, width: 18, left: interactive ? 27 : 3 }} />
          </button>
        </div>
      </nav>

      {/* progress dots (right) */}
      <div className="fixed right-6 top-1/2 z-40 hidden -translate-y-1/2 flex-col gap-3 md:flex">
        {NAV.map((n) => (
          <button key={n.id} onClick={() => go(n.id)} aria-label={n.label} className={`h-2 w-2 rounded-full transition-all ${active === n.id ? "h-6 bg-gold" : "bg-white/50"}`} />
        ))}
      </div>

      <main className="relative z-20">
        {/* HERO */}
        <section id="home" className="relative flex h-screen min-h-[640px] flex-col items-center overflow-hidden px-6 pt-24 text-center md:pt-28">
          {/* giant outline marquee (behind 3D) */}
          <div className="pointer-events-none absolute inset-x-0 top-[38%] z-0 overflow-hidden">
            <div className="marquee flex w-max whitespace-nowrap font-display text-[26vh] font-light uppercase leading-none outline-text">
              {[0, 1].map((k) => (
                <span key={k} className="pr-10">
                  Luxury · Craft · Immersive · 3D Experience · Prestige ·
                </span>
              ))}
            </div>
          </div>
          {/* clouds */}
          <div className="cloud pointer-events-none absolute -left-20 bottom-24 z-0 h-40 w-[60%] rounded-full bg-white/50 blur-3xl" />
          <div className="cloud pointer-events-none absolute -right-20 bottom-10 z-0 h-48 w-[55%] rounded-full bg-fuchsia-200/50 blur-3xl" style={{ animationDelay: "-6s" }} />

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 1 }}
            className="relative z-20 font-serif text-2xl italic text-white/90 md:text-3xl"
          >
            Hi, we're
          </motion.p>
          <motion.h1
            initial={{ opacity: 0, y: 40, filter: "blur(12px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            transition={{ delay: 0.35, duration: 1.3, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-20 -mt-2 font-serif text-[22vw] font-normal italic leading-[0.9] text-white md:text-[9rem]"
            style={{ textShadow: "0 10px 60px rgba(30,20,120,.35)" }}
          >
            <span className="gold-text">Aurum</span>
          </motion.h1>
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.9, duration: 1.2 }}
            className="relative z-20 mt-3 max-w-xl text-xs leading-relaxed text-white/85 md:text-sm"
          >
            A 3D digital atelier crafting immersive, million-dollar web experiences for the brands that define luxury.
          </motion.p>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.4 }}
            className="absolute bottom-10 right-10 z-30 hidden items-center gap-3 text-[11px] uppercase tracking-[0.3em] text-white/80 md:flex"
          >
            Scroll
            <span className="relative h-10 w-px overflow-hidden bg-white/30">
              <motion.span className="absolute left-0 top-0 h-4 w-px bg-gold" animate={{ y: [-16, 40] }} transition={{ repeat: Infinity, duration: 1.6, ease: "easeInOut" }} />
            </span>
          </motion.div>
        </section>

        {/* WORKS */}
        <section id="works" className="relative flex min-h-screen items-center px-7 py-24 md:px-20">
          <div className="w-full max-w-xl">
            <motion.div {...reveal}>
              <Eyebrow>Selected Works</Eyebrow>
              <h2 className="font-display text-6xl font-light uppercase leading-none md:text-8xl">
                Rare <span className="font-serif font-normal normal-case italic gold-text">craft,</span>
                <br />
                real impact
              </h2>
            </motion.div>
            <div className="mt-10 flex flex-col gap-4">
              {WORKS.map((w, i) => (
                <motion.div key={w.n} {...reveal} transition={{ ...reveal.transition, delay: i * 0.12 }}>
                  <Tilt className="glass group flex cursor-pointer items-center gap-4 rounded-2xl p-3 pr-5">
                    <img src={w.img} alt={w.title} loading="lazy" className="h-20 w-28 rounded-xl object-cover transition duration-500 group-hover:scale-105 md:h-24 md:w-36" style={{ transform: "translateZ(30px)" }} />
                    <div className="flex-1">
                      <h3 className="font-serif text-xl italic md:text-2xl">{w.title}</h3>
                      <p className="mt-1 text-[11px] uppercase tracking-[0.18em] text-white/65">{w.tag}</p>
                    </div>
                    <span className="font-display text-3xl text-gold/90">{w.n}</span>
                  </Tilt>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* SERVICES */}
        <section id="services" className="relative flex min-h-screen items-center justify-end px-7 py-24 md:px-20">
          <div className="w-full max-w-2xl">
            <motion.div {...reveal}>
              <Eyebrow>The Atelier</Eyebrow>
              <h2 className="font-display text-6xl font-light uppercase leading-none md:text-8xl">
                Built to <span className="font-serif font-normal normal-case italic gold-text">command</span>
                <br />a premium
              </h2>
            </motion.div>
            <div className="mt-10 grid gap-4 sm:grid-cols-2">
              {SERVICES.map((s, i) => (
                <motion.div key={s.n} {...reveal} transition={{ ...reveal.transition, delay: i * 0.1 }}>
                  <Tilt className="glass h-full rounded-2xl p-6">
                    <span className="font-serif text-2xl italic text-gold" style={{ transform: "translateZ(30px)", display: "inline-block" }}>{s.n}</span>
                    <h3 className="mt-3 text-lg font-semibold">{s.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-white/70">{s.text}</p>
                  </Tilt>
                </motion.div>
              ))}
            </div>
            <motion.div {...reveal} className="mt-8 grid grid-cols-3 gap-4 border-t border-white/20 pt-6">
              {STATS.map((s) => (
                <div key={s.l}>
                  <div className="font-display text-3xl font-light text-gold md:text-5xl">{s.v}</div>
                  <div className="mt-1 text-[10px] uppercase tracking-[0.2em] text-white/60 md:text-xs">{s.l}</div>
                </div>
              ))}
            </motion.div>
          </div>
        </section>

        {/* CONTACT */}
        <section id="contact" className="relative flex min-h-screen flex-col justify-between px-7 pb-10 pt-28 md:px-20">
          <div className="my-auto w-full max-w-xl">
            <motion.div {...reveal}>
              <Eyebrow>By Invitation</Eyebrow>
              <h2 className="font-display text-6xl font-light uppercase leading-none md:text-8xl">
                Let's build
                <br />
                your <span className="font-serif font-normal normal-case italic gold-text">million.</span>
              </h2>
              <p className="mt-6 max-w-md text-sm leading-relaxed text-white/75">
                We accept a limited number of partnerships each quarter. Share your vision and our creative directors will respond within 24 hours.
              </p>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  (e.currentTarget.elements.namedItem("email") as HTMLInputElement).value = "";
                  alert("Thank you — our team will be in touch shortly.");
                }}
                className="glass mt-8 flex items-center gap-2 rounded-full p-2 pl-6"
              >
                <input name="email" type="email" required placeholder="your@maison.com" className="min-w-0 flex-1 bg-transparent text-sm text-white outline-none placeholder:text-white/50" />
                <button className="btn-gold rounded-full px-6 py-3 text-[11px] font-bold uppercase tracking-[0.2em] transition hover:scale-105">Begin</button>
              </form>
            </motion.div>
          </div>
          <footer className="flex flex-col items-start justify-between gap-3 text-[11px] uppercase tracking-[0.25em] text-white/50 md:flex-row md:items-center md:pl-40">
            <span>© 2026 Aurum Atelier</span>
            <span>Paris · Dubai · New York</span>
          </footer>
        </section>
      </main>
    </div>
  );
}
