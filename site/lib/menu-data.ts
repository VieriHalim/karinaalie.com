export type MenuGroup = "meat" | "seafood" | "comfort";

type Bilingual = { id: string; en: string };

export type MenuProduct = {
  id: string;
  name: Bilingual;
  description: Bilingual;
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

// Printed Karina Alie menu, one entry per printed price. No inferred ingredients.
// Prices are stored as whole rupiah. Each slash-separated choice shares a price.
type Entry = [name: string, price: number, english: string];

function category(id: string, idName: string, enName: string, group: MenuGroup, rows: Entry[]): MenuCategory {
  return {
    id, idName, enName, group, image: "/food/" + id + ".webp", pos: "50%",
    products: rows.map(([name, price, english], index) => ({
      id: "ka-" + id + "-" + (index + 1), name: { id: name, en: english },
      description: { id: "", en: "" }, price,
    })),
  };
}

export const initialMenuCategories: MenuCategory[] = [
  category("rice", "Hidangan Nasi", "Rice Dishes", "comfort", [
    ["Nasi Campur", 58000, "Mixed Rice"],
    ["Nasi Hainam", 58000, "Hainanese Rice"],
    ["Nasi Hainam Singapore", 50000, "Singapore Hainanese Rice"],
    ["Nasi Goreng Seafood", 50000, "Seafood Fried Rice"],
    ["Nasi Goreng Special Komplit", 70000, "Special Fried Rice with the Works"],
    ["Nasi Goreng Chasio Siobak", 58000, "Char Siu & Roast Pork Fried Rice"],
    ["Nasi Goreng Ayam", 45000, "Chicken Fried Rice"],
    ["Nasi Goreng Udang Pete", 55000, "Prawn & Petai Fried Rice"],
    ["Nasi Goreng Nanas Seafood", 55000, "Pineapple Seafood Fried Rice"],
    ["Nasi Goreng Ikan Asin", 40000, "Salted Fish Fried Rice"],
    ["Nasi Capcai", 55000, "Rice with Capcai"],
  ]),
  category("noodle", "Kwetiaw/Mie/Bihun", "Noodles & Vermicelli", "seafood", [
    ["Kwetiaw/Mie/Bihun Goreng Seafood", 48000, "Stir-Fried Noodles with Seafood"],
    ["Kwetiaw/Mie/Bihun Goreng Ayam", 45000, "Stir-Fried Noodles with Chicken"],
    ["Kwetiaw/Mie/Bihun Goreng Chasio", 50000, "Stir-Fried Noodles with Char Siu"],
    ["Kwetiaw/Mie/Bihun Goreng Siobak", 50000, "Stir-Fried Noodles with Roast Pork"],
    ["Kwetiaw/Mie/Bihun Goreng Terasi", 50000, "Stir-Fried Noodles with Shrimp Paste"],
    ["Kwetiaw/Mie/Bihun Siram Seafood", 50000, "Noodles with Seafood Gravy"],
    ["Kwetiaw/Mie/Bihun Siram Ayam", 50000, "Noodles with Chicken Gravy"],
    ["Mie Goreng Ulang Tahun", 55000, "Stir-Fried Birthday Noodles"],
  ]),
  category("chicken", "Hidangan Ayam", "Chicken Dishes", "meat", [
    ["Ayam Goreng Binjai", 75000, "Binjai Fried Chicken"],
    ["Ayam Goreng Mentega", 75000, "Butter Fried Chicken"],
    ["Ayam Cah Jahe Kecap", 75000, "Stir-Fried Chicken with Ginger & Soy Sauce"],
    ["Ayam Cah Jamur", 75000, "Stir-Fried Chicken with Mushrooms"],
    ["Ayam Kuluyuk", 75000, "Sweet & Sour Chicken"],
    ["Ayam Cabe Ijo", 75000, "Green Chili Chicken"],
    ["Ayam Nanking", 75000, "Nanking Chicken"],
    ["Ayam Rica-rica", 75000, "Rica-Rica Chicken"],
  ]),
  category("fish", "Hidangan Ikan", "Fish Dishes", "seafood", [
    ["Ikan Tim Ala Karina", 115000, "Karina Steamed Fish"],
    ["Ikan Sambal Kecap", 110000, "Fish with Chili & Soy Sauce"],
    ["Ikan Tahu Tausi", 115000, "Fish with Tofu & Fermented Black Beans"],
    ["Ikan Telur Asin", 115000, "Salted Egg Fish"],
    ["Ikan Asam Manis", 115000, "Sweet & Sour Fish"],
    ["Ikan Cabe Ijo", 115000, "Green Chili Fish"],
    ["Ikan Angsio Tahu", 115000, "Braised Fish with Tofu"],
  ]),
  category("shrimp", "Hidangan Udang", "Prawn Dishes", "seafood", [
    ["Udang Tahu Tauco Pete", 100000, "Prawns with Tofu, Fermented Soybeans & Petai"],
    ["Udang Sambal Balado Pete", 100000, "Balado Prawns with Petai"],
    ["Udang Goreng Telur Asin", 100000, "Salted Egg Fried Prawns"],
    ["Udang Goreng Tepung", 100000, "Battered Fried Prawns"],
    ["Udang Goreng Mayonaise", 100000, "Fried Prawns with Mayonnaise"],
    ["Udang Saus Padang", 100000, "Prawns in Padang Sauce"],
  ]),
  category("squid", "Hidangan Cumi", "Squid Dishes", "seafood", [
    ["Cumi Tahu Tauco Pete", 85000, "Squid with Tofu, Fermented Soybeans & Petai"],
    ["Cumi Sambal Balado Pete", 85000, "Balado Squid with Petai"],
    ["Cumi Goreng Telur Asin", 85000, "Salted Egg Fried Squid"],
    ["Cumi Goreng Tepung", 85000, "Battered Fried Squid"],
    ["Cumi Goreng Mentega", 85000, "Butter Fried Squid"],
    ["Cumi Goreng Mayonaise", 85000, "Fried Squid with Mayonnaise"],
    ["Cumi Saus Padang", 85000, "Squid in Padang Sauce"],
  ]),
  category("pork", "Hidangan Babi", "Pork Dishes", "meat", [
    ["Babi Cah Jahe Kecap", 85000, "Stir-Fried Pork with Ginger & Soy Sauce"],
    ["Babi Rica-Rica", 85000, "Rica-Rica Pork"],
    ["Babi Cah Jamur", 85000, "Stir-Fried Pork with Mushrooms"],
    ["Babi Asam Manis/Kuluyuk", 85000, "Sweet & Sour Pork (Kuluyuk)"],
    ["Chasio/ons", 80000, "Char Siu · per 100 g"],
    ["Siobak/ons", 80000, "Roast Pork · per 100 g"],
  ]),
  category("frog", "Hidangan Kodok", "Frog Dishes", "meat", [
    ["Kodok Goreng Binjai", 85000, "Binjai Fried Frog Legs"],
    ["Kodok Goreng Mentega", 85000, "Butter Fried Frog Legs"],
    ["Kodok Goreng Tepung", 85000, "Battered Fried Frog Legs"],
    ["Kodok Jahe Kecap", 85000, "Frog Legs with Ginger & Soy Sauce"],
  ]),
  category("steak", "Aneka Bistik", "Steaks", "meat", [
    ["Bistik Ayam", 75000, "Chicken Steak"],
    ["Bistik Babi", 85000, "Pork Steak"],
    ["Bistik Ikan", 85000, "Fish Steak"],
    ["Bistik Udang", 100000, "Prawn Steak"],
  ]),
  category("vegetable", "Sayuran", "Vegetables", "comfort", [
    ["Capcay Goreng Seafood", 70000, "Stir-Fried Mixed Vegetables with Seafood"],
    ["Kangkung Terasi/Tauco", 45000, "Water Spinach with Shrimp Paste or Fermented Soybeans"],
    ["Kangkung Polos", 40000, "Plain Water Spinach"],
    ["Buncis Cah Terasi/Jamur", 65000, "Green Beans with Shrimp Paste or Mushrooms"],
    ["Buncis Cah Udang", 65000, "Stir-Fried Green Beans with Prawns"],
    ["Buncis Babi Cincang Jamur", 65000, "Green Beans with Minced Pork & Mushrooms"],
    ["Brokoli Cah Udang", 70000, "Stir-Fried Broccoli with Prawns"],
    ["Brokoli Cah Siobak", 70000, "Stir-Fried Broccoli with Roast Pork"],
    ["Brokoli Cah Jamur", 60000, "Stir-Fried Broccoli with Mushrooms"],
    ["Brokoli Cah Polos", 50000, "Plain Stir-Fried Broccoli"],
    ["Kembang Kol Cah Ayam", 65000, "Stir-Fried Cauliflower with Chicken"],
    ["Kembang Kol Cah Udang", 70000, "Stir-Fried Cauliflower with Prawns"],
    ["Kailan Cah Udang", 70000, "Stir-Fried Chinese Kale with Prawns"],
    ["Kailan Cah Siobak", 70000, "Stir-Fried Chinese Kale with Roast Pork"],
    ["Poileng/ Po Chai", 50000, "Chinese Spinach (Po Chai)"],
  ]),
  category("soup", "Aneka Kuah", "Soups", "comfort", [
    ["Kuah Sayur Asin Ikan", 85000, "Fish & Pickled Mustard Green Soup"],
    ["Kuah Sayur Asin Siobak", 80000, "Roast Pork & Pickled Mustard Green Soup"],
    ["Kuah Capcay", 70000, "Mixed Vegetable Soup"],
    ["Kuah Sapo Tahu", 75000, "Claypot Tofu Soup"],
    ["Kuah Tahu Bakso Ikan Hupio", 85000, "Tofu, Fish Ball & Fish Maw Soup"],
    ["Sup Jagung Telur Kepiting", 65000, "Corn, Egg & Crab Soup"],
    ["Bakut Teh Singapore", 85000, "Singapore Bak Kut Teh"],
    ["Bakut Teh Herbal", 85000, "Herbal Bak Kut Teh"],
  ]),
  category("porridge", "Aneka Bubur", "Congee", "comfort", [
    ["Bubur Ayam", 35000, "Chicken Congee"],
    ["Bubur Ikan", 45000, "Fish Congee"],
    ["Bubur Siobak", 45000, "Roast Pork Congee"],
  ]),
  category("other", "Lain-lainnya", "Other Dishes", "comfort", [
    ["Fu yung Hai", 75000, "Egg Foo Young"],
    ["Sapo Tahu Seafood", 75000, "Seafood Claypot Tofu"],
    ["Mun tahu", 70000, "Mun Tofu"],
    ["Angsio Tahu", 70000, "Braised Tofu"],
    ["Telur Dadar", 45000, "Omelette"],
    ["Telur Caipo", 60000, "Preserved Radish Omelette"],
  ]),
  category("drinks", "Minuman", "Drinks", "comfort", [
    ["Aqua", 8000, "Aqua Mineral Water"],
    ["Badak", 16000, "Badak"],
    ["Teh Tawar", 5000, "Plain Tea"],
    ["Es Teh Tawar", 6000, "Iced Plain Tea"],
    ["Teh Manis Hangat/Dingin", 7000, "Sweet Tea · Hot or Iced"],
    ["Liang Teh", 16000, "Liang Tea"],
    ["Teh Kembang", 16000, "Chrysanthemum Tea"],
    ["Jeruk Dingin/Panas", 20000, "Orange Juice · Iced or Hot"],
    ["Markisa", 20000, "Passion Fruit"],
    ["Kietna", 20000, "Kietna"],
  ]),
];
