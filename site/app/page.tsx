"use client";

import { useEffect, useRef, useState } from "react";
import { ChefHat, House, LampCeiling, Mouse, ScrollText, Soup } from "lucide-react";
import {
  Credits, Emblem, MenuLink, Steamer, TopBar, HomeLink,
  useGlassMarker, useMenu, useRestaurant, type Language,
} from "@/components/restaurant";
import { OrderLinks } from "@/components/order-links";
import { copy } from "@/lib/home-copy";
import { categoryPhoto, useFallback } from "@/lib/food-photos";

const sections = ["home", "heritage", "collection", "kitchen", "experience"];
const icons = [House, ScrollText, Soup, ChefHat, LampCeiling];
const treats = [
  { name: { id: "Udang Saus Padang", en: "Prawns in Padang Sauce" }, image: "prawns", category: "shrimp" },
  { name: { id: "Ayam Goreng Mentega", en: "Butter Fried Chicken" }, image: "butter-chicken", category: "chicken" },
  { name: { id: "Mie Goreng Seafood", en: "Seafood Noodles" }, image: "noodles", category: "noodle" },
];

function Intro() {
  const intro = useRef<HTMLDivElement>(null);
  const number = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const node = intro.current;
    if (!node || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const start = performance.now() - Number(node.getAnimations()[0]?.currentTime ?? 0);
    if (performance.now() - start > 1950) return;
    let frame: number;
    function advance(now: number) {
      const part = Math.min(1, Math.max(0, (now - start) / 1260));
      const value = Math.round((1 - (1 - part) ** 1.6) * 100);
      node!.style.setProperty("--progress", value + "%");
      if (number.current) number.current.textContent = String(value).padStart(3, "0");
      if (part < 1) frame = requestAnimationFrame(advance);
      else node!.classList.add("complete");
    }
    frame = requestAnimationFrame(advance);
    return () => cancelAnimationFrame(frame);
  }, []);
  return (
    <div className="intro" ref={intro} aria-hidden="true">
      <Emblem />
      <div className="loading-name" data-name="Karina Alie">Karina Alie</div>
      <span ref={number}>000</span>
    </div>
  );
}

// Only navigation clicks animate the viewport. Any touch, wheel or key input takes over.
function useChapters() {
  const [active, setActive] = useState("home");
  const [atTop, setAtTop] = useState(true);
  const animation = useRef(0);
  useEffect(() => {
    const elements = sections.map(id => document.getElementById(id)!);
    let check = 0;
    const update = () => {
      check = 0;
      const pivot = window.innerHeight * .45;
      const current = elements.reduce((found, item) => item.getBoundingClientRect().top <= pivot ? item.id : found, "home");
      setActive(current);
      setAtTop(window.scrollY < 32);
    };
    const schedule = () => { if (!check) check = requestAnimationFrame(update); };
    const cancel = () => cancelAnimationFrame(animation.current);
    const legacy = location.hash.slice(1).toLowerCase();
    if (sections.includes(legacy)) {
      history.replaceState(history.state, "", location.pathname + location.search);
      document.getElementById(legacy)?.scrollIntoView();
    }
    const reveal = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add("revealed");
          reveal.unobserve(entry.target);
        }
      }
    }, { rootMargin: "0px 0px -3%", threshold: 0.03 });
    document.querySelectorAll("[data-appear]").forEach(item => reveal.observe(item));
    document.documentElement.classList.add("enhanced");
    const stopEvents = ["wheel", "touchstart", "pointerdown", "keydown"];
    stopEvents.forEach(name => window.addEventListener(name, cancel, { passive: true }));
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    window.addEventListener("pageshow", schedule);
    const observer = new ResizeObserver(schedule);
    elements.forEach(element => observer.observe(element));
    update();
    return () => {
      document.documentElement.classList.remove("enhanced");
      reveal.disconnect();
      observer.disconnect();
      cancel();
      cancelAnimationFrame(check);
      stopEvents.forEach(name => window.removeEventListener(name, cancel));
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      window.removeEventListener("pageshow", schedule);
    };
  }, []);

  function jump(id: string) {
    const section = document.getElementById(id);
    if (!section) return;
    cancelAnimationFrame(animation.current);
    const from = window.scrollY;
    const distance = section.getBoundingClientRect().top;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches || Math.abs(distance) < 4) {
      section.scrollIntoView({ behavior: "instant" });
      return;
    }
    const duration = Math.min(1450, 580 + 210 * Math.abs(distance) / window.innerHeight);
    const start = performance.now();
    function advance(now: number) {
      const time = Math.min(1, Math.max(0, (now - start) / duration));
      const ease = (1 - Math.cos(Math.PI * time)) / 2;
      window.scrollTo({ top: from + distance * ease, behavior: "instant" });
      if (time < 1) animation.current = requestAnimationFrame(advance);
    }
    animation.current = requestAnimationFrame(advance);
  }
  return { active, atTop, jump };
}

