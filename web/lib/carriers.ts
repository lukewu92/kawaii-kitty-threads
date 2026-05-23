// Tracking carrier registry. Add an entry, get a tracking URL per number.
// Singapore-first list; extend freely.
export type Carrier = { id: string; name: string; url: (n: string) => string | null };

export const CARRIERS: Carrier[] = [
  { id: "spx",        name: "SPX (Shopee Express)", url: (n) => `https://spx.sg/track?spx_tn=${encodeURIComponent(n)}` },
  { id: "jt",         name: "J&T Express",          url: (n) => `https://www.jtexpress.sg/index/query/gzquery.html?bills=${encodeURIComponent(n)}` },
  { id: "ninjavan",   name: "Ninja Van",            url: (n) => `https://www.ninjavan.co/en-sg/tracking?id=${encodeURIComponent(n)}` },
  { id: "singpost",   name: "SingPost",             url: (n) => `https://www.singpost.com/track-items?trackingnumber=${encodeURIComponent(n)}` },
  { id: "qxpress",    name: "Qxpress",              url: (n) => `https://www.qxpress.asia/?orderNo=${encodeURIComponent(n)}` },
  { id: "dhl",        name: "DHL",                  url: (n) => `https://www.dhl.com/sg-en/home/tracking/tracking-express.html?tracking-id=${encodeURIComponent(n)}` },
  { id: "fedex",      name: "FedEx",                url: (n) => `https://www.fedex.com/fedextrack/?trknbr=${encodeURIComponent(n)}` },
  { id: "other",      name: "Other",                url: () => null },
];

export function trackingUrl(carrier?: string | null, number?: string | null): string | null {
  if (!carrier || !number) return null;
  const c = CARRIERS.find(x => x.id === carrier);
  return c?.url(number) ?? null;
}

export function carrierName(id?: string | null): string {
  if (!id) return "Carrier";
  return CARRIERS.find(c => c.id === id)?.name ?? id;
}
