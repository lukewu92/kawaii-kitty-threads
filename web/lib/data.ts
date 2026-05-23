export type Category = {
  id: string;
  name: string;
  blurb: string;
  sort_order: number;
  // derived in the query layer:
  count: number;   // products in this category
  num: string;     // zero-padded display index ("01"/"02"…) from sort_order
};

export type Product = {
  id: string;
  name: string;
  price: number;
  colors: string[];
  sizes: string[];
  tag?: string;
  garment: GarmentKind;
  // M:N → categories the product belongs to (first entry is the primary)
  categories: string[];        // category ids
  primary_category: string;    // id of the primary category (badge / breadcrumb)
};

export type Template = {
  id: string;
  name: string;
  vibe: string;
  color: string;
  art: TemplateArtKind;       // kept temporarily for the card preview render
  target_view: string;        // which view the template lands on (e.g. 'front')
  layers: Layer[];            // editable layer data — source of truth
};

export type Review = { stars: number; text: string; author: string };

export type PrintSizeTier = {
  id: number;
  method: string;
  label: string;
  max_w_cm: number;
  max_h_cm: number;
  price_cents: number;
  sort_order: number;
};

export const PRINT_SIZE_TIERS: PrintSizeTier[] = [
  { id: 1, method: "dtf", label: "10×10", max_w_cm: 10,   max_h_cm: 10,   price_cents:  800, sort_order: 1 },
  { id: 2, method: "dtf", label: "15×15", max_w_cm: 15,   max_h_cm: 15,   price_cents: 1200, sort_order: 2 },
  { id: 3, method: "dtf", label: "20×20", max_w_cm: 20,   max_h_cm: 20,   price_cents: 1600, sort_order: 3 },
  { id: 4, method: "dtf", label: "A4",    max_w_cm: 21,   max_h_cm: 29.7, price_cents: 2000, sort_order: 4 },
  { id: 5, method: "dtf", label: "A3",    max_w_cm: 29.7, max_h_cm: 42,   price_cents: 2800, sort_order: 5 },
];

export type GarmentView = {
  garment_id: string;
  view_key: string;
  label: string;
  sort_order: number;
  print_top_pct: number;     // top edge of print area, % of canvas height
  print_width_pct: number;   // width of print area, % of canvas width (square aspect for now)
  print_width_cm: number;    // real-world max printable width
  print_height_cm: number;   // real-world max printable height
};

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

// Static fallback. Real values come from Supabase via useCategories/useProducts.
// `count` and `num` here are pre-baked for the offline case; the query layer
// recomputes them from the live data.
export const CATEGORIES: Category[] = [
  { id: "tees",     name: "T-Shirts",   blurb: "Heavyweight ringspun",   sort_order: 1, count: 3, num: "01" },
  { id: "hoodies",  name: "Hoodies",    blurb: "Brushed fleece, dropped",sort_order: 2, count: 2, num: "02" },
  { id: "caps",     name: "Caps & Hats",blurb: "6-panel, dad & trucker", sort_order: 3, count: 2, num: "03" },
  { id: "totes",    name: "Tote Bags",  blurb: "12oz natural canvas",    sort_order: 4, count: 2, num: "04" },
  { id: "mugs",     name: "Drinkware",  blurb: "Ceramic + enamel",       sort_order: 5, count: 2, num: "05" },
  { id: "stickers", name: "Stickers",   blurb: "Die-cut, glossy",        sort_order: 6, count: 2, num: "06" },
  { id: "posters",  name: "Posters",    blurb: "Risograph, A2 / A3",     sort_order: 7, count: 2, num: "07" },
  { id: "cases",    name: "Phone Cases",blurb: "Soft-touch silicone",    sort_order: 8, count: 1, num: "08" },
];

function p(id: string, cat: string, rest: Omit<Product, "id" | "categories" | "primary_category">): Product {
  return { id, categories: [cat], primary_category: cat, ...rest };
}

