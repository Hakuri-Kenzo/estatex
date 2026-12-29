import { money } from "./utils";
import type { Property } from "./types";

export const SORTS = {
  newest: "Newest first",
  "price-low": "Price, low to high",
  "price-high": "Price, high to low",
  largest: "Largest first",
} as const;
export type Sort = keyof typeof SORTS;

export interface Filters {
  q: string;
  listing: "" | "sale" | "rent";
  type: string;
  country: string;
  min: number;
  max: number;
  beds: number;
  sort: Sort;
}

export const EMPTY_FILTERS: Filters = {
  q: "",
  listing: "",
  type: "",
  country: "",
  min: 0,
  max: 0,
  beds: 0,
  sort: "newest",
};

const amount = (value: string | null) => {
  const n = Number(value);
  return Number.isFinite(n) && n > 0 ? n : 0;
};

export function filtersFromParams(params: URLSearchParams): Filters {
  const listing = params.get("listing");
  const sort = params.get("sort") ?? "";
  return {
    q: params.get("q") ?? "",
    listing: listing === "sale" || listing === "rent" ? listing : "",
    type: params.get("type") ?? "",
    country: params.get("country") ?? "",
    min: amount(params.get("min")),
    max: amount(params.get("max")),
    beds: amount(params.get("beds")),
    sort: sort in SORTS ? (sort as Sort) : "newest",
  };
}

export function filtersToQuery(filters: Filters): string {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(filters)) {
    if (value && !(key === "sort" && value === "newest")) params.set(key, String(value));
  }
  const query = params.toString();
  return query ? `?${query}` : "";
}

export function searchProperties(rows: Property[], f: Filters): Property[] {
  const words = f.q.toLowerCase().split(/\s+/).filter(Boolean);
  return rows
    .filter((p) => {
      const text = `${p.title} ${p.city} ${p.country} ${p.type} ${p.summary} ${p.features.join(" ")}`.toLowerCase();
      return (
        words.every((w) => text.includes(w)) &&
        (!f.listing || p.listing === f.listing) &&
        (!f.type || p.type === f.type) &&
        (!f.country || p.country === f.country) &&
        (!f.min || p.price >= f.min) &&
        (!f.max || p.price <= f.max) &&
        p.beds >= f.beds
      );
    })
    .sort((a, b) => {
      if (f.sort === "price-low") return a.price - b.price;
      if (f.sort === "price-high") return b.price - a.price;
      if (f.sort === "largest") return b.areaSqm - a.areaSqm;
      return b.createdAt.localeCompare(a.createdAt);
    });
}

export const priceLabel = (p: Pick<Property, "price" | "listing">) =>
  p.listing === "rent" ? `${money(p.price)} a month` : money(p.price);

/** Seeded homes have their own static page; homes added later share one page. */
export const propertyHref = (id: string, seeded: Set<string>) =>
  seeded.has(id) ? `/properties/${id}/` : `/properties/view/?id=${encodeURIComponent(id)}`;
