"use client";

import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { SearchX, SlidersHorizontal } from "lucide-react";
import { properties } from "@/lib/data";
import { useCollection } from "@/lib/collection";
import { EMPTY_FILTERS, SORTS, filtersFromParams, filtersToQuery, searchProperties, type Filters, type Sort } from "@/lib/search";
import { PROPERTY_TYPES } from "@/lib/types";
import { replaceQuery } from "@/lib/url";
import { cx } from "@/lib/utils";
import { PropertyTile } from "./property-tile";
import { Button } from "./ui/button";
import { Dialog } from "./ui/dialog";
import { Field, inputClass } from "./ui/field";
import { Empty, LoadError, Skeleton } from "./ui/states";

export function PropertySearch() {
  const params = useSearchParams();
  const f = filtersFromParams(params);
  const { status, rows, error } = useCollection(properties);
  const [sheet, setSheet] = useState(false);
  // The box keeps its own text so typing never waits for the address to update.
  const [text, setText] = useState(f.q);
  const [lastQ, setLastQ] = useState(f.q);
  if (f.q !== lastQ) {
    setLastQ(f.q);
    if (!f.q) setText("");
  }
  const results = searchProperties(rows, f);
  const activeCount = [f.type, f.country, f.min, f.max, f.beds].filter(Boolean).length;

  const update = (patch: Partial<Filters>) =>
    replaceQuery(filtersToQuery({ ...filtersFromParams(new URLSearchParams(window.location.search)), ...patch }));

  const heading = f.listing === "sale" ? "Homes to buy" : f.listing === "rent" ? "Homes to rent" : "All homes";

  return (
    <>
      <h1 className="text-5xl md:text-6xl">{heading}</h1>

      <div className="mt-8 flex flex-wrap items-end gap-3 border-b border-ink pb-5">
        <div role="group" aria-label="Buy or rent" className="flex border border-line-strong">
          {(["", "sale", "rent"] as const).map((value) => (
            <button
              key={value || "all"}
              type="button"
              aria-pressed={f.listing === value}
              onClick={() => update({ listing: value, min: 0, max: 0 })}
              className={cx("min-h-11 cursor-pointer px-4 font-medium", f.listing === value ? "bg-ink text-white" : "hover:bg-wash")}
            >
              {value === "sale" ? "Buy" : value === "rent" ? "Rent" : "All"}
            </button>
          ))}
        </div>
        <div className="min-w-52 flex-1">
          <label htmlFor="q" className="sr-only">Search by place, name or feature</label>
          <input
            id="q"
            type="search"
            value={text}
            onChange={(e) => {
              setText(e.target.value);
              update({ q: e.target.value });
            }}
            placeholder="City, name or feature, such as pool"
            className={inputClass}
          />
        </div>
        <Button look="outline" onClick={() => setSheet(true)} className="lg:hidden">
          <SlidersHorizontal className="size-4" aria-hidden /> Filters{activeCount ? ` (${activeCount})` : ""}
        </Button>
        <div>
          <label htmlFor="sort" className="sr-only">Sort</label>
          <select id="sort" className={inputClass} value={f.sort} onChange={(e) => update({ sort: e.target.value as Sort })}>
            {Object.entries(SORTS).map(([value, label]) => (
              <option key={value} value={value}>{label}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="mt-8 grid gap-12 lg:grid-cols-[15rem_1fr]">
        <aside className="hidden lg:block" aria-label="Filters">
          <div className="sticky top-8">
            <FilterFields f={f} update={update} countries={[...new Set(rows.map((p) => p.country))].sort()} idPrefix="side" />
          </div>
        </aside>
        <div>
          <p role="status" className="mb-6 text-muted">
            {status === "ready" ? `${results.length} ${results.length === 1 ? "home" : "homes"}` : "Loading homes"}
          </p>
          {status === "loading" && (
            <div className="grid gap-8 sm:grid-cols-2">
              {[0, 1, 2, 3].map((i) => <Skeleton key={i} className="aspect-[4/5]" />)}
            </div>
          )}
          {status === "error" && <LoadError what="the homes" detail={error} onRetry={() => properties.reload()} />}
          {status === "ready" && results.length === 0 && (
            <Empty icon={SearchX} title="No homes match those filters" body="Try a higher price, fewer bedrooms or another country.">
              <Button look="outline" onClick={() => update({ ...EMPTY_FILTERS, listing: f.listing })}>Clear filters</Button>
            </Empty>
          )}
          {results.length > 0 && (
            <div className="grid gap-x-8 gap-y-14 sm:grid-cols-2">
              {results.map((p, i) => <PropertyTile key={p.id} property={p} large={i % 5 === 0} />)}
            </div>
          )}
        </div>
      </div>

      <Dialog open={sheet} onClose={() => setSheet(false)} title="Filters" side>
        <FilterFields f={f} update={update} countries={[...new Set(rows.map((p) => p.country))].sort()} idPrefix="sheet" />
        <Button className="mt-8 w-full" onClick={() => setSheet(false)}>
          Show {results.length} {results.length === 1 ? "home" : "homes"}
        </Button>
      </Dialog>
    </>
  );
}

interface FilterFieldsProps {
  f: Filters;
  update: (patch: Partial<Filters>) => void;
  countries: string[];
  idPrefix: string;
}

function FilterFields({ f, update, countries, idPrefix }: FilterFieldsProps) {
  const steps = f.listing === "rent" ? [1500, 2500, 5000, 10000, 20000] : [1000000, 1500000, 2500000, 4000000, 6000000, 8000000];
  const label = (n: number) => (n >= 1e6 ? `$${n / 1e6}m` : `$${n.toLocaleString("en-US")}`);
  return (
    <div className="space-y-6">
      <Field id={`${idPrefix}-type`} label="Type">
        <select id={`${idPrefix}-type`} className={inputClass} value={f.type} onChange={(e) => update({ type: e.target.value })}>
          <option value="">Any type</option>
          {PROPERTY_TYPES.map((t) => <option key={t}>{t}</option>)}
        </select>
      </Field>
      <Field id={`${idPrefix}-country`} label="Country">
        <select id={`${idPrefix}-country`} className={inputClass} value={f.country} onChange={(e) => update({ country: e.target.value })}>
          <option value="">Any country</option>
          {countries.map((c) => <option key={c}>{c}</option>)}
        </select>
      </Field>
      <div className="grid grid-cols-2 gap-3">
        <Field id={`${idPrefix}-min`} label="From">
          <select id={`${idPrefix}-min`} className={inputClass} value={f.min} onChange={(e) => update({ min: Number(e.target.value) })}>
            <option value={0}>Any</option>
            {steps.map((s) => <option key={s} value={s} disabled={Boolean(f.max) && s >= f.max}>{label(s)}</option>)}
          </select>
        </Field>
        <Field id={`${idPrefix}-max`} label="Up to">
          <select id={`${idPrefix}-max`} className={inputClass} value={f.max} onChange={(e) => update({ max: Number(e.target.value) })}>
            <option value={0}>Any</option>
            {steps.map((s) => <option key={s} value={s} disabled={Boolean(f.min) && s <= f.min}>{label(s)}</option>)}
          </select>
        </Field>
      </div>
      <fieldset>
        <legend className="mb-1.5 text-sm font-medium">Bedrooms</legend>
        <div className="flex border border-line-strong">
          {[0, 2, 3, 4, 5].map((n) => (
            <button
              key={n}
              type="button"
              aria-pressed={f.beds === n}
              onClick={() => update({ beds: n })}
              className={cx("min-h-11 flex-1 cursor-pointer text-sm font-medium", f.beds === n ? "bg-ink text-white" : "hover:bg-wash")}
            >
              {n ? `${n}+` : "Any"}
            </button>
          ))}
        </div>
      </fieldset>
      <Button look="quiet" className="-ml-5" onClick={() => update({ ...EMPTY_FILTERS, listing: f.listing, sort: f.sort })}>
        Clear filters
      </Button>
    </div>
  );
}
