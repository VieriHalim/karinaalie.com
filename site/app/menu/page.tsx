"use client";

import { useEffect, useRef, useState, type MouseEvent } from "react";
import { Beef, Fish, LayoutGrid, Soup, Search, X } from "lucide-react";
import { OrderLinks } from "@/components/order-links";
import { Credits, HomeLink, Steamer, TopBar, useGlassMarker, useMenu, useRestaurant, type Language } from "@/components/restaurant";
import type { MenuGroup, MenuCategory } from "@/lib/menu-data";
import { categoryPhoto, useFallback } from "@/lib/food-photos";

const text = {
  id: {
    back: "Kembali ke beranda", kicker: "Katalog Karina Alie", title: "Jelajahi menu kami.",
    intro: "Pilih kategori untuk melihat hidangan dan harga. Pesan lewat GoFood atau temukan kami di Grab Dine Out.",
    filters: { all: "Semua", meat: "Daging & Bistik", seafood: "Seafood & Mi", comfort: "Nasi & Lainnya" },
    search: "Cari hidangan atau kategori", reset: "Hapus pencarian", count: "sajian", categories: "kategori",
    close: "Tutup", return: "Kembali ke kategori", loading: "Menyiapkan hidangan…", opening: "Membuka katalog…",
    error: "Katalog belum dapat dimuat.", retry: "Coba lagi", empty: "Tidak ada hidangan yang cocok.",
    clear: "Lihat semua kategori", fish: "Pilihan ikan kakap atau kerapu dikenakan tambahan Rp30.000.", noodle: "Pilih kwetiaw, mie, atau bihun untuk sajian goreng dan siram. Mie goreng ulang tahun tersedia terpisah.",
    unavailable: "Belum ada hidangan di kategori ini.", missing: "Kategori ini tidak tersedia.",
  },
  en: {
    back: "Back to home", kicker: "The Karina Alie catalogue", title: "Explore our menu.",
    intro: "Choose a category to see dishes and prices. Order on GoFood or find us on Grab Dine Out.",
    filters: { all: "All", meat: "Meat & Steaks", seafood: "Seafood & Noodles", comfort: "Rice & More" },
    search: "Search dishes or categories", reset: "Clear search", count: "dishes", categories: "categories",
    close: "Close", return: "Back to categories", loading: "Preparing dishes…", opening: "Opening menu…",
    error: "We couldn't load the menu.", retry: "Try again", empty: "No matching dishes.",
    clear: "Show all categories", fish: "Add Rp30,000 for snapper or grouper.", noodle: "Choose flat rice noodles, wheat noodles or rice vermicelli for the stir-fries and gravy dishes. Birthday noodles are a separate dish.",
    unavailable: "No dishes in this category yet.", missing: "This category is unavailable.",
  },
};

type Group = MenuGroup | "all";
const groups = ["all", "meat", "seafood", "comfort"] as const;
const icons = [LayoutGrid, Beef, Fish, Soup];
const currency = new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 });
const categoryName = (c: MenuCategory, lang: Language) => lang === "id" ? c.idName : c.enName;
const requestedCategory = () => new URLSearchParams(location.search).get("kategori");
const clean = (str: string) => str.toLowerCase().replace(/kw[eé]ti[ao][uw]?/g, "kwetiaw")
  .replace(/\bmi\b/g, "mie").replace(/[^a-z0-9]+/g, " ").trim();

function matches(name: { id: string; en: string }, words: string) {
  const names = clean(name.id + " " + name.en);
  return words.split(" ").every(word => names.includes(word));
}

function Loading({ title }: {title: string}) {
  return <div className="preparing" role="status"><Steamer size={38} /><span>{title}</span></div>;
}

