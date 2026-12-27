"use client";

import { useEffect, useRef, useState, type ComponentProps, type MouseEvent, type ReactNode } from "react";
import { Globe2, Moon, Sun } from "lucide-react";
import type { MenuCategory } from "@/lib/menu-data";

export type Language = "id" | "en";
export type Theme = "light" | "dark";

function save(key: string, value: string) {
  try { localStorage.setItem("karina-" + key, value); } catch { /* Session only */ }
}

export function useRestaurant() {
  const [language, setLanguage] = useState<Language>("id");
  const [theme, setTheme] = useState<Theme>("light");
  useEffect(() => {
    const read = () => {
      let language = document.documentElement.lang;
      let theme = document.documentElement.dataset.theme;
      try {
        language = localStorage.getItem("karina-language") || language;
        theme = localStorage.getItem("karina-theme") || theme;
      } catch { /* Read the server defaults */ }
      setLanguage(language === "en" ? "en" : "id");
      setTheme(theme === "dark" ? "dark" : "light");
      document.documentElement.lang = language;
      if (theme) document.documentElement.dataset.theme = theme;
    };
    read();
    window.addEventListener("storage", read);
    window.addEventListener("pageshow", read);
    return () => {
      window.removeEventListener("storage", read);
      window.removeEventListener("pageshow", read);
    };
  }, []);
  return {
    language, theme,
    chooseLanguage(lang: Language) {
      document.documentElement.lang = lang;
      save("language", lang);
      setLanguage(lang);
    },
    toggleTheme() {
      const next = theme === "dark" ? "light" : "dark";
      document.documentElement.dataset.theme = next;
      save("theme", next);
      setTheme(next);
    },
  };
}

// Keep the catalogue authoritative even if an admin has removed a starter dish.
export function useMenu() {
  const [categories, setCategories] = useState<MenuCategory[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [request, setRequest] = useState(0);
  useEffect(() => {
    const abort = new AbortController();
    const timeout = setTimeout(() => abort.abort(), 14000);
    let current = true;
    async function load() {
      try {
        const res = await fetch("/api/menu", { cache: "no-store", signal: abort.signal });
        if (!res.ok) throw new Error("Menu unavailable");
        const data = await res.json() as { categories: MenuCategory[] };
        if (!Array.isArray(data.categories)) throw new Error("Invalid menu");
        if (current) setCategories(data.categories);
      } catch {
        if (current) setFailed(true);
      } finally { clearTimeout(timeout); }
    }
    void load();
    return () => { current = false; clearTimeout(timeout); abort.abort(); };
  }, [request]);
  return { categories, failed, retry: () => { setFailed(false); setRequest(n => n + 1); } };
}

function homeClick(e: MouseEvent<HTMLAnchorElement>) {
  if (e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  if (window.location.pathname === "/" && !window.location.search && !window.location.hash) {
    e.preventDefault();
    history.scrollRestoration = "manual";
    window.location.reload();
  }
}

export function HomeLink(props: Omit<ComponentProps<"a">, "href">) {
  // Beranda must start a new document, including when the current route is already "/".
  // eslint-disable-next-line @next/next/no-html-link-for-pages
  return <a href="/" onClick={homeClick} {...props} />;
}

export function Emblem() {
  return <span aria-hidden="true" className="emblem" />;
}

export function Brand({ language }: { language: Language }) {
  return (
    <HomeLink className="signature" aria-label={language === "id" ? "Karina Alie • Beranda" : "Karina Alie • Home"}>
      <Emblem />
      <span>Karina Alie<small>Chinese Food</small></span>
    </HomeLink>
  );
}

export function TopBar({ prefs, overPhoto = false, children }: {
  prefs: ReturnType<typeof useRestaurant>; overPhoto?: boolean; children?: ReactNode;
}) {
  const { language, theme, chooseLanguage, toggleTheme } = prefs;
  const isID = language === "id";
  const label = theme === "dark" ? (isID ? "Gunakan tema terang" : "Use light theme") : (isID ? "Gunakan tema gelap" : "Use dark theme");
  return (
    <header className={"masthead" + (overPhoto ? " on-photo" : "")}>
      <Brand language={language} />
      {children}
      <div className="preferences">
        <div className="lang-switch" role="group" aria-label={isID ? "Bahasa" : "Language"}>
          <Globe2 size={17} aria-hidden />
          <button type="button" lang="id" aria-label="Bahasa Indonesia" aria-pressed={isID} onClick={() => chooseLanguage("id")}>ID</button>
          <span aria-hidden="true" />
          <button type="button" lang="en" aria-label="English" aria-pressed={!isID} onClick={() => chooseLanguage("en")}>EN</button>
        </div>
        <button type="button" className="mode" onClick={toggleTheme} aria-label={label} title={label}>
          {theme === "dark" ? <Sun key="sun" size={19} aria-hidden /> : <Moon key="moon" size={19} aria-hidden />}
        </button>
      </div>
    </header>
  );
}

// A simple line illustration of a bamboo steamer.
export function Steamer({ size = 24 }: { size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d="M3 14c4 3.8 22 3.8 26 0v10c-4 4.8-22 4.8-26 0zM3 19c4 4.2 22 4.2 26 0M3 14c0-1.4 1.8-2.4 4.2-3.1M29 14c0-1.4-2.2-2.5-4.5-3.1" />
    <path d="M7 14c-.1-3 2.5-4.8 5-6 1.4-.7 2-2 2.3-2.7H18c.5 1.1 1.4 2 2.6 2.7 2.6 1.4 4.5 3.1 4.4 6M11.6 13c.1-2.7 2.1-3.5 3.1-5m5.8 5c0-2.7-2.1-3.5-3.1-5M16 13v-3" />
  </svg>;
}

export function MenuLink({ children, className = "cta", category }: {
  children: ReactNode; className?: string; category?: string;
}) {
  return (
    <a className={className} href={category ? "/menu?kategori=" + encodeURIComponent(category) : "/menu"}
       target="_blank" rel="noopener">
      {children}
    </a>
  );
}

export function Credits({ language }: { language: Language }) {
  return (
    <footer className="credits">
      <Brand language={language} />
      <p>© 1992–{new Date().getFullYear()} Karina Alie</p>
      <p>Powered by <a href="https://aksapura.xyz/" target="_blank" rel="noopener noreferrer">AksaPura</a></p>
    </footer>
  );
}

export function useGlassMarker(active: string) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const nav = ref.current;
    if (!nav) return;
    const measure = () => {
      const target = nav.querySelector<HTMLElement>('[aria-current], [aria-pressed="true"]');
      if (!target) return;
      nav.style.setProperty("--tab-x", target.offsetLeft + "px");
      nav.style.setProperty("--tab-y", target.offsetTop + "px");
      nav.style.setProperty("--tab-w", target.offsetWidth + "px");
      nav.style.setProperty("--tab-h", target.offsetHeight + "px");
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(nav);
    for (const child of nav.children) if (child.tagName !== "I") observer.observe(child);
    return () => observer.disconnect();
  }, [active]);
  return ref;
}