export const PRODUCTS: Product[] = [
  p("p01","tees",    { name: "Boxy Heavyweight Tee",    price: 38, colors: ["#F2EBDC","#1F1B16","#A53B2E","#3B5A3F"], sizes: ["XS","S","M","L","XL","2XL"], tag: "BESTSELLER", garment: "tee" }),
  p("p02","tees",    { name: "Vintage Wash Tee",        price: 42, colors: ["#C9B998","#3F3528","#1F1B16"],           sizes: ["S","M","L","XL"], tag: "NEW", garment: "tee" }),
  p("p03","tees",    { name: "Long Sleeve Crew",        price: 48, colors: ["#1F1B16","#F2EBDC"],                     sizes: ["S","M","L","XL"], garment: "long" }),
  p("p04","hoodies", { name: "Cropped Pullover Hoodie", price: 78, colors: ["#1F1B16","#5A4A35","#7A8B5F"],           sizes: ["S","M","L","XL"], tag: "RESTOCK", garment: "hood" }),
  p("p05","hoodies", { name: "Zip Workshop Hoodie",     price: 92, colors: ["#3F3528","#1F1B16","#A53B2E"],           sizes: ["S","M","L","XL","2XL"], garment: "hood" }),
  p("p06","caps",    { name: "Trucker Mesh Cap",        price: 32, colors: ["#1F1B16","#A53B2E","#3B5A3F"],           sizes: ["ONE SIZE"], garment: "cap" }),
  p("p07","caps",    { name: "Unstructured Dad Hat",    price: 28, colors: ["#F2EBDC","#3F3528","#5A6F8B"],           sizes: ["ONE SIZE"], tag: "NEW", garment: "cap" }),
  p("p08","totes",   { name: "Heavyweight Canvas Tote", price: 24, colors: ["#E8DEC6","#1F1B16"],                     sizes: ["STD"], garment: "tote" }),
  p("p09","totes",   { name: "Mini Errand Tote",        price: 18, colors: ["#E8DEC6","#A53B2E","#1F1B16"],           sizes: ["MINI"], garment: "tote" }),
  p("p10","mugs",    { name: "Diner Ceramic Mug",       price: 16, colors: ["#F2EBDC","#1F1B16","#A53B2E"],           sizes: ["12 OZ"], tag: "GIFT", garment: "mug" }),
  p("p11","mugs",    { name: "Campfire Enamel Mug",     price: 22, colors: ["#F2EBDC","#3B5A3F"],                     sizes: ["10 OZ"], garment: "mug" }),
  p("p12","stickers",{ name: "Die-Cut Sticker Pack",    price: 8,  colors: ["#FFFFFF"],                               sizes: ["PACK OF 4"], tag: "FROM $8", garment: "sticker" }),
  p("p13","stickers",{ name: "Holographic Sticker",     price: 6,  colors: ["#E8DEC6"],                               sizes: ["3 IN"], garment: "sticker" }),
  p("p14","posters", { name: "Risograph Print A2",      price: 34, colors: ["#F2EBDC"],                               sizes: ["A2","A3"], tag: "RISO", garment: "poster" }),
  p("p15","posters", { name: "Half-Tone Show Poster",   price: 28, colors: ["#F2EBDC"],                               sizes: ["A3"], garment: "poster" }),
  p("p16","cases",   { name: "Soft-Touch Phone Case",   price: 26, colors: ["#1F1B16","#F2EBDC","#A53B2E"],           sizes: ["iPhone 15","iPhone 14","Pixel 8"], garment: "case" }),
];

// Static fallback. Mirrors the seeded Supabase rows so the card previews
// render correctly even before the live fetch resolves. Layer coords/sizes
// are fractions of the print area edge.
//
// SCALE bumps the original mockup px values (designed against a tight 400 px
// reference) so they fill the customizer's relatively larger print area
// boldly — matching the visual weight of the original hand-drawn TemplateArt.
const REF = 400;
const SCALE = 1.5;
const F = (px: number) => (px / REF) * SCALE;

const t = (
  id: string, name: string, vibe: string, color: string,
  art: TemplateArtKind, layers: Layer[],
): Template => ({ id, name, vibe, color, art, target_view: "front", layers });