function Dishes({ category, language, close, keywords }: {
  category: MenuCategory; language: Language; close: () => void; keywords: string;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const photo = useRef<HTMLImageElement>(null);
  const [ready, setReady] = useState(false);
  const t = text[language];
  const note = category.id === "fish" ? t.fish : category.id === "noodle" ? t.noodle : "";
  const hit = (name: { id: string; en: string }) => !!keywords && matches(name, keywords);
  const products = keywords
    ? [...category.products].sort((a, b) => Number(hit(b.name)) - Number(hit(a.name)))
    : category.products;
  useEffect(() => {
    const dialog = ref.current!;
    dialog.showModal();
    const previous = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    const show = () => setReady(true);
    let present = true;
    const max = setTimeout(show, 1600);
    let timer: ReturnType<typeof setTimeout>;
    const delay = matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 320;
    Promise.all([
      new Promise<void>(resolve => { timer = setTimeout(resolve, delay); }),
      photo.current?.decode?.().catch(() => undefined),
    ]).then(() => { if (present) show(); });
    return () => {
      present = false;
      clearTimeout(max);
      clearTimeout(timer);
      dialog.close();
      document.documentElement.style.overflow = previous;
    };
  }, []);
  return (
    <dialog ref={ref} className="dishes" aria-labelledby="group-title"
      onCancel={e => { e.preventDefault(); close(); }}
      onClick={e => { if (e.target === e.currentTarget) close(); }}>
      <div className="dish-panel">
        <div className="dish-photo">
          <img ref={photo} src={categoryPhoto(category)} alt="" onError={useFallback} style={{ objectPosition: category.pos + " center" }} />
        </div>
        <div className="dish-info">
          <div className="dish-top">
            <button onClick={close}><LayoutGrid size={17} />{t.return}</button>
            <button aria-label={t.close} onClick={close}><X size={21} /></button>
          </div>
          <div className="dish-scroll" tabIndex={0} role="region" aria-labelledby="group-title">
            <h2 id="group-title">{categoryName(category, language).replaceAll("/", " / ")}</h2>
            {note && <p className="menu-note">{note}</p>}
            {!ready ? <Loading title={t.loading} /> : (
              <div className="dish-list">
                {!category.products.length && <p>{t.unavailable}</p>}
                {products.map(item =>
                  <article key={item.id} className={hit(item.name) ? "matched" : ""}>
                    {item.image && <img src={item.image} alt={item.name[language]} onError={useFallback} loading="lazy" />}
                    <div>
                      <div className="price-line">
                        <h3>{item.name[language]}</h3>
                        <strong>{currency.format(item.price)}</strong>
                      </div>
                      {item.description[language] && <p>{item.description[language]}</p>}
                    </div>
                  </article>
                )}
              </div>
            )}
          </div>
          <OrderLinks language={language} />
        </div>
      </div>
    </dialog>
  );
}

function returnToRestaurant(e: MouseEvent<HTMLAnchorElement>) {
  if (e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  if (document.referrer === location.origin + "/" && history.length === 1) {
    e.preventDefault();
    window.close();
    // Some in-app browsers keep links in the current window.
    window.setTimeout(() => { if (!window.closed) location.assign("/"); }, 120);
  }
}

export default function MenuPage() {
  const prefs = useRestaurant();
  const { language } = prefs;
  const t = text[language];
  const { categories, failed, retry } = useMenu();
  const [group, setGroup] = useState<Group>("all");
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<string | null>(null);
  const openedFrom = useRef<HTMLButtonElement | null>(null);
  const start = useRef<HTMLElement>(null);
  const nav = useGlassMarker(group + language);
  const keywords = clean(query);
  const visible = categories?.filter(item => {
    if (group !== "all" && group !== item.group) return false;
    return !keywords || matches({id: item.idName, en: item.enName}, keywords)
      || (item.id === "fish" && ["kakap", "kerapu", "snapper", "grouper"].includes(keywords))
      || item.products.some(p => matches(p.name, keywords));
  });
  const current = categories?.find(item => item.id === selected);

  useEffect(() => {
    const sync = () => {
      const id = requestedCategory();
      setSelected(id);
      if (!id && openedFrom.current) openedFrom.current.focus({ preventScroll: true });
    };
    sync();
    window.addEventListener("popstate", sync);
    return () => window.removeEventListener("popstate", sync);
  }, []);

  function open(item: MenuCategory, origin: HTMLButtonElement) {
    openedFrom.current = origin;
    history.pushState({ ...history.state, kaDialog: true }, "", "/menu?kategori=" + encodeURIComponent(item.id));
    setSelected(item.id);
  }
  function close() {
    if (history.state?.kaDialog) history.back();
    else {
      history.replaceState(history.state, "", "/menu");
      setSelected(null);
    }
  }
  function filter(next: Group) {
    setGroup(next);
    if (start.current && start.current.getBoundingClientRect().top < 0)
      start.current.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
  }

  return (
    <div className="catalogue">
      <TopBar prefs={prefs}>
        <HomeLink onClick={returnToRestaurant} className="return-home"><span>{t.back}</span></HomeLink>
      </TopBar>
      <main className="menu-inner">
        <div className="catalogue-cover">
          <div>
            <p className="eyebrow">{t.kicker}</p>
            <h1>{t.title}</h1>
            <p className="catalogue-intro">{t.intro}</p>
            <OrderLinks language={language} />
          </div>
        </div>
        <section className="catalogue-body" ref={start} aria-label={t.kicker}>
          <div className="find-dish">
            <label>
              <Search size={20} aria-hidden />
              <input type="text" inputMode="search" value={query} onChange={e => setQuery(e.target.value)}
                aria-label={t.search} placeholder={t.search} />
              {query && <button aria-label={t.reset} onClick={() => setQuery("")}><X size={18} /></button>}
            </label>
            <p role="status">{visible ? visible.length + " " + (language === "en" && visible.length === 1 ? "category" : t.categories) : ""}</p>
          </div>
          {failed ? <div className="blank" role="alert"><p>{t.error}</p><button className="cta" onClick={retry}>{t.retry}</button></div>
          : !visible ? <Loading title={t.opening} />
          : !visible.length ? <div className="blank"><p>{t.empty}</p><button className="cta" onClick={() => { setQuery(""); filter("all"); }}>{t.clear}</button></div>
          : <>
            {selected && !current && <div className="missing" role="status">{t.missing} <button onClick={close}>{t.close}</button></div>}
            <div className="category-grid" key={group}>
              {visible.map((item, i) =>
                <button key={item.id} type="button" className="menu-tile" aria-haspopup="dialog"
                  onClick={e => open(item, e.currentTarget)} style={{ animationDelay: Math.min(i, 6) * 42 + "ms" }}>
                  <img src={categoryPhoto(item)} loading={i < 4 ? "eager" : "lazy"} alt=""
                    style={{ objectPosition: item.pos + " center" }} onError={useFallback} />
                  <span><strong>{categoryName(item, language).replaceAll("/", " / ")}</strong>
                    <small>{item.products.length} {language === "en" && item.products.length === 1 ? "dish" : t.count}</small>
                  </span>
                </button>
              )}
            </div>
          </>}
        </section>
      </main>
      <Credits language={language} />
      <nav ref={nav} className="glass-dock filters" aria-label={language === "id" ? "Filter kategori" : "Category filters"}>
        <i aria-hidden />
        {groups.map((name, index) => {
          const Icon = icons[index];
          return <button type="button" key={name} aria-pressed={name === group} onClick={() => filter(name)}>
            <Icon size={18} aria-hidden /><span>{t.filters[name]}</span>
          </button>;
        })}
      </nav>
      {current && <Dishes key={current.id} category={current} language={language} close={close} keywords={keywords} />}
    </div>
  );
}
