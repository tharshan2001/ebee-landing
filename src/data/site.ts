import content from "./content.json";

// Only confirmed facts go in content.json. All page wording outside the section headings lives there.
export default content;

export const SHOP = "https://buy.ebee.lk/";

export type Category = "kitchen" | "appliances" | "tools" | "furniture";
export const CATEGORIES: { key: Category; label: string }[] = [
  { key: "kitchen", label: "Kitchen" },
  { key: "appliances", label: "Appliances" },
  { key: "tools", label: "Tools and pumps" },
  { key: "furniture", label: "Furniture" },
];

// Products from the shop, by their shop id. Prices are not kept here: the page reads them from the shop.
// `tint` is the photo's own background colour, so it fills the card without a visible edge.
export type Product = { id: string; name: string; category: Category; tint?: string; cover?: boolean };
export const PRODUCTS: Product[] = [
  { id: "8499382e-8ecf-43a3-b43e-39d929bd386e", name: "6-piece copper base cookware set", category: "kitchen" },
  { id: "7fb83559-37a4-416f-a18d-87f6bd13b3ac", name: "Stainless steel hot pot, 2500ml", category: "kitchen" },
  { id: "27fc77ef-3a97-47c2-83f8-5b5173ba95e1", name: "Innovex 7kg fully automatic washing machine", category: "appliances", tint: "#F7F7F7" },
  { id: "0efc6749-935e-4689-8a12-0adf000fd884", name: "Double burner glass gas stove", category: "appliances" },
  { id: "1febe0e5-f424-4483-867e-a436e83b5a23", name: "1-inch 1HP water pump", category: "tools", tint: "#F3F3F5" },
  { id: "005aeacf-df38-43b6-b75c-e08114728769", name: "Garden hose, 3/4 inch, 100 feet", category: "tools" },
  { id: "f959a202-987c-492a-99a2-0931e20c0ab8", name: "Heavy 3+2+1 sofa set", category: "furniture", cover: true },
  { id: "90109898-4cc3-4135-a3f7-3d3f2d132088", name: "Almirah with dressing table", category: "furniture" },
];

// The pin on the shop's Google Maps listing.
const PIN = "8.7499039,80.5113349";
export const MAP = {
  embed: `https://www.google.com/maps?q=${PIN}&z=16&output=embed`,
  directions: `https://www.google.com/maps/dir/?api=1&destination=${PIN}`,
};
export const tel = (number: string) => `tel:+94${number.replace(/\D/g, "").slice(1)}`;
