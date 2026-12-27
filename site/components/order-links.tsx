import { ShoppingBag, Utensils } from "lucide-react";
import type { Language } from "./restaurant";

const goFood = "https://gofood.co.id/jakarta/restaurant/resto-karina-alie-bandengan-utara-4858a575-4ed6-44f9-8506-11870fe65afe";
const grab = "https://dineout.grab.com/id/id/restaurants/karina-alie-chinese-food-pejagalan--6-C3KTGJ4BMBVBJE";

export function OrderLinks({ language }: { language: Language }) {
  const id = language === "id";
  return (
    <div className="order-links" role="group" aria-label={id ? "Pesan atau makan di tempat" : "Order or dine in"}>
      <a className="gofood" href={goFood} target="_blank" rel="noopener noreferrer"
         aria-label={id ? "Pesan di GoFood (tab baru)" : "Order on GoFood (new tab)"}>
        <ShoppingBag size={17} aria-hidden />GoFood
      </a>
      <a className="grab" href={grab} target="_blank" rel="noopener noreferrer"
         aria-label={id ? "Lihat di Grab Dine Out (tab baru)" : "View on Grab Dine Out (new tab)"}>
        <Utensils size={17} aria-hidden />Grab Dine Out
      </a>
    </div>
  );
}
