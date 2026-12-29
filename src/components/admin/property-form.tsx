"use client";

import { properties } from "@/lib/data";
import { useForm, type Errors } from "@/lib/form";
import { photoUrl } from "@/lib/photo-url";
import { PROPERTY_STATUSES, PROPERTY_TYPES, type Property, type PropertyStatus, type PropertyType } from "@/lib/types";
import { newId, slugify } from "@/lib/utils";
import { Button } from "../ui/button";
import { Field, FormFailure, inputClass } from "../ui/field";
import { toast } from "../ui/toast";

interface Values {
  title: string;
  city: string;
  country: string;
  type: PropertyType;
  listing: "sale" | "rent";
  status: PropertyStatus;
  price: string;
  beds: string;
  baths: string;
  areaSqm: string;
  yearBuilt: string;
  images: string;
  summary: string;
  description: string;
  features: string;
}

const lines = (text: string) => text.split("\n").map((s) => s.trim()).filter(Boolean);
const whole = (value: string, min: number, max: number) => /^\d+$/.test(value.trim()) && Number(value) >= min && Number(value) <= max;
const isImageLink = (value: string) => {
  try {
    return new URL(value).protocol === "https:";
  } catch {
    return false;
  }
};

function validate(v: Values): Errors<Values> {
  const e: Errors<Values> = {};
  const thisYear = new Date().getFullYear();
  if (v.title.trim().length < 3) e.title = "Enter a name of at least 3 characters.";
  if (!v.city.trim()) e.city = "Enter the city.";
  if (!v.country.trim()) e.country = "Enter the country.";
  if (!whole(v.price, 1, 1_000_000_000)) e.price = "Enter a whole number, without commas.";
  if (!whole(v.beds, 0, 50)) e.beds = "Enter 0 to 50.";
  if (!whole(v.baths, 0, 50)) e.baths = "Enter 0 to 50.";
  if (!whole(v.areaSqm, 5, 100000)) e.areaSqm = "Enter 5 to 100000.";
  if (!whole(v.yearBuilt, 1500, thisYear + 5)) e.yearBuilt = `Enter 1500 to ${thisYear + 5}.`;
  if (v.summary.trim().length < 10) e.summary = "Write one sentence of at least 10 characters.";
  const links = lines(v.images);
  if (!links.length) e.images = "Add at least one photo link.";
  else if (!links.every(isImageLink)) e.images = "Each line must be a full link starting with https://";
  return e;
}

interface Props {
  property: Property | null;
  takenIds: string[];
  onDone: () => void;
}

export function PropertyForm({ property: p, takenIds, onDone }: Props) {
  const form = useForm<Values>(
    {
      title: p?.title ?? "",
      city: p?.city ?? "",
      country: p?.country ?? "",
      type: p?.type ?? "House",
      listing: p?.listing ?? "sale",
      status: p?.status ?? "Available",
      price: String(p?.price ?? ""),
      beds: String(p?.beds ?? ""),
      baths: String(p?.baths ?? ""),
      areaSqm: String(p?.areaSqm ?? ""),
      yearBuilt: String(p?.yearBuilt ?? ""),
      images: (p?.images ?? []).map((src) => photoUrl(src, 1600)).join("\n"),
      summary: p?.summary ?? "",
      description: p?.description ?? "",
      features: (p?.features ?? []).join("\n"),
    },
    validate,
  );
  const v = form.values;

  const text = (key: keyof Values, label: string, extra: { inputMode?: "numeric"; className?: string; hint?: string } = {}) => (
    <Field {...form.field(key)} label={label} className={extra.className} hint={extra.hint}>
      <input {...form.field(key).control} inputMode={extra.inputMode} className={inputClass} value={v[key]} onChange={(e) => form.set(key, e.target.value)} />
    </Field>
  );
  const choice = <K extends "type" | "listing" | "status">(key: K, label: string, options: readonly (readonly [Values[K], string])[]) => (
    <Field {...form.field(key)} label={label}>
      <select {...form.field(key).control} className={inputClass} value={v[key]} onChange={(e) => form.set(key, e.target.value as Values[K])}>
        {options.map(([value, name]) => <option key={value} value={value}>{name}</option>)}
      </select>
    </Field>
  );
  const area = (key: "images" | "summary" | "description" | "features", label: string, rows: number, hint?: string) => (
    <Field {...form.field(key)} label={label} hint={hint}>
      <textarea {...form.field(key).control} rows={rows} className={inputClass} value={v[key]} onChange={(e) => form.set(key, e.target.value)} />
    </Field>
  );

  return (
    <form
      noValidate
      className="space-y-5"
      onSubmit={form.submit(async (values) => {
        const record = {
          title: values.title.trim(),
          city: values.city.trim(),
          country: values.country.trim(),
          type: values.type,
          listing: values.listing,
          status: values.status,
          price: Number(values.price),
          beds: Number(values.beds),
          baths: Number(values.baths),
          areaSqm: Number(values.areaSqm),
          yearBuilt: Number(values.yearBuilt),
          images: lines(values.images),
          summary: values.summary.trim(),
          description: values.description.trim(),
          features: lines(values.features),
        };
        if (p) {
          await properties.update(p.id, record);
          toast(`${record.title} updated`);
        } else {
          const slug = slugify(record.title);
          const id = slug && !takenIds.includes(slug) && slug !== "view" ? slug : newId("home");
          await properties.insert({ id, ...record, featured: false, createdAt: new Date().toISOString() });
          toast(`${record.title} published`);
        }
        onDone();
      })}
    >
      {text("title", "Name")}
      <div className="grid gap-5 sm:grid-cols-2">
        {text("city", "City")}
        {text("country", "Country")}
      </div>
      <div className="grid gap-5 sm:grid-cols-3">
        {choice("listing", "Offered for", [["sale", "Sale"], ["rent", "Rent"]])}
        {choice("type", "Type", PROPERTY_TYPES.map((t) => [t, t] as const))}
        {choice("status", "Status", PROPERTY_STATUSES.map((s) => [s, s] as const))}
      </div>
      <div className="grid grid-cols-2 gap-5 sm:grid-cols-5">
        {text("price", v.listing === "rent" ? "USD a month" : "Price in USD", { inputMode: "numeric" })}
        {text("beds", "Bedrooms", { inputMode: "numeric" })}
        {text("baths", "Bathrooms", { inputMode: "numeric" })}
        {text("areaSqm", "Area in m²", { inputMode: "numeric" })}
        {text("yearBuilt", "Year built", { inputMode: "numeric" })}
      </div>
      {area("images", "Photo links", 3, "One https link per line. The first is the cover.")}
      {area("summary", "Summary", 2, "One sentence, shown at the top of the listing.")}
      {area("description", "Description", 5)}
      {area("features", "Features", 4, "One per line.")}
      <FormFailure message={form.failure} />
      <div className="flex justify-end gap-3">
        <Button look="outline" onClick={onDone}>Cancel</Button>
        <Button type="submit" busy={form.busy}>{p ? "Save changes" : "Publish property"}</Button>
      </div>
    </form>
  );
}
