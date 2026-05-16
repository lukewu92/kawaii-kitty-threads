export type Category = {
  id: string;
  name: string;
  blurb: string;
  count: number;
  num: string;
};

export type Product = {
  id: string;
  cat: string;
  name: string;
  price: number;
  colors: string[];
  sizes: string[];
  tag?: string;
  garment: GarmentKind;
};

export type Template = {
  id: string;
  name: string;
  vibe: string;
  color: string;
  art: TemplateArtKind;
  garment: GarmentKind;
};

export type Review = { stars: number; text: string; author: string };

export type GarmentKind =
  | "tee"
  | "long"
  | "hood"
  | "cap"
  | "tote"
  | "mug"
  | "sticker"
  | "poster"
  | "case";

export type TemplateArtKind =
  | "delivery"
  | "garage"
  | "sunset"
  | "cat"
  | "numeric"
  | "gift"
  | "diner"
  | "stamp";

export const CATEGORIES: Category[] = [
  { id: "tees",     name: "T-Shirts",   blurb: "Heavyweight ringspun",        count: 64, num: "01" },
  { id: "hoodies",  name: "Hoodies",    blurb: "Brushed fleece, dropped",     count: 42, num: "02" },
  { id: "caps",     name: "Caps & Hats",blurb: "6-panel, dad & trucker",      count: 28, num: "03" },
  { id: "totes",    name: "Tote Bags",  blurb: "12oz natural canvas",         count: 19, num: "04" },
  { id: "mugs",     name: "Drinkware",  blurb: "Ceramic + enamel",            count: 22, num: "05" },
  { id: "stickers", name: "Stickers",   blurb: "Die-cut, glossy",             count: 38, num: "06" },
  { id: "posters",  name: "Posters",    blurb: "Risograph, A2 / A3",          count: 17, num: "07" },
  { id: "cases",    name: "Phone Cases",blurb: "Soft-touch silicone",         count: 14, num: "08" },
];

export const PRODUCTS: Product[] = [
  { id: "p01", cat: "tees",     name: "Boxy Heavyweight Tee",    price: 38, colors: ["#F2EBDC", "#1F1B16", "#A53B2E", "#3B5A3F"], sizes: ["XS","S","M","L","XL","2XL"], tag: "BESTSELLER", garment: "tee" },
  { id: "p02", cat: "tees",     name: "Vintage Wash Tee",        price: 42, colors: ["#C9B998", "#3F3528", "#1F1B16"], sizes: ["S","M","L","XL"], tag: "NEW", garment: "tee" },
  { id: "p03", cat: "tees",     name: "Long Sleeve Crew",        price: 48, colors: ["#1F1B16", "#F2EBDC"], sizes: ["S","M","L","XL"], garment: "long" },
  { id: "p04", cat: "hoodies",  name: "Cropped Pullover Hoodie", price: 78, colors: ["#1F1B16", "#5A4A35", "#7A8B5F"], sizes: ["S","M","L","XL"], tag: "RESTOCK", garment: "hood" },
  { id: "p05", cat: "hoodies",  name: "Zip Workshop Hoodie",     price: 92, colors: ["#3F3528", "#1F1B16", "#A53B2E"], sizes: ["S","M","L","XL","2XL"], garment: "hood" },
  { id: "p06", cat: "caps",     name: "Trucker Mesh Cap",        price: 32, colors: ["#1F1B16", "#A53B2E", "#3B5A3F"], sizes: ["ONE SIZE"], garment: "cap" },
  { id: "p07", cat: "caps",     name: "Unstructured Dad Hat",    price: 28, colors: ["#F2EBDC", "#3F3528", "#5A6F8B"], sizes: ["ONE SIZE"], tag: "NEW", garment: "cap" },
  { id: "p08", cat: "totes",    name: "Heavyweight Canvas Tote", price: 24, colors: ["#E8DEC6", "#1F1B16"], sizes: ["STD"], garment: "tote" },
  { id: "p09", cat: "totes",    name: "Mini Errand Tote",        price: 18, colors: ["#E8DEC6", "#A53B2E", "#1F1B16"], sizes: ["MINI"], garment: "tote" },
  { id: "p10", cat: "mugs",     name: "Diner Ceramic Mug",       price: 16, colors: ["#F2EBDC", "#1F1B16", "#A53B2E"], sizes: ["12 OZ"], tag: "GIFT", garment: "mug" },
  { id: "p11", cat: "mugs",     name: "Campfire Enamel Mug",     price: 22, colors: ["#F2EBDC", "#3B5A3F"], sizes: ["10 OZ"], garment: "mug" },
  { id: "p12", cat: "stickers", name: "Die-Cut Sticker Pack",    price: 8,  colors: ["#FFFFFF"], sizes: ["PACK OF 4"], tag: "FROM $8", garment: "sticker" },
  { id: "p13", cat: "stickers", name: "Holographic Sticker",     price: 6,  colors: ["#E8DEC6"], sizes: ["3 IN"], garment: "sticker" },
  { id: "p14", cat: "posters",  name: "Risograph Print A2",      price: 34, colors: ["#F2EBDC"], sizes: ["A2", "A3"], tag: "RISO", garment: "poster" },
  { id: "p15", cat: "posters",  name: "Half-Tone Show Poster",   price: 28, colors: ["#F2EBDC"], sizes: ["A3"], garment: "poster" },
  { id: "p16", cat: "cases",    name: "Soft-Touch Phone Case",   price: 26, colors: ["#1F1B16", "#F2EBDC", "#A53B2E"], sizes: ["iPhone 15", "iPhone 14", "Pixel 8"], garment: "case" },
];