function Hero({ language, onStory }: { language: Language; onStory: () => void }) {
  const t = copy[language];
  const [dish, setDish] = useState(0);
  return (
    <section className="hero" id="home" aria-labelledby="hero-title">
      <div className="showcase">
        {treats.map((item, i) =>
          <picture key={item.image} className={dish === i ? "show" : ""}>
            <source media="(max-width: 720px)" srcSet={"/" + item.image + "-small.webp"} />
            <img src={"/" + item.image + ".webp"} alt={dish === i ? item.name[language] : ""}
              width="1672" height="941" fetchPriority={i ? "low" : "high"} decoding="async" onError={useFallback} />
          </picture>
        )}
      </div>
      <div className="hero-copy">
        <p className="eyebrow">{t.eyebrow}</p>
        <h1 id="hero-title"><span>{t.titleA}</span>{" "}<span>{t.titleB}</span></h1>
        <p className="lead">{t.lead}</p>
        <div className="hero-tools">
          <MenuLink>
            <Steamer /><span className="wide-title">{t.menuCta}</span>
            <span className="short-title">{language === "id" ? "Jelajahi menu" : "View menu"}</span>
          </MenuLink>
          <div className="dish-picker" role="group" aria-label={language === "id" ? "Pilih foto hidangan" : "Choose dish photo"}>
            {treats.map((item, i) =>
              <button key={item.image} type="button" onClick={() => setDish(i)} aria-pressed={dish === i}
                title={item.name[language]} aria-label={item.name[language]}>
                <img src={"/food/" + item.category + ".webp"} alt="" />
              </button>
            )}
          </div>
        </div>
      </div>
      <button className="story-link" onClick={onStory}>
        <Mouse size={20} strokeWidth={1.5} aria-hidden />
        {t.scroll}
      </button>
    </section>
  );
}

function Collection({ language }: { language: Language }) {
  const t = copy[language];
  const { categories } = useMenu();
  const featured = treats.map(x => x.category);
  const selection = categories?.filter(x => x.products.length)
    .sort((a,b) => (featured.includes(a.id) ? featured.indexOf(a.id) : 3) - (featured.includes(b.id) ? featured.indexOf(b.id) : 3))
    .slice(0, 3);
  return (
    <section className="collection chapter" id="collection" aria-labelledby="collection-title">
      <div className="chapter-copy" data-appear>
        <p className="eyebrow">{t.menuKicker}</p>
        <h2 id="collection-title">{t.menuTitle}</h2>
        <p className="prose">{t.menuBody}</p>
        <MenuLink><Steamer />{t.menuCta}</MenuLink>
        <OrderLinks language={language} />
      </div>
      <div className="tasting" data-appear>
        {selection?.length ? selection.map(item =>
          <MenuLink key={item.id} category={item.id} className="taste">
            <div><img loading="lazy" src={categoryPhoto(item)} alt="" onError={useFallback} /></div>
            <span>{(language === "id" ? item.idName : item.enName).replaceAll("/", " / ")}</span>
          </MenuLink>
        ) : <img loading="lazy" src="/feast.webp" alt="" className="tasting-fallback" />}
      </div>
    </section>
  );
}

export default function Home() {
  const prefs = useRestaurant();
  const { language } = prefs;
  const { active, atTop, jump } = useChapters();
  const t = copy[language];
  const id = language === "id";
  const nav = useGlassMarker(active + language);

  return (
    <div className="restaurant">
      <Intro />
      <TopBar prefs={prefs} overPhoto={atTop} />
      <main>
        <Hero language={language} onStory={() => jump("heritage")} />
        <section className="heritage chapter" id="heritage" aria-labelledby="story-title">
          <div className="tea-scene" data-appear>
            <div className="tea-photo"><img src="/food/drinks.webp" alt={id ? "Teh hangat dituang dari teko porselen" : "Hot tea poured from a porcelain teapot"} loading="lazy" /></div>
            <div className="seal"><Emblem /></div>
          </div>
          <div className="chapter-copy" data-appear>
            <p className="eyebrow">{t.chapter}</p><h2 id="story-title">{t.heritageTitle}</h2>
            <p className="prose">{t.heritageBody}</p>
            <div className="years"><strong>{new Date().getFullYear() - 1992}</strong><span>{t.yearLabel}</span></div>
          </div>
        </section>

        <Collection language={language} />

        <section className="kitchen chapter" id="kitchen" aria-labelledby="craft-title">
          <div className="craft-photo" data-appear>
            <img loading="lazy" src="/craft.webp" alt={id ? "Tangan koki melipat kulit xiao long bao" : "Chef folding a soup dumpling by hand"} />
          </div>
          <div className="chapter-copy" data-appear>
            <p className="eyebrow">{t.craftChapter}</p><h2 id="craft-title">{t.craftTitle}</h2>
            <p className="prose">{t.craftBody}</p>
            <ul className="principles">{t.principles.map(text => <li key={text}>{text}</li>)}</ul>
          </div>
        </section>

        <section className="experience" id="experience" aria-labelledby="dining-title">
          <div className="banquet">
            <img loading="lazy" src="/feast.webp" alt={id ? "Hidangan panggang, dim sum, dan sayur di meja makan" : "A table of roast meat, dim sum and greens"} />
            <div className="chapter-copy" data-appear>
              <p className="eyebrow">{t.experienceChapter}</p><h2 id="dining-title">{t.experienceTitle}</h2>
              <p className="prose">{t.experienceBody}</p>
            </div>
          </div>
          <div className="closing" data-appear>
            <Emblem />
            <blockquote>“{t.closing}”</blockquote>
            <p>{t.footer}</p>
            <MenuLink><Steamer />{t.menuCta}</MenuLink>
            <OrderLinks language={language} />
          </div>
        </section>
      </main>
      <Credits language={language} />
      <nav ref={nav} className={"glass-dock chapters " + (active === "home" ? "over-hero" : "")} aria-label={id ? "Navigasi utama" : "Main navigation"}>
        <i aria-hidden />
        {sections.map((name, index) => {
          const Icon = icons[index];
          const content = <><Icon size={18} strokeWidth={1.65} aria-hidden /><span>{t.nav[index]}</span></>;
          return index === 0 ? (
            <HomeLink key={name} aria-current={active === name ? "page" : undefined}>{content}</HomeLink>
          ) : (
            <button key={name} type="button" onClick={() => jump(name)} aria-current={active === name ? "location" : undefined}>{content}</button>
          );
        })}
      </nav>
    </div>
  );
}
