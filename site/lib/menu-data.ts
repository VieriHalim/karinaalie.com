export type MenuGroup = "meat" | "seafood" | "comfort";

export type MenuProduct = {
  id: string;
  name: { id: string; en: string };
  description: { id: string; en: string };
  price: number;
  image?: string | null;
};

export type MenuCategory = {
  id: string;
  idName: string;
  enName: string;
  group: MenuGroup;
  image: string;
  pos: string;
  products: MenuProduct[];
};

const product = (id: string, idName: string, enName: string, price: number, idDescription: string, enDescription: string): MenuProduct => ({
  id,
  name: { id: idName, en: enName },
  description: { id: idDescription, en: enDescription },
  price,
});

export const initialMenuCategories: MenuCategory[] = [
  {
    id: "chicken", idName: "Hidangan Ayam", enName: "Chicken Dishes", group: "meat", image: "/menu-meat.png", pos: "65%",
    products: [
      product("kung-pao", "Ayam Kung Pao", "Kung Pao Chicken", 78000, "Ayam tumis lembut dengan kacang mete, cabai kering, dan saus gurih manis.", "Tender chicken wok-tossed with cashews, dried chili, and a savory-sweet glaze."),
      product("lemon-chicken", "Ayam Saus Lemon", "Lemon Chicken", 74000, "Ayam renyah dengan saus lemon segar yang ringan dan harum.", "Crisp chicken finished with a bright, fragrant lemon sauce."),
      product("canton-chicken", "Ayam Goreng Kanton", "Cantonese Crispy Chicken", 82000, "Ayam berbumbu dengan kulit garing dan daging yang tetap lembut.", "Seasoned chicken with crackling skin and tender, juicy meat."),
    ],
  },
  {
    id: "pork", idName: "Hidangan Babi", enName: "Pork Dishes", group: "meat", image: "/menu-meat.png", pos: "20%",
    products: [
      product("char-siu", "Char Siu Madu", "Honey Char Siu", 92000, "Irisan babi panggang berlapis madu dengan aroma rempah Kanton.", "Cantonese roast pork lacquered with honey and aromatic spices."),
      product("sweet-sour-pork", "Babi Asam Manis", "Sweet & Sour Pork", 88000, "Babi renyah, paprika, dan nanas dalam saus asam manis seimbang.", "Crisp pork, peppers, and pineapple in a balanced sweet-and-sour sauce."),
      product("crispy-belly", "Samcan Crispy", "Crispy Pork Belly", 96000, "Samcan panggang dengan kulit renyah dan lapisan daging yang lembut.", "Roasted pork belly with crisp skin and succulent layers."),
    ],
  },
  {
    id: "dim-sum", idName: "Dim Sum", enName: "Dim Sum", group: "meat", image: "/menu-meat.png", pos: "85%",
    products: [
      product("hargow", "Hakau Udang", "Har Gow", 48000, "Pangsit kukus berkulit tipis dengan isian udang segar.", "Delicate steamed dumplings filled with fresh, succulent prawns."),
      product("siumai", "Siomay Kepiting", "Crab Siu Mai", 52000, "Siomay kukus berisi udang, kepiting, dan bumbu lembut.", "Steamed siu mai with prawn, crab, and gentle seasoning."),
      product("xiaolongbao", "Xiao Long Bao", "Xiao Long Bao", 56000, "Pangsit kukus berisi daging dan kaldu hangat yang kaya rasa.", "Steamed soup dumplings filled with savory pork and rich broth."),
    ],
  },
  {
    id: "roast", idName: "Pilihan Panggang", enName: "Roast Selection", group: "meat", image: "/menu-meat.png", pos: "45%",
    products: [
      product("roast-duck", "Bebek Panggang", "Cantonese Roast Duck", 168000, "Bebek panggang berkulit mengilap, disajikan dengan saus plum.", "Lacquered Cantonese roast duck served with fragrant plum sauce."),
      product("honey-roast", "Ayam Panggang Madu", "Honey Roast Chicken", 118000, "Ayam panggang berlapis madu dengan aroma jahe dan bawang.", "Honey-glazed roast chicken scented with ginger and scallion."),
      product("roast-combo", "Kombinasi Panggang", "Roast Combination", 188000, "Pilihan bebek, char siu, dan samcan untuk dinikmati bersama.", "A generous sharing selection of duck, char siu, and pork belly."),
    ],
  },
  {
    id: "porridge", idName: "Hidangan Bubur", enName: "Porridge Dishes", group: "comfort", image: "/menu-vegetable.png", pos: "75%",
    products: [
      product("chicken-congee", "Bubur Ayam Pitan", "Chicken & Century Egg Congee", 48000, "Bubur lembut dengan ayam, telur pitan, jahe, dan daun bawang.", "Silky congee with chicken, century egg, ginger, and scallion."),
      product("seafood-congee", "Bubur Seafood", "Seafood Congee", 58000, "Bubur hangat dengan udang, ikan, dan cumi segar.", "Comforting rice porridge with prawn, fish, and tender squid."),
      product("fish-congee", "Bubur Ikan", "Sliced Fish Congee", 52000, "Bubur gurih dengan irisan ikan, jahe muda, dan minyak wijen.", "Savory congee with sliced fish, young ginger, and sesame oil."),
    ],
  },
  {
    id: "squid", idName: "Hidangan Cumi", enName: "Squid Dishes", group: "seafood", image: "/menu-seafood.png", pos: "15%",
    products: [
      product("salt-pepper-squid", "Cumi Garam Cabai", "Salt & Pepper Squid", 82000, "Cumi renyah dengan bawang putih, cabai, dan garam rempah.", "Crisp squid tossed with garlic, chili, and aromatic seasoned salt."),
      product("xo-squid", "Cumi Saus XO", "Squid in XO Sauce", 88000, "Cumi lembut ditumis dengan saus XO yang kaya dan harum.", "Tender squid wok-tossed in a deeply aromatic XO sauce."),
      product("crispy-squid", "Cumi Goreng Tepung", "Crispy Fried Squid", 76000, "Cumi berbalut tepung tipis, garing di luar dan lembut di dalam.", "Lightly battered squid, crisp outside and tender within."),
    ],
  },
  {
    id: "noodle", idName: "Hidangan Mi", enName: "Noodle Dishes", group: "seafood", image: "/menu-seafood.png", pos: "80%",
    products: [
      product("birthday-noodle", "Mi Ulang Tahun", "Longevity Noodles", 72000, "Mi panjang tumis dengan ayam, udang, sayuran, dan telur puyuh.", "Long noodles with chicken, prawn, vegetables, and quail egg."),
      product("seafood-noodle", "Mi Goreng Seafood", "Seafood Fried Noodles", 78000, "Mi wok hei dengan udang, cumi, ikan, dan sayuran segar.", "Wok-charred noodles with prawn, squid, fish, and vegetables."),
      product("beef-gravy-noodle", "Mi Siram Sapi", "Beef Gravy Noodles", 82000, "Mi renyah disiram irisan sapi dan saus gurih kental.", "Crisp noodles topped with sliced beef and a savory silky gravy."),
    ],
  },
  {
    id: "rice", idName: "Hidangan Nasi", enName: "Rice Dishes", group: "comfort", image: "/menu-vegetable.png", pos: "55%",
    products: [
      product("yangzhou-rice", "Nasi Goreng Yangzhou", "Yangzhou Fried Rice", 68000, "Nasi goreng klasik dengan udang, char siu, telur, dan kacang polong.", "Classic fried rice with prawn, char siu, egg, and green peas."),
      product("hainan-rice", "Nasi Hainan Ayam", "Hainanese Chicken Rice", 72000, "Nasi harum dengan ayam rebus lembut dan tiga saus pendamping.", "Fragrant rice with poached chicken and three traditional sauces."),
      product("seafood-rice", "Nasi Siram Seafood", "Seafood Gravy Rice", 78000, "Nasi hangat dengan udang, ikan, cumi, dan saus gurih.", "Steamed rice topped with prawn, fish, squid, and savory gravy."),
    ],
  },
  {
    id: "fish", idName: "Hidangan Ikan", enName: "Fish Dishes", group: "seafood", image: "/menu-seafood.png", pos: "45%",
    products: [
      product("hk-steamed-fish", "Ikan Tim Hong Kong", "Hong Kong Steamed Fish", 138000, "Ikan segar dikukus dengan jahe, daun bawang, dan kecap aromatik.", "Fresh fish steamed with ginger, scallion, and aromatic soy."),
      product("sweet-sour-fish", "Ikan Asam Manis", "Sweet & Sour Fish", 128000, "Ikan renyah dengan paprika, nanas, dan saus asam manis.", "Crisp fish with peppers, pineapple, and sweet-and-sour sauce."),
      product("tauco-fish", "Ikan Saus Tauco", "Fish in Fermented Bean Sauce", 132000, "Ikan dimasak dengan tauco, jahe, dan paprika yang harum.", "Fish cooked with fermented bean, ginger, and fragrant peppers."),
    ],
  },
  {
    id: "soup", idName: "Hidangan Sup", enName: "Soup Dishes", group: "comfort", image: "/menu-vegetable.png", pos: "35%",
    products: [
      product("asparagus-soup", "Sup Asparagus Kepiting", "Crab Asparagus Soup", 68000, "Sup lembut dengan daging kepiting dan asparagus muda.", "Silky soup with sweet crab meat and tender asparagus."),
      product("wonton-soup", "Sup Wonton", "Wonton Soup", 58000, "Wonton udang dalam kaldu bening yang ringan dan aromatik.", "Prawn wontons in a clear, light, and aromatic broth."),
      product("corn-soup", "Sup Jagung Ayam", "Chicken Corn Soup", 52000, "Sup jagung manis dengan ayam cincang dan putih telur.", "Sweet corn soup with minced chicken and ribbons of egg white."),
    ],
  },
  {
    id: "vegetable", idName: "Hidangan Sayur", enName: "Vegetable Dishes", group: "comfort", image: "/menu-vegetable.png", pos: "15%",
    products: [
      product("garlic-kailan", "Kailan Bawang Putih", "Garlic Chinese Kale", 58000, "Kailan segar ditumis cepat dengan bawang putih harum.", "Fresh Chinese kale quickly wok-tossed with fragrant garlic."),
      product("cap-cay", "Cap Cay Seafood", "Seafood Mixed Vegetables", 68000, "Sayuran warna-warni dengan udang, cumi, dan saus ringan.", "Colorful vegetables with prawn, squid, and a delicate sauce."),
      product("mapo-tofu", "Mapo Tofu", "Mapo Tofu", 62000, "Tahu sutra dalam saus pedas gurih dengan lada Sichuan.", "Silken tofu in a savory chili sauce with Sichuan pepper."),
    ],
  },
  {
    id: "drinks", idName: "Minuman", enName: "Drinks", group: "comfort", image: "/menu-vegetable.png", pos: "5%",
    products: [
      product("chinese-tea", "Chinese Tea Pot", "Chinese Tea Pot", 28000, "Teh Tionghoa pilihan yang diseduh hangat untuk dinikmati bersama.", "A selected Chinese tea, warmly brewed for the table."),
      product("lychee-tea", "Lychee Iced Tea", "Lychee Iced Tea", 32000, "Teh dingin dengan leci harum dan rasa manis yang ringan.", "Chilled tea with fragrant lychee and a light sweetness."),
      product("plum-juice", "Jus Plum", "Chilled Plum Juice", 34000, "Minuman plum dingin dengan rasa manis-asam yang menyegarkan.", "A refreshing chilled plum drink with a bright sweet-tart finish."),
    ],
  },
  {
    id: "other", idName: "Hidangan Lainnya", enName: "Other Dishes", group: "comfort", image: "/karina-alie-hero.png", pos: "70%",
    products: [
      product("hotplate-tofu", "Tahu Seafood Hot Plate", "Seafood Tofu Hot Plate", 78000, "Tahu telur, udang, cumi, dan sayuran di atas hot plate.", "Egg tofu, prawn, squid, and vegetables served sizzling."),
      product("fu-yung-hai", "Telur Fu Yung", "Fu Yung Omelette", 64000, "Telur dadar tebal berisi sayuran dan daging dengan saus klasik.", "A generous omelette with vegetables and meat in classic sauce."),
      product("tofu-roll", "Lumpia Kulit Tahu", "Crispy Bean Curd Roll", 58000, "Kulit tahu renyah berisi udang, ayam, dan sayuran.", "Crisp bean curd rolls filled with prawn, chicken, and vegetables."),
    ],
  },
];