export const TEMPLATES: Template[] = [
  { id: "t01", name: "Local Delivery",     vibe: "Service crew", color: "#A53B2E", art: "delivery", garment: "tee" },
  { id: "t02", name: "Garage Sale",        vibe: "Type only",    color: "#1F1B16", art: "garage",   garment: "tee" },
  { id: "t03", name: "Sunset Loop",        vibe: "Riso poster",  color: "#FF7A2E", art: "sunset",   garment: "poster" },
  { id: "t04", name: "Mascot Cat",         vibe: "Hand-drawn",   color: "#3B5A3F", art: "cat",      garment: "tee" },
  { id: "t05", name: "Workshop No. 7",     vibe: "Numeric",      color: "#1F1B16", art: "numeric",  garment: "hood" },
  { id: "t06", name: "Best Mom Mug",       vibe: "Gift",         color: "#A53B2E", art: "gift",     garment: "mug" },
  { id: "t07", name: "Open Late",          vibe: "Diner",        color: "#FF7A2E", art: "diner",    garment: "tee" },
  { id: "t08", name: "Stamp Pack",         vibe: "Sticker pack", color: "#1F1B16", art: "stamp",    garment: "sticker" },
];

export const REVIEWS: Review[] = [
  { stars: 5, text: "Print is heavy, the cotton has weight to it. Reorder incoming.",        author: "Maya R. — Brooklyn" },
  { stars: 5, text: "Made 40 hoodies for the team. Showed up early, screen printing crisp.", author: "Devin S. — Portland" },
  { stars: 5, text: "Customizer is a vibe. I dropped my logo and was checked out in 3 min.", author: "Priya K. — Toronto" },
];

// Cart / customizer shared types
export type Layer =
  | TextLayer
  | ImageLayer
  | ShapeLayer;

export type BaseLayer = {
  id: string;
  name: string;
  x: number;
  y: number;
  scale: number;
  rot?: number;
  visible: boolean;
  locked: boolean;
};

export type TextLayer = BaseLayer & {
  type: "text";
  text: string;
  font: string;
  size: number;
  color: string;
  stamp?: string;
};

export type ImageLayer = BaseLayer & {
  type: "image";
  src: string;
};

export type ShapeLayer = BaseLayer & {
  type: "shape";
  shape: string;
  color: string;
};

export type ViewKey = "front" | "back" | "sleeve";

export type CartItem = {
  product: Product;
  color: string;
  size: string;
  qty: number;
  custom?: boolean;
  design?: Layer[];
};