export const TEMPLATES: Template[] = [
  t("t01", "Local Delivery", "Service crew", "#A53B2E", "delivery", [
    { id: "lt1", type: "text", name: "LOCAL",    text: "LOCAL",             font: "anton", size: F(52), color: "#A53B2E", x: 0, y: F(-50), rot: -3, scale: 1, visible: true, locked: false },
    { id: "lt2", type: "text", name: "DELIVERY", text: "DELIVERY",          font: "anton", size: F(72), color: "#A53B2E", x: 0, y: F( 10), rot: -3, scale: 1, visible: true, locked: false },
    { id: "lt3", type: "text", name: "EST 2024", text: "EST. 2024 / NO. 7", font: "mono",  size: F(11), color: "#1F1B16", x: 0, y: F( 64), rot:  0, scale: 1, visible: true, locked: false },
  ]),
  t("t02", "Garage Sale", "Type only", "#1F1B16", "garage", [
    { id: "lt1", type: "text", name: "GARAGE", text: "GARAGE", font: "bungee", size: F(42), color: "#1F1B16", x: 0, y: F(-30), rot: 2, scale: 1, visible: true, locked: false },
    { id: "lt2", type: "text", name: "SALE",   text: "SALE",   font: "bungee", size: F(64), color: "#A53B2E", x: 0, y: F( 30), rot: 2, scale: 1, visible: true, locked: false },
  ]),
  t("t03", "Sunset Loop", "Riso poster", "#FF7A2E", "sunset", [
    { id: "lt1", type: "shape", name: "Sun",         shape: "circle", color: "#FF7A2E", x: 0, y: F(-20), scale: 1.8, visible: true, locked: false },
    { id: "lt2", type: "text",  name: "SUNSET LOOP", text: "SUNSET LOOP", font: "anton", size: F(32), color: "#1F1B16", x: 0, y: F(40), rot: 0, scale: 1, visible: true, locked: false },
  ]),
  t("t04", "Mascot Cat", "Hand-drawn", "#3B5A3F", "cat", [
    { id: "lt1", type: "image", name: "Cat",      src: "/assets/brand-logo.png",                                       x: 0, y: F(-28), scale: 0.9, rot: 0, visible: true, locked: false },
    { id: "lt2", type: "text",  name: "CAT CLUB", text: "CAT CLUB", font: "anton", size: F(32), color: "#3B5A3F",      x: 0, y: F( 60), rot: 0, scale: 1, visible: true, locked: false },
  ]),
  t("t05", "Workshop No. 7", "Numeric", "#1F1B16", "numeric", [
    { id: "lt1", type: "text", name: "WORKSHOP", text: "WORKSHOP",  font: "mono",  size: F(13),  color: "#1F1B16", x: 0, y: F(-60), rot: 0, scale: 1, visible: true, locked: false },
    { id: "lt2", type: "text", name: "07",       text: "07",        font: "anton", size: F(110), color: "#A53B2E", x: 0, y: F(  4), rot: 0, scale: 1, visible: true, locked: false },
    { id: "lt3", type: "text", name: "EST 2024", text: "/ EST 2024",font: "mono",  size: F(12),  color: "#1F1B16", x: 0, y: F( 64), rot: 0, scale: 1, visible: true, locked: false },
  ]),
  t("t06", "Best Mom Mug", "Gift", "#A53B2E", "gift", [
    { id: "lt1", type: "text",  name: "WORLD'S",  text: "WORLD'S",  font: "mono",  size: F(14), color: "#1F1B16", x: 0, y: F(-50), rot: 0, scale: 1,   visible: true, locked: false },
    { id: "lt2", type: "text",  name: "BEST MOM", text: "BEST MOM", font: "anton", size: F(40), color: "#1F1B16", x: 0, y: F(-10), rot: 0, scale: 1,   visible: true, locked: false },
    { id: "lt3", type: "shape", name: "Star",     shape: "star",                                  color: "#A53B2E", x: 0, y: F( 50),         scale: 1.4, visible: true, locked: false },
  ]),
  t("t07", "Open Late", "Diner", "#FF7A2E", "diner", [
    { id: "lt1", type: "text", name: "— OPEN —",      text: "— OPEN —",      font: "mono",  size: F(14), color: "#1F1B16", x: 0, y: F(-50), rot: 0, scale: 1, visible: true, locked: false },
    { id: "lt2", type: "text", name: "LATE",          text: "LATE",          font: "anton", size: F(78), color: "#A53B2E", x: 0, y: F(  4), rot: 0, scale: 1, visible: true, locked: false },
    { id: "lt3", type: "text", name: "24 HRS / DINER",text: "24 HRS / DINER",font: "mono",  size: F(12), color: "#1F1B16", x: 0, y: F( 60), rot: 0, scale: 1, visible: true, locked: false },
  ]),
  t("t08", "Stamp Pack", "Sticker pack", "#1F1B16", "stamp", [
    { id: "lt1", type: "text", name: "NO. 7",    text: "NO. 7",    font: "anton", size: F(24), color: "#1F1B16", x: F(-40), y: F(-30), rot: -6, scale: 1, visible: true, locked: false },
    { id: "lt2", type: "text", name: "★",        text: "★",        font: "anton", size: F(36), color: "#A53B2E", x: F( 40), y: F(-30), rot:  4, scale: 1, visible: true, locked: false },
    { id: "lt3", type: "text", name: "APPROVED", text: "APPROVED", font: "mono",  size: F(14), color: "#A53B2E", x: 0,      y: F( 40), rot: -3, scale: 1, visible: true, locked: false },
  ]),
];

export const REVIEWS: Review[] = [
  { stars: 5, text: "Print is heavy, the cotton has weight to it. Reorder incoming.",        author: "Maya R. — Brooklyn" },
  { stars: 5, text: "Made 40 hoodies for the team. Showed up early, screen printing crisp.", author: "Devin S. — Portland" },
  { stars: 5, text: "Customizer is a vibe. I dropped my logo and was checked out in 3 min.", author: "Priya K. — Toronto" },
];

