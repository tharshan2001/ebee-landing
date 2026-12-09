import content from "./content.json";
import picks from "./picks.json";

// Only confirmed facts are in content.json. Anything not there is simply not shown.
const c = content as Record<string, string>;
export const text = (k: string) => c[k] ?? "";

export const CATALOGUE = "https://catalog.ebee.lk/catalog";
export const productsOver: number = picks.productsOver;
export const img = (id: string) => `/products/${id}.webp`;

export type Piece = { id: string; name: string; model?: "washer" | "fridge" | "tv" | "cookware" | "pump" | "drill" };
const P = picks.categories;
const H = picks.hero;

// Products floating in the hero scene, each with its 3D model.
export const HERO_PIECES: Piece[] = [
  { ...P.appliances, model: "washer" }, { ...P.kitchen, model: "cookware" }, { ...P.tools, model: "pump" },
  { ...H[0], model: "tv" }, { ...H[4], model: "drill" }, { ...H[1], model: "fridge" },
];

export const CATEGORIES = [
  { key: "kitchen", title: "Kitchen", text: text("group_2"), piece: P.kitchen },
  { key: "appliances", title: "Appliances", text: text("group_1"), piece: P.appliances },
  { key: "tools", title: "Tools and pumps", text: text("group_3"), piece: P.tools },
  { key: "home", title: "Furniture and household", text: text("group_4"), piece: P.home },
];

export const STEPS = [text("step1"), text("step2"), text("step3"), text("step4")];
export const WHY = [1, 2, 3, 4].map((n) => ({ title: text(`why${n}_title`), text: text(`why${n}_text`) }));
