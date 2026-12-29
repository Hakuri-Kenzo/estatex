"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Search } from "lucide-react";
import { properties } from "@/lib/data";
import { useCollection } from "@/lib/collection";
import { EMPTY_FILTERS, filtersToQuery, searchProperties, type Filters } from "@/lib/search";
import { PROPERTY_TYPES } from "@/lib/types";

const CAPS = {
  sale: [1500000, 2500000, 4000000, 8000000],
  rent: [2500, 5000, 10000, 20000],
};

export function HeroSearch() {
  const router = useRouter();
  const { rows } = useCollection(properties);
  const [f, setF] = useState<Filters>({ ...EMPTY_FILTERS, listing: "sale" });
  const countries = [...new Set(rows.map((p) => p.country))].sort();
  const count = searchProperties(rows, f).length;
  const caps = CAPS[f.listing || "sale"];

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        router.push(`/properties/${filtersToQuery(f)}`);
      }}
    >
      <h1 className="max-w-4xl text-[clamp(2rem,5.2vw,4.4rem)] leading-[1.22]">
        <span className="sr-only">EstateX. Homes worth crossing the world for. </span>
        I want to{" "}
        <select
          aria-label="Buy or rent"
          className="sentence-select"
          value={f.listing}
          onChange={(e) => setF({ ...f, listing: e.target.value as Filters["listing"], max: 0 })}
        >
          <option value="sale">buy</option>
          <option value="rent">rent</option>
        </select>{" "}
        <select aria-label="Type of home" className="sentence-select" value={f.type} onChange={(e) => setF({ ...f, type: e.target.value })}>
          <option value="">any home</option>
          {PROPERTY_TYPES.map((t) => (
            <option key={t} value={t}>
              {t === "Apartment" ? "an apartment" : `a ${t.toLowerCase()}`}
            </option>
          ))}
        </select>{" "}
        in{" "}
        <select aria-label="Country" className="sentence-select" value={f.country} onChange={(e) => setF({ ...f, country: e.target.value })}>
          <option value="">any country</option>
          {countries.map((c) => (
            <option key={c} value={c}>
              {c === "United States" ? "the United States" : c}
            </option>
          ))}
        </select>{" "}
        for{" "}
        <select aria-label="Highest price" className="sentence-select" value={f.max} onChange={(e) => setF({ ...f, max: Number(e.target.value) })}>
          <option value={0}>any price</option>
          {caps.map((c) => (
            <option key={c} value={c}>
              under ${c >= 1e6 ? `${c / 1e6}m` : `${c.toLocaleString("en-US")} a month`}
            </option>
          ))}
        </select>
      </h1>
      <button
        type="submit"
        className="mt-8 inline-flex min-h-13 cursor-pointer items-center gap-3 rounded-control bg-white px-6 font-medium text-ink transition-colors hover:bg-brass"
      >
        <Search className="size-4" aria-hidden />
        <span aria-live="polite">{count === 0 ? "Browse nearby matches" : count === 1 ? "Show the 1 match" : `Show ${count} homes`}</span>
      </button>
    </form>
  );
}
