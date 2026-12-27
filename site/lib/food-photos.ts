import type { MenuCategory } from "./menu-data";

const starterPhotos: Record<string, string> = {
  chicken: "/menu-meat.png", pork: "/menu-meat.png", "dim-sum": "/menu-meat.png", roast: "/menu-meat.png",
  porridge: "/menu-vegetable.png", squid: "/menu-seafood.png", noodle: "/menu-seafood.png",
  rice: "/menu-vegetable.png", fish: "/menu-seafood.png", soup: "/menu-vegetable.png",
  vegetable: "/menu-vegetable.png", drinks: "/menu-vegetable.png", other: "/karina-alie-hero.png",
};

// Only replace the original shared stock photos. Uploaded images retain priority.
export function categoryPhoto(c: Pick<MenuCategory, "id" | "image">) {
  return starterPhotos[c.id] === c.image ? "/food/" + c.id + ".webp" : c.image || "/feast.webp";
}

export function useFallback(event: React.SyntheticEvent<HTMLImageElement>) {
  const image = event.currentTarget;
  if (!image.src.endsWith("/feast.webp")) image.src = "/feast.webp";
}