// Static fallback for garment_views. Mirrors Supabase rows; values are
// calibrated so the print area sits at the chest for tees, centered on mugs,
// upper-front for caps. Identical numbers should land in the DB seed.
export const GARMENT_VIEWS: GarmentView[] = [
  // tee / long / tote / case → chest position
  { garment_id: "tee",    view_key: "front",  label: "Front",  sort_order: 1, print_top_pct: 26, print_width_pct: 36, print_width_cm: 30,   print_height_cm: 40 },
  { garment_id: "tee",    view_key: "back",   label: "Back",   sort_order: 2, print_top_pct: 26, print_width_pct: 36, print_width_cm: 30,   print_height_cm: 40 },
  { garment_id: "tee",    view_key: "sleeve", label: "Sleeve", sort_order: 3, print_top_pct: 36, print_width_pct: 18, print_width_cm:  8,   print_height_cm: 10 },
  { garment_id: "long",   view_key: "front",  label: "Front",  sort_order: 1, print_top_pct: 26, print_width_pct: 36, print_width_cm: 30,   print_height_cm: 40 },
  { garment_id: "long",   view_key: "back",   label: "Back",   sort_order: 2, print_top_pct: 26, print_width_pct: 36, print_width_cm: 30,   print_height_cm: 40 },
  { garment_id: "long",   view_key: "sleeve", label: "Sleeve", sort_order: 3, print_top_pct: 36, print_width_pct: 18, print_width_cm:  8,   print_height_cm: 10 },
  { garment_id: "hood",   view_key: "front",  label: "Front",  sort_order: 1, print_top_pct: 30, print_width_pct: 32, print_width_cm: 28,   print_height_cm: 35 },
  { garment_id: "hood",   view_key: "back",   label: "Back",   sort_order: 2, print_top_pct: 26, print_width_pct: 36, print_width_cm: 28,   print_height_cm: 35 },
  { garment_id: "hood",   view_key: "sleeve", label: "Sleeve", sort_order: 3, print_top_pct: 36, print_width_pct: 18, print_width_cm:  8,   print_height_cm: 10 },
  { garment_id: "cap",    view_key: "front",  label: "Front",  sort_order: 1, print_top_pct: 28, print_width_pct: 26, print_width_cm: 10,   print_height_cm:  6 },
  { garment_id: "cap",    view_key: "side",   label: "Side",   sort_order: 2, print_top_pct: 32, print_width_pct: 18, print_width_cm:  8,   print_height_cm:  4 },
  { garment_id: "tote",   view_key: "front",  label: "Front",  sort_order: 1, print_top_pct: 26, print_width_pct: 36, print_width_cm: 28,   print_height_cm: 35 },
  { garment_id: "tote",   view_key: "back",   label: "Back",   sort_order: 2, print_top_pct: 26, print_width_pct: 36, print_width_cm: 28,   print_height_cm: 35 },
  { garment_id: "mug",    view_key: "front",  label: "Front",  sort_order: 1, print_top_pct: 32, print_width_pct: 36, print_width_cm: 20,   print_height_cm:  8 },
  { garment_id: "sticker",view_key: "face",   label: "Face",   sort_order: 1, print_top_pct: 20, print_width_pct: 60, print_width_cm: 10,   print_height_cm: 10 },
  { garment_id: "poster", view_key: "face",   label: "Face",   sort_order: 1, print_top_pct: 20, print_width_pct: 60, print_width_cm: 29.7, print_height_cm: 42 },
  { garment_id: "case",   view_key: "back",   label: "Back",   sort_order: 1, print_top_pct: 26, print_width_pct: 36, print_width_cm:  8,   print_height_cm: 16 },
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
  size: number;        // font px
  color: string;
  boxWidth?: number;   // wrap width in px (4c will normalize to a fraction of the print area)
  stamp?: string;
};

export type ImageLayer = BaseLayer & {
  type: "image";
  src: string;
  // width / height in pixels of the source asset. Used to preserve aspect
  // ratio when rendering. Optional for back-compat with seeded layers.
  natural_w?: number;
  natural_h?: number;
};

export type ShapeLayer = BaseLayer & {
  type: "shape";
  shape: string;
  color: string;
};

export type ViewKey = "front" | "back" | "sleeve";

export type CartItem = {
  id: string;
  product: Product;
  color: string;
  size: string;
  qty: number;
  custom?: boolean;
  // Full design state per view so edit mode can round-trip every view's layers.
  design?: Record<string, Layer[]>;
  // Snapshotted price at add-to-cart time so the cart total doesn't change
  // if tier prices later get edited.
  design_price_cents?: number;
};
